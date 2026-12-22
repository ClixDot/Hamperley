/* Talks to the dashboard when the website is shown inside its preview. */
import { isPreview, setContent } from './store.js';

export function connectPreview(navigate) {
  if (!isPreview) return () => {};
  const root = document.documentElement;
  root.classList.add('is-preview');
  const send = (msg) => window.parent.postMessage({ from: 'hamperley-preview', ...msg }, window.location.origin);
  const find = (id) => document.querySelector(`[data-section="${CSS.escape(id)}"]`);

  const onMessage = (e) => {
    if (e.origin !== window.location.origin || e.source !== window.parent) return;
    const m = e.data || {};
    if (m.type === 'content') setContent(m.content);
    if (m.type === 'go') navigate(m.path);
    if (m.type === 'slide') window.dispatchEvent(new CustomEvent('hp:slide', { detail: m }));
    if (m.type === 'focus') {
      document.querySelectorAll('[data-section].is-picked').forEach((n) => n.classList.remove('is-picked'));
      const el = m.id && find(m.id);
      if (el) { el.classList.add('is-picked'); (el.firstElementChild || el).scrollIntoView({ behavior: 'smooth', block: m.id === 'footer' ? 'end' : 'start' }); }
    }
  };
  // In the preview, a click picks a section to edit instead of following links.
  const onClick = (e) => {
    const el = e.target.closest('[data-section]');
    if (e.target.closest('.hb__ctrl, .sb__ctrl')) return;
    e.preventDefault();
    e.stopPropagation();
    if (el) send({ type: 'pick', id: el.dataset.section });
  };
  const noSubmit = (e) => e.preventDefault();
  window.addEventListener('message', onMessage);
  document.addEventListener('click', onClick, true);
  document.addEventListener('submit', noSubmit, true);
  send({ type: 'ready' });
  return () => { window.removeEventListener('message', onMessage); document.removeEventListener('click', onClick, true); document.removeEventListener('submit', noSubmit, true); };
}
