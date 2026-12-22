/*
 * Holds the content the website is showing.
 * Normal visits: the published content the server put in the page.
 * Dashboard preview (?preview): the draft, updated live while someone types.
 */
import { useSyncExternalStore } from 'react';
import { defaultContent } from './defaults.js';

export const isPreview = typeof window !== 'undefined' && window.parent !== window && new URLSearchParams(window.location.search).has('preview');

export const CONFIG = {};
export const PRODUCTS = [];
export const OCCASIONS = [];
export const NAV = [];

let content = null;
let version = 0;
const listeners = new Set();

const fill = (arr, items) => { arr.length = 0; arr.push(...items); };

export function setContent(next) {
  content = next;
  for (const k of Object.keys(CONFIG)) delete CONFIG[k];
  Object.assign(CONFIG, next.settings);
  fill(PRODUCTS, next.products.filter((p) => p.visible));
  fill(OCCASIONS, next.occasions.filter((o) => o.visible));
  fill(NAV, [
    ...next.nav.filter((n) => n.visible),
    ...next.customPages.filter((p) => p.visible && p.inMenu).map((p) => ({ id: p.id, to: `/${p.slug}`, label: p.menuLabel || p.title, sub: '' }))
  ]);
  version += 1;
  listeners.forEach((fn) => fn());
}

export const getContent = () => content;
export const useContentVersion = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => version);

export async function loadContent() {
  const get = async (url) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  };
  try {
    if (isPreview) { setContent((await get('/api/admin/draft')).content); return; }
    setContent(window.__HAMPERLEY__ || await get('/api/content'));
  } catch {
    setContent(window.__HAMPERLEY__ || defaultContent);
  }
}
