/* Pictures and videos: the library, the picker, and the field used by every picture area. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PiCloudArrowUpDuotone, PiCrosshairDuotone, PiDesktopDuotone, PiDeviceMobileDuotone, PiDeviceTabletDuotone, PiFilmStripDuotone, PiImagesDuotone, PiMagnifyingGlassBold, PiPlayFill, PiTrashDuotone } from 'react-icons/pi';
import { api, makePoster, upload } from './api.js';
import { useStudio } from './studio.jsx';
import { Confirm, Dialog, Empty, Text, useToast } from './ui.jsx';
import { cdn, cloudPoster, isCloud, isVideo } from '../content/shared.js';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm';

/** Every file the website already uses, so the original photos can be picked too. */
function collect(content) {
  const found = new Set();
  const walk = (v) => { if (typeof v === 'string') { if (/^(\/(assets|uploads)\/|https:\/\/res\.cloudinary\.com\/).+\.(webp|jpe?g|png|avif|gif|mp4|webm)$/i.test(v)) found.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(content);
  return found;
}
const nice = (u) => decodeURIComponent(u.split('/').pop()).replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export function Thumb({ url, poster, className = '' }) {
  if (!url) return null;
  return isVideo(url)
    ? <span className={`st-thumb ${className}`}>{isCloud(url) ? <img src={cdn(poster, 480) || cloudPoster(url).replace('w_1600', 'w_480')} alt="" loading="lazy" /> : <video src={`${url}#t=0.1`} poster={poster || undefined} muted playsInline preload="metadata" />}<i><PiPlayFill /></i></span>
    : <span className={`st-thumb ${className}`}><img src={cdn(url, 480)} alt="" loading="lazy" /></span>;
}

function useLibrary() {
  const { content } = useStudio();
  const [items, setItems] = useState(null);
  const load = useCallback(() => api('/admin/media').then(setItems), []);
  useEffect(() => { load().catch(() => setItems([])); }, [load]);
  const used = useMemo(() => collect(content), [content]);
  const all = useMemo(() => {
    if (!items) return null;
    const mine = new Set(items.map((i) => i.url));
    const originals = [...used].filter((u) => !mine.has(u)).map((url) => ({ id: url, url, name: nice(url), type: isVideo(url) ? 'video' : 'image', original: true }));
    return [...items, ...originals].map((i) => ({ ...i, used: used.has(i.url) }));
  }, [items, used]);
  return { all, setItems, load };
}

/** Uploads files one by one and reports progress in words. */
function useUploader(onItem) {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const run = useCallback(async (files) => {
    const list = [...files];
    let ok = 0;
    for (const [i, f] of list.entries()) {
      setBusy(list.length > 1 ? `Uploading ${i + 1} of ${list.length}` : 'Uploading');
      try { onItem(await upload(f)); ok++; } catch (e) { toast(`${f.name}: ${e.message}`, 'bad'); }
    }
    setBusy('');
    return ok;
  }, [onItem, toast]);
  return { busy, run };
}

function DropZone({ onFiles, busy, children, className = '' }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  return (
    <div className={`st-drop ${className}${over ? ' is-over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files); }}>
      <input ref={input} type="file" accept={ACCEPT} multiple hidden onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
      {children(() => input.current.click(), busy)}
    </div>
  );
}

function Browser({ onPick, onDelete }) {
  const { all, setItems } = useLibrary();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const add = useCallback((item) => { setItems((l) => [item, ...(l || [])]); if (onPick) onPick(item.url); }, [setItems, onPick]);
  const { busy, run } = useUploader(add);
  const list = (all || []).filter((i) => (kind === 'all' || i.type === kind) && i.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <DropZone onFiles={run} busy={busy} className="st-lib">
      {(open) => (<>
        <div className="st-lib__bar">
          <button className="st-btn st-btn--main" onClick={open} disabled={!!busy}>{busy ? <span className="st-spin st-spin--s" /> : <PiCloudArrowUpDuotone />}{busy || 'Upload files'}</button>
          <div className="st-seg" role="group" aria-label="Show">
            {[['all', 'All'], ['image', 'Images'], ['video', 'Videos']].map(([v, t]) => <button key={v} className={kind === v ? 'is-on' : undefined} aria-pressed={kind === v} onClick={() => setKind(v)}>{t}</button>)}
          </div>
          <label className="st-search"><PiMagnifyingGlassBold /><span className="sr">Search files</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" /></label>
        </div>
        {!all ? <div className="st-center"><span className="st-spin" /></div> : list.length ? (
          <ul className="st-lib__grid">
            {list.map((i) => (
              <li key={i.id}>
                <button className="st-lib__item" onClick={() => onPick?.(i.url)} disabled={!onPick} aria-label={onPick ? `Use ${i.name}` : i.name}><Thumb url={i.url} /></button>
                <div><b title={i.name}>{i.name}</b><span>{i.used ? 'On the website' : i.width ? `${i.width} × ${i.height}` : i.type === 'video' ? 'Video' : 'Image'}</span></div>
                {onDelete && !i.original && <button className="st-icon st-lib__del" aria-label={`Delete ${i.name}`} onClick={() => onDelete(i, () => setItems((l) => l.filter((x) => x.id !== i.id)))}><PiTrashDuotone /></button>}
              </li>
            ))}
          </ul>
        ) : <Empty icon={<PiImagesDuotone />} title={q ? 'Nothing matches that search' : 'No files here yet'} text={q ? 'Try a shorter word.' : 'Upload photos or videos, or drop them anywhere in this window.'} />}
      </>)}
    </DropZone>
  );
}

export function MediaPage() {
  const toast = useToast();
  const [del, setDel] = useState(null);
  return (
    <section className="st-page">
      <header className="st-page__head"><div><h1>Media</h1><p>Large photos are resized for the web while they upload. Videos can be MP4 or WebM, up to 100 MB.</p></div></header>
      <Browser onDelete={(item, done) => setDel({ item, done })} />
      {del && <Confirm title="Delete this file?" text={`“${del.item.name}” will be removed for good.`} action="Delete file" danger onClose={() => setDel(null)}
        onYes={async () => { try { await api(`/admin/media/${del.item.id}`, { method: 'DELETE' }); del.done(); toast('File deleted'); } catch (e) { toast(e.message, 'bad'); } }} />}
    </section>
  );
}

export function Picker({ title = 'Choose an image or video', onPick, onClose }) {
  return <Dialog wide title={title} onClose={onClose}><Browser onPick={(u) => { onPick(u); onClose(); }} /></Dialog>;
}

/* ---------- one picture area ---------- */
const SLOTS = [
  { k: 'src', label: 'Desktop', icon: PiDesktopDuotone, size: '2400 × 1350' },
  { k: 'mobile', label: 'Mobile', icon: PiDeviceTabletDuotone, size: '1080 × 1350' },
  { k: 'phone', label: 'Full phone', icon: PiDeviceMobileDuotone, size: '1080 × 1920' }
];
export const emptyMedia = () => ({ src: '', mobile: '', phone: '', poster: '', alt: '', pos: '', posM: '' });

function FocusPoint({ url, poster, pos, onChange, label }) {
  const [x, y] = (pos || '50% 50%').split(' ').map(parseFloat);
  const at = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = (v) => `${Math.round(Math.max(0, Math.min(100, v)))}%`;
    onChange(`${f(((e.clientX - r.left) / r.width) * 100)} ${f(((e.clientY - r.top) / r.height) * 100)}`);
  };
  const key = (e) => {
    const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (!d) return;
    e.preventDefault();
    const c = (v) => Math.max(0, Math.min(100, v));
    onChange(`${c(x + d[0])}% ${c(y + d[1])}%`);
  };
  return (
    <button type="button" className="st-focus" onKeyDown={key} aria-label={`${label}: ${Math.round(x)}% across, ${Math.round(y)}% down. Use the arrow keys to move it.`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e); }} onPointerMove={(e) => { if (e.buttons) at(e); }}>
      <Thumb url={url} poster={poster} />
      <i style={{ left: `${x}%`, top: `${y}%` }}><PiCrosshairDuotone /></i>
      <span>{label}</span>
    </button>
  );
}

export function MediaField({ label, hint, value, onChange, tall = false, optional = false }) {
  const m = value || emptyMedia();
  const toast = useToast();
  const [pick, setPick] = useState(null);
  const [busy, setBusy] = useState('');
  const [over, setOver] = useState('');
  const slots = tall ? SLOTS : SLOTS.slice(0, 2);
  const ref = useRef(m);
  ref.current = m;

  const put = async (k, url) => {
    const next = { ...ref.current, [k]: url };
    ref.current = next;
    onChange(next);
    if (isVideo(url) && !next.poster) {
      setBusy(k);
      const poster = await makePoster(url);
      setBusy('');
      if (poster) { ref.current = { ...ref.current, poster }; onChange(ref.current); }
    }
  };
  const drop = async (k, files) => {
    setOver('');
    if (!files.length) return;
    setBusy(k);
    try { await put(k, (await upload(files[0])).url); } catch (e) { toast(e.message, 'bad'); }
    setBusy('');
  };
  const clear = (k) => {
    const next = { ...m, [k]: '' };
    const left = slots.some((s) => next[s.k]);
    if (!slots.some((s) => isVideo(next[s.k]))) next.poster = '';
    onChange(!left && optional ? null : next);
  };
  const any = m.src || m.mobile || m.phone;
  const video = slots.some((s) => isVideo(m[s.k]));
  const small = m.mobile || m.src;

  return (
    <div className="st-media">
      <div className="st-media__label">{label}{hint && <small>{hint}</small>}</div>
      <div className={`st-media__slots${tall ? ' is-three' : ''}`}>
        {slots.map(({ k, label: name, icon: Icon, size }) => (
          <div key={k} className={`st-slot st-slot--${k}${over === k ? ' is-over' : ''}${m[k] ? ' has-file' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(k); }} onDragLeave={() => setOver('')} onDrop={(e) => { e.preventDefault(); drop(k, e.dataTransfer.files); }}>
            <button type="button" className="st-slot__main" onClick={() => setPick(k)} aria-label={`${m[k] ? 'Change' : 'Add'} ${name.toLowerCase()} image or video for ${label}`}>
              {m[k] ? <Thumb url={m[k]} poster={m.poster} /> : <span className="st-slot__add"><Icon /><em>{k === 'src' ? 'Add image or video' : 'Uses desktop'}</em></span>}
              {busy === k && <span className="st-slot__busy"><span className="st-spin" /></span>}
            </button>
            <div className="st-slot__foot"><span><Icon /> {name}</span>{m[k] ? <button type="button" className="st-link" onClick={() => clear(k)}>Remove</button> : <small>{size}</small>}</div>
          </div>
        ))}
      </div>
      {any && (
        <details className="st-more">
          <summary>{video ? 'Focus point, cover and description' : 'Focus point and description'}</summary>
          <div className="st-media__focus">
            {m.src && <FocusPoint url={m.src} poster={m.poster} pos={m.pos} label="Desktop focus" onChange={(v) => onChange({ ...m, pos: v })} />}
            {small && <FocusPoint url={small} poster={m.poster} pos={m.posM || m.pos} label="Mobile focus" onChange={(v) => onChange({ ...m, posM: v })} />}
          </div>
          <p className="st-note">Tap the most important part of the picture. It stays visible when the picture is cropped.</p>
          {video && (
            <div className="st-cover">
              {m.poster ? <Thumb url={m.poster} /> : <span className="st-cover__none"><PiFilmStripDuotone /></span>}
              <div><b>Video cover</b><span>Shown while the video loads.</span><button type="button" className="st-link" onClick={() => setPick('poster')}>{m.poster ? 'Change cover' : 'Add cover'}</button></div>
            </div>
          )}
          <Text label="Description" hint="Read aloud to visitors who can’t see the picture, and used by Google." value={m.alt} onChange={(v) => onChange({ ...m, alt: v })} />
        </details>
      )}
      {pick && <Picker title={pick === 'poster' ? 'Choose a cover image' : undefined} onClose={() => setPick(null)} onPick={(u) => (pick === 'poster' ? (isVideo(u) ? toast('Choose an image for the cover.', 'bad') : onChange({ ...m, poster: u })) : put(pick, u))} />}
    </div>
  );
}

/** A single still image, such as the logo or a customer photo. */
export function ImageField({ label, hint, value, onChange }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  return (
    <div className="st-image">
      <button type="button" className="st-image__box" onClick={() => setOpen(true)} aria-label={`${value ? 'Change' : 'Add'} ${label.toLowerCase()}`}>{value ? <Thumb url={value} /> : <PiImagesDuotone />}</button>
      <div><b>{label}</b>{hint && <small>{hint}</small>}<span><button type="button" className="st-link" onClick={() => setOpen(true)}>{value ? 'Change' : 'Add image'}</button>{value && <button type="button" className="st-link" onClick={() => onChange('')}>Remove</button>}</span></div>
      {open && <Picker title={`Choose ${label.toLowerCase()}`} onClose={() => setOpen(false)} onPick={(u) => (isVideo(u) ? toast('Choose an image here, not a video.', 'bad') : onChange(u))} />}
    </div>
  );
}
