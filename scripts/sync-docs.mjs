// Copies the reference documentation of the wsrv repo into this site (ADR 0002).
//   npm run sync                      (WSRV_REPO=/path/to/wsrv if it is not ../socket)
// - titles come from each file's first "# " heading, which is removed from the body
// - relative links are rewritten by rewrite-links.mjs; one it cannot resolve stops the sync
// - output goes to src/content/{docs,adr,lessons,pages}/ and src/data/sync-meta.json, and is committed
// - nothing is written unless every file was read and every link resolved
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rewriteLinks } from './rewrite-links.mjs';

const REPO_URL = 'https://github.com/DimathJayasinghe/wsrv';
const BRANCH = 'main';
const COLLECTIONS = ['docs', 'adr', 'lessons', 'pages'];

export class SyncError extends Error {}

/** Files that become pages. `route` is where a link to the file should point. */
const STATIC_MAP = [
  // docs: Start
  { src: 'docs/GETTING_STARTED.md', collection: 'docs', slug: 'getting-started' },
  { src: 'bindings/php/README.md', collection: 'docs', slug: 'php', title: 'PHP client' },
  { src: 'docs/LARAVEL.md', collection: 'docs', slug: 'laravel' },
  { src: 'docs/LARAVEL_ECHO.md', collection: 'docs', slug: 'laravel-echo' },
  { src: 'clients/js/README.md', collection: 'docs', slug: 'browser-client', title: 'Browser client' },
  // docs: Operate
  { src: 'docs/DEPLOYMENT.md', collection: 'docs', slug: 'deployment' },
  { src: 'docs/OPERATIONS.md', collection: 'docs', slug: 'operations' },
  { src: 'docs/UPGRADING.md', collection: 'docs', slug: 'upgrading' },
  { src: 'docs/RELEASE.md', collection: 'docs', slug: 'release' },
  // docs: Reference
  { src: 'docs/DELIVERY.md', collection: 'docs', slug: 'delivery' },
  { src: 'docs/IPC_PROTOCOL.md', collection: 'docs', slug: 'ipc-protocol' },
  { src: 'docs/BINDINGS.md', collection: 'docs', slug: 'bindings' },
  { src: 'docs/REQUIREMENTS.md', collection: 'docs', slug: 'requirements' },
  { src: 'docs/LIMITS_AUDIT.md', collection: 'docs', slug: 'limits-audit' },
  { src: 'docs/PROTOCOL_EDGE_CASES.md', collection: 'docs', slug: 'edge-cases' },
  { src: 'docs/FRAGMENTATION.md', collection: 'docs', slug: 'fragmentation' },
  { src: 'docs/PERFORMANCE.md', collection: 'docs', slug: 'performance' },
  // docs: Concepts
  { src: 'docs/ARCHITECTURE.md', collection: 'docs', slug: 'architecture' },
  { src: 'docs/SECURITY_DESIGN.md', collection: 'docs', slug: 'security-design' },
  // docs: Internals
  { src: 'docs/CODING_STANDARDS.md', collection: 'docs', slug: 'coding-standards' },
  { src: 'docs/DESIGN_PATTERNS_AND_SOLID.md', collection: 'docs', slug: 'design-patterns' },
  { src: 'docs/TESTING_STRATEGY.md', collection: 'docs', slug: 'testing-strategy' },
  { src: 'docs/BUILD_AND_TOOLING.md', collection: 'docs', slug: 'build-and-tooling' },
  { src: 'docs/PROJECT_PLAN.md', collection: 'docs', slug: 'project-plan' },
  // pages with their own routes
  { src: 'docs/BENCHMARKS.md', collection: 'pages', slug: 'benchmarks', route: '/benchmarks' },
  { src: 'docs/EVIDENCE.md', collection: 'pages', slug: 'evidence', route: '/evidence' },
  { src: 'CONTRIBUTING.md', collection: 'pages', slug: 'contribute', route: '/contribute' },
  { src: 'SECURITY.md', collection: 'pages', slug: 'security', route: '/community/security' },
  { src: 'GOVERNANCE.md', collection: 'pages', slug: 'governance', route: '/community/governance' },
  { src: 'CODE_OF_CONDUCT.md', collection: 'pages', slug: 'conduct', route: '/community/code-of-conduct' },
  { src: 'CHANGELOG.md', collection: 'pages', slug: 'changelog', route: '/changelog' },
  // links to these files go to a site route, but the files themselves are not copied
  { src: 'docs/README.md', routeOnly: true, route: '/docs' },
  { src: 'docs/adr/README.md', routeOnly: true, route: '/docs/adr' },
  { src: 'docs/learning/README.md', routeOnly: true, route: '/learn' },
  { src: 'docs/brand/README.md', routeOnly: true, route: '/brand' },
];

/**
 * Links in the wsrv docs whose anchor does not exist upstream either (the link checker found them).
 * Remove an entry once the wsrv repo fixes the link; the sync stays correct without it.
 */
const ANCHOR_FIXES = {
  'docs/BUILD_AND_TOOLING.md#dependency-policy': '7-dependency-policy', // heading is "## 7. Dependency policy"
};

export function slugForLesson(file) {
  return path.basename(file).replace(/\.md$/, '');
}

/** The static map plus every ADR (except the template) and every lesson found in the repo. */
export function buildMap(repo) {
  const map = [...STATIC_MAP];
  const list = (dir, re) => (fs.existsSync(path.join(repo, dir)) ? fs.readdirSync(path.join(repo, dir)).filter((f) => re.test(f)).sort() : []);
  for (const f of list('docs/adr', /^\d{4}-.+\.md$/)) {
    if (f.startsWith('0000-')) continue;
    map.push({ src: `docs/adr/${f}`, collection: 'adr', slug: f.slice(0, 4), order: Number(f.slice(0, 4)) });
  }
  for (const f of list('docs/learning', /^\d+-.+\.md$/)) {
    map.push({ src: `docs/learning/${f}`, collection: 'lessons', slug: slugForLesson(f), order: Number(f.split('-')[0]) });
  }
  return map;
}

function plain(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<(https?:[^>]+)>/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** First "# " heading outside code fences as plain text; it is removed from the body. */
export function titleFrom(markdown) {
  const lines = markdown.split('\n');
  let fence = null;
  let at = -1;
  for (let i = 0; i < lines.length; i++) {
    const f = /^\s{0,3}(`{3,}|~{3,})/.exec(lines[i]);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
      continue;
    }
    if (f) {
      fence = f[1];
      continue;
    }
    if (/^#\s+\S/.test(lines[i])) {
      at = i;
      break;
    }
  }
  if (at === -1) throw new Error('no # heading found');
  const title = plain(lines[at].replace(/^#\s+/, '').replace(/\s+#+\s*$/, ''));
  const before = lines.slice(0, at);
  const htmlOnly = before.every((l) => l.trim() === '' || /^\s*</.test(l));
  const rest = lines.slice(at + 1);
  const kept = htmlOnly ? rest : [...before, ...rest];
  while (kept.length && kept[0].trim() === '') kept.shift();
  return { title, body: kept.join('\n') };
}

/** First plain paragraph, markdown stripped, at most 200 characters. */
export function descriptionFrom(body) {
  const paragraphs = [];
  let current = [];
  let fence = null;
  const flush = () => {
    if (current.length) paragraphs.push(current);
    current = [];
  };
  for (const line of body.split('\n')) {
    const f = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence[0].length) fence = null;
      continue;
    }
    if (f) {
      flush();
      fence = f[1];
      continue;
    }
    if (line.trim() === '') flush();
    else if (/^\s{0,3}#{1,6}\s/.test(line)) flush(); // a heading ends the paragraph before it and is never part of the next
    else current.push(line);
  }
  flush();
  for (const p of paragraphs) {
    const first = p[0].trimStart();
    if (/^(>|\||#|[-*+]\s|\d+\.\s|<|!\[)/.test(first)) continue;
    const text = plain(p.join(' '));
    if (!text) continue;
    if (text.length <= 200) return text;
    const cut = text.slice(0, 199);
    return cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.]+$/, '') + '…';
  }
  return '';
}

function git(repo, args) {
  try {
    return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

function frontmatter(fields) {
  return ['---', ...Object.entries(fields).map(([k, v]) => `${k}: ${JSON.stringify(v)}`), '---'].join('\n');
}

const routeOf = (e) =>
  e.route ??
  (e.collection === 'docs' ? `/docs/${e.slug}` : e.collection === 'adr' ? `/docs/adr/${e.slug}` : e.collection === 'lessons' ? `/learn/${e.slug}` : null);

/**
 * @param {{ repo: string, siteRoot: string, map?: object[] }} opts
 * @returns {Promise<{ written: number, meta: object }>}
 */
export async function main({ repo, siteRoot, map }) {
  if (!fs.existsSync(repo)) throw new SyncError(`wsrv repo not found at ${repo} (set WSRV_REPO)`);
  const entries = map ?? buildMap(repo);

  const missing = entries.filter((e) => !fs.existsSync(path.join(repo, e.src))).map((e) => e.src);
  if (missing.length) throw new SyncError(`missing in the wsrv repo:\n  ${missing.join('\n  ')}`);

  const routes = new Map(entries.filter((e) => routeOf(e)).map((e) => [e.src, routeOf(e)]));
  const kindOf = (p) => {
    try {
      return fs.statSync(path.join(repo, p)).isDirectory() ? 'dir' : 'file';
    } catch {
      return null;
    }
  };

  const problems = [];
  const outputs = [];
  for (const e of entries) {
    if (e.routeOnly) continue;
    const source = fs.readFileSync(path.join(repo, e.src), 'utf8');
    let parsed;
    try {
      parsed = titleFrom(source);
    } catch (err) {
      problems.push(`${e.src}: ${err.message}`);
      continue;
    }
    const { markdown, errors } = rewriteLinks(parsed.body, {
      fromPath: e.src,
      routeFor: (p) => routes.get(p) ?? null,
      kindOf,
      repoUrl: REPO_URL,
      branch: BRANCH,
      anchorFixes: ANCHOR_FIXES,
    });
    for (const err of errors) problems.push(`${e.src}:${err.line}: ${err.link} (${err.reason})`);
    const fields = {
      title: e.title ?? parsed.title,
      description: e.description ?? descriptionFrom(markdown),
      source: e.src,
    };
    if (e.order !== undefined) fields.order = e.order;
    const text = `${frontmatter(fields)}\n<!-- generated by scripts/sync-docs.mjs from ${e.src}; edit the wsrv repo and run npm run sync -->\n\n${markdown.trimEnd()}\n`;
    outputs.push({ entry: e, text });
  }
  if (problems.length) throw new SyncError(`cannot sync:\n  ${problems.join('\n  ')}`);

  const content = path.join(siteRoot, 'src', 'content');
  for (const c of COLLECTIONS) fs.rmSync(path.join(content, c), { recursive: true, force: true });
  for (const { entry, text } of outputs) {
    const file = path.join(content, entry.collection, `${entry.slug}.md`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }

  const count = (c) => outputs.filter((o) => o.entry.collection === c).length;
  const authors = git(repo, ['log', '--format=%aE']);
  const lessonDates = {};
  for (const { entry } of outputs.filter((o) => o.entry.collection === 'lessons')) {
    const dates = git(repo, ['log', '--diff-filter=A', '--format=%as', '--', entry.src]);
    const earliest = dates ? dates.split('\n').filter(Boolean).pop() : null;
    if (earliest) lessonDates[entry.slug] = earliest;
  }
  const meta = {
    commit: git(repo, ['rev-parse', 'HEAD']) ?? 'unknown',
    tag: git(repo, ['describe', '--tags', '--exact-match', 'HEAD']),
    branch: git(repo, ['rev-parse', '--abbrev-ref', 'HEAD']),
    syncedAt: new Date().toISOString(),
    counts: {
      lessons: count('lessons'),
      adrs: count('adr'),
      docs: count('docs'),
      commits: Number(git(repo, ['rev-list', '--count', 'HEAD']) ?? 0),
      authors: authors ? new Set(authors.split('\n').filter(Boolean).map((a) => a.toLowerCase())).size : 0,
    },
    lessonDates,
  };
  fs.mkdirSync(path.join(siteRoot, 'src', 'data'), { recursive: true });
  fs.writeFileSync(path.join(siteRoot, 'src', 'data', 'sync-meta.json'), JSON.stringify(meta, null, 2) + '\n');
  return { written: outputs.length, meta };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const repo = path.resolve(process.env.WSRV_REPO ?? path.join(siteRoot, '..', 'socket'));
  try {
    const { written, meta } = await main({ repo, siteRoot });
    console.log(`synced ${written} files from ${repo}`);
    console.log(`  commit ${meta.commit.slice(0, 7)}, tag ${meta.tag ?? '(none)'}`);
    console.log(`  ${meta.counts.docs} docs, ${meta.counts.adrs} ADRs, ${meta.counts.lessons} lessons, ${meta.counts.commits} commits`);
    if (!meta.tag) console.warn('warning: the wsrv checkout is not on a release tag; unreleased docs may be included');
  } catch (err) {
    if (err instanceof SyncError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
}
