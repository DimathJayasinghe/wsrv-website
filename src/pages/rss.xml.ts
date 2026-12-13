import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { loadPosts } from '../data/load-posts';

export async function GET(context: APIContext) {
  const posts = await loadPosts();
  return rss({
    title: 'wsrv blog',
    description: 'Release notes for every wsrv version, and engineering lessons from building it.',
    site: context.site!,
    trailingSlash: false,
    items: posts.map((p) => ({ title: p.title, description: p.summary, link: p.href, pubDate: new Date(`${p.date}T00:00:00Z`) })),
  });
}
