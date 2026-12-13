// llms.txt (llmstxt.org): a short index of the site for language models, listing every documentation page.
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { docsNav } from '../data/docs-nav';

export async function GET(context: APIContext) {
  const abs = (p: string) => new URL(p, context.site).href;
  const docs = await getCollection('docs');
  const byId = new Map(docs.map((d) => [d.id, d]));
  const lines = [
    '# wsrv',
    '',
    '> wsrv is a WebSocket server for PHP with a C++ core. One small daemon, wsrvd, holds the connections; your PHP code is a normal worker that reacts to events. Open source, Apache-2.0.',
    '',
    'Numbers on this site come from one laptop; read the benchmarks page before quoting any. The server runs on Linux only.',
  ];
  for (const g of docsNav) {
    lines.push('', `## ${g.group}`, '');
    for (const i of g.items) {
      const d = byId.get(i.slug);
      if (d) lines.push(`- [${d.data.title}](${abs(`/docs/${i.slug}`)}): ${d.data.description.replace(/\s+/g, ' ').trim()}`);
    }
  }
  lines.push(
    '',
    '## Optional',
    '',
    `- [Benchmarks](${abs('/benchmarks')}): wsrv against Workerman, Swoole and Laravel Reverb, including where wsrv is slower.`,
    `- [Evidence](${abs('/evidence')}): what was checked, how to check it yourself, and what is not evidenced.`,
    `- [Decision records](${abs('/docs/adr')}): every structural decision with its context.`,
    `- [Lessons](${abs('/learn')}): engineering lessons written while the project was built.`,
    `- [Add wsrv with an AI agent](${abs('/docs/ai-agents')}): a one-shot brief for a coding agent, also as plain text at ${abs('/agent-prompt.txt')}.`,
    `- [Full documentation in one file](${abs('/llms-full.txt')})`,
    '',
  );
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
