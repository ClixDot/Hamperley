/* Puts the published content, page title and first hero photo into index.html, so pages open without a flash. */
import { pathToPage, firstSlides, cdn } from '../src/content/shared.js';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const isImg = (u) => u && !/\.(mp4|webm)(\?|$)/i.test(u);

export function renderIndex(html, content, url) {
  const path = url.split('?')[0];
  const page = pathToPage(content, path);
  if (page?.seo?.title) html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.seo.title)}</title>`);
  if (page?.seo?.description) html = html.replace(/(<meta name="description" content=")[^"]*"/, (m, a) => `${a}${esc(page.seo.description)}"`);
  const hero = path === '/' ? firstSlides(content)[0]?.media : null;
  const links = [];
  if (hero) {
    const m = hero.mobile || hero.src, ph = hero.phone || m;
    if (isImg(hero.src)) links.push(`<link rel="preload" as="image" href="${esc(cdn(hero.src, 2400))}" media="(min-width: 901px)">`);
    if (isImg(m)) links.push(`<link rel="preload" as="image" href="${esc(hero.mobile ? cdn(m, 1200) : cdn(m, 2400))}" media="(min-width: 481px) and (max-width: 900px)">`);
    if (isImg(ph)) links.push(`<link rel="preload" as="image" href="${esc(hero.phone ? cdn(ph, 1080) : hero.mobile ? cdn(ph, 1200) : cdn(ph, 2400))}" media="(max-width: 480px)">`);
  }
  const data = JSON.stringify(content).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  return html.replace('<!--site-head-->', () => `${links.join('\n    ')}\n    <script>window.__HAMPERLEY__=${data}</script>`);
}
