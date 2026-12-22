import { useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import SearchOverlay from './SearchOverlay.jsx';
import OrderModal from './OrderModal.jsx';
import QuickView from './QuickView.jsx';
import LegalDialog from './LegalDialog.jsx';
import { WhatsApp } from './Icons.jsx';
import { CONFIG } from '../data/config.js';
import { helloWA, prefersReducedMotion } from '../lib/helpers.js';
import { gsap, ScrollTrigger } from '../lib/anim.js';
import useScrollToTop from '../lib/useScrollToTop.js';
import { initSmoothScroll } from '../lib/smoothScroll.js';

export default function Layout() {
  const { pathname } = useLocation();
  const curtain = useRef(null);
  const firstRoute = useRef(true);

  /* Lenis smooth scrolling for the whole site. */
  useEffect(() => initSmoothScroll(), []);

  /* Every navigation starts at the top of the new page. */
  useScrollToTop();

  /* Page transition: a blush curtain lifts off each new page. */
  useLayoutEffect(() => {
    if (firstRoute.current) { firstRoute.current = false; return; }
    if (prefersReducedMotion()) return;
    gsap.fromTo(curtain.current, { scaleY: 1, transformOrigin: 'top' }, { scaleY: 0, duration: 0.8, ease: 'power4.inOut' });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname]);

  /* Magnetic hover for elements marked data-magnetic (pointer devices only). */
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return undefined;
    const move = (e) => {
      const el = e.target.closest?.('[data-magnetic]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.5, ease: 'power3.out' });
    };
    const out = (e) => {
      const el = e.target.closest?.('[data-magnetic]');
      if (el && !el.contains(e.relatedTarget)) gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, .4)' });
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerout', out);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', out); };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="curtain" ref={curtain} aria-hidden="true" />
      <div data-section="header" style={{ display: 'contents' }}><Header /></div>
      <main id="main"><Outlet /></main>
      <div data-section="footer" style={{ display: 'contents' }}><Footer /></div>
      <div className="wa-float">
        <a className="wa-float__btn" href={helloWA()} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${CONFIG.brand} on WhatsApp`}><WhatsApp /></a>
      </div>
      <SearchOverlay />
      <QuickView />
      <OrderModal />
      <LegalDialog />
    </>
  );
}
