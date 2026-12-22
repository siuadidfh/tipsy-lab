import { cocktails, cocktailStock } from '../src/data.js';
const sweetCount = cocktails.filter(d => d.category === '酸甜').length;
const stocked = ['gin','whisky','rum','lemon','lime','syrup','soda','tonic','mint','ice'];
const available = except => cocktails.filter(d => cocktailStock[d.id].every(i => stocked.includes(i) && i !== except)).length;
import { mixDrink } from './bar-browser.mjs';
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const chromePath = process.env.CHROME_PATH || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(existsSync);
if (!chromePath) throw new Error('Please set CHROME_PATH to your Chrome or Chromium executable.');
const url = process.env.TEST_URL || 'http://127.0.0.1:5173/?app=lab';
const browser = await puppeteer.launch({ executablePath: chromePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
const sleep = (time) => new Promise((resolve) => setTimeout(resolve, time));
const clickText = async (selector, text) => {
  const elements = await page.$$(selector);
  for (const element of elements) {
    if ((await element.evaluate((node) => node.textContent)).includes(text)) {
      await element.click();
      return;
    }
  }
  throw new Error(`Could not find ${selector} containing ${text}`);
};
try {
  await page.setViewport({ width: 1440, height: 1050, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.cocktail-card');
  assert.equal(await page.$$eval('.cocktail-card', (nodes) => nodes.length), cocktails.length, 'Home shows all recipes');
  await page.screenshot({ path: '/tmp/tipsy-lab-desktop.png', fullPage: true });

  await page.type('.global-search input', '金汤力');
  await page.waitForFunction(() => document.querySelectorAll('.cocktail-card').length === 1);
  assert.match(await page.$eval('.cocktail-card', (node) => node.textContent), /金汤力/);
  await page.click('.favorite-button');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-favorites'))), ['gin-tonic']);
  await page.click('.global-search > button');
  await page.waitForFunction(n => document.querySelectorAll('.cocktail-card').length === n, {}, cocktails.length);
  await page.type('.global-search input', '不存在的酒');
  await page.waitForSelector('.empty-state');
  await clickText('.empty-state .button', '清空搜索与筛选');
  await page.waitForFunction(n => document.querySelectorAll('.cocktail-card').length === n, {}, cocktails.length);
  assert.equal(await page.$eval('.global-search input', (node) => node.value), '');
  await clickText('.category-tabs button', '酸甜');
  await page.waitForFunction(n => document.querySelectorAll('.cocktail-card').length === n, {}, sweetCount);
  await clickText('.category-tabs button', '全部');
  console.log('✓ Search, filters, and favorites');

  await clickText('.card-open', '内格罗尼');
  await page.waitForSelector('.recipe-detail');
  assert.match(await page.$eval('.detail-ingredients', (node) => node.textContent), /金巴利/);
  await page.screenshot({ path: '/tmp/tipsy-lab-recipe.png' });
  await clickText('.detail-actions button', '动手调这一杯');
  await page.waitForSelector('.recipe-mixer');
  assert.equal(await page.$eval('#recipe-select', (node) => node.value), 'negroni');
  await mixDrink(page, { mode: 'keyboard' });
  await page.waitForSelector('.completion-panel');
  assert.match(await page.$eval('.completion-panel', (node) => node.textContent), /这一杯/);
  await clickText('.completion-panel .button', '收藏这一杯');
  console.log('✓ Full interactive recipe with keyboard actions');

  await clickText('.segmented-control button', '自由创作');
  await page.waitForSelector('.creator-layout');
  await clickText('.ingredient-option', '金酒');
  await clickText('.creator-groups button', '调味');
  await clickText('.ingredient-option', '汤力水');
  assert.equal(await page.$$eval('.poured-list > button', (nodes) => nodes.length), 2);
  await page.click('.creator-mix-button');
  await page.waitForSelector('.creator-result');
  await page.$eval('.creator-result input', (input) => input.select());
  await page.type('.creator-result input', '测试青金汤力');
  await clickText('.creator-result .button', '存进我的灵感');
  const creations = await page.evaluate(() => JSON.parse(localStorage.getItem('tipsy-creations')));
  assert.equal(creations.length, 1);
  assert.equal(creations[0].name, '测试青金汤力');
  await clickText('.main-nav button', '我的灵感');
  await page.waitForSelector('.creation-card');
  assert.match(await page.$eval('.creation-card', (node) => node.textContent), /测试青金汤力/);
  console.log('✓ Free creator and persistent saved creations');

  await clickText('.main-nav button', '我的酒柜');
  await page.waitForSelector('.cabinet-results');
  assert.equal(await page.$$eval('.ready-drink', (nodes) => nodes.length), available());
  await clickText('.main-nav button', '我的收藏');
  await page.waitForSelector('.cocktail-card');
  assert.equal(await page.$$eval('.cocktail-card', (nodes) => nodes.length), 2);
  await page.reload({ waitUntil: 'networkidle0' });
  await clickText('.main-nav button', '我的灵感');
  await page.waitForSelector('.creation-card');
  console.log('✓ Cabinet matching and persistence after refresh');

  await clickText('.main-nav button', '探索酒单');
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await sleep(300);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'No horizontal overflow on mobile');
  await page.screenshot({ path: '/tmp/tipsy-lab-mobile.png', fullPage: false });
  await page.click('.mobile-menu-button');
  await page.waitForSelector('.sidebar.mobile-open');
  await clickText('.sidebar.mobile-open .main-nav button', '我的收藏');
  await page.waitForSelector('.simple-page');
  assert.equal(await page.$('.mobile-nav-backdrop'), null);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Mobile favorites has no overflow');
  await page.click('.mobile-menu-button');
  await clickText('.sidebar.mobile-open .main-nav button', '调酒实验室');
  await page.waitForSelector('.recipe-mixer');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Mobile mixer has no overflow');
  await page.screenshot({ path: '/tmp/tipsy-lab-mobile-mixer.png', fullPage: true });
  assert.equal(errors.length, 0, `Browser errors: ${errors.join('; ')}`);
  console.log('✓ Mobile layout, navigation, and no browser console errors');
  console.log('All Tipsy Lab browser checks passed. Screenshots are in /tmp/tipsy-lab-*.png');
} finally {
  await browser.close();
}
