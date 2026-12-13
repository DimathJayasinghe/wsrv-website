// Pagefind ships three ready-made search UIs. This site has its own dialog (src/components/Search.astro) and
// uses only pagefind.js, so the unused UI bundles are removed from dist: less to deploy, and their third-party
// translation credits (which contain email addresses) stay out of the site.
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'dist/pagefind';
for (const name of readdirSync(dir)) {
  if (/^pagefind-(component-|modular-)?ui\./.test(name)) {
    rmSync(join(dir, name));
    console.log(`pruned ${name}`);
  }
}
