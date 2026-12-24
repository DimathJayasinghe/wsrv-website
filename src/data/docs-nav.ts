// The order and grouping of the docs sidebar. Titles come from each doc's own first heading
// (synced), so this file holds only slugs and the occasional shorter sidebar label.
// Synced ADRs are not listed here: they have their own index at /docs/adr.
export type DocsGroup = 'Start' | 'Operate' | 'Reference' | 'Concepts' | 'Internals';

export interface DocsNavItem {
  slug: string;
  /** Shorter label for the sidebar when the page title is long. */
  label?: string;
}

export const docsNav: { group: DocsGroup; blurb: string; items: DocsNavItem[] }[] = [
  {
    group: 'Start',
    blurb: 'Run it, then use it from PHP, Laravel or a browser.',
    items: [
      { slug: 'getting-started', label: 'Getting started' },
      { slug: 'php', label: 'PHP client' },
      { slug: 'laravel', label: 'Laravel' },
      { slug: 'laravel-echo', label: 'Laravel Echo' },
      { slug: 'browser-client', label: 'Browser client' },
    ],
  },
  {
    group: 'Operate',
    blurb: 'Deploy, configure, monitor and upgrade it.',
    items: [
      { slug: 'deployment', label: 'Deployment' },
      { slug: 'operations', label: 'Operations' },
      { slug: 'upgrading', label: 'Upgrading' },
      { slug: 'release', label: 'Release record' },
    ],
  },
  {
    group: 'Reference',
    blurb: 'Protocols, limits and the exact rules.',
    items: [
      { slug: 'delivery', label: 'Delivery guarantees' },
      { slug: 'ipc-protocol', label: 'IPC protocol' },
      { slug: 'bindings', label: 'Bindings and the C ABI' },
      { slug: 'requirements', label: 'Requirements' },
      { slug: 'limits-audit', label: 'Limits audit' },
      { slug: 'edge-cases', label: 'Protocol edge cases' },
      { slug: 'fragmentation', label: 'Fragmentation' },
      { slug: 'performance', label: 'Performance' },
    ],
  },
  {
    group: 'Concepts',
    blurb: 'How it is built and why it is safe.',
    items: [
      { slug: 'architecture', label: 'Architecture' },
      { slug: 'security-design', label: 'Security design' },
    ],
  },
  {
    group: 'Internals',
    blurb: 'For people changing the code.',
    items: [
      { slug: 'coding-standards', label: 'Coding standards' },
      { slug: 'design-patterns', label: 'Design patterns and SOLID' },
      { slug: 'testing-strategy', label: 'Testing strategy' },
      { slug: 'build-and-tooling', label: 'Build and tooling' },
      { slug: 'project-plan', label: 'Project plan' },
    ],
  },
];

export function flatDocs(): { slug: string; group: DocsGroup; label?: string }[] {
  return docsNav.flatMap((g) => g.items.map((i) => ({ slug: i.slug, group: g.group, label: i.label })));
}

export function neighbours(slug: string): { prev?: string; next?: string } {
  const flat = flatDocs();
  const i = flat.findIndex((d) => d.slug === slug);
  if (i === -1) return { prev: undefined, next: undefined };
  return { prev: flat[i - 1]?.slug, next: flat[i + 1]?.slug };
}
