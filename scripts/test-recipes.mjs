import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';
import { cocktails } from '../src/data.js';

const root = process.env.TEST_URL || 'http://127.0.0.1:5173/';
const folder = process.env.RECIPE_CARDS
  ? resolve(process.env.RECIPE_CARDS)
  : mkdtempSync(join(tmpdir(), 'tipsy-cards-'));
mkdirSync(folder, { recursive: true });
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
    ].find(existsSync),
  headless: true,
});
try {
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: folder });
  page.setDefaultTimeout(5000);
  const errors = [];
  const images = new Set();
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('request', (req) => {
    if (root.startsWith('file:') && /^https?:/.test(req.url())) errors.push(req.url());
  });
  // A customer consulting a recipe should not need the interactive bar, sound or a GPU.
  await page.evaluateOnNewDocument(() => {
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
      if (kind.startsWith('webgl')) throw Error('The recipe should not start a 3D context');
      return original.call(this, kind, ...options);
    };
  });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  for (const drink of cocktails) {
    await page.setViewport({ width: 1280, height: 800 });
    const url = new URL(root);
    url.search = '?drink=' + drink.id;
    await page.goto(url.href);
    await page.waitForSelector('.recipe-save:enabled');
    const card = await page.evaluate(async () => {
      const image = document.querySelector('.recipe-serve');
      await image.decode();
      const pane = document.querySelector('.recipe-sheet');
      return {
        photo: image.getAttribute('src'),
        alt: image.alt,
        width: image.naturalWidth,
        name: document.querySelector('#bh-recipe-title').textContent,
        measures: [...pane.querySelectorAll('dd')].map((n) => n.lastChild.textContent),
        ratios: [...pane.querySelectorAll('.recipe-parts')].map(n => n.textContent),
        list: [...pane.querySelectorAll('dt')].map((n) => n.textContent),
        steps: [...pane.querySelectorAll('li')].map((n) => n.textContent.replaceAll('\u00a0', ' ')),
        overflow: pane.scrollHeight - pane.clientHeight,
        game: !!document.querySelector('.immersive-mixer,canvas'),
      };
    });
    assert.equal(card.game, false);
    assert.equal(card.width, 896);
    assert.equal(card.name, drink.name);
    assert.ok(card.alt.includes(drink.name + '成品') && card.alt.includes(drink.glass));
    assert.deepEqual(
      card.measures,
      drink.ingredients.map((item) => item.amount),
    );
    assert.deepEqual(card.ratios, drink.ingredients.filter(i => i.parts).map(i => i.parts + ' 份'));
    assert.ok(card.list.some((name) => name.includes('冰')));
    for (const item of drink.ingredients) assert.ok(card.list.some((s) => s.includes(item.name)));
    assert.deepEqual(
      card.steps,
      drink.steps.map((step) => step.desc),
    );
    assert.equal(card.overflow, 0, drink.id + ' should fit on desktop');
    if (root.startsWith('file:')) assert.ok(card.photo.startsWith('data:image/webp;base64,'));
    images.add(card.photo);
    await page.click('.recipe-save');
    const file = join(folder, '微醺-' + drink.name + '-配方.png');
    for (let n = 0; n < 100 && !existsSync(file); n++) await wait(40);
    const png = readFileSync(file);
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), 1236);
    assert.ok(png.readUInt32BE(20) > 1800);
    assert.equal(await page.$('.recipe-error'), null);
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [568, 320],
      [600, 479],
      [844, 390],
    ]) {
      await page.setViewport({ width, height });
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      );
      const clipped = await page.$eval('.recipe-sheet', (el) => el.scrollHeight > el.clientHeight + 1);
      if (clipped) {
        await page.waitForSelector('.recipe-jump');
        await page.click('.recipe-jump');
        assert.ok(
          await page.$eval('.recipe-method', (el) => {
            const pane = el.closest('.recipe-sheet').getBoundingClientRect();
            const top = el.getBoundingClientRect().top;
            return top >= pane.top - 1 && top < pane.bottom - 22;
          }),
          'Jump to method ' + drink.name + ' ' + width,
        );
      }
      const fit = await page.evaluate(() => {
        const pane = document.querySelector('.recipe-sheet');
        pane.scrollTop = pane.scrollHeight;
        const bottom = pane.querySelector('li:last-child').getBoundingClientRect().bottom;
        const visible = ['.bh-dialog', '.recipe-save', '.bh-start-recipe', '.bh-close'].every((selector) => {
          const b = document.querySelector(selector).getBoundingClientRect();
          return b.left >= -1 && b.top >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1;
        });
        const image = document.querySelector('.recipe-serve').getBoundingClientRect();
        const ok =
          Math.abs(image.width - image.height) < 1 &&
          bottom <= pane.getBoundingClientRect().bottom + 1 &&
          pane.scrollWidth <= pane.clientWidth + 1 &&
          visible;
        pane.scrollTop = 0;
        return ok;
      });
      assert.ok(fit, drink.name + ' does not fit ' + width);
    }
    await page.click('.recipe-flavor');
    await page.waitForSelector('.recipe-profile');
    assert.equal(await page.$eval('.recipe-serve', (el) => el.alt), card.alt);
    await page.click('.recipe-profile button');
    await page.waitForSelector('.recipe-method');
    assert.equal(await page.$('.immersive-mixer'), null);
    console.log(
      '✓',
      drink.name,
      'finished glass, one-serving measures, directions, save and small-screen access',
    );
  }
  assert.equal(images.size, cocktails.length);
  assert.deepEqual(errors, []);
  console.log('✓ All standalone recipe checks passed');
} finally {
  await browser.close();
  if (!process.env.RECIPE_CARDS) rmSync(folder, { recursive: true, force: true });
}
