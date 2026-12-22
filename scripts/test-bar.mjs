import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';
import { cocktails } from '../src/data.js';
import { buildBarFlow, barScene } from '../src/components/barFlow.js';
import { mixDrink, playStep, pointerAt, stepState } from './bar-browser.mjs';

const site = process.env.TEST_URL || 'http://127.0.0.1:5173/';
const shots = process.env.BAR_SHOTS;
const cues = JSON.parse(readFileSync(new URL('../src/audio/cues.json', import.meta.url)));
if (shots) mkdirSync(shots, { recursive: true });
const amounts = {
  negroni: 90,
  'whisky-sour': 120,
  mojito: 145,
  'old-fashioned': 60,
  'espresso-martini': 95,
  margarita: 95,
  'gin-tonic': 165,
  'dry-martini': 70,
  'aperol-spritz': 180,
  'whisky-highball': 180,
  'cuba-libre': 180,
  screwdriver: 160,
  'tequila-sunrise': 150,
  'moscow-mule': 175,
  paloma: 155,
  'black-russian': 70,
  garibaldi: 165,
  mimosa: 150,
  daiquiri: 95,
  'john-collins': 150,
  'salty-dog': 160,
};
const finalIce = {
  negroni: 1,
  'whisky-sour': 1,
  mojito: 3,
  'old-fashioned': 1,
  'gin-tonic': 5,
  'aperol-spritz': 5,
  'whisky-highball': 5,
  'cuba-libre': 5,
  screwdriver: 5,
  'tequila-sunrise': 5,
  'moscow-mule': 5,
  paloma: 5,
  'black-russian': 1,
  garibaldi: 5,
  'john-collins': 5,
  'salty-dog': 5,
};
const carbonated = [
  'mojito',
  'gin-tonic',
  'aperol-spritz',
  'whisky-highball',
  'cuba-libre',
  'moscow-mule',
  'paloma',
  'mimosa',
  'john-collins',
];
for (const drink of cocktails.filter((d) => d.store)) {
  amounts[drink.id] = drink.id === 'cultured-soju' ? 125 : 180;
  finalIce[drink.id] = 5;
  if (drink.ingredients.some((i) => i.carbonated)) carbonated.push(drink.id);
}
for (const recipe of cocktails) {
  const flow = buildBarFlow(recipe);
  const end = barScene(recipe, flow, flow.length, 0);
  assert.equal(end.ml, amounts[recipe.id], recipe.id);
  if (recipe.store) {
    assert.deepEqual(
      flow.map((s) => s.kind),
      ['cup', ...recipe.ingredients.slice(0, 2).map((i) => (i.carbonated ? 'fizz' : 'pour'))],
    );
    assert.equal(end.foam, recipe.base === '啤酒');
  }
  assert.equal(end.ice, finalIce[recipe.id] || 0);
  assert.equal(end.fizz, carbonated.includes(recipe.id));
  const liquids = recipe.ingredients.filter((item) => item.amount.endsWith('ml'));
  assert.deepEqual(
    flow
      .filter((item) => item.ml)
      .map((item) => item.ingredient.name)
      .sort(),
    liquids.map((item) => item.name).sort(),
  );
  assert.ok(!flow.some((item) => item.ingredient?.name.includes('味美思') && item.kind === 'fizz'));
  if (end.fizz) assert.ok(!flow.some((item) => item.kind === 'shake'));
  if (flow.some((item) => item.kind === 'strain')) {
    const index = flow.findIndex((item) => item.kind === 'strain');
    const before = barScene(recipe, flow, index, 0);
    const half = barScene(recipe, flow, index, 0.5);
    assert.equal(before.ml, 0);
    assert.equal(half.ml, end.ml / 2);
    assert.equal(half.ice, end.ice);
    assert.equal(flow[index].source, recipe.id === 'dry-martini' ? 'mixing' : 'shaker');
  }
}
console.log('✓ Measures, carbonation, vessel transfers and new ice for all ' + cocktails.length + ' drinks');

const executablePath =
  process.env.CHROME_PATH ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find(existsSync);
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--disable-dev-shm-usage'] });
const page = await browser.newPage();
page.setDefaultTimeout(6000);
const problems = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') problems.push(msg.text());
});
page.on('pageerror', (e) => problems.push(e.message));
if (site.startsWith('file:')) {
  page.on('request', (request) => {
    if (request.url().startsWith('http')) problems.push('Unexpected network request ' + request.url());
  });
}

// The probe taps the real graph immediately before the audio destination. It
// observes rendered PCM, without touching system volume or mocking AudioContext.
await page.evaluateOnNewDocument((map) => {
  const state = (window.barProbe = { peak: 0, samples: [], contexts: 0, loops: 0 });
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (node, ...rest) {
    if (node instanceof AudioDestinationNode) {
      state.contexts++;
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 1024;
      connect.call(this, analyser);
      const data = new Float32Array(1024);
      const timer = setInterval(() => {
        if (this.context.state === 'closed') return clearInterval(timer);
        analyser.getFloatTimeDomainData(data);
        for (const f of data) state.peak = Math.max(state.peak, Math.abs(f));
      }, 10);
    }
    return connect.call(this, node, ...rest);
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const [name] = Object.entries(map).find(([, [cue]]) => Math.abs(cue - (args[1] || 0)) < 0.001) || [
      'texture',
    ];
    state.samples.push(name);
    if (this.loop) {
      state.loops++;
      this.addEventListener('ended', () => {
        state.loops--;
      });
    }
    return start.apply(this, args);
  };
}, cues);

const read = () => page.evaluate(() => window.barProbe);
const resetProbe = () =>
  page.evaluate(() => {
    window.barProbe.peak = 0;
    window.barProbe.samples.length = 0;
  });
const quiet = async () => {
  await wait(190);
  await resetProbe();
  await wait(130);
  const audio = await read();
  assert.equal(audio.loops, 0, 'No pour continues');
  assert.ok(audio.peak < 0.0001, JSON.stringify(audio));
};
const capture = async (name) => {
  if (shots) await page.screenshot({ path: shots + '/' + name + '.png' });
};
const load = async (id, mode = 'mouse') => {
  const url = new URL(site);
  url.search = '?mix=' + id;
  const mobile = mode === 'touch';
  await page.setViewport(
    mobile
      ? { width: 390, height: 844, deviceScaleFactor: 1, hasTouch: true, isMobile: true }
      : { width: 1280, height: 800, deviceScaleFactor: 1, hasTouch: false, isMobile: false },
  );
  await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.physical-step-copy');
  assert.equal(await page.$eval('#recipe-select', (el) => el.value), id);
  assert.equal((await read()).contexts, 0, 'No autoplay');
};
const flag = (name) =>
  page.$eval('.bar-visual', (node, key) => ['true', '1'].includes(node.dataset[key]), name);
const volume = () => page.$eval('.volume-indicator', (node) => parseInt(node.textContent, 10));
const measured = () => page.$eval('.measure-ticks', (node) => Number(node.getAttribute('aria-valuenow')));
const menuAction = async (selector) => {
  assert.equal(await page.$(selector), null, 'Secondary controls are hidden by default');
  await page.click('.menu-trigger');
  await page.click(selector);
};
const checkBounds = async () => {
  const view = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    bottom: document
      .querySelector('.bar-action-row .bar-button, .bar-complete .bar-button')
      .getBoundingClientRect().bottom,
    height: innerHeight,
  }));
  assert.ok(view.overflow < 2 && view.bottom <= view.height + 1, JSON.stringify(view));
};

async function checkSound() {
  await load('gin-tonic');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.barProbe.peak > 0.01);
  await wait(125);
  const iceProbe = await read();
  assert.deepEqual(iceProbe.samples, ['ice']);
  await page.click('.bar-sound');
  await quiet();
  await page.click('.bar-surface');
  await wait(100);
  assert.equal((await read()).peak, 0);
  await page.reload();
  await page.waitForSelector('.bar-sound[aria-pressed="false"]');
  await page.click('.bar-surface');
  await wait(125);
  assert.equal((await read()).contexts, 0);
  await page.click('.bar-sound');
  await page.waitForFunction(() => window.barProbe.peak > 0.01);
  await page.select('#recipe-select', 'whisky-sour');
  await page.waitForSelector('[data-step-kind="pour"]');
  const tool = await pointerAt(page, '.bar-surface');
  await resetProbe();
  await tool.start();
  // Measure two steady slopes after startup. Compare ml / second even if
  // rendering on a busy machine takes a different number of frames.
  const rate = () =>
    page.evaluate(async () => {
      const measure = () => Number(document.querySelector('.measure-ticks').getAttribute('aria-valuenow'));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const start = performance.now();
      const before = measure();
      await new Promise((resolve) => setTimeout(resolve, 320));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      return ((measure() - before) * 1000) / (performance.now() - start);
    });
  await page.waitForFunction(
    () => Number(document.querySelector('.measure-ticks').getAttribute('aria-valuenow')) > 1,
  );
  const normal = await rate();
  await tool.move(tool.x, tool.y - 95);
  const slow = await rate();
  assert.ok(
    Math.abs(normal - 24) < 4 && Math.abs(slow - 7.68) < 2,
    'Dose rates ' + JSON.stringify({ slow, normal }),
  );
  const during = await read();
  assert.ok(
    during.peak > 0.01 && during.loops === 1 && during.samples.includes('pour'),
    JSON.stringify(during),
  );
  await tool.end();
  const paused = await measured();
  await quiet();
  assert.equal(await measured(), paused);
  await page.click('.bh-home-return');
  await page.waitForSelector('.bh-start-recipe');
  await page.click('.bh-start-recipe');
  assert.equal(await measured(), paused, 'Recipe overlay preserves the pour');
  await tool.start();
  await wait(250);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await tool.end();
  await quiet();
  await menuAction('.undo-step');
  assert.equal(await measured(), 0);
  await page.select('#recipe-select', 'gin-tonic');
  for (let i = 0; i < 5; i++) await page.click('.bar-surface');
  await menuAction('.reset-mixer');
  await wait(560);
  assert.equal((await stepState(page)).index, 0, 'Reset cancels any pending advance');
  assert.equal(await measured(), 0);
  console.log('✓ Real audio peaks · ice ' + iceProbe.peak.toFixed(3) + ' · pour ' + during.peak.toFixed(3));
  console.log('✓ Mute persists, no sound at rest, tilt changes rate, blur and reset stop the stream');
}

async function verifyRecipe(id, mode) {
  console.log('Testing ' + id + ' (' + mode + ')');
  await load(id, mode);
  const recipe = cocktails.find((item) => item.id === id);
  const flow = buildBarFlow(recipe);
  const expected = new Set();
  await mixDrink(page, {
    mode,
    beforeStep: async (step) => {
      const item = flow[step.index];
      assert.equal(step.kind, item.kind);
      assert.equal(await volume(), barScene(recipe, flow, step.index, 0).ml);
      await checkBounds();
      if (step.kind === 'shake' || step.kind === 'stir') {
        const tool = await pointerAt(page, '.bar-surface', mode === 'touch');
        await tool.start();
        await wait(220);
        assert.equal(await measured(), 0, 'Holding still cannot advance a gesture');
        await tool.end();
      }
      if (step.kind === 'shake') expected.add(step.dry ? 'swish' : 'shake');
      if (step.kind === 'fizz') expected.add('fizz');
      if (step.kind === 'strain') {
        assert.equal(await page.$eval('[data-source]', (node) => node.dataset.source), item.source);
      }
      if (step.kind === 'stir') expected.add('clink');
      if (step.kind !== 'pour') await capture(id + '-' + step.index + '-' + step.kind);
    },
    onPour: shots && (async (step) => capture(id + '-' + step.index + '-' + step.kind + '-stream')),
    onGesture: shots && (async (step) => capture(id + '-' + step.index + '-' + step.kind + '-motion')),
  });
  await wait(650);
  await capture(id + '-done');
  await checkBounds();
  const audio = await read();
  assert.ok(audio.peak > 0.02 && audio.peak < 1.01, JSON.stringify(audio));
  assert.equal(audio.loops, 0);
  for (const name of expected)
    assert.ok(
      audio.samples.some((s) => s.startsWith(name)),
      name + ' missing in ' + JSON.stringify(audio),
    );
  assert.equal(audio.samples.includes('fizz'), carbonated.includes(id));
  assert.equal(await volume(), amounts[id]);
  assert.equal(await flag('foam'), ['whisky-sour', 'espresso-martini'].includes(id) || recipe.base === '啤酒');
  assert.equal(await flag('rim'), id === 'margarita' || !!recipe.salt);
  assert.equal(await flag('fizz'), carbonated.includes(id));
  assert.deepEqual(problems, []);
}

async function checkInterruptions() {
  await load('whisky-sour');
  await page.keyboard.down('Space');
  await wait(315);
  await page.keyboard.up('Space');
  assert.ok((await measured()) > 1, 'Space works before a control is focused');
  await quiet();
  await menuAction('.reset-mixer');
  const tool = await pointerAt(page, '.bar-surface');
  await tool.start();
  await wait(180);
  await page.select('#recipe-select', 'negroni');
  await tool.end();
  await quiet();
  assert.equal(await volume(), 0);
  assert.equal((await stepState(page)).kind, 'ice');
  await page.click('.bar-surface');
  await page.waitForSelector('[data-step-kind="pour"]');
  await menuAction('.undo-step');
  assert.equal(await measured(), 0);
  assert.equal(await flag('ice'), false);
  await page.select('#recipe-select', 'margarita');
  await page.click('.gesture-assist');
  assert.equal(await measured(), 0.25);
  const ring = await pointerAt(page, '.bar-surface');
  const radius = 100;
  await ring.start(ring.x + radius, ring.y);
  for (let i = 1; i <= 10; i++) {
    await ring.move(
      ring.x + Math.cos((-i * Math.PI) / 20) * radius,
      ring.y + Math.sin((-i * Math.PI) / 20) * radius,
    );
  }
  await ring.end();
  assert.ok(Math.abs((await measured()) - 0.5) < 0.02, 'Touch and pointer gestures can resume button progress');
  await menuAction('.reset-mixer');
  await page.focus('.bar-surface');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await measured(), 0.25);
  await menuAction('.reset-mixer');
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  assert.equal(await page.$eval('.bar-art', (node) => getComputedStyle(node).animationName), 'none');
  await page.emulateMediaFeatures([]);
  const silent = await browser.newPage();
  await silent.evaluateOnNewDocument(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { value: undefined });
  });
  const url = new URL(site);
  url.search = '?mix=negroni';
  await silent.goto(url.href);
  await silent.waitForSelector('.bar-sound:disabled');
  await silent.click('.bar-surface');
  await silent.waitForSelector('[data-step-kind="pour"]', { timeout: 2500 });
  await silent.close();
  console.log('✓ Keyboard start, changing recipes during a pour, undo, mixed input and unsupported audio');
}

async function noEgg() {
  await load('whisky-sour', 'keyboard');
  for (let i = 0; i < 3; i++) await playStep(page, await stepState(page), { mode: 'keyboard' });
  await page.click('.skip-egg');
  assert.equal((await stepState(page)).kind, 'ice');
  await menuAction('.undo-step');
  await page.click('.skip-egg');
  const actions = await mixDrink(page, { mode: 'keyboard' });
  assert.deepEqual(actions, ['ice', 'shake', 'ice', 'strain', 'drops']);
  assert.equal(await volume(), 105);
  assert.equal(await flag('foam'), false);
  assert.ok(!(await read()).samples.includes('swish'), 'Skipped the dry shake');
  await menuAction('.reset-mixer');
  assert.equal(await volume(), 0);
  assert.equal((await stepState(page)).index, 0);
  console.log('✓ No-egg version, undo and restart');
}

try {
  if (!process.env.BAR_ONLY || process.env.BAR_ONLY === 'inputs') {
    await checkSound();
    await checkInterruptions();
  }
  for (const { id } of cocktails) {
    if (process.env.BAR_ONLY && !process.env.BAR_ONLY.split(',').includes(id)) continue;
    const mode = [
      'gin-tonic',
      'margarita',
      'mojito',
      'old-fashioned',
      'whisky-highball',
      'salty-dog',
      'lemon-shandy',
      'peach-oolong',
      'red-eye',
      'cultured-soju',
    ].includes(id)
      ? 'touch'
      : ['aperol-spritz', 'mimosa', 'tequila-sunrise', 'plum-oolong', 'orange-soju', 'summer-red'].includes(id)
        ? 'keyboard'
        : 'mouse';
    await verifyRecipe(id, mode);
  }
  if (!process.env.BAR_ONLY || process.env.BAR_ONLY === 'no-egg') await noEgg();
  assert.deepEqual(problems, []);
  console.log('✓ Browser mixer checks passed');
} catch (e) {
  await page.screenshot({ path: (shots || '/tmp') + '/bar-failure.png', fullPage: true });
  console.error(e, await stepState(page), await read(), problems);
  process.exitCode = 1;
} finally {
  await browser.close();
  process.exit(process.exitCode || 0);
}
