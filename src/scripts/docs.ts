// Docs interactions: sidebar drawer, on-this-page scroll-spy, copy buttons. No framework.

// Sidebar drawer (under 900px)
const docs = document.querySelector<HTMLElement>('[data-docs]');
const menu = docs?.querySelector<HTMLButtonElement>('[data-docs-menu]');
if (docs && menu) {
  const set = (open: boolean) => {
    docs.toggleAttribute('data-docs-open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => set(!docs.hasAttribute('data-docs-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') set(false);
  });
  docs.querySelectorAll('[data-docs-side] a').forEach((a) => a.addEventListener('click', () => set(false)));
}

// Keep the current page visible in a long sidebar
document.querySelector('[data-docs-side] [aria-current="page"]')?.scrollIntoView({ block: 'center' });

// On-this-page scroll-spy
const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-docs-toc] a[href^="#"]')];
if (tocLinks.length && 'IntersectionObserver' in window) {
  const byId = new Map(tocLinks.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const headings = [...byId.keys()].map((id) => document.getElementById(id)).filter((h): h is HTMLElement => !!h);
  const visible = new Set<string>();
  const mark = () => {
    const first = headings.find((h) => visible.has(h.id));
    const current = first ?? [...headings].reverse().find((h) => h.getBoundingClientRect().top < 120);
    tocLinks.forEach((a) => a.removeAttribute('aria-current'));
    if (current) byId.get(current.id)?.setAttribute('aria-current', 'true');
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id));
      mark();
    },
    { rootMargin: '-80px 0px -65% 0px' },
  );
  headings.forEach((h) => io.observe(h));
  mark();
}

// Copy buttons on code blocks
document.querySelectorAll<HTMLElement>('.prose .code').forEach((block) => {
  const pre = block.querySelector('pre');
  if (!pre) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy';
  button.setAttribute('aria-label', 'Copy code');
  button.textContent = 'Copy';
  let timer: number | undefined;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ''));
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Press Ctrl+C';
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => (button.textContent = 'Copy'), 1600);
  });
  block.appendChild(button);
});
