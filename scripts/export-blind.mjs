import fs from 'node:fs';
import path from 'node:path';

const html = fs.readFileSync('after-hours-blind.html', 'utf8');
const filename = 'after-hours-blind-v6-a83f.html';
if (Buffer.byteLength(html) >= 512 * 1024) throw new Error('Visual exceeds 512 KiB');
for (const target of [path.resolve('deliverables'), process.env.ORCA_CHAT_SCRATCH_DIR].filter(Boolean)) {
  fs.mkdirSync(target, { recursive:true });
  fs.writeFileSync(path.join(target, filename), html);
  console.log(`Saved ${path.join(target, filename)} (${Buffer.byteLength(html)} bytes)`);
}
