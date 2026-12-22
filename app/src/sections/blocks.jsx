/* Ready-made sections that can be added to any page from the dashboard. */
import Media from '../components/Media.jsx';
import SmartLink from '../components/SmartLink.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { AboutFaq } from './about.jsx';
import { PRODUCTS } from '../content/store.js';

const hasMedia = (m) => m && (m.src || m.mobile || m.phone);

export function Banner({ data: d }) {
  return (
    <section className={`blk-banner blk-banner--${d.height || 'medium'} blk-banner--${d.theme || 'dark'}${hasMedia(d.media) ? '' : ' is-plain'}`}>
      {hasMedia(d.media) && <Media media={d.media} />}
      <div className="wrap blk-banner__body" data-reveal>
        {d.title && <h2 className="h2">{d.title}</h2>}
        {d.text && <p>{d.text}</p>}
        {d.button && <SmartLink className={`btn-outline${d.theme === 'light' ? '' : ' btn-outline--light'}`} to={d.link}>{d.button}</SmartLink>}
      </div>
    </section>
  );
}

export function ImageText({ data: d }) {
  return (
    <section className="section">
      <div className={`wrap blk-split${d.side === 'right' ? ' blk-split--right' : ''}`}>
        <figure className="blk-split__img" data-reveal-img><Media media={d.media} /></figure>
        <div className="blk-split__body" data-reveal>
          {d.title && <h2 className="h2">{d.title}</h2>}
          {d.text && <p>{d.text}</p>}
          {d.button && <SmartLink className="btn" to={d.link}>{d.button}</SmartLink>}
        </div>
      </div>
    </section>
  );
}

export function Gallery({ data: d }) {
  return (
    <section className="section">
      <div className="wrap">
        {d.title && <h2 className="h2 blk-title">{d.title}</h2>}
        <div className="blk-gallery">
          {d.items.map((it) => <figure key={it.id}><Media media={it.media} /></figure>)}
        </div>
      </div>
    </section>
  );
}

export function ProductRow({ data: d }) {
  const list = PRODUCTS.filter((p) => !d.occasion || p.occasion === d.occasion).slice(0, d.count || 4);
  if (!list.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        {d.title && <h2 className="h2 blk-title">{d.title}</h2>}
        {d.text && <p className="blk-lead">{d.text}</p>}
        <div className="grid">{list.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </div>
    </section>
  );
}

export const Faq = (props) => <div className="ab2 blk-faq"><AboutFaq {...props} /></div>;

export function TextBlock({ data: d }) {
  return (
    <section className="section">
      <div className={`wrap blk-text${d.align === 'left' ? ' blk-text--left' : ''}`}>
        {d.title && <h2 className="h2">{d.title}</h2>}
        {d.text && <p>{d.text}</p>}
        {d.button && <SmartLink className="btn" to={d.link}>{d.button}</SmartLink>}
      </div>
    </section>
  );
}
