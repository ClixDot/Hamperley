import { cdn } from '../content/shared.js';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSite } from './SiteContext.jsx';
import { Close } from './Icons.jsx';
import { thumbOf } from './Media.jsx';
import { OCCASIONS } from '../data/products.js';
import { searchProducts, forLabel, fromPrice, inr, helloWA, prefersReducedMotion } from '../lib/helpers.js';
import { gsap } from '../lib/anim.js';

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen, openQuick } = useSite();
  const [q, setQ] = useState('');
  const input = useRef(null);
  const panel = useRef(null);
  const returnTo = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) return undefined;
    returnTo.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    if (!prefersReducedMotion()) gsap.fromTo(panel.current, { yPercent: -100 }, { yPercent: 0, duration: 0.7, ease: 'power3.out' });
    setTimeout(() => input.current?.focus(), 50);
    const onKey = (e) => { if (e.key === 'Escape') setSearchOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      returnTo.current?.focus?.();
    };
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;
  const close = () => setSearchOpen(false);
  const results = searchProducts(q);

  return (
    <div className="search is-open" role="dialog" aria-modal="true" aria-label="Search">
      <div className="search__scrim" onClick={close} />
      <div className="search__panel" ref={panel}>
        <div className="wrap">
          <form
            className="search__form"
            role="search"
            onSubmit={(e) => { e.preventDefault(); close(); navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); }}
          >
            <label htmlFor="q" className="sr-only">Search hampers</label>
            <input id="q" ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a hamper or occasion…" autoComplete="off" />
            <button className="icon-btn" type="button" onClick={close} aria-label="Close search"><Close /></button>
          </form>
          <div className="search__hint">
            <span>Popular:</span>
            {OCCASIONS.slice(0, 4).map((o) => (
              <Link key={o.id} className="chip" to={`/shop?occasion=${o.id}`} onClick={close}>{o.name}</Link>
            ))}
          </div>
          <div className="search__results" aria-live="polite">
            {q.trim() && (results.length ? results.map((p) => (
              <Link key={p.slug} className="search-item" to={`/shop/${p.slug}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); close(); setTimeout(() => openQuick(p.slug), 120); }}>
                {thumbOf(p.media[0]) ? <img src={cdn(thumbOf(p.media[0]), 320)} alt="" /> : <span className="ph" style={{ background: 'var(--blush)' }} />}
                <div><strong>{p.name}</strong><span>{forLabel(p)} · from {inr(fromPrice(p))}</span></div>
              </Link>
            )) : (
              <p style={{ color: 'var(--muted)' }}>
                No hampers match “{q}” yet. <a className="link-u" href={helloWA()} target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a>
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
