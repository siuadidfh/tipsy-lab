import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';
import { mixDrink } from './bar-browser.mjs';

const root = process.env.TEST_URL || 'http://127.0.0.1:5173/';
const browser = await puppeteer.launch({
  headless: true,
  executablePath:
    process.env.CHROME_PATH ||
    [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
    ].find(existsSync),
});
const page = await browser.newPage();
page.setDefaultTimeout(6000);
const failures = [];
page.on('pageerror', (e) => failures.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') failures.push(m.text());
});
page.on('request', (req) => {
  if (root.startsWith('file:') && req.url().startsWith('http')) failures.push('External request ' + req.url());
});
const open = async (query) => {
  const url = new URL(root);
  url.search = query;
  await page.goto(url.href);
};
const fit = async (selector) => {
  const bounds = await page.$eval(selector, (node) => {
    const r = node.getBoundingClientRect();
    return {
      x: r.left,
      y: r.top,
      right: r.right,
      bottom: r.bottom,
      width: innerWidth,
      height: innerHeight,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  assert.ok(
    bounds.x >= -1 &&
      bounds.y >= -1 &&
      bounds.right <= bounds.width + 1 &&
      bounds.bottom <= bounds.height + 1 &&
      bounds.overflow <= 1,
    selector + ' ' + JSON.stringify(bounds),
  );
};
const checkGL = async () => {
  const result = await page.evaluate(async () => {
    const canvas = document.querySelector('canvas.studio-canvas');
    const gl = canvas?.getContext('webgl2');
    if (!gl) return null;
    // Sample inside the draw call, before the browser discards the back buffer.
    return new Promise((resolve) => {
      const original = gl.drawArrays;
      gl.drawArrays = function (...args) {
        original.apply(this, args);
        this.drawArrays = original;
        const width = this.drawingBufferWidth,
          height = this.drawingBufferHeight;
        const data = new Uint8Array(width * 4);
        this.readPixels(0, Math.floor(height * 0.4), width, 1, this.RGBA, this.UNSIGNED_BYTE, data);
        let min = 255,
          max = 0;
        for (let i = 0; i < data.length; i += 4) {
          min = Math.min(data[i], min);
          max = Math.max(data[i], max);
        }
        resolve({ min, max, width, error: this.getError() });
      };
      setTimeout(() => resolve(null), 1700);
    });
  });
  assert.ok(result && result.error === 0 && result.max - result.min > 70, JSON.stringify(result));
};
try {
  await page.setViewport({ width: 1366, height: 768 });
  await open('mix=whisky-sour');
  await page.waitForSelector('[data-renderer=webgl2]');
  await page.keyboard.down('Space');
  await checkGL();
  await page.keyboard.up('Space');
  await page.click('.menu-trigger');
  assert.ok(await page.$('.studio-popover .undo-step'));
  await page.keyboard.press('Escape');
  assert.equal(await page.$('.studio-popover'), null);
  const measure = () => page.$eval('.measure-ticks', (e) => Number(e.getAttribute('aria-valuenow')));
  const prior = await measure();
  await page.click('.bh-home-return');
  await page.$eval('.recipe-serve', (img) => img.decode());
  await fit('.bh-start-recipe');
  assert.match(await page.$eval('.recipe-sheet', (n) => n.innerText), /材料[\s\S]+做法/);
  await page.click('.recipe-flavor');
  assert.match(await page.$eval('.recipe-profile', (n) => n.innerText), /风味[\s\S]+故事/);
  await page.click('.recipe-profile button');
  assert.equal((await page.$$('.recipe-method li')).length, 4);
  await fit('.bh-start-recipe');
  await page.click('.bh-start-recipe');
  assert.equal(await measure(), prior);
  console.log('✓ Real WebGL pixels, one-step controls, compact recipe navigation and pause');
  const context = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2');
    window.ext = gl.getExtension('WEBGL_lose_context');
    window.ext?.loseContext();
    return !!window.ext;
  });
  if (context) {
    await page.waitForSelector('[data-fallback] .bar-visual svg.bar-art');
    assert.equal(await measure(), prior);
    await wait(120);
    await page.evaluate(() => window.ext.restoreContext());
    await page.waitForSelector('[data-renderer=webgl2]:not([data-fallback])');
    assert.equal(await measure(), prior);
    console.log('✓ Context loss and restoration preserve the dose');
  }
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [768, 1024],
    [568, 320],
    [667, 375],
    [844, 390],
    [1280, 800],
  ]) {
    await page.setViewport({ width, height, isMobile: width < 900, hasTouch: width < 900 });
    await open('mix=whisky-sour');
    await page.waitForSelector('.bar-button');
    await fit('.bar-button');
    await fit('.menu-trigger');
    await page.click('.bh-home-return');
    await page.$eval('.recipe-serve', (img) => img.decode());
    await page.$eval('.recipe-sheet', (el) => { el.scrollTop = el.scrollHeight; });
    await wait(320);
    await fit('.bh-start-recipe');
    await page.keyboard.press('Escape');
    await page.click('.studio-back');
    await page.waitForSelector('.bh-entry-trigger');
    await open('mix=free');
    await page.waitForSelector('.creator-groups');
    await page.click('.ingredient-option');
    await page.click('.creator-groups button:nth-child(2)');
    await page.click('.ingredient-option');
    await fit('.creator-mix-button');
    await page.click('.creator-groups button:nth-child(3)');
    for (const b of await page.$$('.ingredient-option')) await b.click();
    assert.equal((await page.$$('.poured-list button')).length, 5);
    await page.click('[aria-label="清空创作"]');
    assert.equal((await page.$$('.poured-list button')).length, 0);
    console.log('✓ Layout and free mixing ' + width + '×' + height);
  }
  await page.evaluateOnNewDocument(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...other) {
      return type === 'webgl2' ? null : getContext.call(this, type, ...other);
    };
  });
  await open('mix=negroni');
  await page.waitForSelector('.immersive-mixer[data-fallback] svg.bar-art');
  await mixDrink(page);
  assert.equal(await page.$eval('.bar-visual', (el) => el.dataset.garnish), 'true');
  assert.deepEqual(failures, []);
  console.log('✓ Full fallback mix works with WebGL disabled');
} catch (e) {
  console.error(e, failures);
  await page.screenshot({ path: '/tmp/tipsy-studio-failure.png', fullPage: true });
  process.exitCode = 1;
} finally {
  await browser.close();
}
