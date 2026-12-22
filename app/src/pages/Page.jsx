import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Sections from '../sections/Sections.jsx';
import NotFound from './NotFound.jsx';
import { getContent } from '../content/store.js';
import { pageKey, pathToPage } from '../content/shared.js';
import { setMeta } from '../lib/helpers.js';
import { ScrollTrigger, useScrollAnimations } from '../lib/anim.js';

/** Home, About and every custom page: a list of sections drawn in the order set in the dashboard. */
export default function Page() {
  const { pathname } = useLocation();
  const content = getContent();
  const key = pageKey(content, pathname);
  const page = pathToPage(content, pathname);
  return page ? <PageView key={key} id={key} page={page} /> : <NotFound />;
}

function PageView({ id, page }) {
  const root = useRef(null);
  const { title, description } = page.seo;
  useEffect(() => setMeta(title || page.title, description), [title, description, page.title]);
  useScrollAnimations(root);
  useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 600); return () => clearTimeout(t); }, []);
  const custom = !['home', 'about'].includes(id);
  return (
    <div ref={root} className={id === 'about' ? 'ab2' : custom ? 'cpage' : undefined}>
      <Sections list={page.sections} />
    </div>
  );
}
