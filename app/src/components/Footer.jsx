import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { Arrow, WhatsApp } from './Icons.jsx';
import { NAV } from '../lib/nav.js';
import { useSite } from './SiteContext.jsx';
import { CONFIG } from '../data/config.js';
import { OCCASIONS } from '../data/products.js';
import { helloWA, prefersReducedMotion } from '../lib/helpers.js';
import { gsap } from '../lib/anim.js';

/* Footer: dark ribbon-plum backdrop, scrolling occasions, cream card with links and a large wordmark. */
export default function Footer() {
  const { setLegal } = useSite();
  const ext = { target: '_blank', rel: 'noopener noreferrer' };
  const logo = useRef(null);

  /* Handwriting reveal for the big wordmark: ink sweeps left to right, then the heart is drawn and beats.
     Replays each time the footer scrolls into view. */
  useEffect(() => {
    const el = logo.current;
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return undefined;
    const heart = el.querySelector('.logo-heart');
    const len = heart ? heart.getTotalLength() : 0;
    const ink = { x: 100 };
    const paint = () => { const v = `${ink.x}% 0`; el.style.webkitMaskPosition = v; el.style.maskPosition = v; };
    let tl = null;

    const hide = () => {
      if (tl) tl.kill();
      ink.x = 100; paint();
      el.classList.add('is-writing');
      gsap.set(el, { filter: 'blur(6px)', y: 10, opacity: 0.85 });
      if (heart) gsap.set(heart, { strokeDasharray: len, strokeDashoffset: len, scale: 1, transformOrigin: '50% 50%' });
    };
    const play = () => {
      hide();
      tl = gsap.timeline({ onComplete: () => el.classList.remove('is-writing') })
        .to(ink, { x: 0, duration: 2.4, ease: 'power2.inOut', onUpdate: paint })
        .to(el, { filter: 'blur(0px)', y: 0, opacity: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .to(heart, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.35')
        .to(heart, { scale: 1.18, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 });
    };

    hide();
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) play(); else hide(); }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); if (tl) tl.kill(); el.classList.remove('is-writing'); gsap.set(el, { clearProps: 'filter,transform,opacity' }); el.style.webkitMaskPosition = ''; el.style.maskPosition = ''; };
  }, []);

  return (
    <footer className="ft">
      <div className="ft__marquee" aria-hidden="true">
        <div className="ft__track">
          {[0, 1].flatMap((k) => ['Birthday', 'Anniversary', 'Engagement', 'Wedding', 'Pregnancy', 'Chocolate', 'Just Because'].map((w) => <span key={k + w}>{w}</span>))}
        </div>
      </div>

      <div className="ft__card">
        <div className="ft__top">
          <div className="ft__note">
            <h2>Little surprises, straight to your WhatsApp</h2>
            <p>Ask for a custom hamper, check delivery or say hello. We reply personally.</p>
            <a className="ft__wa" href={helloWA()} {...ext}>
              <span className="ft__wa-ico"><WhatsApp /></span>
              <span>Chat with us on WhatsApp</span>
              <span className="ft__wa-go" aria-hidden="true"><Arrow size={14} /></span>
            </a>
          </div>

          <nav className="ft__cols" aria-label="Footer">
            <div>
              <h3>Explore</h3>
              <ul>{NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}</ul>
            </div>
            <div>
              <h3>Occasions</h3>
              <ul>{OCCASIONS.map((o) => <li key={o.id}><Link to={`/shop?occasion=${o.id}`}>{o.name}</Link></li>)}</ul>
            </div>
            <div>
              <h3>Connect</h3>
              <ul>
                <li><a href={helloWA()} {...ext}>WhatsApp</a></li>
                {CONFIG.instagramUrl && <li><a href={CONFIG.instagramUrl} {...ext}>Instagram</a></li>}
                {CONFIG.phoneHref && <li><a href={CONFIG.phoneHref}>Call us</a></li>}
                {CONFIG.email && <li><a href={`mailto:${CONFIG.email}`}>Email</a></li>}
                {CONFIG.mapsUrl && <li><a href={CONFIG.mapsUrl} {...ext}>Find us</a></li>}
              </ul>
            </div>
          </nav>
        </div>

        <div className="ft__bottom">
          <div className="ft__legal">
            <span>© {new Date().getFullYear()} {CONFIG.brand}</span>
            <button type="button" onClick={() => setLegal('privacy')}>Privacy Policy</button>
            <button type="button" onClick={() => setLegal('terms')}>Terms of Service</button>
          </div>
          <Link className="ft__logo" ref={logo} to="/" aria-label={`${CONFIG.brand} home`}><Logo decorative /></Link>
        </div>
      </div>
    </footer>
  );
}
