import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import Media from '../components/Media.jsx';
import { Arrow, Close, GiftArt, Sliders, WhatsApp } from '../components/Icons.jsx';
import { useSite } from '../components/SiteContext.jsx';
import { CONFIG } from '../data/config.js';
import { OCCASIONS, PRODUCTS } from '../data/products.js';

/* Occasions that belong to a gender filter. An occasion without `for` suits everyone. */
const occasionsFor = (g) => OCCASIONS.filter((o) => g === 'all' || !o.for || o.for.includes(g));
import { inr, sizeById, fromPrice, occasionById, waLink, helloWA, setMeta, prefersReducedMotion } from '../lib/helpers.js';
import { gsap, useScrollAnimations } from '../lib/anim.js';

const PF = CONFIG.priceFilter;
const GENDERS = [
  { id: 'all', label: 'All' },
  { id: 'her', label: 'For Her', sym: '♀' },
  { id: 'him', label: 'For Him', sym: '♂' }
];

/* ---------- URL <-> filter state ---------- */
function readParams(sp) {
  const occ = sp.get('occasion');
  const mn = parseInt(sp.get('min'), 10), mx = parseInt(sp.get('max'), 10);
  const min = Number.isFinite(mn) ? Math.max(PF.min, Math.min(mn, PF.max)) : PF.min;
  return {
    occasion: OCCASIONS.some((o) => o.id === occ) ? occ : 'all',
    for: ['her', 'him'].includes(sp.get('for')) ? sp.get('for') : 'all',
    min,
    max: Number.isFinite(mx) ? Math.min(PF.max, Math.max(mx, min)) : PF.max,
    sort: ['low', 'high'].includes(sp.get('sort')) ? sp.get('sort') : 'featured',
    q: (sp.get('q') || '').slice(0, 60)
  };
}
function toParams(s) {
  const p = {};
  if (s.occasion !== 'all') p.occasion = s.occasion;
  if (s.for !== 'all') p.for = s.for;
  if (s.min !== PF.min) p.min = String(s.min);
  if (s.max !== PF.max) p.max = String(s.max);
  if (s.sort !== 'featured') p.sort = s.sort;
  if (s.q) p.q = s.q;
  return p;
}

/* ---------- Dual-thumb price slider ---------- */
function PriceRange({ min, max, onChange, idSuffix }) {
  const span = PF.max - PF.min;
  const change = (which, v) => {
    let a = which === 'min' ? v : min, b = which === 'max' ? v : max;
    if (a > b - PF.step) { if (which === 'min') a = b - PF.step; else b = a + PF.step; }
    onChange(Math.max(PF.min, a), Math.min(PF.max, b));
  };
  return (
    <>
      <span className="price__out" aria-live="polite">{inr(min)} – {inr(max)}{max === PF.max ? '+' : ''}</span>
      <div className="range">
        <div className="range__track" />
        <div className="range__fill" style={{ left: `${((min - PF.min) / span) * 100}%`, right: `${100 - ((max - PF.min) / span) * 100}%` }} />
        <label className="sr-only" htmlFor={`min-${idSuffix}`}>Minimum price</label>
        <input id={`min-${idSuffix}`} type="range" min={PF.min} max={PF.max} step={PF.step} value={min} aria-valuetext={inr(min)}
          style={{ zIndex: min > PF.max - span * 0.1 ? 3 : 2 }} onChange={(e) => change('min', +e.target.value)} />
        <label className="sr-only" htmlFor={`max-${idSuffix}`}>Maximum price</label>
        <input id={`max-${idSuffix}`} type="range" min={PF.min} max={PF.max} step={PF.step} value={max} aria-valuetext={inr(max)}
          onChange={(e) => change('max', +e.target.value)} />
      </div>
    </>
  );
}

/* ---------- Price dropdown: quick ranges + fine-tune slider ---------- */
const PRESETS = [
  { label: 'Any price', a: PF.min, b: PF.max },
  // Ranges sized around the real hamper prices (₹999 / ₹1,999 / ₹2,999) so none comes up empty.
  { label: 'Under ₹1,500', a: PF.min, b: 1500 },
  { label: '₹1,500 – ₹2,500', a: 1500, b: 2500 },
  { label: '₹2,500 +', a: 2500, b: PF.max }
];
function PricePicker({ min, max, onChange, onPreset }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);
  const label = min === PF.min && max === PF.max ? 'Any price' : `${inr(min)} – ${inr(max)}${max === PF.max ? '+' : ''}`;
  return (
    <div className="fx__price" ref={box}>
      <span className="fx__label">Price</span>
      <button type="button" className={`fx__drop${open ? ' is-open' : ''}`} aria-expanded={open} aria-controls="price-panel" onClick={() => setOpen((v) => !v)}>
        {label}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <div className="fx__panel" id="price-panel" role="dialog" aria-label="Price range">
          <div className="fx__presets" role="group" aria-label="Quick price ranges">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" aria-pressed={min === p.a && max === p.b} onClick={() => onPreset(p.a, p.b)}>{p.label}</button>
            ))}
          </div>
          <div className="price fx__slider"><PriceRange min={min} max={max} onChange={onChange} idSuffix="bar" /></div>
          <button type="button" className="fx__done" onClick={() => setOpen(false)}>Done</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Sort dropdown: custom listbox (keyboard + screen-reader friendly) ---------- */
const SORTS = [
  { id: 'featured', label: 'Featured', hint: 'Our curated order' },
  { id: 'low', label: 'Price: low to high', hint: 'Most affordable first' },
  { id: 'high', label: 'Price: high to low', hint: 'Most indulgent first' }
];
function SortPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef(null);
  const btn = useRef(null);
  const list = useRef(null);
  const current = SORTS.find((o) => o.id === value) || SORTS[0];

  useEffect(() => {
    if (!open) return undefined;
    requestAnimationFrame(() => list.current?.focus());
    const onDoc = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [open]);

  const openMenu = () => { setActive(Math.max(0, SORTS.findIndex((o) => o.id === value))); setOpen(true); };
  const choose = (i) => { onChange(SORTS[i].id); setOpen(false); btn.current?.focus(); };
  const onListKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % SORTS.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + SORTS.length) % SORTS.length); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(SORTS.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape' || e.key === 'Tab') { setOpen(false); if (e.key === 'Escape') btn.current?.focus(); }
  };

  return (
    <div className="fx__sort" ref={box}>
      <span className="fx__label" id="sort-label">Sort</span>
      <button ref={btn} type="button" className={`fx__drop${open ? ' is-open' : ''}`} aria-haspopup="listbox" aria-expanded={open}
        aria-labelledby="sort-label sort-value" onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(); } }}>
        <span id="sort-value">{current.label}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <ul ref={list} className="fx__menu" role="listbox" tabIndex={-1} aria-labelledby="sort-label"
          aria-activedescendant={`sort-opt-${SORTS[active].id}`} onKeyDown={onListKey}>
          {SORTS.map((o, i) => (
            <li key={o.id} id={`sort-opt-${o.id}`} role="option" aria-selected={o.id === value}
              className={i === active ? 'is-active' : undefined} onMouseEnter={() => setActive(i)} onClick={() => choose(i)}>
              <span><strong>{o.label}</strong><small>{o.hint}</small></span>
              <svg className="fx__tick" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Gender segmented control with sliding pill ---------- */
function GenderSeg({ value, onChange }) {
  const seg = useRef(null);
  const [pill, setPill] = useState({ w: 0, x: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const on = seg.current?.querySelector('[aria-pressed="true"]');
      if (on) setPill({ w: on.offsetWidth, x: on.offsetLeft - 4 });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [value]);
  return (
    <div className="seg" ref={seg} role="group" aria-labelledby="gender-label">
      <span className="seg__pill" aria-hidden="true" style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />
      {GENDERS.map((g) => (
        <button key={g.id} type="button" aria-pressed={value === g.id} onClick={() => onChange(g.id)}>
          {g.label}{g.sym && <span aria-hidden="true"> {g.sym}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Shop hero: 4 promotional banners (real collections/services, no invented discounts) ---------- */
const BANNERS = [
  { id: 'signature', img: '/assets/img/hero-banner.webp', pos: '72% 50%', kicker: 'Signature hampers', title: 'Teddies, roses & sweet keepsakes', cta: 'Shop all', action: 'all',
    alt: 'A Hamperley gift box with a teddy bear, pink roses, a candle and chocolates tied with pink satin ribbon' },
  { id: 'him', img: '/assets/img/hero-him.webp', pos: '68% 50%', kicker: 'The Gentleman’s Edit', title: 'Refined boxes, made to impress', cta: 'Shop for him', action: 'him',
    alt: 'A black Hamperley keepsake box with a wristwatch and two fragrance bottles' },
  { id: 'parfum', img: '/assets/img/hero-parfum.webp', pos: '70% 50%', kicker: 'Hamperley Eau de Parfum', title: 'A scent to remember', cta: 'Enquire', action: 'parfum',
    alt: 'A Hamperley Eau de Parfum bottle in a red gift box with a satin bow and a rose' },
  { id: 'custom', img: '/assets/img/prod-sweetheart-anniversary-hamper.webp', pos: '50% 45%', kicker: 'Made to order', title: 'A hamper designed around them', cta: 'Plan yours', action: 'custom',
    alt: 'A plush teddy bear with a bouquet of red roses' }
];
const BANNER_MS = 5000;

function ShopBanners({ onAction }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const rm = prefersReducedMotion();
  const go = (n) => setI((n + BANNERS.length) % BANNERS.length);

  useEffect(() => {
    if (rm || paused) return undefined;
    const t = setTimeout(() => go(i + 1), BANNER_MS);
    return () => clearTimeout(t);
  }, [i, paused, rm]);

  const b = BANNERS[i];
  return (
    <section
      className="sb" aria-roledescription="carousel" aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); touchX.current = null; }}
    >
      {BANNERS.map((s, k) => (
        <figure key={s.id} className={`sb__slide${k === i ? ' is-on' : ''}`} aria-hidden={k !== i} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${BANNERS.length}`}>
          <img src={s.img} alt={s.alt} style={{ objectPosition: s.pos }} loading={k === 0 ? 'eager' : 'lazy'} />
        </figure>
      ))}
      {/* The whole banner is the link: no text overlay, the photo speaks for itself */}
      <button type="button" className="sb__hit" onClick={() => onAction(b.action)} aria-label={`${b.kicker}: ${b.title}. ${b.cta}`} />
      <div className="sb__ctrl">
        <div className="sb__dots" role="group" aria-label="Choose banner">
          {BANNERS.map((s, k) => (
            <button key={s.id} type="button" aria-label={`Show banner ${k + 1}: ${s.kicker}`} aria-current={k === i ? 'true' : undefined} onClick={() => go(k)}>
              <span style={k === i && !paused && !rm ? { animationDuration: `${BANNER_MS}ms` } : undefined} />
            </button>
          ))}
        </div>
        <div className="sb__arrows">
          <button type="button" aria-label="Previous banner" onClick={() => go(i - 1)}><Arrow size={14} /></button>
          <button type="button" aria-label="Next banner" onClick={() => go(i + 1)}><Arrow size={14} /></button>
        </div>
      </div>
    </section>
  );
}

export default function Shop() {
  const [sp, setSp] = useSearchParams();
  const s = useMemo(() => readParams(sp), [sp]);
  const [draftPrice, setDraftPrice] = useState(null); // live slider value before it is committed to the URL
  const [sheetOpen, setSheetOpen] = useState(false);
  const { ready } = useSite();
  const root = useRef(null);
  const grid = useRef(null);
  const sheetPanel = useRef(null);
  const sheetReturn = useRef(null);
  const commitTimer = useRef(null);

  const update = (patch) => setSp(toParams({ ...s, ...patch }), { replace: true });
  // Switching For Her / For Him clears an occasion that doesn't belong to the new choice.
  const pickFor = (g) => update({ for: g, ...(s.occasion !== 'all' && !occasionsFor(g).some((o) => o.id === s.occasion) ? { occasion: 'all' } : {}) });
  const visibleOcc = occasionsFor(s.for);
  const min = draftPrice ? draftPrice[0] : s.min;
  const max = draftPrice ? draftPrice[1] : s.max;
  // Dragging: the slider + label update instantly; products refresh once the handle settles.
  const glide = useRef(null);
  const onPrice = (a, b) => {
    if (glide.current) glide.current.kill();
    setDraftPrice([a, b]);
    clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => { update({ min: a, max: b }); setDraftPrice(null); }, 260);
  };
  // Quick ranges: the handles glide smoothly to the new values, then the products refresh.
  const onPreset = (a, b) => {
    clearTimeout(commitTimer.current);
    if (glide.current) glide.current.kill();
    if (prefersReducedMotion()) { update({ min: a, max: b }); setDraftPrice(null); return; }
    const v = { a: min, b: max };
    glide.current = gsap.to(v, {
      a, b, duration: 0.45, ease: 'power3.inOut',
      onUpdate: () => setDraftPrice([Math.round(v.a / PF.step) * PF.step, Math.round(v.b / PF.step) * PF.step]),
      onComplete: () => { update({ min: a, max: b }); setDraftPrice(null); glide.current = null; }
    });
  };

  /* ---------- Filtering ---------- */
  // Products filter on the committed price (URL), not the live slider value, so the grid never flickers mid-drag.
  const pricesInRange = (p) => p.sizes.map((id) => sizeById(id).price).filter((v) => v >= s.min && v <= s.max);
  const displayPrice = (p) => { const r = pricesInRange(p); return r.length ? Math.min(...r) : fromPrice(p); };
  const list = useMemo(() => {
    const q = s.q.toLowerCase();
    let l = PRODUCTS.filter((p) =>
      (s.occasion === 'all' || p.occasion === s.occasion) &&
      (s.for === 'all' || p.for.includes(s.for)) &&
      pricesInRange(p).length > 0 &&
      (!q || [p.name, p.short, occasionById(p.occasion).name, p.includes.join(' ')].join(' ').toLowerCase().includes(q)));
    if (s.sort === 'low') l = [...l].sort((a, b) => displayPrice(a) - displayPrice(b));
    if (s.sort === 'high') l = [...l].sort((a, b) => displayPrice(b) - displayPrice(a));
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s]);

  const occ = s.occasion !== 'all' ? occasionById(s.occasion) : null;
  const forTxt = s.for === 'her' ? ' for her' : s.for === 'him' ? ' for him' : '';

  useEffect(() => {
    setMeta(occ ? `${occ.title} | ${CONFIG.brand}` : `Shop Gift Hampers by Occasion | ${CONFIG.brand}`,
      'Shop Hamperley gift hampers by occasion: birthday, anniversary, engagement, wedding, pregnancy and chocolate. Filter by For Her, For Him and price, then order on WhatsApp.');
  }, [occ]);

  useScrollAnimations(root);

  /* Grid entrance + re-filter animation */
  const firstGrid = useRef(true);
  const listKey = list.map((p) => p.slug).join(',');
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !grid.current) return;
    const cards = grid.current.children;
    gsap.killTweensOf(cards);
    if (firstGrid.current) { if (!ready) return; firstGrid.current = false; gsap.from(cards, { y: 60, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', delay: 0.2, clearProps: 'transform,opacity' }); return; }
    // Only when the set of products changes: a soft, quick fade.
    gsap.fromTo(cards, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' });
  }, [listKey, ready]);

  /* Mobile sheet */
  const closeSheet = () => {
    const done = () => { setSheetOpen(false); sheetReturn.current?.focus?.(); };
    if (prefersReducedMotion()) done();
    else gsap.to(sheetPanel.current, { yPercent: 100, duration: 0.4, ease: 'power3.in', onComplete: done });
  };
  useEffect(() => {
    if (!sheetOpen) return undefined;
    sheetReturn.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    if (!prefersReducedMotion()) gsap.fromTo(sheetPanel.current, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'power4.out' });
    setTimeout(() => sheetPanel.current?.querySelector('.icon-btn')?.focus(), 60);
    const onKey = (e) => { if (e.key === 'Escape') closeSheet(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen]);

  const chips = [];
  if (occ) chips.push({ k: 'occasion', label: occ.title, clear: { occasion: 'all' } });
  if (s.for !== 'all') chips.push({ k: 'for', label: s.for === 'her' ? 'For Her' : 'For Him', clear: { for: 'all' } });
  if (s.min !== PF.min || s.max !== PF.max) chips.push({ k: 'price', label: `${inr(s.min)} – ${inr(s.max)}`, clear: { min: PF.min, max: PF.max } });
  if (s.q) chips.push({ k: 'q', label: `“${s.q}”`, clear: { q: '' } });
  const countTxt = `${list.length} ${list.length === 1 ? 'hamper' : 'hampers'}`;
  const occHasNone = occ && !PRODUCTS.some((p) => p.occasion === occ.id);

  return (
    <div ref={root}>
      <section className="sh" aria-labelledby="shop-title">
        <div className="wrap sh__grid">
          <div className="sh__copy">
            <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>Shop</span></nav>
            <h1 id="shop-title">Gift hampers<br /><em>made to be felt</em></h1>
            <p>Curated, hand-wrapped hampers for every celebration. Pick an occasion, choose who it’s for and order in a few taps on WhatsApp.</p>
            <div className="sh__btns">
              <a className="sh__btn sh__btn--dark" href="#catalog">Browse hampers</a>
              <a className="sh__btn" href={helloWA()} target="_blank" rel="noopener noreferrer"><WhatsApp size={15} /> Order on WhatsApp</a>
            </div>
          </div>
          <ShopBanners onAction={(a) => {
            const toCatalog = () => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            if (a === 'all') { update({ for: 'all', occasion: 'all' }); toCatalog(); }
            else if (a === 'him') { pickFor('him'); toCatalog(); }
            else if (a === 'parfum') window.open(waLink(`Hello ${CONFIG.brand}! I’d like to know more about the Hamperley Eau de Parfum gift box.`), '_blank', 'noopener');
            else if (a === 'custom') window.open(waLink(`Hello ${CONFIG.brand}! I’d like a custom hamper. Here’s what I have in mind:`), '_blank', 'noopener');
          }} />
        </div>
      </section>

      <section className="section sh-cats" aria-labelledby="cat-title">
        <div className="wrap">
          <div className="cats__head">
            <div>
              <span className="cats__label">Categories</span>
              <h2 className="h2" id="cat-title">Shop by <em>occasion</em></h2>
            </div>
            <p>Tap an occasion to filter the collection below.</p>
          </div>
          <div className="cats__row sh-cats__row" role="group" aria-label="Filter by occasion">
            {visibleOcc.map((o) => { const i = OCCASIONS.indexOf(o);
              const n = PRODUCTS.filter((p) => p.occasion === o.id).length;
              const on = s.occasion === o.id;
              return (
                <button key={o.id} type="button" className={`cat${on ? ' is-on' : ''}`} aria-pressed={on}
                  style={{ '--tint': ['#f3e4de', '#e3e8de', '#ebe1ec', '#efe6d8', '#dfe7ec', '#f1dcdc'][i % 6] }}
                  onClick={() => { update({ occasion: on ? 'all' : o.id }); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); }}>
                  <span className="cat__img"><Media src={o.image} alt="" style={o.pos ? { objectPosition: o.pos } : undefined} /></span>
                  <span className="cat__foot">
                    <span><strong>{o.name}</strong><small>{n ? `${n} ${n === 1 ? 'hamper' : 'hampers'}` : 'Coming soon'}</small></span>
                    <span className="cat__go" aria-hidden="true"><Arrow size={13} /></span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="filters fx" id="catalog">
        <div className="wrap">
          <div className="fx__bar">
            <div className="fx__group fx__group--gender">
              <span className="fx__label" id="gender-label">Gift for</span>
              <GenderSeg value={s.for} onChange={pickFor} />
            </div>
            <span className="fx__sep" aria-hidden="true" />
            <PricePicker min={min} max={max} onChange={onPrice} onPreset={onPreset} />
            <span className="fx__sep fx__sep--sort" aria-hidden="true" />
            <SortPicker value={s.sort} onChange={(v) => update({ sort: v })} />
            <div className="fx__end">
              <span className="fx__count" aria-live="polite">{countTxt}</span>
              {chips.length > 0 && <button type="button" className="fx__clear" onClick={() => setSp({}, { replace: true })}>Clear</button>}
              <button className="fx__toggle" type="button" aria-haspopup="dialog" onClick={() => setSheetOpen(true)}>
                <Sliders /> Filters{chips.length ? ` · ${chips.length}` : ''}
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="wrap" aria-labelledby="results-title" style={{ paddingBottom: 'var(--section)' }}>
        <div className="results-head">
          <h2 id="results-title">{occ ? occ.name : 'All'} <em>hampers{forTxt}</em></h2>
          <p className="results-count" aria-live="polite">{countTxt}</p>
        </div>
        {chips.length > 0 && (
          <div className="active-filters">
            {chips.map((c) => (
              <button key={c.k} className="chip" type="button" aria-label={`Remove filter ${c.label}`} onClick={() => update(c.clear)}>{c.label} <Close /></button>
            ))}
            <button className="chip" type="button" style={{ background: 'none' }} onClick={() => setSp({}, { replace: true })}>Clear all</button>
          </div>
        )}

        <div className="grid" ref={grid}>
          {list.length ? list.map((p) => <ProductCard key={p.slug} product={p} price={displayPrice(p)} />) : (
            <div className="empty">
              <div className="art"><GiftArt /></div>
              <h3>{occHasNone ? `${occ.title} are being curated` : 'No hampers match these filters'}</h3>
              <p>{occHasNone
                ? `We’re putting the finishing touches on this collection. Message us and we’ll put together a ${occ.name.toLowerCase()} hamper for you right now.`
                : 'Try a wider price range or a different occasion, or tell us what you have in mind and we’ll put it together.'}</p>
              <div className="actions">
                {!occHasNone && <button className="btn btn--ghost" type="button" onClick={() => setSp({}, { replace: true })}>Clear filters</button>}
                <a className="btn btn--wa" target="_blank" rel="noopener noreferrer"
                  href={occHasNone ? waLink(`Hello ${CONFIG.brand}! I’m looking for a ${occ.name.toLowerCase()} hamper. Could you share the options?`) : helloWA()}>Ask us on WhatsApp</a>
              </div>
            </div>
          )}
        </div>

        <aside className="bespoke" aria-labelledby="bespoke-title" data-reveal>
          <svg className="deco" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" /></svg>
          <div>
            <h2 id="bespoke-title">Dreaming of something <span className="script">custom?</span></h2>
            <p>Tell us who it’s for, your budget and the moment. We’ll curate a hamper around them.</p>
          </div>
          <a className="btn btn--light" target="_blank" rel="noopener noreferrer" data-magnetic
            href={waLink(`Hello ${CONFIG.brand}! I’d like a custom hamper. Here’s what I have in mind:`)}>Plan it on WhatsApp <span className="arrow"><Arrow /></span></a>
        </aside>
      </section>

      {sheetOpen && (
        <div className="sheet is-open" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
          <div className="sheet__scrim" onClick={closeSheet} />
          <div className="sheet__panel" ref={sheetPanel}>
            <div className="sheet__grip" aria-hidden="true" />
            <div className="sheet__head"><h2 id="sheet-title">Filters</h2><button className="icon-btn" type="button" aria-label="Close filters" onClick={closeSheet}><Close /></button></div>
            <div className="sheet__sec"><span className="filters__label">Gift for</span>
              <div className="sheet__chips" role="group" aria-label="Gift for">
                {GENDERS.map((g) => <button key={g.id} className="chip" type="button" aria-pressed={s.for === g.id} onClick={() => pickFor(g.id)}>{g.label}</button>)}
              </div>
            </div>
            <div className="sheet__sec"><span className="filters__label">Occasion</span>
              <div className="sheet__chips" role="group" aria-label="Occasion">
                {[{ id: 'all', name: 'All' }, ...visibleOcc].map((o) => <button key={o.id} className="chip" type="button" aria-pressed={s.occasion === o.id} onClick={() => update({ occasion: o.id })}>{o.name}</button>)}
              </div>
            </div>
            <div className="sheet__sec"><span className="filters__label">Price range</span>
              <div className="price"><PriceRange min={min} max={max} onChange={onPrice} idSuffix="sheet" /></div>
            </div>
            <div className="sheet__sec"><label className="filters__label" htmlFor="sort-sheet">Sort by</label>
              <div className="select"><select id="sort-sheet" style={{ width: '100%' }} value={s.sort} onChange={(e) => update({ sort: e.target.value })}>
                <option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option>
              </select></div>
            </div>
            <div className="sheet__foot">
              <button className="btn btn--ghost" type="button" onClick={() => setSp({}, { replace: true })}>Clear all</button>
              <button className="btn" type="button" onClick={closeSheet}>Show {countTxt}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
