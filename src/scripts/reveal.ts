// Scroll reveals for the landing page. Each section gets its own entrance (see RULES): headings rise word by word out of a
// mask, cards and notes cascade, the flow diagram lights up in the order a message travels. Everything animates opacity and
// the individual `translate` / `scale` properties only, so it runs on the compositor and never fights the parallax transforms.
// Rules it keeps: only elements that start below the fold are hidden (nothing flashes at load), only when JavaScript runs and
// motion is allowed, and the hiding attribute is removed again once an element has arrived.
import { belowFold, groupDelays } from './reveal-math';

type Kind = 'rise' | 'scale' | 'words';
interface Rule {
  sel: string;
  kind?: Kind;
  /** ms between siblings that enter together */
  step?: number;
  /** ms before the first one */
  delay?: number;
  /** distance to travel, px */
  y?: number;
}

const RULES: Rule[] = [
  // every section opens the same way: eyebrow, heading word by word, then the lede
  { sel: 'main .eyebrow' },
  { sel: 'main .section-h, #flow-title', kind: 'words', delay: 90 },
  { sel: '.flow__lede, .cmp__lede, .qs__lede, .ag__lede, .os__lede', delay: 300 },

  // thesis: the sentence lights up with the scroll (landing.ts); the evidence rises under it one figure at a time
  { sel: '.thesis__src' },
  { sel: '.thesis__stats > li', step: 110, y: 22 },

  // how it fits: nodes and links appear in the order a message travels, browser to daemon to worker, then the publisher
  { sel: '.flow__grid > .node, .flow__grid > .link', step: 130, delay: 200, y: 14 },
  { sel: '.flow__notes > li', step: 80, y: 18 },

  // benchmarks: the table, then the honest note under it
  { sel: '.table-wrap', delay: 180 },
  { sel: '.cmp__note' },

  // quickstart: the tab switch scales in
  { sel: '.qs__tabs', kind: 'scale', delay: 340 },

  // agents: copy column cascades, the contents card settles and its rows fill in
  { sel: '.ag__cta, .ag__alt, .ag__one', step: 90, delay: 380, y: 20 },
  { sel: '.ag__card', kind: 'scale', delay: 160 },
  { sel: '.ag__card li', step: 45, delay: 320, y: 10 },

  // features: a grid that cascades in reading order
  { sel: '.feat__grid > li', step: 70, delay: 180 },

  // open source: the card scales up, its three tasks follow, then the buttons
  { sel: '.os__card', kind: 'scale' },
  { sel: '.os__items > li', step: 90, delay: 260, y: 20 },
  { sel: '.os__cta', delay: 520, y: 16 },
];

const SETTLE_MS = 2000; // longer than the slowest transition plus its delay: then the element goes back to plain CSS

/** Wrap each word of an element's text in a clipping mask, keeping nested elements (the serif accents) and the spaces. */
function splitWords(root: HTMLElement): void {
  let i = 0;
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        for (const part of (child.textContent ?? '').split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) {
            frag.append(part);
            continue;
          }
          const mask = document.createElement('span');
          mask.className = 'rw';
          const inner = document.createElement('span');
          inner.className = 'rw__i';
          inner.style.setProperty('--i', String(i++));
          inner.textContent = part;
          mask.append(inner);
          frag.append(mask);
        }
        node.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    }
  };
  walk(root);
}

export function initReveal(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const ruleOf = new Map<HTMLElement, Rule>();
  const seen = new Set<Element>();
  for (const rule of RULES) {
    for (const el of document.querySelectorAll<HTMLElement>(rule.sel)) {
      if (seen.has(el)) continue;
      seen.add(el);
      ruleOf.set(el, rule);
    }
  }
  const els = [...ruleOf.keys()];
  const tops = els.map((el) => el.getBoundingClientRect().top); // all reads first, then all writes

  const io = new IntersectionObserver(
    (entries) => {
      const hit = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      if (!hit.length) return;
      hit.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      const byRule = new Map<Rule, HTMLElement[]>();
      for (const el of hit) {
        const rule = ruleOf.get(el)!;
        const list = byRule.get(rule);
        if (list) list.push(el);
        else byRule.set(rule, [el]);
      }
      for (const [rule, list] of byRule) {
        const delays = groupDelays(list.map((el) => el.parentElement), rule.step ?? 0, rule.delay ?? 0);
        list.forEach((el, i) => {
          el.style.setProperty('--rv-d', `${delays[i]}ms`);
          el.classList.add('is-in');
          io.unobserve(el);
          setTimeout(() => {
            el.removeAttribute('data-rv');
            el.classList.remove('is-in');
            el.style.removeProperty('--rv-d');
            el.style.removeProperty('--rv-y');
          }, SETTLE_MS);
        });
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.01 },
  );

  els.forEach((el, i) => {
    if (!belowFold(tops[i], innerHeight)) return;
    const rule = ruleOf.get(el)!;
    const kind = rule.kind ?? 'rise';
    if (kind === 'words') splitWords(el);
    if (rule.y != null) el.style.setProperty('--rv-y', `${rule.y}px`);
    el.dataset.rv = kind;
    io.observe(el);
  });
}
