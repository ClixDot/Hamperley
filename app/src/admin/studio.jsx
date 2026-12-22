/* The draft being edited: changes, autosave, undo and publishing. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { useToast } from './ui.jsx';

const Ctx = createContext(null);
export const useStudio = () => useContext(Ctx);

export const getAt = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
export function setAt(obj, path, value) {
  const [k, ...rest] = Array.isArray(path) ? path : path.split('.');
  const copy = Array.isArray(obj) ? obj.slice() : { ...obj };
  copy[k] = rest.length ? setAt(obj?.[k] ?? {}, rest, value) : value;
  return copy;
}

export function StudioProvider({ user, setUser, children }) {
  const toast = useToast();
  const [content, setContentState] = useState(null);
  const [info, setInfo] = useState({ dirty: false, publishedAt: null, savedAt: null });
  const [status, setStatus] = useState('saved'); // saved | editing | saving | error
  const [loadError, setLoadError] = useState('');
  const latest = useRef(null);
  const rev = useRef(0);
  const past = useRef([]);
  const future = useRef([]);
  const lastEdit = useRef({ path: '', at: 0 });
  const timer = useRef(null);
  const saving = useRef(null);
  const [, bump] = useState(0);

  const take = useCallback((d) => {
    rev.current = d.rev;
    if (d.content) { latest.current = d.content; setContentState(d.content); }
    setInfo({ dirty: d.dirty, publishedAt: d.publishedAt, savedAt: d.savedAt });
  }, []);

  const load = useCallback(() => {
    setLoadError('');
    api('/admin/draft').then((d) => { past.current = []; future.current = []; savedRef.current = d.content; take(d); setStatus('saved'); }).catch((e) => { if (e.status === 401) setUser(null); else setLoadError(e.message); });
  }, [take, setUser]);
  useEffect(load, [load]);

  /* Saves one at a time; anything typed during a save goes out right after it. */
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = null;
    if (saving.current) return saving.current.then(() => (latest.current !== savedRef.current ? flush() : undefined));
    const body = latest.current;
    if (body === savedRef.current) { setStatus('saved'); return Promise.resolve(); }
    setStatus('saving');
    saving.current = api('/admin/draft', { method: 'PUT', body: { rev: rev.current, content: body } })
      .then((d) => { savedRef.current = body; take({ ...d, content: undefined }); setStatus(latest.current === body ? 'saved' : 'editing'); })
      .catch((e) => { setStatus('error'); toast(e.message, 'bad'); if (e.status === 401) setUser(null); throw e; })
      .finally(() => { saving.current = null; });
    return saving.current;
  }, [take, toast, setUser]);
  const savedRef = useRef(null);
  if (content && !savedRef.current) savedRef.current = content;

  const apply = useCallback((next) => {
    latest.current = next;
    setContentState(next);
    setStatus('editing');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => flush().catch(() => {}), 600);
  }, [flush]);

  /** Changes one value, e.g. set('settings.brand', 'Hamperley'). Typing in one field is a single undo step. */
  const set = useCallback((path, value) => {
    const key = Array.isArray(path) ? path.join('.') : path;
    const prev = latest.current;
    const val = typeof value === 'function' ? value(getAt(prev, key)) : value;
    const now = Date.now();
    if (!(lastEdit.current.path === key && typeof val === 'string' && now - lastEdit.current.at < 1200)) {
      past.current = [...past.current.slice(-59), prev];
    }
    lastEdit.current = { path: key, at: now };
    future.current = [];
    apply(setAt(prev, path, val));
  }, [apply]);

  const undo = useCallback(() => {
    if (!past.current.length) return;
    future.current.push(latest.current);
    lastEdit.current = { path: '', at: 0 };
    apply(past.current.pop());
  }, [apply]);
  const redo = useCallback(() => {
    if (!future.current.length) return;
    past.current.push(latest.current);
    apply(future.current.pop());
  }, [apply]);

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    };
    const onLeave = (e) => { if (latest.current !== savedRef.current) { flush().catch(() => {}); e.preventDefault(); } };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', onLeave); };
  }, [undo, redo, flush]);

  const publish = useCallback(async () => {
    await flush();
    take({ ...(await api('/admin/publish', { method: 'POST', body: { rev: rev.current } })), content: undefined });
    bump((n) => n + 1);
  }, [flush, take]);

  /** Replaces the whole draft (discard, or restore an older version). It can be undone. */
  const replaceWith = useCallback(async (path) => {
    await flush();
    const before = latest.current;
    const d = await api(path, { method: 'POST', body: {} });
    past.current = [...past.current, before];
    savedRef.current = d.content;
    take(d);
    setStatus('saved');
  }, [flush, take]);

  const value = useMemo(() => ({
    content, set, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0,
    status, info, publish, replaceWith, retry: () => flush().catch(() => {}), reload: load, user, setUser
  }), [content, set, undo, redo, status, info, publish, replaceWith, flush, load, user, setUser]);

  if (loadError) return <div className="st-center"><p>{loadError}</p><button className="st-btn st-btn--main" onClick={load}>Try again</button></div>;
  if (!content) return <div className="st-center" role="status"><span className="st-spin" /><span className="sr">Opening your website</span></div>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
