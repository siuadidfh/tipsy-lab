import fs from 'node:fs';
import path from 'node:path';
import { cocktails } from '../src/data.js';

// Run after `npm run build`. The visual source prototype remains untouched.
const htmlPath = path.resolve('dist/index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
const scriptMatch = html.match(/<script\s+([^>]*?)src="([^"]+)"([^>]*)><\/script>/);
const styleMatch = html.match(/<link\s+[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if (!scriptMatch || !styleMatch) throw new Error('Expected built JavaScript and CSS in dist/index.html');
const inlineFile = (url) => fs.readFileSync(path.join('dist', url.replace(/^\//, '')), 'utf8');
const assets = fs.readdirSync('dist/assets');
let javascript = inlineFile(scriptMatch[2]);
function inlineAsset(name, extension, type) {
  const file = assets.find((it) => it.startsWith(name + '-') && it.endsWith('.' + extension));
  if (!file || !javascript.includes('/assets/' + file)) throw new Error('Missing built asset for ' + name);
  const bytes = fs.readFileSync(path.join('dist/assets', file)).toString('base64');
  javascript = javascript.replaceAll('/assets/' + file, 'data:' + type + ';base64,' + bytes);
}
inlineAsset('bar', 'mp3', 'audio/mpeg');
for (const { id } of cocktails) inlineAsset(id, 'webp', 'image/webp');
javascript = javascript.replace(/<\/script/gi, '<\\/script');
const css = inlineFile(styleMatch[1]);
if (/https?:\/\//.test(css)) throw new Error('Unexpected remote style dependency; inspect the CSS before exporting.');
const favicon = fs.readFileSync('public/favicon.svg').toString('base64');
html = html.replace(scriptMatch[0], () => `<script type="module">${javascript}</script>`);
html = html.replace(styleMatch[0], () => `<style>${css}</style>`);
html = html.replace('/favicon.svg', `data:image/svg+xml;base64,${favicon}`);
html = html.replace('</head>', '  <!-- Full offline version: blind pick → recipe → interactive mixer. All data stays on this device. -->\n</head>');
const filename = 'tipsy-blind-play-a83f.html';
for (const target of [path.resolve('deliverables'), process.env.ORCA_CHAT_SCRATCH_DIR].filter(Boolean)) {
  fs.mkdirSync(target, { recursive: true });
  const destination = path.join(target, filename);
  fs.writeFileSync(destination, html);
  console.log(`Saved ${destination} (${Buffer.byteLength(html)} bytes)`);
}
