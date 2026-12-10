import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './anim.js';
import { prefersReducedMotion } from './helpers.js';

/*
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger animations
 * (reveals, parallax, scrubbed hero) stay frame-perfectly in sync.
 * - Off for visitors who prefer reduced motion (native scrolling instead).
 * - Pauses automatically whenever a pop-up locks the page (body overflow: hidden).
 * - Pop-ups, menus and sheets keep their own native scrolling.
 */
let lenis = null;

export const getLenis = () => lenis;

export function initSmoothScroll() {
  if (lenis || typeof window === 'undefined' || prefersReducedMotion()) return () => {};

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // soft expo ease-out
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    anchors: { offset: -90 },
    // Scrollable overlays keep native scrolling.
    prevent: (node) => !!node.closest?.('.modal, .qv, .sheet, .search, .mmenu, dialog, [data-lenis-prevent]')
  });

  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  // Pause while any overlay sets body overflow hidden; resume when it clears.
  const sync = () => {
    if (document.body.style.overflow === 'hidden') lenis.stop();
    else lenis.start();
  };
  const mo = new MutationObserver(sync);
  mo.observe(document.body, { attributes: true, attributeFilter: ['style'] });

  return () => {
    mo.disconnect();
    gsap.ticker.remove(raf);
    lenis.destroy();
    lenis = null;
  };
}
