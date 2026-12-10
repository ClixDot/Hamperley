import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { getLenis } from './smoothScroll.js';

/* Stop the browser from restoring an old scroll position after a navigation. */
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

/** Jump to the very top immediately, bypassing CSS `scroll-behavior: smooth`. */
export function scrollToTopNow() {
  getLenis()?.scrollTo(0, { immediate: true, force: true });
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  root.scrollTop = 0;
  document.body.scrollTop = 0;
  root.style.scrollBehavior = prev;
}

/**
 * Global scroll-to-top on every route navigation (all pages, current and future).
 * Runs before paint so the new page never shows at the old position.
 * The only exception is an in-place REPLACE on the same page (e.g. Shop filters
 * updating ?for= / ?min= / ?sort=), which should not jump the user to the top.
 */
export default function useScrollToTop() {
  const { pathname, search, key } = useLocation();
  const navType = useNavigationType();
  const prevPath = useRef(pathname);

  useLayoutEffect(() => {
    const samePageReplace = navType === 'REPLACE' && prevPath.current === pathname;
    prevPath.current = pathname;
    if (samePageReplace) return;
    scrollToTopNow();
    // Some content (images, fonts, lazy sections) settles a frame later: make sure we stay at the top.
    const raf = requestAnimationFrame(() => scrollToTopNow());
    return () => cancelAnimationFrame(raf);
  }, [pathname, search, key, navType]);
}
