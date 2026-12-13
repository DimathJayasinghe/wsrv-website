// Parses the synced CHANGELOG.md (Keep a Changelog) into releases. No markdown dependency: the changelog only uses
// single-line bullets with bold, inline code and links, which inlineMarkdown() covers and escapes.

export interface ChangelogSection {
  heading: string;
  /** One rendered HTML string per bullet. */
  items: string[];
}
export interface ChangelogRelease {
  version: string;
  date: string | null;
  /** The paragraph under the version head, as HTML; empty when there is none. */
  intro: string;
  sections: ChangelogSection[];
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Bold, inline code and links, with everything else escaped. Code spans are lifted out first so their text is not reformatted. */
export function inlineMarkdown(text: string): string {
  const codes: string[] = [];
  const lifted = text.replace(/`([^`]+)`/g, (_, c: string) => {
    codes.push(`<code>${escapeHtml(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  return escapeHtml(lifted)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)]);
}

export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = [];
  let release: ChangelogRelease | undefined;
  let section: ChangelogSection | undefined;
  for (const line of markdown.split('\n')) {
    const head = /^##\s+\[([^\]]+)\](?:\s+-\s+(\d{4}-\d{2}-\d{2}))?\s*$/.exec(line);
    if (head) {
      release = { version: head[1], date: head[2] ?? null, intro: '', sections: [] };
      releases.push(release);
      section = undefined;
      continue;
    }
    if (!release) continue;
    const sub = /^###\s+(.+?)\s*$/.exec(line);
    if (sub) {
      section = { heading: sub[1], items: [] };
      release.sections.push(section);
      continue;
    }
    const bullet = /^-\s+(.*)$/.exec(line);
    if (bullet && section) {
      section.items.push(inlineMarkdown(bullet[1]));
      continue;
    }
    if (line.trim() && !section && !line.startsWith('<!--')) {
      release.intro += (release.intro ? ' ' : '') + inlineMarkdown(line.trim());
    }
  }
  return releases;
}
