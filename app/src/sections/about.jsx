import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Media from '../components/Media.jsx';
import SmartLink from '../components/SmartLink.jsx';
import { Arrow } from '../components/Icons.jsx';
import { useSite } from '../components/SiteContext.jsx';
import { prefersReducedMotion } from '../lib/helpers.js';
import { gsap } from '../lib/anim.js';

/* Dark panel, photo straddling into cream */
export function AboutHero({ data: d }) {
  const root = useRef(null);
  const intro = useRef(null);
  const { ready } = useSite();
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      intro.current = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
        .fromTo('.ab2-hero__title .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.12 })
        .fromTo('.ab2-hero__sub', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.5)
        .fromTo('.ab2-hero__img', { clipPath: 'inset(100% 0 0 0 round 20px)' }, { clipPath: 'inset(0% 0 0 0 round 20px)', duration: 1.5, ease: 'power4.inOut' }, 0.3)
        .fromTo('.ab2-hero__img :is(img, video)', { scale: 1.25 }, { scale: 1, duration: 2, ease: 'power3.out' }, 0.3);
    }, root);
    return () => ctx.revert();
  }, []);
  useEffect(() => { if (ready) intro.current?.play(); }, [ready]);
  return (
    <section className="ab2-hero" ref={root} aria-labelledby="ab-title">
      <div className="ab2-hero__dark">
        <span className="ab2-hero__brand">{d.brand}</span>
        <h1 className="ab2-hero__title" id="ab-title">
          <span className="ln"><span>{d.title1}</span></span>
          <span className="ln"><span>{d.title2}</span></span>
        </h1>
        <p className="ab2-hero__sub">{d.text}</p>
      </div>
      <figure className="ab2-hero__img"><Media media={d.media} eager /></figure>
    </section>
  );
}

export function AboutStory({ data: d }) {
  return (
    <section className="ab2-story" aria-labelledby="story-h">
      <div className="ab2-wrap ab2-story__grid">
        <div data-reveal>
          <span className="ab2-label">{d.label}</span>
          <h2 id="story-h">{d.title}<br /><em>{d.accent}</em></h2>
        </div>
        <div data-reveal data-delay=".1">
          <p>{d.text}</p>
          {d.button && <SmartLink className="ab2-btn" to={d.link}>{d.button} <Arrow size={14} /></SmartLink>}
        </div>
      </div>
    </section>
  );
}

/* Scalloped card over a moody photo */
export function AboutCard({ data: d }) {
  return (
    <section className="ab2-ticket" aria-labelledby="ticket-h">
      <Media className="ab2-ticket__bg" media={d.media} alt="" data-parallax="10" />
      <div className="ab2-ticket__card" data-reveal>
        <h2 id="ticket-h">{d.title}</h2>
        <span className="ab2-ticket__tag">{d.tag}</span>
        <span className="ab2-ticket__rule" aria-hidden="true" />
        <span className="ab2-label">{d.label}</span>
        <p className="ab2-ticket__steps">{d.steps}</p>
        <p className="ab2-ticket__text">{d.text}</p>
        {d.button && <SmartLink className="ab2-ticket__cta" to={d.link}>{d.button}</SmartLink>}
      </div>
    </section>
  );
}

export function AboutFaq({ data: d, id }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="ab2-faq" aria-labelledby={`${id}-h`}>
      <div className="ab2-wrap">
        <h2 id={`${id}-h`} data-split>{d.title}</h2>
        <ul className="ab2-faq__list">
          {d.items.map((it, i) => {
            const isOpen = open === i;
            return (
              <li key={it.id} className={isOpen ? 'is-open' : undefined}>
                <button type="button" aria-expanded={isOpen} aria-controls={`${id}-a${i}`} id={`${id}-q${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                  <span>{it.q}</span>
                  <span className="ab2-faq__icon" aria-hidden="true" />
                </button>
                <div className="ab2-faq__a" id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`}><div><p>{it.a}</p></div></div>
              </li>
            );
          })}
        </ul>
        {d.button && <p className="ab2-faq__more">{d.more} <SmartLink to={d.link}>{d.button}</SmartLink></p>}
      </div>
    </section>
  );
}
