import { useEffect, useRef, useState } from 'react';
import { useSite } from './SiteContext.jsx';
import Media from './Media.jsx';
import { Close, WhatsApp, Arrow, ArrowLeft } from './Icons.jsx';
import { CONFIG } from '../data/config.js';
import { productBySlug, occasionById, sizeById, forLabel, inr, waLink, prefersReducedMotion } from '../lib/helpers.js';
import { gsap } from '../lib/anim.js';

const RIBBON_HEX = { 'Blush Pink': '#f2c4c0', Ivory: '#f7efe3', 'Dusty Rose': '#c4857e', Espresso: '#3a241d' };

/** Product quick view: a premium pop-up with everything needed to choose and order a hamper. */
export default function QuickView() {
  const { quick, closeQuick, openOrder } = useSite();
  const p = quick ? productBySlug(quick) : null;
  if (!p) return null;
  return <QuickViewPanel key={p.slug} p={p} close={closeQuick} openOrder={openOrder} />;
}

function QuickViewPanel({ p, close, openOrder }) {
  const o = occasionById(p.occasion);
  const [size, setSize] = useState(p.sizes.includes('signature') ? 'signature' : p.sizes[0]);
  const [qty, setQty] = useState(1);
  const [ribbon, setRibbon] = useState('');
  const [message, setMessage] = useState('');
  const panel = useRef(null);
  const scrim = useRef(null);
  const returnTo = useRef(null);
  const closing = useRef(false);
  const rm = prefersReducedMotion();
  const sz = sizeById(size);

  /* Gallery views: real photos when a product has several; otherwise the full shot plus two detail crops of it. */
  const views = p.images.length > 1
    ? p.images.map((src, i) => ({ src, pos: '50% 50%', zoom: 1, label: `Photo ${i + 1}` }))
    : [
        { src: p.images[0], pos: '50% 50%', zoom: 1, label: 'Full hamper' },
        { src: p.images[0], pos: '22% 45%', zoom: 1.45, label: 'Detail' },
        { src: p.images[0], pos: '78% 55%', zoom: 1.45, label: 'Detail' }
      ];
  const [view, setView] = useState(0);
  const go = (n) => setView((n + views.length) % views.length);
  const touchX = useRef(null);
  const mobile = () => window.innerWidth <= 760;

  // Open: lock page scroll (keeping its position), focus the dialog, animate in.
  useEffect(() => {
    returnTo.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Explicit from/to values + context revert: safe when React runs effects twice in development.
    const ctx = rm ? null : gsap.context(() => {
      gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo(panel.current, mobile() ? { yPercent: 100 } : { opacity: 0, scale: 0.94, y: 24 },
        { opacity: 1, scale: 1, y: 0, yPercent: 0, duration: 0.6, ease: 'power4.out' });
      gsap.fromTo(panel.current.querySelectorAll('.qv__anim'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, delay: 0.15, ease: 'power3.out' });
    });
    setTimeout(() => panel.current?.querySelector('.qv__close')?.focus(), 60);
    return () => { document.body.style.overflow = prevOverflow; if (ctx) ctx.revert(); };
  }, [rm]);

  const doClose = (after) => {
    if (closing.current) return;
    closing.current = true;
    const done = () => { close(); if (after) after(); else returnTo.current?.focus?.(); };
    if (rm) { done(); return; }
    gsap.to(scrim.current, { opacity: 0, duration: 0.3 });
    gsap.to(panel.current, { ...(mobile() ? { yPercent: 100 } : { opacity: 0, scale: 0.96, y: 16 }), duration: 0.35, ease: 'power3.in', onComplete: done });
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { doClose(); return; }
    if (e.key !== 'Tab') return;
    const f = Array.from(panel.current.querySelectorAll('a[href], button:not([disabled]), input, textarea, select')).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const radioKeys = (e) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll('[role="radio"]'));
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = items[(i + (/Right|Down/.test(e.key) ? 1 : -1) + items.length) % items.length];
    n.focus(); n.click();
  };

  const setQ = (v) => setQty(Math.max(1, Math.min(50, v || 1)));
  const order = () => doClose(() => openOrder(p.slug, { size, qty, ribbon, message: message.trim() }));

  return (
    <div className="qv" role="dialog" aria-modal="true" aria-labelledby="qv-title" onKeyDown={onKeyDown}>
      <div className="qv__scrim" ref={scrim} onClick={() => doClose()} />
      <div className="qv__panel" ref={panel}>
        <button type="button" className="qv__close" aria-label="Close" onClick={() => doClose()}><Close /></button>

        <div className="qv__gallery">
          <div
            className="qv__media"
            role="group"
            aria-roledescription="carousel"
            aria-label={`${p.name} photos`}
            onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.stopPropagation(); go(view - 1); } if (e.key === 'ArrowRight') { e.stopPropagation(); go(view + 1); } }}
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 40) go(view + (dx < 0 ? 1 : -1)); touchX.current = null; }}
          >
            <div className="qv__frame" key={view}>
              <Media src={views[view].src} alt={`${p.name}: ${views[view].label.toLowerCase()}`} eager label={o.name}
                style={{ objectPosition: views[view].pos, transform: `scale(${views[view].zoom})`, transformOrigin: views[view].pos }} />
            </div>
            <span className="qv__tag">{forLabel(p)}</span>
            {views.length > 1 && (<>
              <button type="button" className="qv__nav qv__nav--prev" aria-label="Previous photo" onClick={() => go(view - 1)}><ArrowLeft size={15} /></button>
              <button type="button" className="qv__nav qv__nav--next" aria-label="Next photo" onClick={() => go(view + 1)}><Arrow size={15} /></button>
              <span className="qv__count" aria-live="polite">{view + 1} / {views.length}</span>
            </>)}
          </div>
          {views.length > 1 && (
            <div className="qv__thumbs" role="group" aria-label="Choose photo">
              {views.map((v, i) => (
                <button key={i} type="button" aria-label={`Show photo ${i + 1}: ${v.label}`} aria-current={i === view ? 'true' : undefined} onClick={() => setView(i)}>
                  <img src={v.src} alt="" style={{ objectPosition: v.pos, transform: `scale(${v.zoom})`, transformOrigin: v.pos }} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="qv__info">
          <span className="qv__eyebrow qv__anim">{o.title}</span>
          <h2 id="qv-title" className="qv__anim">{p.name}</h2>
          <div className="qv__price qv__anim"><strong>{inr(sz.price)}</strong><span>starting price · {sz.label}</span></div>
          <p className="qv__desc qv__anim">{p.description}</p>

          <div className="qv__block qv__anim">
            <span className="qv__label" id="qv-size">Size</span>
            <div className="qv__sizes" role="radiogroup" aria-labelledby="qv-size" onKeyDown={radioKeys}>
              {p.sizes.map((id) => {
                const s = sizeById(id);
                return (
                  <button key={id} type="button" role="radio" aria-checked={id === size} tabIndex={id === size ? 0 : -1} onClick={() => setSize(id)}>
                    <strong>{s.label}</strong><span>{inr(s.price)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="qv__block qv__anim">
            <span className="qv__label">What’s inside</span>
            <ul className="qv__includes">{p.includes.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>

          <div className="qv__block qv__anim">
            <span className="qv__label" id="qv-ribbon">Ribbon colour</span>
            <div className="qv__swatches" role="radiogroup" aria-labelledby="qv-ribbon" onKeyDown={radioKeys}>
              {CONFIG.ribbons.map((r, i) => (
                <button key={r} type="button" role="radio" aria-checked={ribbon === r} tabIndex={ribbon ? (ribbon === r ? 0 : -1) : (i === 0 ? 0 : -1)}
                  onClick={() => setRibbon(ribbon === r ? '' : r)} title={r}>
                  <i style={{ background: RIBBON_HEX[r] || '#eee' }} /><span>{r}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="qv__block qv__anim">
            <label className="qv__label" htmlFor="qv-msg">Gift message <small>(optional)</small></label>
            <textarea id="qv-msg" maxLength={250} rows={2} placeholder="Words for the card…" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>

          <div className="qv__buy qv__anim">
            <div className="qv__qty" role="group" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQ(qty - 1)}>−</button>
              <input type="number" min="1" max="50" value={qty} aria-label="Quantity" onChange={(e) => setQ(parseInt(e.target.value, 10))} />
              <button type="button" aria-label="Increase quantity" onClick={() => setQ(qty + 1)}>+</button>
            </div>
            <button type="button" className="qv__order" onClick={order}>
              <WhatsApp size={18} /> Order via WhatsApp <span className="qv__order-total">{inr(sz.price * qty)}</span>
            </button>
          </div>
          <a className="qv__ask qv__anim" href={waLink(`Hello ${CONFIG.brand}! I have a question about the ${p.name}.`)} target="_blank" rel="noopener noreferrer">
            Ask a question <Arrow size={13} />
          </a>
        </div>
      </div>
    </div>
  );
}
