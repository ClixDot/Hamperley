/* Small helpers used by the website, the dashboard and the server. No browser APIs here. */
export const isVideo = (url) => /\.(mp4|webm)(\?|#|$)/i.test(url || '');

const CLOUD = /^(https:\/\/res\.cloudinary\.com\/[\w-]+\/(image|video)\/upload\/)(?!(?:[a-z]{1,3}_[^/]*,?)+\/)(.+)$/;
export const isCloud = (url) => typeof url === 'string' && url.startsWith('https://res.cloudinary.com/');
/**
 * A Cloudinary address made web-ready: best format for the browser (AVIF/WebP), automatic
 * quality, and no wider than `w` pixels. Any other address is returned unchanged.
 */
export function cdn(url, w = 0) {
  const m = typeof url === 'string' && CLOUD.exec(url);
  if (!m) return url;
  const t = m[2] === 'video' ? ['q_auto', w && `w_${w}`, w && 'c_limit'] : ['f_auto', 'q_auto', w && `w_${w}`, w && 'c_limit'];
  return `${m[1]}${t.filter(Boolean).join(',')}/${m[3]}`;
}
/** A still picture of a Cloudinary video (its first moment), for covers. */
export const cloudPoster = (url) => (isCloud(url) && /\/video\/upload\//.test(url) ? url.replace(/\/video\/upload\/(?:[^/]*\/)?(v\d+\/)/, '/video/upload/so_0.2,f_auto,q_auto,w_1600,c_limit/$1').replace(/\.(mp4|webm)$/i, '.jpg') : '');

export const RESERVED = ['shop', 'about', 'admin', 'api', 'assets', 'build', 'uploads', 'home', 'healthz'];

export const pageKey = (content, path) => {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  if (p === '/shop' || p.startsWith('/shop/')) return 'shop';
  if (p === '/about') return 'about';
  return content.customPages.find((c) => c.visible && `/${c.slug}` === p)?.id || null;
};
export const pathToPage = (content, path) => {
  if (path.startsWith('/shop/')) {
    const p = content.products.find((x) => x.visible && x.slug === path.slice(6).replace(/\/$/, ''));
    return p ? { seo: { title: `${p.name} | ${content.settings.brand}`, description: p.short } } : null;
  }
  const k = pageKey(content, path);
  return content.pages[k] || content.customPages.find((c) => c.id === k) || null;
};

/** A slide shows when it is switched on and today is inside its dates (if it has any). */
export const slideIsLive = (s, now = new Date()) => {
  const day = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  return s.visible !== false && (!s.from || s.from <= day) && (!s.to || day <= s.to);
};
export const firstSlides = (content) => {
  const hero = content.pages.home.sections.find((s) => s.type === 'hero' && s.visible);
  return hero ? hero.data.slides.filter((s) => slideIsLive(s)) : [];
};
