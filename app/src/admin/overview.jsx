/* The first screen: hampers in the shop, how the range is spread, the numbers, and the website checklist. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PiArrowRightBold, PiArrowUpRightBold, PiConfettiFill, PiGiftFill, PiImagesFill, PiQuotesFill, PiSlideshowFill, PiStarFill } from 'react-icons/pi';
import { useStudio } from './studio.jsx';
import { AppIcon, Dialog, Dropdown } from './ui.jsx';
import { newProduct } from './catalog.jsx';
import { inr } from '../lib/helpers.js';
import { slideIsLive } from '../content/shared.js';

/** What a visitor would notice, worked out from the content itself. Each check is done or still to do. */
export function checks(c) {
  const out = [];
  const add = (ok, short, done, todo, to) => out.push({ ok, short, title: ok ? done : todo, to });
  const s = c.settings;
  add(!!s.whatsappNumber.replace(/\D/g, ''), 'WhatsApp number', 'WhatsApp number added', 'Add your WhatsApp number', '/settings#contact');
  add(!/to be added/i.test(s.locationAddress), 'Shop address', 'Address is on the website', 'Add your address', '/settings#contact');
  const fake = c.reviews.filter((r) => r.visible && /^customer name$/i.test(r.name.trim())).length;
  add(!fake, 'Real reviews', 'Reviews are from real customers', 'Replace the sample reviews', '/reviews');
  const noPic = c.products.filter((p) => p.visible && !p.media.some((m) => m.src || m.mobile));
  add(!noPic.length, 'Hamper photos', 'Every hamper has a photo', `Add a photo to ${noPic[0]?.name}`, noPic.length ? `/products/${noPic[0].id}` : '/products');
  const noItems = c.products.filter((p) => p.visible && p.sizes.some((z) => z.on && !z.includes.length));
  add(!noItems.length, 'What’s inside', 'Every size says what’s inside', `Say what’s inside ${noItems[0]?.name}`, noItems.length ? `/products/${noItems[0].id}` : '/products');
  const hero = c.pages.home.sections.find((x) => x.type === 'hero');
  if (hero) add(hero.data.slides.some((x) => slideIsLive(x)), 'Home slider', 'A slide is showing on Home', 'Show a slide on Home', `/pages/home?section=${hero.id}`);
  const empty = c.occasions.filter((o) => o.visible && !c.products.some((p) => p.visible && p.occasion === o.id));
  add(!empty.length, 'Full occasions', 'Every occasion has a hamper', `Add a hamper for ${empty[0]?.name}`, '/products');
  return out;
}

export function AddMenu({ onClose }) {
  const { content, set } = useStudio();
  const go = useNavigate();
  const to = (path) => { onClose(); go(path); };
  const hero = content.pages.home.sections.find((x) => x.type === 'hero');
  const items = [
    [PiGiftFill, 'orange', 'Product', 'A new hamper for the shop', () => { const p = newProduct(content); set('products', (l) => [p, ...l]); to(`/products/${p.id}`); }],
    [PiSlideshowFill, 'blue', 'Home slide', 'An image or video at the top', () => to(`/pages/home?section=${hero?.id}`)],
    [PiImagesFill, 'green', 'Photos and videos', 'Upload to your library', () => to('/media')],
    [PiQuotesFill, 'yellow', 'Review', 'Words from a customer', () => to('/reviews')]
  ];
  return <Dialog title="Add something new" onClose={onClose}><ul className="st-types">{items.map(([I, tone, t, d, run]) => <li key={t}><button onClick={run}><AppIcon icon={I} tone={tone} /><span><b>{t}</b><small>{d}</small></span></button></li>)}</ul></Dialog>;
}

/** A round progress ring, 0 to 100. */
export function Ring({ value, size = 64, label }) {
  const r = 26, len = 2 * Math.PI * r;
  return (
    <span className="st-ring" style={{ width: size, height: size }} role="img" aria-label={label || `${value}%`}>
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r={r} className="st-ring__track" /><circle cx="32" cy="32" r={r} className="st-ring__bar" strokeDasharray={len} strokeDashoffset={len * (1 - value / 100)} /></svg>
      <b aria-hidden="true">{value}<small>%</small></b>
    </span>
  );
}

/* ---------- hampers in the shop ---------- */
const TONES = ['wine', 'rose', 'gold'];
function HamperCard({ p, occasion, tone }) {
  const on = p.sizes.filter((z) => z.on);
  const low = on.length ? Math.min(...on.map((z) => z.offer || z.price)) : 0;
  const [first, ...rest] = p.name.trim().split(/\s+/);
  return (
    <Link to={`/products/${p.id}`} className={`st-hcard st-hcard--${tone}${p.soldOut ? ' is-sold' : ''}`}>
      <span className="st-hcard__art" aria-hidden="true"><PiGiftFill /></span>
      <span className="st-hcard__title"><b>{first}{rest.length > 0 && <><br />{rest.join(' ')}</>}</b><small>{occasion || 'No occasion'} · {p.soldOut ? 'Sold out' : on.length ? `from ${inr(low)}` : 'no sizes on'}</small></span>
      <span className="st-hcard__more"><PiArrowUpRightBold />Edit hamper</span>
    </Link>
  );
}

/* ---------- how the range is spread ---------- */
function smooth(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    // control points stay between the two ends, so the curve never dips below zero or above the peak
    const lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]), c = (v) => Math.min(hi, Math.max(lo, v));
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${c(p1[1] + (p2[1] - p0[1]) / 6)} ${p2[0] - (p3[0] - p1[0]) / 6},${c(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
function RangeChart({ content }) {
  const [by, setBy] = useState('occasion');
  const live = content.products.filter((p) => p.visible);
  const whoOf = (p) => (p.for?.length > 1 ? 'both' : p.for?.[0] || 'her');
  const data = by === 'occasion'
    ? content.occasions.filter((o) => o.visible).map((o) => ({ label: o.name, n: live.filter((p) => p.occasion === o.id).length }))
    : [['her', 'For her'], ['him', 'For him'], ['both', 'For both']].map(([id, label]) => ({ label, n: live.filter((p) => whoOf(p) === id).length }));
  const max = Math.max(...data.map((d) => d.n), 0);
  const step = max > 8 ? 2 : 1;
  const top = Math.max(4, Math.ceil((max + 1) / step) * step);
  const x = (i) => (data.length < 2 ? 50 : 4 + (i / (data.length - 1)) * 92);
  const y = (n) => 100 - (n / top) * 84;
  const pts = data.map((d, i) => [x(i), y(d.n)]);
  const line = smooth(pts);
  const best = data.reduce((a, d, i) => (d.n > data[a].n ? i : a), 0);
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const gaps = data.filter((d) => !d.n);
  return (
    <section className="st-card st-range">
      <header>
        <span><h2>Your hamper range</h2><small>{gaps.length ? `${gaps.map((g) => g.label).join(', ')} ${gaps.length === 1 ? 'has' : 'have'} no hampers yet` : 'Hampers in the shop, counted'}</small></span>
        <Dropdown className="st-dd--pill" label="Count hampers" value={by} onChange={setBy} options={[['occasion', 'By occasion'], ['who', 'By who it’s for']]} />
      </header>
      {data.length ? (
        <div className="st-range__plot">
          {ticks.map((t) => <span key={t} className="st-range__y" style={{ top: `${y(t)}%` }}>{t}</span>)}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="st-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c62a50" stopOpacity=".55" /><stop offset="1" stopColor="#c62a50" stopOpacity="0" /></linearGradient></defs>
            {ticks.map((t) => <line key={t} x1="0" x2="100" y1={y(t)} y2={y(t)} className="st-range__grid" />)}
            {line && <path d={`${line} L${pts.at(-1)[0]},100 L${pts[0][0]},100 Z`} fill="url(#st-area)" />}
            {line && <path d={line} className="st-range__line" />}
          </svg>
          {pts.map(([px, py], i) => <span key={i} className={`st-range__dot${i === best ? ' is-top' : ''}${data[i].n ? '' : ' is-zero'}`} style={{ left: `${px}%`, top: `${py}%` }} title={`${data[i].label}: ${data[i].n}`} />)}
          <span className={`st-range__tip${pts[best][0] < 18 ? ' is-left' : pts[best][0] > 82 ? ' is-right' : ''}`} style={{ left: `${pts[best][0]}%`, top: `${pts[best][1]}%` }}><small>Most hampers<br />{data[best].label}</small><b>{data[best].n}</b></span>
          {data.map((d, i) => <span key={d.label} className="st-range__x" style={{ left: `${x(i)}%` }}>{d.label}</span>)}
        </div>
      ) : <p className="st-note">Add an occasion to see your range.</p>}
      <ul className="sr">{data.map((d) => <li key={d.label}>{d.label}: {d.n} hampers</li>)}</ul>
    </section>
  );
}

export function Overview() {
  const { content } = useStudio();
  const list = checks(content);
  const done = list.filter((x) => x.ok).length;
  const live = content.products.filter((p) => p.visible);
  const occasions = content.occasions.filter((o) => o.visible);
  const name = (id) => content.occasions.find((o) => o.id === id)?.name;
  return (
    <section className="st-ov">
      <h1 className="sr">Overview</h1>
      <section className="st-shelf">
        <header><h2>In your shop</h2><Link to="/products" className="st-outline">See all</Link></header>
        <div className="st-shelf__grid">
          {live.slice(0, 3).map((p, i) => <HamperCard key={p.id} p={p} tone={TONES[i % 3]} occasion={name(p.occasion)} />)}
          {!live.length && <p className="st-note">No hampers are showing yet. <Link to="/products" className="st-link">Add your first hamper</Link></p>}
        </div>
      </section>

      <div className="st-ov__row">
        <RangeChart content={content} />
        <div className="st-ov__side">
          <div className="st-tiles">
            <Link to="/products" className="st-card st-tile">
              <h3>Hampers live</h3>
              <span className="st-tile__row"><b>{live.length}</b><span className="st-bubble st-bubble--ruby"><PiGiftFill /></span></span>
              <small>{live.filter((p) => p.soldOut).length ? `${live.filter((p) => p.soldOut).length} sold out` : 'All in stock'}</small>
            </Link>
            <Link to="/categories" className="st-card st-tile">
              <h3>Occasions</h3>
              <span className="st-tile__row"><b>{occasions.length}</b><span className="st-bubble st-bubble--gold"><PiConfettiFill /></span></span>
              <small>{content.reviews.filter((r) => r.visible).length} reviews showing</small>
            </Link>
          </div>
          <section className="st-card st-medals">
            <header><span><h2>Website checklist</h2><small>{done === list.length ? 'Ready for customers' : 'Tap one to finish it'}</small></span><b>{done}/{list.length}</b></header>
            <ul>{list.map((t) => (
              <li key={t.short}><Link to={t.to} className={`st-medal${t.ok ? ' is-done' : ''}`} title={t.title}>
                <span className="st-medal__art" aria-hidden="true"><span><PiStarFill /></span></span>
                <span>{t.short}</span><span className="sr">{t.ok ? 'done' : 'to do'}: {t.title}</span>
              </Link></li>))}
            </ul>
            <Link to={list.find((t) => !t.ok)?.to || '/settings'} className="st-medals__next">{done === list.length ? 'Open settings' : list.find((t) => !t.ok).title}<PiArrowRightBold /></Link>
          </section>
        </div>
      </div>
    </section>
  );
}
