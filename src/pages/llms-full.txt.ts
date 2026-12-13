// llms-full.txt: every documentation page's text in one file, in sidebar order, with absolute links.
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { flatDocs } from '../data/docs-nav';

export async function GET(context: APIContext) {
  const origin = new URL('/', context.site).href.replace(/\/$/, '');
  const docs = new Map((await getCollection('docs')).map((d) => [d.id, d]));
  const parts = ['# wsrv documentation', '', 'Source: the wsrv repository, synced to this site. The server runs on Linux only.', ''];
  for (const slug of flatDocs().map((d) => d.slug)) {
    const d = docs.get(slug);
    if (!d) continue;
    const body = (d.body ?? '').replace(/^<!--.*?-->\s*/s, '').replace(/\]\(\/(?!\/)/g, `](${origin}/`);
    parts.push(`---`, '', `# ${d.data.title}`, '', `URL: ${origin}/docs/${slug}`, '', body.trim(), '');
  }
  return new Response(parts.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
