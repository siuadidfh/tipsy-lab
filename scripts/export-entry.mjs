import fs from 'node:fs';
import path from 'node:path';

const source = fs.readFileSync('after-hours-entry.html', 'utf8');
const filename = 'after-hours-entry-v4-e18b.html';
const imageName = 'after-hours-entry-v4-photo.png';
for (const target of [path.resolve('deliverables'), process.env.ORCA_CHAT_SCRATCH_DIR].filter(Boolean)) {
  fs.mkdirSync(target, { recursive: true });
  fs.copyFileSync('public/images/after-hours-hero.png', path.join(target, imageName));
  const html = source.replace('/images/after-hours-hero.png', `./${imageName}`);
  fs.writeFileSync(path.join(target, filename), html);
  console.log(`Saved ${path.join(target, filename)} (${Buffer.byteLength(html)} bytes)`);
}
