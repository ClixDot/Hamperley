import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './helpers.js';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

/* Wrap each word in a mask so a heading can rise word by word. */
function splitWords(el) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  const wrapInline = (n) => {
    n.style.display = 'inline-block';
    n.style.overflow = 'hidden';
    n.style.verticalAlign = 'top';
    const inner = document.createElement('span');
    inner.className = 'w';
    inner.style.display = 'inline-block';
    while (n.firstChild) inner.appendChild(n.firstChild);
    n.appendChild(inner);
  };
  Array.from(el.childNodes).forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        const outer = document.createElement('span');
        outer.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em';
        const inner = document.createElement('span');
        inner.className = 'w';
        inner.style.display = 'inline-block';
        inner.textContent = w;
        outer.appendChild(inner);
        frag.appendChild(outer);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') {
      wrapInline(n);
    }
  });
}

/**
 * Scroll animations driven by data attributes inside `scopeRef`:
 *   data-split        heading rises word by word
 *   data-reveal       fade + rise (data-delay optional)
 *   data-stagger      children rise in sequence
 *   data-reveal-img   clip reveal with a slow zoom-out
 *   data-parallax=N   scrubbed vertical drift
 * Re-runs when `deps` change; everything is reverted on unmount.
 */
export function useScrollAnimations(scopeRef, deps = []) {
  useLayoutEffect(() => {
    if (!scopeRef.current || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const root = scopeRef.current;
      root.querySelectorAll('[data-split]').forEach((el) => {
        splitWords(el);
        gsap.from(el.querySelectorAll('.w'), { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.045, scrollTrigger: { trigger: el, start: 'top 88%' } });
      });
      root.querySelectorAll('[data-reveal]').forEach((el) => {
        gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', delay: parseFloat(el.dataset.delay || 0), scrollTrigger: { trigger: el, start: 'top 90%' } });
      });
      root.querySelectorAll('[data-stagger]').forEach((el) => {
        gsap.from(el.children, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 88%' } });
      });
      root.querySelectorAll('[data-reveal-img]').forEach((el) => {
        const img = el.querySelector('img');
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 86%' } });
        tl.from(el, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power4.inOut' });
        if (img) tl.from(img, { scale: 1.35, duration: 1.8, ease: 'power3.out' }, 0);
      });
      root.querySelectorAll('[data-parallax]').forEach((el) => {
        const amt = parseFloat(el.dataset.parallax) || 12;
        gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.closest('section, article, figure') || el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }, scopeRef);
    requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
