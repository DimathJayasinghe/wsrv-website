// Rewrites the relative links of a markdown file from the wsrv repo so they work on the website.
//   - a target that is itself synced becomes its site route (anchor kept)
//   - any other file in the repo becomes a GitHub blob URL, a directory a tree URL, an image a raw URL
//   - external links, autolinks, same-page anchors and mailto are left alone
//   - a target that cannot be resolved is reported as an error and left unchanged (the sync then fails)
// Links inside fenced code blocks and inline code are never touched. No markdown parser is needed:
// the docs use plain inline links.
import path from 'node:path';

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
// ![text](target "title") or [text](target "title"). The target has no spaces or parentheses.
const INLINE_LINK = /(!?)\[(?:[^\[\]\n]|\[[^\]\n]*\])*\]\(([^)\s]+)((?:\s+"[^"\n]*")?)\)/g;
// [label]: target
const REF_DEF = /^(\s{0,3}\[[^\]\n]+\]:\s*)(\S+)/;

/** Replace inline-code spans by spaces of the same length so their contents are never matched. */
function maskInlineCode(line) {
  return line.replace(/(`+)(.+?)\1/g, (m) => ' '.repeat(m.length));
}

/**
 * anchorFixes maps "<repo path>#<anchor>" to the anchor that really exists, for links whose upstream anchor is wrong.
 * @param {string} markdown
 * @param {{
 *   fromPath: string,
 *   routeFor: (repoPath: string) => string | null,
 *   kindOf: (repoPath: string) => 'file' | 'dir' | null,
 *   repoUrl: string,
 *   branch: string,
 *   anchorFixes?: Record<string, string>,
 * }} ctx fromPath is the repo-relative path of the source file, e.g. "docs/GETTING_STARTED.md"
 * @returns {{ markdown: string, errors: { line: number, link: string, reason: string }[] }}
 */
export function rewriteLinks(markdown, ctx) {
  const errors = [];
  const rawBase = ctx.repoUrl.replace('https://github.com/', 'https://raw.githubusercontent.com/');
  const dir = path.posix.dirname(ctx.fromPath);

  /** @returns {string | null} the new target, or null when it should stay as it is */
  function resolve(target, isImage, lineNo) {
    if (target.startsWith('#') || target.startsWith('//') || SCHEME.test(target)) return null;
    const hashAt = target.indexOf('#');
    const withoutAnchor = hashAt === -1 ? target : target.slice(0, hashAt);
    const anchor = hashAt === -1 ? '' : target.slice(hashAt);
    const clean = withoutAnchor.split('?')[0];
    if (clean === '') return null;
    const resolved = path.posix.normalize(path.posix.join(dir, clean)).replace(/\/$/, '');
    if (resolved.startsWith('..') || resolved.startsWith('/')) {
      errors.push({ line: lineNo, link: target, reason: 'leaves the repository' });
      return null;
    }
    const route = ctx.routeFor(resolved);
    const fixed = ctx.anchorFixes?.[resolved + anchor];
    if (route) return route + (fixed ? '#' + fixed : anchor);
    const kind = ctx.kindOf(resolved);
    if (kind === 'dir') return `${ctx.repoUrl}/tree/${ctx.branch}/${resolved}${anchor}`;
    if (kind === 'file') {
      return isImage
        ? `${rawBase}/${ctx.branch}/${resolved}`
        : `${ctx.repoUrl}/blob/${ctx.branch}/${resolved}${anchor}`;
    }
    errors.push({ line: lineNo, link: target, reason: `no such file or directory in the repo: ${resolved}` });
    return null;
  }

  const out = [];
  let fence = null; // the opening fence string while inside a fenced block
  markdown.split('\n').forEach((line, i) => {
    const lineNo = i + 1;
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) fence = null;
      out.push(line);
      return;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      out.push(line);
      return;
    }

    const masked = maskInlineCode(line);
    const edits = []; // { start, end, text } against the original line
    for (const m of masked.matchAll(INLINE_LINK)) {
      const target = m[2];
      const next = resolve(target, m[1] === '!', lineNo);
      if (next === null) continue;
      const targetStart = m.index + m[0].lastIndexOf('(' + target) + 1;
      edits.push({ start: targetStart, end: targetStart + target.length, text: next });
    }
    const ref = REF_DEF.exec(masked);
    if (ref) {
      const next = resolve(ref[2], false, lineNo);
      if (next !== null) edits.push({ start: ref[1].length, end: ref[1].length + ref[2].length, text: next });
    }
    let result = line;
    for (const e of edits.sort((a, b) => b.start - a.start)) {
      result = result.slice(0, e.start) + e.text + result.slice(e.end);
    }
    out.push(result);
  });

  return { markdown: out.join('\n'), errors };
}
