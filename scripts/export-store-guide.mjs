// Render a single phone-width index with the same measures and finished glasses as the web app.
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { storeDrinks } from '../src/menu/store.js';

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
try {
  const page = await browser.newPage();
  const path = fileURLToPath(new URL('../deliverables/tipsy-store-guide.png', import.meta.url));
  mkdirSync(new URL('../deliverables/', import.meta.url), { recursive: true });
  const sections = [['啤酒'], ['预调酒'], ['梅酒'], ['烧酒'], ['葡萄酒'], ['米酒', '清酒', '果酒']];
  const groups = sections.map((names) => ({
    title: names.join('、'),
    rows: storeDrinks.filter((d) => names.includes(d.base)),
  }));
  const ordered = groups.flatMap((g) => g.rows);
  assert.equal(new Set(ordered.map((d) => d.id)).size, storeDrinks.length);
  const row = (drink) => {
    const [a, b] = drink.ingredients;
    const image = readFileSync(new URL('../src/studio/serves/' + drink.id + '.webp', import.meta.url)).toString(
      'base64',
    );
    return (
      '<article><img src="data:image/webp;base64,' +
      image +
      '"><div><h3>' +
      drink.name +
      '<span>' +
      a.parts +
      ' ∶ ' +
      b.parts +
      '</span></h3><p>' +
      a.name +
      ' ' +
      a.amount +
      '<i>＋</i>' +
      b.name +
      ' ' +
      b.amount +
      '</p></div></article>'
    );
  };
  await page.setViewport({ width: 414, height: 800, deviceScaleFactor: 3 });
  await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
  <style>
  *{box-sizing:border-box;margin:0}
  body{--blue:#294bec;--line:#dce0de;background:#fafbf9;color:#1e2421;font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
  header{padding:24px 24px 20px;background:#f0f2ed}
  .brand,h1,h2,h3{display:flex;justify-content:space-between;align-items:baseline}
  .brand{font-size:11px;letter-spacing:1px;align-items:center;color:#49514b}
  .brand strong{font-size:16px;color:#20221f;font-weight:750;letter-spacing:-.6px}
  .brand small{margin-left:10px;letter-spacing:1.7px;color:#5d6561;font-size:9px}
  h1{font-weight:650;font-size:38px;letter-spacing:-1.8px;margin:15px 0 7px;line-height:1.45}
  h1 span{color:var(--blue);letter-spacing:0;font-size:16px;font-weight:540}
  header p{font-size:13px;line-height:1.8;color:#414943}
  main{padding:0 24px 20px}
  section{padding-top:23px}
  h2{color:var(--blue);font-size:17px;letter-spacing:.3px;padding-bottom:8px;border-bottom:1.5px solid var(--blue)}
  h2 span{font-size:11px;font-weight:500;letter-spacing:1px}
  article{display:grid;align-items:center;gap:13px;grid-template-columns:52px 1fr;padding:9px 0;border-bottom:1px solid var(--line)}
  article img{width:52px;height:52px;display:block;border-radius:6px;}
  h3{font-weight:620;letter-spacing:-.4px;font-size:17px;line-height:1.45;margin-bottom:4px;}
  h3 span{font-size:16px;color:var(--blue);font-weight:550;font-variant-numeric:tabular-nums;letter-spacing:0}
  article p{font-size:12.5px;color:#424a46;white-space:nowrap}
  i{font-style:normal;margin-inline:6px;color:#636c67}
  footer{font-size:12px;background:#f0f2ed;padding:16px 24px;color:#505955;line-height:1.85}
  footer b{display:block;font-weight:520;color:#1e2421}
  </style>
  <header>
    <div class="brand"><div><strong>微醺</strong><small>AFTER HOURS</small></div>每杯约 1 分钟</div>
    <h1>便利店快调<span>${ordered.length} 款</span></h1>
    <p>每杯备一个食用冰杯，从左到右按比例倒入。<br>比如 1 ∶ 2 就是第一种倒 1 份，第二种倒 2 份。<br>杯子小就同比例少倒。含气泡的沿杯壁慢倒，别摇晃。</p>
  </header>
  <main>${groups.map((g) => '<section><h2>' + g.title + '<span>' + g.rows.length + ' 款</span></h2>' + g.rows.map(row).join('') + '</section>').join('')}</main>
  <footer>柠檬汽水可用雪碧或七喜。苏打水选无糖、有气泡的。<br>饮品度数以包装为准，门店供货会有差异。<b>18+　·　理性饮酒　·　酒后不开车</b></footer></html>`);
  const ok = await page.evaluate(async () => {
    await Promise.all([...document.images].map((el) => el.decode()));
    await document.fonts.ready;
    return (
      document.documentElement.scrollWidth === innerWidth &&
      [...document.querySelectorAll('article p')].every(
        (el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth - 23,
      )
    );
  });
  assert.ok(ok, 'One or more shopping rows are too wide');
  await page.screenshot({ path, fullPage: true });
  console.log('Saved', path, ordered.length, 'recipes');
} finally {
  await browser.close();
}
