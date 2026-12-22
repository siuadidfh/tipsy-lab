import fs from 'node:fs';
import path from 'node:path';

const source = fs.readFileSync('after-hours-minimal.html', 'utf8');
const filename = 'after-hours-minimal-v3-c54a.html';
const imageName = 'after-hours-minimal-v3-photo.png';
for (const target of [path.resolve('deliverables'), process.env.ORCA_CHAT_SCRATCH_DIR].filter(Boolean)) {
  fs.mkdirSync(target, { recursive: true });
  fs.copyFileSync('public/images/after-hours-hero.png', path.join(target, imageName));
  const html = source.replace('/images/after-hours-hero.png', `./${imageName}`);
  fs.writeFileSync(path.join(target, filename), html);
  console.log(`Saved ${path.join(target, filename)} (${Buffer.byteLength(html)} bytes)`);
}
