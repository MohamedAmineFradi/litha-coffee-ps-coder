// Print raw and gzipped sizes of the built files and fail if a principal
// bundle reaches the 10,000-byte gzip budget (strictly below 10 kB).
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const LIMIT_BYTES = 10_000;
const CHECKED = ['litha-loader.js', 'litha-loader.umd.cjs'];
const dir = 'dist';

let overBudget = false;
for (const file of readdirSync(dir)) {
  const buf = readFileSync(join(dir, file));
  const gz = gzipSync(buf, { level: 9 }).length;
  const checked = CHECKED.includes(file);
  const over = checked && gz >= LIMIT_BYTES;
  if (over) overBudget = true;
  console.log(
    `${file.padEnd(24)} ${String(buf.length).padStart(6)} B raw   gzip ${String(gz).padStart(5)} B`
    + (checked ? `   (limit ${LIMIT_BYTES} B)${over ? '  OVER BUDGET' : ''}` : ''),
  );
}

if (overBudget) {
  console.error(`\nBundle size check failed: a package bundle reaches ${LIMIT_BYTES} bytes gzipped.`);
  process.exit(1);
}
