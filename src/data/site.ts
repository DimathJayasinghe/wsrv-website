// Site-wide constants. Numbers about wsrv live in facts.ts, not here.
export const site = {
  name: 'wsrv',
  tagline: 'A WebSocket server for PHP, with a C++ core',
  description:
    'wsrv holds your WebSocket connections in a small C++ daemon, so your PHP code stays plain PHP. Open source, Apache-2.0. Documentation, guides, benchmarks and evidence.',
  repoUrl: 'https://github.com/DimathJayasinghe/wsrv',
  branch: 'main',
  /** Branch that contributions target (CONTRIBUTING.md). */
  workBranch: 'develop',
  /** Set when a hero clip exists in public/video (ADR 0004). */
  heroVideo: null as null | { webm: string; mp4: string; poster?: string },
} as const;

export const repo = {
  url: site.repoUrl,
  blob: (path: string) => `${site.repoUrl}/blob/${site.branch}/${path}`,
  tree: (path: string) => `${site.repoUrl}/tree/${site.branch}/${path}`,
  edit: (path: string) => `${site.repoUrl}/edit/${site.workBranch}/${path}`,
  issues: `${site.repoUrl}/issues`,
  releases: `${site.repoUrl}/releases`,
  actions: `${site.repoUrl}/actions`,
};

export interface NavLink {
  label: string;
  href: string;
}

export const primaryNav: NavLink[] = [
  { label: 'Docs', href: '/docs' },
  { label: 'Learn', href: '/learn' },
  { label: 'Blog', href: '/blog' },
  { label: 'Benchmarks', href: '/benchmarks' },
  { label: 'Community', href: '/community' },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: 'Product',
    links: [
      { label: 'Why wsrv', href: '/why' },
      { label: 'Get started', href: '/docs/getting-started' },
      { label: 'Benchmarks', href: '/benchmarks' },
      { label: 'Evidence', href: '/evidence' },
      { label: 'Roadmap', href: '/roadmap' },
    ],
  },
  {
    heading: 'Learn',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Lessons', href: '/learn' },
      { label: 'Blog', href: '/blog' },
      { label: 'Changelog', href: '/changelog' },
      { label: 'Resources', href: '/resources' },
    ],
  },
  {
    heading: 'Community',
    links: [
      { label: 'Community', href: '/community' },
      { label: 'Contribute', href: '/contribute' },
      { label: 'Security', href: '/community/security' },
      { label: 'Brand', href: '/brand' },
      { label: 'About', href: '/about' },
    ],
  },
];
