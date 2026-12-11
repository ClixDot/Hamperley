import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { Search, WhatsApp, Instagram, Arrow } from './Icons.jsx';
import { useSite } from './SiteContext.jsx';
import { CONFIG } from '../data/config.js';
import { helloWA, prefersReducedMotion } from '../lib/helpers.js';
import { gsap } from '../lib/anim.js';
import { NAV } from '../lib/nav.js';
import { OCCASIONS } from '../data/products.js';

const MM_SUB = { '/': 'Welcome to Hamperley', '/shop': 'All hampers & occasions', '/about': 'Our story & how we gift' };

/**
 * Header: slim announcement bar, logo on the left,
 * navigation and tools on the right. Compacts on scroll, hides on scroll down.
 */
export default function Header() {
  const { setSearchOpen } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const btnRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    let lastY = window.scrollY, ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const hide = false; // header stays fixed and visible
      setHidden(hide);
      document.body.classList.toggle('header-hidden', hide);
      lastY = y; ticking = false;
    };
    const onScroll = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the menu whenever the route changes.
  const [lastPath, setLastPath] = useState(location.key);
  if (lastPath !== location.key) { setLastPath(location.key); if (menuOpen) setMenuOpen(false); }

  const first = useRef(true);
  useEffect(() => {
    const mm = menuRef.current;
    document.documentElement.classList.toggle('menu-open', menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (first.current) { first.current = false; return undefined; }
    const at = 'calc(100% - 44px) 42px';
    if (prefersReducedMotion()) {
      mm.style.visibility = menuOpen ? 'visible' : 'hidden';
      mm.style.clipPath = menuOpen ? 'none' : '';
    } else if (menuOpen) {
      gsap.set(mm, { visibility: 'visible' });
      gsap.to(mm, { clipPath: `circle(150% at ${at})`, duration: 0.9, ease: 'power3.inOut' });
      gsap.timeline({ delay: 0.25, defaults: { ease: 'power3.out' } })
        .fromTo(mm.querySelectorAll('.mm__link'), { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 })
        .fromTo(mm.querySelectorAll('.mm__line'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, stagger: 0.08, ease: 'power3.inOut' }, 0.1)
        .fromTo(mm.querySelector('.mm__kicker'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, 0.35)
        .fromTo(mm.querySelectorAll('.mm__chip'), { opacity: 0, scale: 0.85, y: 8 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.04, ease: 'back.out(1.8)' }, 0.42)
        .fromTo(mm.querySelectorAll('.mm__foot > *'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.55);
    } else {
      gsap.to(mm, { clipPath: `circle(0% at ${at})`, duration: 0.7, ease: 'power3.inOut', onComplete: () => gsap.set(mm, { visibility: 'hidden' }) });
    }
    if (menuOpen) setTimeout(() => mm.querySelector('.mm__link')?.focus(), 300);
    const onKey = (e) => { if (e.key === 'Escape') { setMenuOpen(false); btnRef.current?.focus(); } };
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
    if (menuOpen) { window.addEventListener('keydown', onKey); window.addEventListener('resize', onResize); }
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [menuOpen]);

  // Top announcement bar: Home page only, while the hero is in view.
  const isHome = location.pathname === '/';
  const [heroInView, setHeroInView] = useState(true);
  useEffect(() => {
    const onScroll = () => setHeroInView(window.scrollY < window.innerHeight * 0.5);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { document.body.classList.toggle('is-home', isHome); }, [isHome]);
  const showTop = isHome && heroInView;

  const cls = ['header', 'header--lux', scrolled && 'is-scrolled', hidden && !menuOpen && 'is-hidden', !showTop && 'no-topbar', showTop && 'on-hero'].filter(Boolean).join(' ');
  const ext = { target: '_blank', rel: 'noopener noreferrer' };

  return (
    <>
      <header className={cls}>
        <div className="topbar">
          <div className="wrap topbar__inner">
            <div className="topbar__marquee" aria-label="Hand-wrapped gift hampers. Order easily on WhatsApp. Your message on every card. Custom hampers on request.">
              <div className="topbar__track" aria-hidden="true">
                {[0, 1].flatMap((k) => ['Hand-wrapped gift hampers', 'Order easily on WhatsApp', 'Your message on every card', 'Custom hampers on request'].map((t) => <span key={k + t}>{t}</span>))}
              </div>
            </div>
            <span className="topbar__links">
              <a href={helloWA()} {...ext}>Chat with us</a>
              {CONFIG.instagramUrl && <><span aria-hidden="true">|</span><a href={CONFIG.instagramUrl} {...ext}>{CONFIG.instagramHandle}</a></>}
            </span>
          </div>
        </div>

        <div className="wrap header__main">
          <button className="icon-btn header__search-m" type="button" aria-label="Search hampers" onClick={() => setSearchOpen(true)}><Search /></button>
          <Link className="brand" to="/" aria-label={`${CONFIG.brand} home`}><Logo decorative /></Link>
          <div className="header__right">
            <nav className="nav header__nav" aria-label="Primary">
              {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end}>{n.label}</NavLink>)}
            </nav>
          <div className="header__tools">
            <button className="icon-btn header__search-d" type="button" aria-label="Search hampers" onClick={() => setSearchOpen(true)}><Search /></button>
            {CONFIG.instagramUrl && <a className="icon-btn header__ig" href={CONFIG.instagramUrl} {...ext} aria-label="Instagram"><Instagram /></a>}
            <a className="header__cta" href={helloWA()} {...ext} aria-label="Chat with us on WhatsApp"><span className="header__cta-ico"><WhatsApp /></span><span className="header__cta-txt">WhatsApp</span></a>
            <button
              ref={btnRef}
              className="icon-btn menu-btn"
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mmenu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className="bars"><span /><span /></span>
            </button>
          </div>
          </div>
        </div>

      </header>

      <div className="mmenu" id="mmenu" ref={menuRef} role="dialog" aria-modal="true" aria-label="Menu">
        <nav className="mm__nav" aria-label="Mobile">
          {NAV.map((n, i) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="mm__link">
              <span className="mm__num">0{i + 1}</span>
              <span className="mm__text"><span className="mm__label">{n.label}</span><span className="mm__sub">{MM_SUB[n.to]}</span></span>
              <span className="mm__go" aria-hidden="true"><Arrow size={16} /></span>
              <span className="mm__line" aria-hidden="true" />
            </NavLink>
          ))}
        </nav>

        <div className="mm__occ">
          <span className="mm__kicker">Shop by occasion</span>
          <div className="mm__chips">
            {OCCASIONS.map((o) => <Link key={o.id} className="mm__chip" to={`/shop?occasion=${o.id}`}>{o.name}</Link>)}
          </div>
        </div>

        <div className="mm__foot">
          <a className="mm__cta" href={helloWA()} {...ext}>
            <span className="mm__cta-ico"><WhatsApp size={20} /></span>
            <span>Order on WhatsApp</span>
            <span className="mm__cta-go" aria-hidden="true"><Arrow size={16} /></span>
          </a>
          <div className="mm__row">
            {CONFIG.instagramUrl && <a className="mm__soc" href={CONFIG.instagramUrl} {...ext}><Instagram size={18} /> {CONFIG.instagramHandle}</a>}
            <span className="mm__tag">Little gifts, big happiness</span>
          </div>
        </div>
      </div>
    </>
  );
}
