// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { rehypeWrapTables, rehypeWrapCode, rehypeNameEmptyHeaders } from './scripts/rehype-docs.mjs';

// The real domain is chosen at deploy time (docs/DEPLOYMENT.md). Until then a placeholder keeps
// canonical URLs and the sitemap well formed.
const site = process.env.SITE_URL ?? 'https://wsrv.example';

export default defineConfig({
  site,
  trailingSlash: 'never',
  // Inline all CSS: the site's whole stylesheet is about 7 KB gzip, and a linked file would block first paint (docs/PERFORMANCE.md).
  build: { format: 'file', inlineStylesheets: 'always' },
  compressHTML: true,
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { theme: 'github-dark-default', wrap: false },
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: 'append', properties: { class: 'anchor', ariaLabel: 'Link to this section' }, content: [] }],
      rehypeNameEmptyHeaders,
      rehypeWrapTables,
      rehypeWrapCode,
    ],
  },
});
