import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import Media from '../components/Media.jsx';
import { Arrow, GiftArt, WhatsApp } from '../components/Icons.jsx';
import { useSite } from '../components/SiteContext.jsx';
import { CONFIG } from '../data/config.js';
import { PRODUCTS } from '../data/products.js';
import { productBySlug, occasionById, sizeById, forLabel, fromPrice, inr, waLink, helloWA, setMeta, prefersReducedMotion } from '../lib/helpers.js';
import { gsap, useScrollAnimations } from '../lib/anim.js';

const RIBBON_HEX = { 'Blush Pink': '#f2c4c0', Ivory: '#f7efe3', 'Dusty Rose': '#c4857e', Espresso: '#3a241d' };

/* Radio group with arrow-key support */
function useRadioKeys() {
  return (e) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll('[role="radio"]'));
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = items[(i + (/Right|Down/.test(e.key) ? 1 : -1) + items.length) % items.length];
    n.focus(); n.click();
  };
}

function Gallery({ product, label }) {
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const imgs = product.images;
  const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
  const track = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const multi = imgs.length > 1;
  return (
    <div className="gallery" style={multi ? undefined : { gridTemplateColumns: '1fr' }}>
      <div
        className={`gallery__main${zoom ? ' is-zoom' : ''}`}
        style={{ ...(multi ? {} : { gridColumn: 1 }), '--zx': origin.split(' ')[0], '--zy': origin.split(' ')[1] }}
        onPointerEnter={fine ? () => setZoom(true) : undefined}
        onPointerLeave={fine ? () => setZoom(false) : undefined}
        onPointerMove={fine ? track : undefined}
        onClick={fine ? undefined : (e) => { track(e); setZoom((z) => !z); }}
      >
        {imgs[current] ? <Media src={imgs[current]} alt={product.name} eager width="800" height="840" /> : <GiftArt label={label} />}
      </div>
      {multi && (
        <div className="gallery__thumbs" role="group" aria-label="Product images">
          {imgs.map((src, i) => (
            <button key={src + i} type="button" aria-label={`Show image ${i + 1}`} aria-current={i === current ? 'true' : undefined} onClick={() => setCurrent(i)}>
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
      {imgs[0] && <p className="gallery__note" style={multi ? undefined : { gridColumn: 1 }}>{fine ? 'Hover' : 'Tap'} the image to zoom</p>}
    </div>
  );
}

/* Keyed by slug so size, quantity and message reset when moving between products. */
export default function Product() {
  const { slug } = useParams();
  return <ProductView key={slug} slug={slug} />;
}

function ProductView({ slug }) {
  const p = productBySlug(slug);
  const { openOrder, ready } = useSite();
  const radioKeys = useRadioKeys();
  const root = useRef(null);
  const priceEl = useRef(null);
  const [size, setSize] = useState(() => (p ? (p.sizes.includes('signature') ? 'signature' : p.sizes[0]) : null));
  const [qty, setQty] = useState(1);
  const [ribbon, setRibbon] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!p) { setMeta(`Hamper not found | ${CONFIG.brand}`); return; }
    const o = occasionById(p.occasion);
    setMeta(`${p.name} | ${o.title} | ${CONFIG.brand}`, `${p.name}: ${p.short} From ${inr(fromPrice(p))}. Order on WhatsApp.`);
  }, [p]);

  useScrollAnimations(root, [slug]);

  const introDone = useRef(null);
  useLayoutEffect(() => {
    if (!p || !ready || prefersReducedMotion() || introDone.current === slug) return undefined;
    introDone.current = slug;
    const ctx = gsap.context(() => {
      gsap.from('.gallery__main', { clipPath: 'inset(0 0 100% 0 round 44px)', duration: 1.3, ease: 'power4.inOut' });
      gsap.from('.gallery__main img', { scale: 1.3, duration: 1.8, ease: 'power3.out' });
      gsap.from('.pdp__info > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out', delay: 0.2 });
    }, root);
    return () => ctx.revert();
  }, [slug, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickSize = (id) => {
    setSize(id);
    if (!prefersReducedMotion()) gsap.fromTo(priceEl.current, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
  };

  if (!p) {
    return (
      <section className="pdp wrap">
        <div className="empty" style={{ marginTop: '2rem' }}>
          <div className="art"><GiftArt /></div>
          <h1 style={{ fontSize: 'clamp(1.8rem,3vw,2.5rem)', marginBottom: '.8rem' }}>We couldn’t find that hamper</h1>
          <p>It may have been renamed or retired. Explore the collection, or ask us on WhatsApp for something similar.</p>
          <div className="actions">
            <Link className="btn" to="/shop">Back to the shop</Link>
            <a className="btn btn--wa" href={helloWA()} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
          </div>
        </div>
      </section>
    );
  }

  const o = occasionById(p.occasion);
  const sz = sizeById(size) || sizeById(p.sizes[0]);
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && (x.occasion === p.occasion || x.for.some((f) => p.for.includes(f)))).slice(0, 3);
  const setQ = (v) => setQty(Math.max(1, Math.min(50, v || 1)));

  return (
    <section className="pdp wrap" ref={root} aria-labelledby="pdp-title">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span>
        <Link to="/shop">Shop</Link><span aria-hidden="true">/</span>
        <Link to={`/shop?occasion=${o.id}`}>{o.title}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{p.name}</span>
      </nav>

      <div className="pdp__grid">
        <Gallery key={slug} product={p} label={o.name} />

        <div className="pdp__info">
          <span className="eyebrow">{o.title} · {forLabel(p)}</span>
          <h1 id="pdp-title">{p.name}</h1>
          <div className="pdp__price">
            <span className="price-tag" ref={priceEl}>{inr(sz.price)}</span>
            <span className="muted">starting price · confirmed on WhatsApp</span>
          </div>
          <p className="pdp__desc">{p.description}</p>

          <div className="pdp__block">
            <span className="filters__label" id="size-label">Choose a size</span>
            <div className="sizes" role="radiogroup" aria-labelledby="size-label" onKeyDown={radioKeys}>
              {p.sizes.map((id) => {
                const s = sizeById(id);
                return (
                  <button key={id} className="size" type="button" role="radio" aria-checked={id === size} tabIndex={id === size ? 0 : -1} onClick={() => pickSize(id)}>
                    <strong>{s.label}</strong><span>from {inr(s.price)}</span><br /><span>{s.note}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pdp__block">
            <span className="filters__label">What’s inside</span>
            <ul className="includes">{p.includes.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>

          <div className="pdp__block">
            <span className="filters__label" id="ribbon-label">Ribbon colour <span style={{ textTransform: 'none', letterSpacing: 0 }}>(preference)</span></span>
            <div className="swatches" role="radiogroup" aria-labelledby="ribbon-label" onKeyDown={radioKeys}>
              {CONFIG.ribbons.map((r, i) => (
                <button key={r} className="swatch" type="button" role="radio" aria-checked={ribbon === r} tabIndex={ribbon ? (ribbon === r ? 0 : -1) : (i === 0 ? 0 : -1)}
                  onClick={() => setRibbon(ribbon === r ? '' : r)}>
                  <i style={{ background: RIBBON_HEX[r] || '#eee' }} />{r}
                </button>
              ))}
            </div>
          </div>

          <div className="pdp__block field">
            <label className="filters__label" htmlFor="pdp-msg" style={{ letterSpacing: '.24em' }}>Gift message</label>
            <textarea id="pdp-msg" maxLength={250} placeholder="Write the words you’d like on the card…" value={message} onChange={(e) => setMessage(e.target.value)} />
            <span className="count">{message.length}/250</span>
          </div>

          <div className="pdp__block" style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flexWrap: 'wrap' }}>
            <span className="filters__label" id="qty-label">Quantity</span>
            <div className="qty" role="group" aria-labelledby="qty-label">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQ(qty - 1)}>−</button>
              <input type="number" min="1" max="50" value={qty} aria-label="Quantity" onChange={(e) => setQ(parseInt(e.target.value, 10))} />
              <button type="button" aria-label="Increase quantity" onClick={() => setQ(qty + 1)}>+</button>
            </div>
            {qty > 1 && <span style={{ color: 'var(--muted)', fontSize: '.9rem' }}>Estimated total: from {inr(sz.price * qty)}</span>}
          </div>

          <div className="pdp__cta">
            <button className="btn btn--wa" type="button" data-magnetic onClick={() => openOrder(p.slug, { size, qty, ribbon, message: message.trim() })}>
              <WhatsApp size={20} /> Order via WhatsApp
            </button>
            <a className="btn btn--ghost" href={waLink(`Hello ${CONFIG.brand}! I have a question about the ${p.name}.`)} target="_blank" rel="noopener noreferrer">Ask a question</a>
          </div>

          <div className="pdp__assure">
            <div><strong>Ribbon-tied</strong>Finished by hand with a satin bow</div>
            <div><strong>Your words</strong>Gift message written on the card</div>
            <div><strong>No surprises</strong>Final price confirmed before you pay</div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="related">
          <div className="section-head">
            <div>
              <span className="eyebrow">You may also love</span>
              <h2 className="h2" style={{ marginTop: '1rem' }} data-split>More <em>thoughtful</em> picks</h2>
            </div>
            <Link className="link-u" to={`/shop?occasion=${o.id}`}>All {o.title.toLowerCase()} <Arrow /></Link>
          </div>
          <div className="grid" data-stagger>{related.map((r) => <ProductCard key={r.slug} product={r} />)}</div>
        </div>
      )}
    </section>
  );
}
