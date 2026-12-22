import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { cocktails, cocktailStock, inventoryItems } from '../src/data.js';
import { filterDrinks, clearFilters } from '../src/menu/filters.js';
import { mixDrink } from './bar-browser.mjs';

const root = process.env.TEST_URL || 'http://127.0.0.1:5173/';
const store = cocktails.filter((drink) => drink.store);
const ids = (items) => items.map((item) => item.id);
assert.equal(cocktails.length, 45);
assert.equal(store.length, 24);
assert.equal(new Set(ids(cocktails)).size, cocktails.length);
assert.equal(new Set(ids(inventoryItems)).size, inventoryItems.length);
assert.equal(new Set(store.map((drink) => ids(drink.ingredients).sort().join('/'))).size, store.length);
for (const drink of cocktails) {
  assert.ok(
    cocktailStock[drink.id].every((id) => inventoryItems.some((i) => i.id === id)),
    drink.name,
  );
  assert.ok(drink.abv > 0 && drink.abv < 50);
  if (!drink.store) continue;
  const [a, b, ice] = drink.ingredients;
  assert.equal(drink.ingredients.length, 3);
  assert.equal(ice.id, 'ice');
  assert.equal(drink.time, 1);
  assert.equal(drink.steps.length, 3);
  assert.equal([a, b].filter((i) => i.strength > 0).length, 1);
  assert.equal(a.value * b.parts, b.value * a.parts);
  assert.equal(
    drink.abv,
    Math.round((10 * (a.value * a.strength + b.value * b.strength)) / (a.value + b.value)) / 10,
  );
  assert.deepEqual(cocktailStock[drink.id], [a.id, b.id, ice.id]);
  assert.deepEqual(ids(filterDrinks(store, { ...clearFilters, search: b.name + ' + ' + a.name })), [drink.id]);
}
console.log('✓ Unique two-drink shopping lists, order-independent search, ratios, strengths and cabinet IDs');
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
const errors = [];
const page = await browser.newPage();
page.setDefaultTimeout(6000);
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('requestfailed', (req) => {
  if (!req.failure()?.errorText.includes('ABORTED')) errors.push(req.url().slice(0, 120));
});
if (root.startsWith('file:'))
  page.on('request', (req) => {
    if (req.url().startsWith('http')) errors.push(req.url());
  });
const visit = async (search) => {
  const url = new URL(root);
  url.search = search;
  await page.goto(url.href);
};
const mobile = (width, height) => page.setViewport({ width, height, hasTouch: true, isMobile: true });
const count = (expected) =>
  page.waitForFunction((n) => document.querySelectorAll('.bh-drink-row').length === n, {}, expected);
const get = (sel) => page.$eval(sel, (e) => e.textContent);
const tapText = (sel, text) =>
  page.$$eval(
    sel,
    (els, t) => {
      const el = els.find((e) => e.textContent.includes(t));
      if (!el) throw Error('Missing ' + t);
      el.click();
    },
    text,
  );
try {
  await mobile(390, 844);
  await visit('');
  await page.tap('.bh-store-shortcut');
  await count(24);
  assert.equal(await get('.bh-page-intro h1'), '便利店快调');
  assert.deepEqual(
    await page.$$eval('.bh-drink-row', (els) => els.map((el) => el.dataset.drinkId)),
    ids(store),
  );
  // Exercise the lazy images below the fold before asserting naturalWidth.
  for (let index = 0; index < store.length; index += 4) {
    await page.$$eval('.menu-photo', (images, i) => images[i].scrollIntoView({ block: 'center' }), index);
    await page.waitForFunction(
      (i) => document.querySelectorAll('.menu-photo')[i]?.naturalWidth === 896,
      {},
      index,
    );
  }
  await page.$eval('.bh-drink-row:last-child', (n) => n.scrollIntoView());
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.menu-photo')].every((i) => i.complete && i.naturalWidth),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  assert.ok(await page.$$eval('.menu-photo', (imgs) => imgs.every((i) => i.naturalWidth === 896)));
  assert.equal(await page.$('canvas'), null);
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [568, 320],
    [768, 1024],
    [860, 720],
    [1120, 850],
    [1440, 900],
  ]) {
    await mobile(width, height);
    const fits = await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth + 1 &&
        [...document.querySelectorAll('.bh-drink-open,.bh-row-name,.bh-category-tabs,.bh-page-intro')].every(
          (el) => el.clientWidth + 1 >= el.scrollWidth,
        ),
    );
    assert.ok(fits, 'Menu width ' + width);
  }
  await mobile(390, 844);
  console.log('✓ All thumbnails and menu layouts between 320 and 1440 pixels');
  for (const [query, expected] of [
    ['啤酒＋雪碧', ['lemon-shandy']],
    ['白桃 RIO 乌龙', ['peach-oolong']],
    ['养乐多', ['cultured-soju']],
    ['烏龍不存在', []],
  ]) {
    await page.type('.bh-search input', query);
    await count(expected.length);
    assert.deepEqual(
      await page.$$eval('.bh-drink-row', (els) => els.map((el) => el.dataset.drinkId)),
      expected,
    );
    await page.tap('[aria-label="清空搜索"]');
    await count(24);
  }
  await page.tap('.menu-refine');
  await page.select('[aria-label="选择基酒"]', '啤酒');
  await count(4);
  await page.tap('.menu-reset');
  await count(24);
  await page.tap('.menu-refine');
  await page.tap('[aria-label="收藏白桃乌龙"]');
  await page.waitForSelector('[aria-label="取消收藏白桃乌龙"]');
  await tapText('.bh-subnav button', '我的收藏');
  await count(1);
  assert.match(await get('.bh-drink-row'), /无糖乌龙茶 ＋ 白桃味预调酒/);
  await tapText('.bh-subnav button', '找一杯');
  await count(24);
  await page.$eval('.bh-drink-row:last-child', (n) => n.scrollIntoView({ block: 'center' }));
  await page.waitForFunction(() => window.scrollY > 500);
  const scroll = await page.evaluate(() => window.scrollY);
  await page.tap('[aria-label="查看乌龙啤酒配方"]');
  await page.waitForSelector('.recipe-save:enabled');
  assert.deepEqual(await page.$$eval('.recipe-parts', (els) => els.map((el) => el.textContent)), [
    '1 份',
    '2 份',
  ]);
  assert.equal(await page.$('.immersive-mixer'), null);
  await page.tap('.bh-start-recipe');
  await page.waitForSelector('[data-step-kind="cup"]');
  assert.equal(await page.$$eval('#recipe-select option', (els) => els.length), 45);
  assert.deepEqual(await mixDrink(page, { mode: 'touch' }), ['cup', 'pour', 'fizz']);
  assert.match(await get('.completion-panel'), /回到酒单/);
  await page.tap('.completion-panel .bar-button');
  await count(24);
  assert.ok(Math.abs((await page.evaluate(() => window.scrollY)) - scroll) < 3, 'return to same list position');
  console.log(
    '✓ Mobile filters, aliases, saved recipes, no game required and touch mixing back to the same list',
  );
  await visit('menu=all');
  await count(45);
  await tapText('.bh-category-tabs button', '便利店');
  await count(24);
  await tapText('.bh-subnav button', '我的酒柜');
  await page.waitForSelector('.bh-stock-list');
  assert.equal((await page.$$('.bh-stock-item')).length, inventoryItems.length);
  await tapText('.bh-stock-item', '白桃味预调酒');
  await tapText('.bh-stock-list summary', '便利店饮料');
  await tapText('.bh-stock-item', '无糖乌龙茶');
  await page.waitForFunction(() => document.querySelector('.bh-ready-list').textContent.includes('白桃乌龙'));
  await tapText('.bh-ready-list button', '白桃乌龙');
  assert.equal(await get('#bh-recipe-title'), '白桃乌龙');
  await page.tap('.bh-close');
  await visit('menu=store');
  await count(24);
  assert.equal((await page.$$('button[aria-label="取消收藏白桃乌龙"]')).length, 1);
  await tapText('.bh-subnav button', '自由创作');
  await page.waitForSelector('.creator-groups');
  await tapText('.creator-groups button', '便利店');
  const mixer = '[aria-label="便利店饮料"]',
    liquor = '[aria-label="便利店酒款"]';
  for (const drink of store) {
    const [a, b] = drink.ingredients;
    const [mix, bottle] = a.base ? [b, a] : [a, b];
    await page.select(mixer, mix.id);
    await page.select(liquor, bottle.id);
    assert.deepEqual(await page.$$eval('.cup-pour select', (els) => els.map((el) => el.value)), [
      mix.id,
      String(mix.value),
      bottle.id,
      String(bottle.value),
    ]);
  }
  await page.select(mixer, 'oolong');
  await page.select(liquor, 'peachCan');
  await page.tap('.cup-pour:first-child button');
  await page.tap('.cup-pour:last-child button');
  assert.match(await get('.creator-summary'), /180.*约 2%/);
  assert.ok(await page.$$eval('.cup-pour button', (els) => els.every((el) => el.disabled)));
  await page.select('[aria-label="饮料用量"]', '30');
  await page.tap('.cup-pour:first-child button');
  assert.match(await get('.creator-summary'), /210.*约 1.7%/);
  await page.tap('.creator-mix-button');
  await page.waitForSelector('.creator-result');
  await page.tap('.save-creation button:first-child');
  const made = await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-creations'))[0]);
  assert.equal(made.abv, 1.7);
  assert.deepEqual(
    made.pours.map((p) => p.amount),
    [60, 120, 30],
  );
  assert.deepEqual(errors, []);
  console.log(
    '✓ Matching cabinet, direct links, 24 automatic measure pairs, adjusted drink and saved creation',
  );
} catch (error) {
  await page.screenshot({ path: '/tmp/tipsy-menu-failure.png' });
  console.error(errors);
  throw error;
} finally {
  await browser.close();
}
