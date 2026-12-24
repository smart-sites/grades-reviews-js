// Copies core/widget.ts into every package that builds on it, so each published package has no dependencies.
// `node scripts/sync-core.mjs` writes the copies; `--check` fails when a copy is out of date (run in CI).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'core/widget.ts'), 'utf8');
const banner = '// Copied from core/widget.ts by scripts/sync-core.mjs. Edit the original, then run `npm run sync`.\n';
const targets = ['react', 'vue', 'svelte', 'hexo', 'directus', 'sanity', 'payload', 'docsify'].map((name) =>
  name === 'svelte' ? `packages/${name}/src/lib/widget.ts` : `packages/${name}/src/widget.ts`,
);

const check = process.argv.includes('--check');
let stale = 0;

for (const target of targets) {
  const path = join(root, target);
  const wanted = banner + source;

  if (check) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== wanted) {
      console.error(`out of date: ${target}`);
      stale++;
    }
  } else {
    writeFileSync(path, wanted);
    console.log(`wrote ${target}`);
  }
}

if (stale) process.exit(1);
