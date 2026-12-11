import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from './SiteContext.jsx';
import { ArrowLeft, Arrow } from './Icons.jsx';
import { prefersReducedMotion, waLink } from '../lib/helpers.js';
import { CONFIG } from '../data/config.js';
import { gsap } from '../lib/anim.js';

/*
 * Full-bleed hero slider. Each photograph keeps its product on the right,
 * so the copy sits in the calm space on the left. `theme` sets the text colour
 * to suit the photo (dark photo -> light text, light photo -> dark text).
 */
const SLIDES = [
  {
    id: 'her',
    theme: 'dark',
    bg: '#2a1219',
    img: '/assets/img/hero-banner.webp',
    imgM: '/assets/img/hero-banner-m.webp',
    pos: '78% 50%', posM: '82% 50%',
    alt: 'A Hamperley gift box with a teddy bear, pink roses, a candle, chocolates, a bottle and a "Just for you" card, tied with a pink satin ribbon',
    eyebrow: 'Luxury Gift Hampers',
    l1: 'Wrapped for Her,', l2: 'Made to Delight.',
    desc: 'Little gifts, big happiness. Hand-wrapped hampers for the people you love.',
    cta: 'Explore Gift Hampers', to: '/shop'
  },
  {
    id: 'him',
    theme: 'light',
    bg: '#f4ece6',
    img: '/assets/img/hero-him.webp',
    imgM: '/assets/img/hero-him-m.webp',
    pos: '70% 50%', posM: '72% 50%',
    alt: 'A black Hamperley keepsake box lined in champagne satin, holding a gold wristwatch and two fragrance bottles, with gold ribbon and baby’s breath',
    eyebrow: 'The Gentleman’s Edit',
    l1: 'Crafted for Him,', l2: 'Made to Impress.',
    desc: 'Refined keepsake boxes for the man who has everything.',
    cta: 'Shop Gifts for Him', to: '/shop?for=him'
  },
  {
    id: 'parfum',
    theme: 'dark',
    bg: '#3a0610',
    img: '/assets/img/hero-parfum.webp',
    imgM: '/assets/img/hero-parfum-m.webp',
    imgP: '/assets/img/hero-parfum-portrait.webp', // tall version for small phones (≤480px)
    pos: '72% 50%', posM: '78% 50%',
    alt: 'A Hamperley Eau de Parfum bottle in a red gift box with a satin bow, a heart tag, a pink rose and baby’s breath',
    eyebrow: 'Hamperley Eau de Parfum',
    l1: 'Scented for Her,', l2: 'Made to Linger.',
    desc: 'A signature fragrance, ribbon-tied in our red gift box.',
    cta: 'Enquire on WhatsApp',
    href: () => waLink(`Hello ${CONFIG.brand}! I’d like to know more about the Hamperley Eau de Parfum gift box.`)
  }
];
const INTERVAL = 7000;

export default function HeroBanner() {
  const { ready } = useSite();
  const root = useRef(null);
  const intro = useRef(null);
  const first = useRef(true);
  const touchX = useRef(null);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const rm = prefersReducedMotion();
  const go = (n) => setIdx((n + SLIDES.length) % SLIDES.length);

  // Intro for the first slide: built paused, plays when the loader lifts.
  useLayoutEffect(() => {
    if (rm) return undefined;
    const ctx = gsap.context(() => {
      const s = root.current.querySelector('.hb__slide');
      intro.current = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
        .fromTo(s.querySelector('.hb__img'), { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.2, ease: 'power3.out' })
        .from(s.querySelectorAll('.hb__eyebrow, .hb__title .ln > span, .hb__desc, .hb__actions'), { yPercent: 70, opacity: 0, duration: 1.2, stagger: 0.12 }, 0.4)
        .from(s.querySelector('.hb__rule'), { scaleX: 0, transformOrigin: 'left', duration: 1.1, ease: 'power3.inOut' }, 0.9)
        .from('.hb__ctrl', { opacity: 0, duration: 0.8 }, 1.2);
      gsap.to('.hb__img', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [rm]);
  useEffect(() => { if (ready) intro.current?.play(); }, [ready]);

  // Slide change: cross-fade, slow zoom on the photo, copy rises in.
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (rm) return;
    const slides = root.current.querySelectorAll('.hb__slide');
    slides.forEach((s, i) => {
      if (i === idx) {
        gsap.to(s, { autoAlpha: 1, duration: 1.2, ease: 'power2.inOut' });
        gsap.fromTo(s.querySelector('.hb__img'), { scale: 1.1 }, { scale: 1, duration: INTERVAL / 1000 + 1, ease: 'power1.out' });
        gsap.fromTo(s.querySelectorAll('.hb__eyebrow, .hb__title .ln > span, .hb__desc, .hb__actions'), { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.1, delay: 0.35, ease: 'power4.out' });
        gsap.fromTo(s.querySelector('.hb__rule'), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1, delay: 0.6, ease: 'power3.inOut' });
      } else {
        gsap.to(s, { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' });
      }
    });
  }, [idx, rm]);

  // Autoplay — off with reduced motion, paused on hover or keyboard focus.
  useEffect(() => {
    if (rm || paused || !ready) return undefined;
    const t = setTimeout(() => go(idx + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [idx, paused, rm, ready]);

  const theme = SLIDES[idx].theme;
  // Tell the page whether the visible slide is light, so the liquid-glass navbar can switch its text colour.
  useEffect(() => {
    document.body.classList.toggle('hero-light', theme === 'light');
    return () => document.body.classList.remove('hero-light');
  }, [theme]);

  return (
    <section
      className={`hb hb--${theme}`}
      ref={root}
      aria-roledescription="carousel"
      aria-label="Featured gift hampers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 45) go(idx + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="hb__track">
        {SLIDES.map((s, i) => {
          const Title = i === 0 ? 'h1' : 'h2';
          return (
            <div
              key={s.id}
              className={`hb__slide hb__slide--${s.theme} hb__slide--${s.id}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}`}
              aria-hidden={i !== idx}
              inert={i !== idx ? true : undefined}
              style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden', '--slide-bg': s.bg }}
            >
              <picture className="hb__media">
                {s.imgP && <source media="(max-width: 480px)" srcSet={s.imgP} />}
                <source media="(max-width: 900px)" srcSet={s.imgM} />
                <img
                  className="hb__img"
                  src={s.img}
                  alt={s.alt}
                  style={{ '--pos': s.pos, '--pos-m': s.posM }}
                  {...(i === 0 ? { fetchPriority: 'high' } : { loading: 'lazy' })}
                />
              </picture>
              <div className="wrap hb__content">
                <Title className="hb__title">
                  <span className="ln"><span>{s.l1}</span></span>
                  <span className="ln"><span className="hb__serif">{s.l2}</span></span>
                </Title>
                <span className="hb__rule" aria-hidden="true" />
                <p className="hb__desc">{s.desc}</p>
                <div className="hb__actions">
                  {s.href
                    ? <a className={`btn-outline${s.theme === 'dark' ? ' btn-outline--light' : ''}`} href={s.href()} target="_blank" rel="noopener noreferrer" data-magnetic>{s.cta}</a>
                    : <Link className={`btn-outline${s.theme === 'dark' ? ' btn-outline--light' : ''}`} to={s.to} data-magnetic>{s.cta}</Link>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="wrap hb__ctrl">
        <div className="hb__dots" role="group" aria-label="Choose slide">
          {SLIDES.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Show slide ${i + 1}: ${s.eyebrow}`} aria-current={i === idx ? 'true' : undefined} onClick={() => go(i)} />
          ))}
        </div>
        <div className="hb__arrows">
          <button type="button" aria-label="Previous slide" onClick={() => go(idx - 1)}><ArrowLeft /></button>
          <button type="button" aria-label="Next slide" onClick={() => go(idx + 1)}><Arrow size={16} /></button>
        </div>
      </div>
    </section>
  );
}
