import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/anim.js';
import { prefersReducedMotion } from '../lib/helpers.js';
import { useSite } from './SiteContext.jsx';

const seen = () => { try { return sessionStorage.getItem('hl-visited') === '1'; } catch { return false; } };

/** Branded intro shown once per visit. Capped at ~2.6s, skipped with reduced motion. */
export default function Loader() {
  const { setReady } = useSite();
  const [show] = useState(() => !seen() && !prefersReducedMotion());
  const [gone, setGone] = useState(false);
  const root = useRef(null);

  useLayoutEffect(() => {
    try { sessionStorage.setItem('hl-visited', '1'); } catch { /* storage blocked */ }
    if (!show) { setReady(true); return undefined; }

    const el = root.current;
    const logo = el.querySelector('.loader__logo');
    const bar = el.querySelector('.loader__bar span');
    const tag = el.querySelector('.loader__tag');
    const ribbon = el.querySelectorAll('.loader__ribbon path');
    let cancelled = false;

    const ctx = gsap.context(() => {
      ribbon.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
      gsap.timeline()
        .to(ribbon, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.15 }, 0)
        .fromTo(logo, { clipPath: 'inset(0 100% 0 0)', scale: 0.96 }, { clipPath: 'inset(0 0% 0 0)', scale: 1, duration: 1.1, ease: 'power3.inOut' }, 0.1)
        .to(bar, { scaleX: 0.85, duration: 1.1, ease: 'power2.out' }, 0.1)
        .to(tag, { opacity: 1, duration: 0.6 }, 0.7);
    }, el);

    const start = performance.now();
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })));
    Promise.race([loaded, new Promise((r) => setTimeout(r, 2600))]).then(() => {
      const wait = Math.max(0, 1300 - (performance.now() - start));
      setTimeout(() => {
        if (cancelled) return;
        ctx.add(() => {
          gsap.timeline({ onComplete: () => setGone(true) })
            .to(bar, { scaleX: 1, duration: 0.35, ease: 'power2.out' })
            .to([logo, tag, el.querySelector('.loader__bar')], { y: -16, opacity: 0, duration: 0.5, ease: 'power2.in', stagger: 0.04 })
            .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power4.inOut', onStart: () => setReady(true) }, '-=.15');
        });
      }, wait);
    });
    return () => { cancelled = true; ctx.revert(); };
  }, [show, setReady]);

  if (!show || gone) return null;
  return (
    <div className="loader" ref={root} aria-hidden="true">
      <svg className="loader__ribbon" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <path d="M-40 640 C 240 520, 420 760, 720 600 S 1180 380, 1480 470" />
        <path d="M-40 700 C 300 600, 460 820, 760 660 S 1200 450, 1480 540" style={{ opacity: 0.4 }} />
      </svg>
      <div className="loader__inner">
        <img className="loader__logo" src="/assets/logo.svg" alt="" width="360" height="156" />
        <div className="loader__bar"><span /></div>
        <p className="loader__tag">Gifts &middot; Bouquets &middot; Surprises</p>
      </div>
    </div>
  );
}
