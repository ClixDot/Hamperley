import { CONFIG } from '../data/config.js';
import { PRODUCTS, OCCASIONS } from '../data/products.js';

export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const sizeById = (id) => CONFIG.sizes.find((s) => s.id === id);
export const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const occasionById = (id) => OCCASIONS.find((o) => o.id === id);
export const fromPrice = (p) => Math.min(...p.sizes.map((id) => (sizeById(id) || { price: Infinity }).price));
/** Description and item list for a size (Classic / Signature / Luxe); falls back to the product's defaults. */
export const tierContent = (p, sizeId) => {
  const t = p && p.tiers && p.tiers[sizeId];
  return { description: (t && t.description) || p.description, includes: (t && t.includes) || p.includes };
};
export const forLabel = (p) => (p.for.length > 1 ? 'For Her & Him' : p.for[0] === 'her' ? 'For Her' : 'For Him');

/** WhatsApp click-to-chat URL. With no number configured, WhatsApp opens and the customer picks the chat. */
export function waLink(text) {
  const num = (CONFIG.whatsappNumber || '').replace(/\D/g, '');
  const base = num ? `https://wa.me/${num}` : 'https://wa.me/';
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
export const helloWA = () => waLink(`Hello ${CONFIG.brand}! I’d love some help choosing a gift hamper.`);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function searchProducts(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  return PRODUCTS.filter((p) => {
    const o = occasionById(p.occasion);
    return [p.name, p.short, o && o.name, forLabel(p), p.includes.join(' ')].join(' ').toLowerCase().includes(q);
  });
}

/** Sets the document title and meta description for a route. */
export function setMeta(title, description) {
  document.title = title;
  if (description) {
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute('content', description);
  }
}
