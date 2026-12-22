import { CONFIG, PRODUCTS, OCCASIONS, isPreview } from '../content/store.js';

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const sizeById = (id) => CONFIG.sizes.find((s) => s.id === id);
export const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const occasionById = (id) => OCCASIONS.find((o) => o.id === id) || { id, name: 'Gifts', title: 'Gift Hampers' };

/** The sizes a product is sold in, each with its own price, offer, description and contents. */
export const sizesOf = (p) => p.sizes.filter((s) => s.on && sizeById(s.id)).map((s) => {
  const g = sizeById(s.id);
  const offer = s.offer && s.offer < s.price;
  return { ...s, label: g.label, note: g.note, price: offer ? s.offer : s.price, was: offer ? s.price : null };
});
export const sizeOf = (p, id) => { const all = sizesOf(p); return all.find((s) => s.id === id) || all[0] || { id: '', label: '', note: '', price: 0, was: null, description: p.short, includes: [] }; };
export const defaultSize = (p) => { const all = sizesOf(p); return (all.find((s) => s.id === 'signature') || all[0] || { id: '' }).id; };
export const fromPrice = (p) => Math.min(...sizesOf(p).map((s) => s.price), Infinity);
export const forLabel = (p) => (p.for.length > 1 ? 'For Her & Him' : p.for[0] === 'him' ? 'For Him' : 'For Her');

/** WhatsApp click-to-chat URL. With no number configured, WhatsApp opens and the customer picks the chat. */
export function waLink(text) {
  const num = (CONFIG.whatsappNumber || '').replace(/\D/g, '');
  const base = num ? `https://wa.me/${num}` : 'https://wa.me/';
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
export const helloWA = () => waLink(CONFIG.messages.hello);
export const telLink = () => { const n = (CONFIG.phone || '').replace(/[^\d+]/g, ''); return n.length >= 8 ? `tel:${n}` : ''; };

/** The dashboard preview shows every section at rest, so edits appear instantly. */
export const prefersReducedMotion = () =>
  isPreview || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

const productText = (p) => [p.name, p.short, occasionById(p.occasion).name, forLabel(p), ...sizesOf(p).flatMap((s) => s.includes)].join(' ').toLowerCase();
export const productMatches = (p, q) => productText(p).includes(q.trim().toLowerCase());
export const searchProducts = (q) => (q.trim() ? PRODUCTS.filter((p) => productMatches(p, q)) : []);

/** Sets the document title and meta description for a route. */
export function setMeta(title, description) {
  document.title = title;
  if (description) {
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute('content', description);
  }
}
