import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSite } from './SiteContext.jsx';
import { ArrowLeft, Arrow } from './Icons.jsx';
import { prefersReducedMotion } from '../lib/helpers.js';
import Media from './Media.jsx';
import SmartLink from './SmartLink.jsx';
import { slideIsLive } from '../content/shared.js';
import { isPreview } from '../content/store.js';
import { gsap } from '../lib/anim.js';

/*
 * Full-bleed hero slider. Each photograph keeps its product on the right,
 * so the copy sits in the calm space on the left. `theme` sets the text colour
 * to suit the photo (dark photo -> light text, light photo -> dark text).
 */
const ms = (s) => Math.max(2, Number(s.seconds) || 7) * 1000;

export default function HeroBanner({ data }) {
  const SLIDES = data.slides.filter((s) => slideIsLive(s));
  return SLIDES.length ? <Slider key={SLIDES.length} SLIDES={SLIDES} /> : null;
}

function Slider({ SLIDES }) {
  const { ready } = useSite();
  const root = useRef(null);
  const intro = useRef(null);
  const first = useRef(true);
  const touchX = useRef(null);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const rm = prefersReducedMotion();
  const go = (n) => setIdx((n + SLIDES.length) % SLIDES.length);
  // A video slide can stay until its video ends.
  const [clip, setClip] = useState(false);
  const playsThrough = clip && SLIDES[idx].fullVideo;
  useEffect(() => { setClip(!!root.current.querySelectorAll('.hb__slide')[idx].querySelector('video')); }, [idx]);

  // Intro for the first slide: built paused, plays when the loader lifts.
  useLayoutEffect(() => {
    if (rm) return undefined;
    const ctx = gsap.context(() => {
      const s = root.current.querySelector('.hb__slide');
      intro.current = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
        .fromTo(s.querySelector('.hb__img') || [], { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.2, ease: 'power3.out' })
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
        gsap.fromTo(s.querySelector('.hb__img') || [], { scale: 1.1 }, { scale: 1, duration: ms(SLIDES[i]) / 1000 + 1, ease: 'power1.out' });
        gsap.fromTo(s.querySelectorAll('.hb__eyebrow, .hb__title .ln > span, .hb__desc, .hb__actions'), { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.1, delay: 0.35, ease: 'power4.out' });
        gsap.fromTo(s.querySelector('.hb__rule'), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1, delay: 0.6, ease: 'power3.inOut' });
      } else {
        gsap.to(s, { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' });
      }
    });
  }, [idx, rm]);

  // Autoplay — off with reduced motion, paused on hover or keyboard focus.
  useEffect(() => {
    if (rm || paused || !ready || SLIDES.length < 2) return undefined;
    const t = setTimeout(() => {
      // A playing video moves on by itself; a blocked or broken one must not hold the slider.
      const v = playsThrough && root.current?.querySelectorAll('.hb__slide')[idx].querySelector('video');
      if (!v || v.paused || v.readyState < 2) go(idx + 1);
    }, ms(SLIDES[idx]));
    return () => clearTimeout(t);
  }, [idx, paused, rm, ready, playsThrough]); // eslint-disable-line react-hooks/exhaustive-deps

  // The dashboard preview shows the slide being edited.
  useEffect(() => {
    if (!isPreview) return undefined;
    const on = (e) => { const i = SLIDES.findIndex((s) => s.id === e.detail.id); if (i >= 0) setIdx(i); };
    window.addEventListener('hp:slide', on);
    return () => window.removeEventListener('hp:slide', on);
  });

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
              className={`hb__slide hb__slide--${s.theme}${s.media?.phone ? ' hb__slide--tall' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}`}
              aria-hidden={i !== idx}
              inert={i !== idx ? true : undefined}
              style={{ ...(rm ? { opacity: i === idx ? 1 : 0, visibility: i === idx ? 'visible' : 'hidden' } : { opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden' }), '--slide-bg': s.bg, ...(s.accent ? { '--slide-accent': s.accent } : {}) }}
            >
              <div className="hb__media">
                <Media
                  className="hb__img"
                  media={s.media}
                  eager={i === 0}
                  active={i === idx && !rm}
                  loop={!s.fullVideo || SLIDES.length < 2}
                  onEnded={s.fullVideo && SLIDES.length > 1 ? () => go(idx + 1) : undefined}
                  {...(i === 0 ? { fetchPriority: 'high' } : {})}
                />
              </div>
              <div className="wrap hb__content">
                <Title className="hb__title">
                  <span className="ln"><span>{s.title1}</span></span>
                  <span className="ln"><span className="hb__serif">{s.title2}</span></span>
                </Title>
                <span className="hb__rule" aria-hidden="true" />
                <p className="hb__desc">{s.text}</p>
                <div className="hb__actions">
                  {s.button && <SmartLink className={`btn-outline${s.theme === 'dark' ? ' btn-outline--light' : ''}`} to={s.link} data-magnetic>{s.button}</SmartLink>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {SLIDES.length > 1 && <div className="wrap hb__ctrl">
        <div className="hb__dots" role="group" aria-label="Choose slide">
          {SLIDES.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Show slide ${i + 1}: ${s.title1} ${s.title2}`} aria-current={i === idx ? 'true' : undefined} onClick={() => go(i)} />
          ))}
        </div>
        <div className="hb__arrows">
          <button type="button" aria-label="Previous slide" onClick={() => go(idx - 1)}><ArrowLeft /></button>
          <button type="button" aria-label="Next slide" onClick={() => go(idx + 1)}><Arrow size={16} /></button>
        </div>
      </div>}
    </section>
  );
}
