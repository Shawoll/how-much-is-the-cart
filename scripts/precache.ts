/**
 * The last step of `npm run build`: write every file the site ships into
 * dist/sw.js, with a version taken from their contents, so the service worker
 * keeps the whole game for offline play and replaces it when anything changes.
 *
 *   node scripts/precache.ts
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const SW = 'sw.js';
const VERSION_SLOT = "'__VERSION__'";
const FILES_SLOT = '[/* __FILES__ */]';

const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(DIST, join(entry.parentPath, entry.name)).split(sep).join('/'))
  .filter((file) => file !== SW && !file.endsWith('.map') && !file.split('/').some((part) => part.startsWith('.')))
  .sort();

const hash = createHash('sha256');
for (const file of files) hash.update(`${file}\0`).update(readFileSync(join(DIST, file)));
const version = hash.digest('hex').slice(0, 12);

// The page is kept as "./", the address a visit opens, rather than as index.html.
const list = files.map((file) => (file === 'index.html' ? './' : file));

const swPath = join(DIST, SW);
const sw = readFileSync(swPath, 'utf8');
if (!sw.includes(VERSION_SLOT) || !sw.includes(FILES_SLOT)) {
  console.error(`dist/${SW} has no ${VERSION_SLOT} or ${FILES_SLOT} to fill: was it built from public/${SW}?`);
  process.exit(1);
}
writeFileSync(swPath, sw.replace(VERSION_SLOT, JSON.stringify(version)).replace(FILES_SLOT, JSON.stringify(list)));
const kb = Math.round(files.reduce((sum, file) => sum + readFileSync(join(DIST, file)).length, 0) / 1024);
console.log(`dist/${SW}: ${list.length} files (${kb} KB) for offline play, version ${version}`);
