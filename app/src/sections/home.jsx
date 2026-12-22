import { cdn } from '../content/shared.js';
import { Link } from 'react-router-dom';
import Media from '../components/Media.jsx';
import Logo from '../components/Logo.jsx';
import SmartLink from '../components/SmartLink.jsx';
import { Arrow, ArrowUpRight, WhatsApp, Phone, Instagram, Pin } from '../components/Icons.jsx';
import { CONFIG, OCCASIONS, PRODUCTS, getContent } from '../content/store.js';
import { helloWA, telLink } from '../lib/helpers.js';

const ArrowBtn = () => <span className="arrow"><Arrow /></span>;
export const CAT_TINTS = ['#f3e4de', '#e3e8de', '#ebe1ec', '#efe6d8', '#dfe7ec', '#f1dcdc'];

/** Picture, name and hamper count shared by the Home and Shop occasion cards. */
export function OccasionFace({ o }) {
  const n = PRODUCTS.filter((p) => p.occasion === o.id).length;
  return (<>
    <span className="cat__img"><Media media={o.media} alt="" /></span>
    <span className="cat__foot">
      <span><strong>{o.name}</strong><small>{n ? `${n} ${n === 1 ? 'hamper' : 'hampers'}` : 'Coming soon'}</small></span>
      <span className="cat__go" aria-hidden="true"><Arrow size={13} /></span>
    </span>
  </>);
}

export function Occasions({ data: d }) {
  return (
    <section className="section cats" aria-labelledby="occ-title">
      <div className="wrap">
        <div className="cats__head">
          <div>
            {d.label && <span className="cats__label">{d.label}</span>}
            <h2 className="h2" id="occ-title" data-split>{d.title} <em>{d.accent}</em></h2>
          </div>
          <p data-reveal>
            <span className="cats__sub-d">{d.text}</span>
            <span className="cats__sub-m">{d.textMobile || d.text}</span>
          </p>
        </div>
        <ul className="cats__row" data-reveal>
          {OCCASIONS.map((o, i) => (
            <li key={o.id}>
              <Link className="cat" to={`/shop?occasion=${o.id}`} style={{ '--tint': CAT_TINTS[i % CAT_TINTS.length] }}><OccasionFace o={o} /></Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* One minimal row, gliding */
export function Reviews({ data: d }) {
  const reviews = getContent().reviews.filter((r) => r.visible && r.text);
  if (!reviews.length) return null;
  // Repeat the list so the row is always wider than the screen, then double it for a seamless loop.
  const base = [];
  while (base.length < 8) base.push(...reviews);
  const loop = [...base, ...base];
  return (
    <section className="section tq" aria-labelledby="rev-title">
      <div className="wrap tq__head">
        <h2 className="h2" id="rev-title" data-split>{d.title} <em>{d.accent}</em></h2>
      </div>
      {/* Screen readers get the reviews once, as a plain list */}
      <ul className="sr-only">
        {reviews.map((r) => <li key={r.id}>{r.text} — {r.name}, {r.occasion}</li>)}
      </ul>
      <div className="tq__viewport" aria-hidden="true">
        <ul className="tq__track">
          {loop.map((r, i) => (
            <li key={i} className={`tq-card${i % 2 ? ' tq-card--peach' : ''}`}>
              <span className="tq-card__label">Testimonial</span>
              <p className="tq-card__text">{r.text}</p>
              <span className="tq-card__mark">”</span>
              <span className="tq-card__who">
                {r.photo ? <img src={cdn(r.photo, 200)} alt="" loading="lazy" /> : <span className="tq-card__mono">{(r.name || '?').trim().charAt(0).toUpperCase()}</span>}
                <span><strong>{r.name}</strong><small>{r.occasion}</small></span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Story({ data: d }) {
  const p = d.phone;
  return (
    <section className="section" aria-labelledby="story-title">
      <div className="wrap story-mosaic">
        {/* Small phones: banner (copy left, picture right) */}
        <article className="tile story-banner" aria-labelledby="giveaway-title">
          <Media className="story-banner__img" media={p.media} alt="" />
          <div className="story-banner__body">
            <span className="story-banner__logo"><Logo decorative /></span>
            <span className="story-banner__tag">{p.tag}</span>
            <h3 id="giveaway-title" className="story-banner__title"><span>{p.title1}</span>{p.title2}</h3>
            {p.button && <SmartLink className="story-banner__btn" to={p.link}>{p.button} <Arrow size={14} /></SmartLink>}
          </div>
        </article>
        <figure className="tile tile--img-a" data-reveal-img style={{ margin: 0 }}><Media media={d.mediaA} /></figure>
        <div className="tile tile--text" data-reveal>
          {d.label && <span className="eyebrow">{d.label}</span>}
          <h2 id="story-title">{d.title} <em>{d.accent}</em></h2>
          <p>{d.text}</p>
          {d.button && <p style={{ marginTop: '1.6rem' }}><SmartLink className="btn btn--light" to={d.link} data-magnetic>{d.button} <ArrowBtn /></SmartLink></p>}
        </div>
        <div className="tile tile--quote" data-reveal data-delay=".1">
          <span className="script" style={{ fontSize: '2.4rem' }}>{d.word}</span>
          <p>{d.quote}</p>
        </div>
        <figure className="tile tile--img-b" data-reveal-img style={{ margin: 0 }}><Media media={d.mediaB} /></figure>
      </div>
    </section>
  );
}

export function Connect({ data: d }) {
  const tel = telLink();
  const rows = [{ href: helloWA(), ext: true, icon: <WhatsApp />, k: 'WhatsApp', v: 'Chat with us' }];
  if (tel) rows.push({ href: tel, icon: <Phone />, k: 'Call us', v: CONFIG.phone });
  if (CONFIG.instagramUrl) rows.push({ href: CONFIG.instagramUrl, ext: true, icon: <Instagram />, k: 'Instagram', v: CONFIG.instagramHandle });
  if (CONFIG.mapsUrl) rows.push({ href: CONFIG.mapsUrl, ext: true, icon: <Pin />, k: CONFIG.locationLabel, v: CONFIG.locationAddress });
  return (
    <section className="section connect" id="contact" aria-labelledby="connect-title" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="connect__card" data-reveal>
          <div className="connect__left">
            {d.label && <span className="eyebrow">{d.label}</span>}
            <span className="script">{d.script}</span>
            <h2 id="connect-title">{d.title}</h2>
            <p>{d.text}</p>
            {d.button && <SmartLink className="btn btn--wa" to={d.link} data-magnetic>{d.button} <ArrowBtn /></SmartLink>}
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
