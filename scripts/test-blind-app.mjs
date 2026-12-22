import { cocktails, cocktailStock } from '../src/data.js';
const sweetCount = cocktails.filter(d => d.category === '酸甜').length;
const stocked = ['gin','whisky','rum','lemon','lime','syrup','soda','tonic','mint','ice'];
const available = except => cocktails.filter(d => cocktailStock[d.id].every(i => stocked.includes(i) && i !== except)).length;
import { mixDrink } from './bar-browser.mjs';
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const chromePath = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);
if (!chromePath) throw new Error('Set CHROME_PATH to a local Chrome or Chromium executable.');
const url = process.env.TEST_URL || 'http://127.0.0.1:5173/';
const origin = new URL(url).origin;
const browser = await puppeteer.launch({ executablePath: chromePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
if (/^https?:$/.test(new URL(url).protocol)) await browser.defaultBrowserContext().overridePermissions(origin, ['clipboard-read', 'clipboard-write']);
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
const sleep = (time) => new Promise((resolve) => setTimeout(resolve, time));
const clickText = async (selector, text) => {
  const elements = await page.$$(selector);
  for (const element of elements) {
    if ((await element.evaluate((node) => node.textContent)).includes(text)) { await element.click(); return; }
  }
  throw new Error(`Missing ${selector} with ${text}`);
};
const selectedName = () => page.$eval('.selected .bh-drink-name', (node) => node.textContent);
const checkWidth = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

try {
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.bh-entry-trigger');
  assert.equal(await page.$('.bh-search'), null, 'Search is not on the minimal entrance');
  assert.equal(await page.$('.bh-subnav'), null, 'Secondary navigation is not on the entrance');
  assert.equal(await page.$eval('.bh-evening', (node) => getComputedStyle(node).backgroundColor), 'rgb(241, 242, 238)');
  assert.equal(await page.$eval('.bh-question-mark', (node) => getComputedStyle(node).color), 'rgb(41, 75, 236)');
  assert.ok(await checkWidth());
  await page.screenshot({ path: '/tmp/blind-app-entrance.png' });

  await page.click('.bh-entry-trigger');
  await page.waitForSelector('.bh-card');
  assert.equal(await page.$$eval('.bh-card', (nodes) => nodes.length), 3);
  assert.equal(new Set(await page.$$eval('.bh-drink-name', (nodes) => nodes.map((node) => node.textContent))).size, 3);
  assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.bh-card')));
  await page.keyboard.press('Escape');
  await page.waitForSelector('.bh-entry-trigger');
  assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.bh-entry-trigger')));
  console.log('✓ Minimal entrance, three unique cards, keyboard focus and Escape');

  await page.click('.bh-entry-trigger');
  let cards = await page.$$('.bh-card');
  await cards[1].click();
  await page.waitForSelector('.has-choice .selected');
  const excludedName = await selectedName();
  assert.ok(await page.$$eval('.bh-card', (nodes) => nodes.every((node) => node.disabled)));
  await sleep(780);
  assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.bh-again')));
  await page.click('.bh-again');
  assert.equal(await page.$('.has-choice'), null);
  assert.ok(!(await page.$$eval('.bh-drink-name', (nodes) => nodes.map((node) => node.textContent))).includes(excludedName));
  cards = await page.$$('.bh-card');
  await cards[0].click();
  await page.waitForSelector('.bh-recipe-entry');
  const drinkName = await selectedName();
  await page.screenshot({ path: '/tmp/blind-app-reveal.png' });

  await page.click('.bh-recipe-entry');
  await page.waitForSelector('.bh-recipe-modal');
  assert.equal(await page.$eval('#bh-recipe-title', (node) => node.textContent), drinkName);
  const revealed = cocktails.find(d => d.name === drinkName);
  assert.equal((await page.$$('.bh-recipe-ingredients > div')).length, revealed.ingredients.length);
  await page.$eval('.recipe-serve', (img) => img.decode());
  assert.equal((await page.$$('.recipe-method li')).length, revealed.steps.length);
  assert.equal(await page.$('.recipe-mixer'), null);
  await page.$eval('.bh-recipe-secondary button:last-child', (node) => node.focus());
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.bh-close')));
  await page.keyboard.press('Escape');
  assert.equal(await page.$('.bh-recipe-modal'), null);
  assert.equal(await selectedName(), drinkName);
  assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.bh-recipe-entry')));
  console.log('✓ Renewal excludes the last drink; recipe and modal focus return');

  await page.click('.bh-recipe-entry');
  await clickText('.bh-recipe-secondary button', '分享给朋友');
  await page.waitForSelector('.bh-toast');
  assert.match(await page.$eval('.bh-toast', (node) => node.textContent), /已复制/);
  await clickText('.bh-start-recipe', '互动调酒');
  await page.waitForSelector('.recipe-mixer');
  assert.match(await page.$eval('#recipe-select', (node) => node.selectedOptions[0].textContent), new RegExp(drinkName));
  assert.equal(await page.$('.bh-subnav, .bh-workspace-header, .bh-workspace-footer, .bar-history, .step-rail'), null, 'Unrelated navigation and secondary controls are tucked away');
  assert.equal(await page.$eval('.bar-button', (node) => getComputedStyle(node).backgroundColor), 'rgb(41, 75, 236)');
  await page.waitForSelector('.immersive-mixer[data-renderer="webgl2"], .immersive-mixer[data-fallback]');
  assert.equal(await page.$$eval('.bar-action-row .bar-button', nodes=>nodes.length), 1);
  await mixDrink(page);
  await page.waitForSelector('.completion-panel');
  await clickText('.completion-panel .button', '收藏这一杯');
  const favoriteIds = await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-favorites')));
  assert.equal(favoriteIds.length, 1);
  await clickText('.completion-exit-actions button', '完成，回到今晚');
  await page.waitForSelector('.has-choice .selected');
  assert.equal(await selectedName(), drinkName, 'Finishing returns to the very same revealed card');
  await page.click('.bh-back');
  await page.waitForSelector('.bh-entry-trigger');
  console.log('✓ Shared clipboard, complete blind-pick → recipe → hands-on mix → return path');

  await clickText('.bh-header-tools button', '酒单 / 我的吧台');
  await page.waitForSelector('.bh-search input');
  assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.bh-search input')));
  await page.type('.bh-search input', '金汤力');
  await page.waitForFunction(() => document.querySelectorAll('.bh-drink-row').length === 1);
  assert.match(await page.$eval('.bh-drink-row', (node) => node.textContent), /金汤力/);
  const wasSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-favorites')).includes('gin-tonic'));
  await page.click('.bh-row-favorite');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-favorites')).includes('gin-tonic')), !wasSaved);
  await page.$eval('.bh-search input', (node) => node.select());
  await page.type('.bh-search input', '不存在的酒');
  await page.waitForSelector('.bh-empty');
  await clickText('.bh-empty > button', '清空搜索与筛选');
  await page.waitForFunction(n => document.querySelectorAll('.bh-drink-row').length === n, {}, cocktails.length);
  await clickText('.bh-category-tabs button', '酸甜');
  await page.waitForFunction(n => document.querySelectorAll('.bh-drink-row').length === n, {}, sweetCount);
  await page.select('[aria-label="选择基酒"]', '威士忌');
  await page.waitForFunction(() => document.querySelectorAll('.bh-drink-row').length === 1);
  await page.select('[aria-label="选择喝酒心情"]', '独处时刻');
  await page.waitForSelector('.bh-empty');
  await clickText('.bh-empty > button', '清空搜索与筛选');
  await page.waitForFunction(n => document.querySelectorAll('.bh-drink-row').length === n, {}, cocktails.length);
  await page.click('.bh-drink-open');
  await page.waitForSelector('.bh-recipe-modal');
  await page.click('.bh-close');
  console.log('✓ Search, combined filters, empty-state recovery and favorites');

  await clickText('.bh-subnav button', '我的酒柜');
  await page.waitForSelector('.bh-cabinet-layout');
  assert.equal(await page.$$eval('.bh-ready-list > button', (nodes) => nodes.length), available());
  await clickText('.bh-stock-item', '金酒');
  await page.waitForFunction(n => document.querySelectorAll('.bh-ready-list > button').length === n, {}, available('gin'));
  await clickText('.bh-almost button', '金汤力');
  await page.waitForFunction(n => document.querySelectorAll('.bh-ready-list > button').length === n, {}, available());
  await page.$eval('.bh-stock-list details:nth-child(2) summary', (node) => node.click());
  await clickText('.bh-stock-item', '薄荷叶');
  await page.waitForFunction(n => document.querySelectorAll('.bh-ready-list > button').length === n, {}, available('mint'));
  await clickText('.bh-stock-item', '薄荷叶');
  await page.waitForFunction(n => document.querySelectorAll('.bh-ready-list > button').length === n, {}, available());
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-inventory')).includes('mint')));
  console.log('✓ Live cabinet matching and extra-ingredient disclosure');

  await clickText('.bh-subnav button', '自由创作');
  await page.waitForSelector('.creator-layout');
  await clickText('.ingredient-option', '金酒');
  await clickText('.creator-groups button', '调味');
  await clickText('.ingredient-option', '汤力水');
  assert.equal(await page.$$eval('.poured-list > button', (nodes) => nodes.length), 2);
  await page.click('.creator-mix-button');
  await page.waitForSelector('.creator-result');
  await page.$eval('.creator-result input', (input) => input.select());
  await page.type('.creator-result input', '蓝色星期一');
  await clickText('.creator-result .button', '存进我的灵感');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-creations'))[0].name), '蓝色星期一');
  await clickText('.creator-result .button', '查看我的灵感');
  await page.waitForSelector('.bh-creation-list article');
  assert.match(await page.$eval('.bh-creation-list article', (node) => node.textContent), /蓝色星期一/);
  await page.reload({ waitUntil: 'networkidle0' });
  await clickText('.bh-header-tools button', '酒单 / 我的吧台');
  await clickText('.bh-subnav button', '我的灵感');
  await page.waitForSelector('.bh-creation-list article');
  assert.match(await page.$eval('.bh-creation-list article', (node) => node.textContent), /蓝色星期一/);
  console.log('✓ Free creator and persistent saved recipes');

  await page.click('.bh-workspace-brand');
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.waitForSelector('.bh-entry-trigger');
  assert.ok(await checkWidth(), 'Mobile entrance has no horizontal overflow');
  const titleBounds = await page.$eval('.bh-entry-trigger', (node) => { const rect = node.getBoundingClientRect(); return { left: rect.left, right: rect.right }; });
  assert.ok(titleBounds.left >= 0 && titleBounds.right <= 390);
  await page.screenshot({ path: '/tmp/blind-app-mobile-entrance.png' });
  await page.click('.bh-entry-trigger');
  await page.click('.bh-card');
  await page.waitForSelector('.has-choice .selected');
  assert.ok(await page.$$eval('.bh-card:not(.selected)', (nodes) => nodes.every((node) => getComputedStyle(node).display === 'none')));
  await page.screenshot({ path: '/tmp/blind-app-mobile-reveal.png' });
  await page.click('.bh-recipe-entry');
  await page.waitForSelector('.bh-recipe-modal');
  assert.ok(await checkWidth(), 'Mobile recipe has no horizontal overflow');
  await page.screenshot({ path: '/tmp/blind-app-mobile-recipe.png' });
  await page.click('.bh-start-recipe');
  await page.waitForSelector('.recipe-mixer');
  assert.equal(await page.$eval('.studio-content', (node) => getComputedStyle(node).gridTemplateColumns.split(' ').length), 1);
  assert.ok(await checkWidth(), 'Mobile mixer has no horizontal overflow');
  await sleep(400);
  await page.screenshot({ path: '/tmp/blind-app-mobile-mixer.png', fullPage: true });
  console.log('✓ Narrow-screen entrance, one-card reveal, recipe and mixer');

  const shared = await browser.newPage();
  const sharedUrl = new URL(url);
  sharedUrl.search = '?drink=negroni';
  await shared.goto(sharedUrl.href, { waitUntil: 'networkidle0' });
  assert.equal(await shared.$eval('#bh-recipe-title', (node) => node.textContent), '内格罗尼');
  await shared.close();
  assert.equal(errors.length, 0, `Browser errors: ${errors.join('; ')}`);
  console.log('✓ Shared recipe URL and no browser console errors');
  console.log('All blind-pick browser checks passed. Screenshots: /tmp/blind-app-*.png');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await Promise.race([
    browser.close(),
    new Promise((resolve) => setTimeout(() => { browser.process()?.kill('SIGTERM'); resolve(); }, 5000)),
  ]);
  process.exit(process.exitCode || 0);
}
