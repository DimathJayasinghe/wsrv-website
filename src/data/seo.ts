// Small SEO helpers: breadcrumb trails and safe JSON-LD serialisation.

export interface Crumb {
  name: string;
  /** Absent on the last crumb, the page itself. */
  path?: string;
}

/** Routes that can appear as a parent in a trail. */
const parents: Record<string, string> = {
  '/docs': 'Docs',
  '/docs/adr': 'Decision records',
  '/learn': 'Lessons',
  '/blog': 'Blog',
  '/community': 'Community',
};

export function breadcrumbs(path: string, title: string): Crumb[] {
  const parts = path.split('/').filter(Boolean);
  const trail: Crumb[] = [{ name: 'Home', path: '/' }];
  for (let i = 1; i < parts.length; i++) {
    const prefix = `/${parts.slice(0, i).join('/')}`;
    if (parents[prefix]) trail.push({ name: parents[prefix], path: prefix });
  }
  trail.push({ name: title });
  return trail;
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so nothing can close the tag. */
export const jsonLdScript = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');
