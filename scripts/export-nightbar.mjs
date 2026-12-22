import fs from 'node:fs';
import path from 'node:path';

const assets = fs.readdirSync('dist-nightbar/assets');
const js = fs.readFileSync(path.join('dist-nightbar/assets', assets.find(name => name.endsWith('.js'))), 'utf8');
const css = fs.readFileSync(path.join('dist-nightbar/assets', assets.find(name => name.endsWith('.css'))), 'utf8');
const filename = 'after-hours-club-v2-291c.html';
const imageNames = ['after-hours-hero.png', 'old-fashioned.jpg', 'dry-martini.jpg'];
const projectDir = path.resolve('deliverables');
const scratchDir = process.env.ORCA_CHAT_SCRATCH_DIR;

for (const target of [projectDir, scratchDir].filter(Boolean)) {
  fs.mkdirSync(target, { recursive: true });
  let script = js;
  for (const name of imageNames) {
    const copyName = `nightbar-v2-${name}`;
    const destination = path.join(target, copyName);
    fs.copyFileSync(path.join('public/images', name), destination);
    // Orca resolves image file URLs that occur inside inline JavaScript.
    const url = target === scratchDir ? `file://${destination}` : `./${copyName}`;
    script = script.replaceAll(`/images/${name}`, url);
  }
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#141512"><title>微醺 · AFTER HOURS CLUB</title><style>${css}</style></head><body><div id="root"></div><script type="module">${script.replaceAll('</script', '<\\/script')}</script></body></html>`;
  if (Buffer.byteLength(html) >= 512 * 1024) throw new Error('Inline visual exceeds 512 KiB');
  fs.writeFileSync(path.join(target, filename), html);
  console.log(`Saved ${path.join(target, filename)} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB)`);
}
