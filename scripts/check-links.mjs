// Link checker for the built site: every internal <a href> must reach a page or file in dist, and every #fragment
// must match an id on its target page. External, mailto, tel and /pagefind/ links are not checked.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const decodeEntities = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function checkLinks(distDir) {
  const root = path.resolve(distDir);
  const pages = new Map(); // route -> file
  for (const file of walk(root)) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    if (rel.startsWith('pagefind/') || !rel.endsWith('.html')) continue;
    const route = '/' + rel.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
    pages.set(route.length > 1 ? route.replace(/\/$/, '') : '/', file);
  }
  const idsCache = new Map();
  const idsOf = (file) => {
    if (!idsCache.has(file)) {
      const html = fs.readFileSync(file, 'utf8');
      idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => decodeEntities(m[1]))));
    }
    return idsCache.get(file);
  };

  const broken = [];
  for (const [route, file] of pages) {
    const html = fs.readFileSync(file, 'utf8').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ''); // links written inside scripts are templates, not links
    for (const m of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      const href = decodeEntities(m[1]).trim();
      if (!href || href === '#' || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href) || href.startsWith('/pagefind/')) continue;
      const [target, fragment] = href.split('#');
      const pathname = target.split('?')[0];
      let targetFile;
      if (pathname === '') targetFile = file;
      else {
        const clean = (pathname.startsWith('/') ? pathname : new URL(pathname, 'http://x' + route + '/').pathname).replace(/(.)\/$/, '$1');
        targetFile = pages.get(clean);
        if (!targetFile) {
          const asset = path.join(root, clean);
          if (asset.startsWith(root) && fs.existsSync(asset) && fs.statSync(asset).isFile()) targetFile = asset;
        }
        if (!targetFile) {
          broken.push({ page: route, href, reason: 'missing-page' });
          continue;
        }
      }
      if (fragment && fragment !== 'top' && targetFile.endsWith('.html') && !idsOf(targetFile).has(decodeURIComponent(fragment))) {
        broken.push({ page: route, href, reason: 'missing-anchor' });
      }
    }
  }
  return { broken };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = process.argv[2] ?? 'dist';
  const { broken } = checkLinks(dist);
  if (broken.length) {
    console.error(`${broken.length} broken link${broken.length === 1 ? '' : 's'}:`);
    for (const b of broken) console.error(`  ${b.page}  ->  ${b.href}  (${b.reason})`);
    process.exit(1);
  }
  console.log('links ok');
}
