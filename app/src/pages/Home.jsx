import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Media from '../components/Media.jsx';
import HeroBanner from '../components/HeroBanner.jsx';
import Logo from '../components/Logo.jsx';
import Collections from '../components/Collections.jsx';
import { Arrow, ArrowUpRight, WhatsApp, Phone, Instagram, Pin } from '../components/Icons.jsx';
import { CONFIG } from '../data/config.js';
import { OCCASIONS, PRODUCTS } from '../data/products.js';
import { helloWA, setMeta } from '../lib/helpers.js';
import { ScrollTrigger, useScrollAnimations } from '../lib/anim.js';

const ArrowBtn = () => <span className="arrow"><Arrow /></span>;

/* ---------------- Featured categories (occasions) ---------------- */
const CAT_TINTS = ['#f3e4de', '#e3e8de', '#ebe1ec', '#efe6d8', '#dfe7ec', '#f1dcdc'];
function OccasionIndex() {
  const count = (id) => PRODUCTS.filter((p) => p.occasion === id).length;
  return (
    <section className="section cats" aria-labelledby="occ-title">
      <div className="wrap">
        <div className="cats__head">
          <div>
            <span className="cats__label">Categories</span>
            <h2 className="h2" id="occ-title" data-split>Shop by <em>occasion</em></h2>
          </div>
          <p data-reveal>
            <span className="cats__sub-d">Hand-picked hampers for every celebration, wrapped with care and ready to make someone’s day.</span>
            <span className="cats__sub-m">Find the perfect gift for every special moment.</span>
          </p>
        </div>
        <ul className="cats__row" data-reveal>
          {OCCASIONS.map((o, i) => {
            const n = count(o.id);
            return (
              <li key={o.id}>
                <Link className="cat" to={`/shop?occasion=${o.id}`} style={{ '--tint': CAT_TINTS[i % CAT_TINTS.length] }}>
                  <span className="cat__img"><Media src={o.image} alt="" style={o.pos ? { objectPosition: o.pos } : undefined} /></span>
                  <span className="cat__foot">
                    <span>
                      <strong>{o.name}</strong>
                      <small>{n ? `${n} ${n === 1 ? 'hamper' : 'hampers'}` : 'Coming soon'}</small>
                    </span>
                    <span className="cat__go" aria-hidden="true"><Arrow size={13} /></span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Testimonials: one minimal row, gliding ---------------- */
function Reviews() {
  const reviews = CONFIG.reviews || [];
  if (!reviews.length) return null;
  // Repeat the list so the row is always wider than the screen, then double it for a seamless loop.
  const base = [];
  while (base.length < 8) base.push(...reviews);
  const loop = [...base, ...base];
  return (
    <section className="section tq" aria-labelledby="rev-title">
      <div className="wrap tq__head">
        <h2 className="h2" id="rev-title" data-split>What our clients <em>say about us.</em></h2>
      </div>

      {/* Screen readers get the reviews once, as a plain list */}
      <ul className="sr-only">
        {reviews.map((r, i) => <li key={i}>{r.text} — {r.name}, {r.occasion}</li>)}
      </ul>

      <div className="tq__viewport" aria-hidden="true">
        <ul className="tq__track">
          {loop.map((r, i) => (
            <li key={i} className={`tq-card${i % 2 ? ' tq-card--peach' : ''}`}>
              <span className="tq-card__label">Testimonial</span>
              <p className="tq-card__text">{r.text}</p>
              <span className="tq-card__mark">”</span>
              <span className="tq-card__who">
                {r.avatar ? <img src={r.avatar} alt="" loading="lazy" /> : <span className="tq-card__mono">{(r.name || '?').trim().charAt(0).toUpperCase()}</span>}
                <span><strong>{r.name}</strong><small>{r.occasion}</small></span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Stay connected ---------------- */
function Connect() {
  const rows = [{ href: helloWA(), ext: true, icon: <WhatsApp />, k: 'WhatsApp', v: 'Chat with us' }];
  if (CONFIG.phoneHref) rows.push({ href: CONFIG.phoneHref, icon: <Phone />, k: 'Call us', v: CONFIG.phoneDisplay });
  if (CONFIG.instagramUrl) rows.push({ href: CONFIG.instagramUrl, ext: true, icon: <Instagram />, k: 'Instagram', v: CONFIG.instagramHandle });
  if (CONFIG.mapsUrl) rows.push({ href: CONFIG.mapsUrl, ext: true, icon: <Pin />, k: CONFIG.locationLabel, v: CONFIG.locationAddress });
  return (
    <section className="section connect" id="contact" aria-labelledby="connect-title" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="connect__card" data-reveal>
          <div className="connect__left">
            <span className="eyebrow">Stay Connected</span>
            <span className="script">Let’s talk</span>
            <h2 id="connect-title">gifting.</h2>
            <p>Planning a surprise, a bulk order or something completely custom? Message us and we’ll help you put it together.</p>
            <a className="btn btn--wa" href={helloWA()} target="_blank" rel="noopener noreferrer" data-magnetic>Chat on WhatsApp <ArrowBtn /></a>
          </div>
          <div className="connect__list">
            {rows.map((r) => (
              <a key={r.k} className="connect__row" href={r.href} {...(r.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                <span className="connect__ico">{r.icon}</span>
                <span><small>{r.k}</small><strong>{r.v}</strong></span>
                <span className="go" aria-hidden="true"><ArrowUpRight /></span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Page ---------------- */
export default function Home() {
  const root = useRef(null);
  useEffect(() => setMeta('Hamperley | Luxury Gift Hampers, Bouquets & Surprises', 'Hamperley curates luxury gift hampers for birthdays, anniversaries, engagements, weddings, pregnancy and chocolate lovers. Hand-wrapped and ordered easily on WhatsApp.'), []);
  useScrollAnimations(root);
  useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 600); return () => clearTimeout(t); }, []);

  return (
    <div ref={root}>
      <HeroBanner />

      <Collections />

      <OccasionIndex />
      <Reviews />

      {/* About preview */}
      <section className="section" aria-labelledby="story-title">
        <div className="wrap story-mosaic">
          {/* Small phones: giveaway banner (copy left, perfume box right) */}
          <article className="tile story-banner" aria-labelledby="giveaway-title">
            <img className="story-banner__img" src="/assets/img/hero-parfum-m.webp" alt="" loading="lazy" />
            <div className="story-banner__body">
              <span className="story-banner__logo"><Logo decorative /></span>
              <span className="story-banner__tag">Gifts · Hampers · Surprises</span>
              <h3 id="giveaway-title" className="story-banner__title"><span>Early Access</span>Giveaway</h3>
              <Link className="story-banner__btn" to="/about">Discover our story <Arrow size={14} /></Link>
            </div>
          </article>
          <figure className="tile tile--img-a" data-reveal-img style={{ margin: 0 }}>
            <img src="/assets/img/giveaway.webp" srcSet="/assets/img/giveaway-m.webp 700w, /assets/img/giveaway.webp 1086w" sizes="(max-width: 900px) 92vw, 42vw" alt="Hamperley Early Access Giveaway: a Hamperley Eau de Parfum bottle in a red gift box with a satin bow, a rose and a heart tag" loading="lazy" width="1086" height="1448" style={{ objectPosition: '50% 30%' }} />
          </figure>
          <div className="tile tile--text" data-reveal>
            <span className="eyebrow">Our Story</span>
            <h2 id="story-title">Every box begins with <em>a feeling</em></h2>
            <p>Hamperley began with a simple belief: the best gifts feel personal. Each hamper is planned around the person receiving it, then arranged, wrapped and tied by hand.</p>
            <p style={{ marginTop: '1.6rem' }}><Link className="btn btn--light" to="/about" data-magnetic>Discover Our Story <ArrowBtn /></Link></p>
          </div>
          <div className="tile tile--quote" data-reveal data-delay=".1">
            <span className="script" style={{ fontSize: '2.4rem' }}>thoughtful</span>
            <p>“Big happiness is often hidden in little things.”</p>
          </div>
          <figure className="tile tile--img-b" data-reveal-img style={{ margin: 0 }}>
            <img src="/assets/img/engagement-her.webp" alt="An engagement ring in a black velvet box with pink roses, baby's breath and an 'Engaged' card" loading="lazy" width="1400" height="788" />
          </figure>
        </div>
      </section>

      <Connect />
    </div>
  );
}
