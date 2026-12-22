import fs from 'node:fs';
import path from 'node:path';

const assets = fs.readdirSync('dist/assets');
const js = fs.readFileSync(path.join('dist/assets', assets.find(name => name.endsWith('.js'))), 'utf8');
const css = fs.readFileSync(path.join('dist/assets', assets.find(name => name.endsWith('.css'))), 'utf8');
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="theme-color" content="#f9f7ef"><title>微醺小酒馆 · A Little Tipsy</title><style>${css}</style></head><body><div id="root"></div><script type="module">${js.replaceAll('</script', '<\\/script')}</script></body></html>`;
const filename = 'tipsy-tavern-play-7a31.html';
fs.mkdirSync('deliverables', { recursive: true });
fs.writeFileSync(path.join('deliverables', filename), html);
if (process.env.ORCA_CHAT_SCRATCH_DIR) {
  fs.writeFileSync(path.join(process.env.ORCA_CHAT_SCRATCH_DIR, filename), html);
}
if (Buffer.byteLength(html) >= 512 * 1024) throw new Error('Inline visual exceeds 512 KiB');
console.log(`Exported ${filename} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB)`);
