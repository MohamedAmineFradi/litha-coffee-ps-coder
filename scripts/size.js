// Print raw and gzipped sizes of the built files (target: core < 10 KB gzipped).
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const dir = 'dist';
for (const file of readdirSync(dir)) {
  const buf = readFileSync(join(dir, file));
  const gz = gzipSync(buf, { level: 9 }).length;
  console.log(`${file.padEnd(24)} ${(buf.length / 1024).toFixed(2).padStart(7)} KB   gzip ${(gz / 1024).toFixed(2).padStart(6)} KB`);
}
