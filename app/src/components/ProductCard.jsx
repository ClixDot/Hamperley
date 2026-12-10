import { Link } from 'react-router-dom';
import Media from './Media.jsx';
import { Arrow, WhatsApp } from './Icons.jsx';
import { useSite } from './SiteContext.jsx';
import { occasionById, forLabel, fromPrice, inr } from '../lib/helpers.js';

/** Minimal product card. `price` overrides the shown "from" price (e.g. lowest price inside the active filter). */
export default function ProductCard({ product: p, price }) {
  const { openOrder, openQuick } = useSite();
  // Plain click opens the quick-view pop-up; Ctrl/Cmd/middle-click still opens the full product page.
  const quick = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); openQuick(p.slug); };
  const o = occasionById(p.occasion);
  const href = `/shop/${p.slug}`;
  return (
    <article className="pc">
      <Link className="pc__media" to={href} tabIndex={-1} aria-hidden="true" onClick={quick}>
        <Media src={p.images[0]} alt="" label={o.name} />
        <span className="pc__badge">{forLabel(p)}</span>
      </Link>
      <div className="pc__body">
        <h3 className="pc__title"><Link to={href} onClick={quick} aria-haspopup="dialog">{p.name}</Link></h3>
        <p className="pc__meta">{o.name} · {p.sizes.length} sizes</p>
        <div className="pc__foot">
          <span className="pc__price"><small>from</small> {inr(price ?? fromPrice(p))}</span>
          <span className="pc__actions">
            <button type="button" className="pc__btn pc__btn--wa" onClick={() => openOrder(p.slug)} aria-label={`Order ${p.name} via WhatsApp`} title="Order via WhatsApp"><WhatsApp size={16} /></button>
            <Link className="pc__btn" to={href} onClick={quick} aria-haspopup="dialog" aria-label={`Quick view of ${p.name}`} title="Quick view"><Arrow size={14} /></Link>
          </span>
        </div>
      </div>
    </article>
  );
}
