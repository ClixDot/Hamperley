import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from '../components/Icons.jsx';
import { useSite } from '../components/SiteContext.jsx';
import { CONFIG } from '../data/config.js';
import { helloWA, waLink, setMeta, prefersReducedMotion } from '../lib/helpers.js';
import { gsap, useScrollAnimations } from '../lib/anim.js';

/* Short answers that only restate how ordering on this site works. */
const FAQ = [
  ['How do I place an order?', 'Choose a hamper, pick a size and tap “Order via WhatsApp”. Your details arrive in a ready-written message; we reply to confirm everything.'],
  ['Can I customise a hamper?', 'Yes. Choose a ribbon colour, add a card message, or tell us what you have in mind and we’ll curate a hamper around them.'],
  ['When is my order confirmed?', 'Once we reply on WhatsApp with availability, the final price and payment details. Nothing is charged before that.'],
  ['Can you deliver on a specific date?', 'Share your preferred date when you order and we’ll confirm it with you on WhatsApp.']
];

export default function About() {
  const root = useRef(null);
  const intro = useRef(null);
  const { ready } = useSite();
  const [open, setOpen] = useState(0);

  useEffect(() => setMeta('About Hamperley | Wrapped with Intention', 'The story behind Hamperley: thoughtfully curated, hand-wrapped hampers designed around the people you love.'), []);
  useScrollAnimations(root);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      intro.current = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
        .fromTo('.ab2-hero__title .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.12 })
        .fromTo('.ab2-hero__sub', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.5)
        .fromTo('.ab2-hero__img', { clipPath: 'inset(100% 0 0 0 round 20px)' }, { clipPath: 'inset(0% 0 0 0 round 20px)', duration: 1.5, ease: 'power4.inOut' }, 0.3)
        .fromTo('.ab2-hero__img img', { scale: 1.25 }, { scale: 1, duration: 2, ease: 'power3.out' }, 0.3);
    }, root);
    return () => ctx.revert();
  }, []);
  useEffect(() => { if (ready) intro.current?.play(); }, [ready]);

  return (
    <div ref={root} className="ab2">
      {/* 1. Hero — dark panel, photo straddling into cream */}
      <section className="ab2-hero" aria-labelledby="ab-title">
        <div className="ab2-hero__dark">
          <span className="ab2-hero__brand">Hamperley</span>
          <h1 className="ab2-hero__title" id="ab-title">
            <span className="ln"><span>Wrapped with</span></span>
            <span className="ln"><span>intention.</span></span>
          </h1>
          <p className="ab2-hero__sub">A small gifting studio for the moments that matter.</p>
        </div>
        <figure className="ab2-hero__img">
          <img src="/assets/img/hero-banner.webp" alt="A Hamperley gift box with a teddy bear, pink roses, a candle and chocolates tied with pink satin ribbon" />
        </figure>
      </section>

      {/* 2. Story — two short sentences */}
      <section className="ab2-story" aria-labelledby="story-h">
        <div className="ab2-wrap ab2-story__grid">
          <div data-reveal>
            <span className="ab2-label">Our story</span>
            <h2 id="story-h">Little gifts,<br /><em>big happiness.</em></h2>
          </div>
          <div data-reveal data-delay=".1">
            <p>We believe the gifts people remember are the ones that feel chosen. So every hamper is planned around one person, then arranged and ribbon-tied by hand.</p>
            <Link className="ab2-btn" to="/shop">Explore hampers <Arrow size={14} /></Link>
          </div>
        </div>
      </section>

      {/* 3. Scalloped card over a moody photo */}
      <section className="ab2-ticket" aria-labelledby="ticket-h">
        <img className="ab2-ticket__bg" src="/assets/img/hero-parfum.webp" alt="" loading="lazy" data-parallax="10" />
        <div className="ab2-ticket__card" data-reveal>
          <h2 id="ticket-h">Hamperley</h2>
          <span className="ab2-ticket__tag">Gifts · Bouquets · Surprises</span>
          <span className="ab2-ticket__rule" aria-hidden="true" />
          <span className="ab2-label">How we gift</span>
          <p className="ab2-ticket__steps">Listen · Curate · Wrap · Deliver</p>
          <p className="ab2-ticket__text">Tell us who it’s for and the moment. We’ll handle the rest, down to the last ribbon.</p>
          <a className="ab2-ticket__cta" href={waLink(`Hello ${CONFIG.brand}! I’d like to plan a hamper.`)} target="_blank" rel="noopener noreferrer">Plan a hamper</a>
        </div>
      </section>

      {/* 4. FAQ */}
      <section className="ab2-faq" aria-labelledby="faq-h">
        <div className="ab2-wrap">
          <h2 id="faq-h" data-split>Frequently asked questions</h2>
          <ul className="ab2-faq__list">
            {FAQ.map(([q, a], i) => {
              const isOpen = open === i;
              return (
                <li key={q} className={isOpen ? 'is-open' : undefined}>
                  <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span>{q}</span>
                    <span className="ab2-faq__icon" aria-hidden="true" />
                  </button>
                  <div className="ab2-faq__a" id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                    <div><p>{a}</p></div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="ab2-faq__more">Another question? <a href={helloWA()} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a></p>
        </div>
      </section>
    </div>
  );
}
