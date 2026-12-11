import { useEffect } from 'react';
import { prefersReducedMotion } from './motion';

// Every block in <main> enters once as it scrolls in: text rises, headings lift out of a mask,
// pictures open out. Tags new content as React renders it, so no page needs markup for this.
const CANDIDATES = 'main :is(h1, h2, h3, p, li, dl, figure, picture, img, blockquote, form, table, .btn)';
// Already moving on their own (hero, looks grid, letter index) or opted out.
const SKIP = '#hero, .hr-read, .stack-track, .pin-track, .cx-track, .h-section--looks, .lx, .mk-hero-visual, [data-no-reveal]';
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

const KEYFRAMES = {
  heading: [
    { opacity: 0, translate: '0 0.45em', clipPath: 'inset(0 0 100% 0)' },
    { opacity: 1, translate: '0 0', clipPath: 'inset(0 0 -0.3em 0)' },
  ],
  picture: [
    { opacity: 0, scale: 1.05, clipPath: 'inset(5% 5% 5% 5%)' },
    { opacity: 1, scale: 1, clipPath: 'inset(0 0 0 0)' },
  ],
  block: [
    { opacity: 0, translate: '0 1.1rem' },
    { opacity: 1, translate: '0 0' },
  ],
};

const kind = (el) => (/^H[1-3]$/.test(el.tagName) ? 'heading' : /^(IMG|FIGURE|PICTURE)$/.test(el.tagName) ? 'picture' : 'block');

export default function useAutoReveal() {
  useEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return undefined;

    const io = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        const el = e.target;
        io.unobserve(el);
        el.dataset.rv = '1';
        const k = kind(el);
        el.animate(KEYFRAMES[k], {
          duration: k === 'picture' ? 1100 : k === 'heading' ? 900 : 700,
          delay: Math.min(i, 8) * 70,
          easing: EASE,
          fill: 'backwards',
        });
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    const scan = () => {
      document.querySelectorAll(CANDIDATES).forEach((el) => {
        if (el.dataset.rv || el.closest(SKIP) || el.parentElement.closest('[data-rv]')) return;
        if (getComputedStyle(el).animationName !== 'none') return;
        el.dataset.rv = '0';
        io.observe(el);
      });
    };

    // MutationObserver callbacks run before paint, so new content never flashes in visible.
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('root'), { childList: true, subtree: true });
    scan();
    return () => { mo.disconnect(); io.disconnect(); };
  }, []);
}
