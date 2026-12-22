/* Building blocks shared by every dashboard screen. */
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, rectSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { createPortal } from 'react-dom';
import { PiCaretDownBold, PiCheckBold, PiCheckCircleDuotone, PiDotsSixVerticalBold, PiWarningCircleDuotone, PiXBold } from 'react-icons/pi';

/* ---------- toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((text, kind = 'good', action) => {
    const id = Math.random();
    setList((l) => [...l.slice(-2), { id, text, kind, action }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), kind === 'bad' ? 7000 : 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="st-toasts" role="status" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className={`st-toast st-toast--${t.kind}`}>
            {t.kind === 'bad' ? <PiWarningCircleDuotone /> : <PiCheckCircleDuotone />}
            <span>{t.text}</span>
            {t.action && <button onClick={() => { t.action.run(); setList((l) => l.filter((x) => x.id !== t.id)); }}>{t.action.label}</button>}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- dialog ---------- */
export function Dialog({ title, onClose, children, foot, wide, className = '' }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} className={`st-dialog${wide ? ' st-dialog--wide' : ''} ${className}`} aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="st-dialog__box">
        <header><h2>{title}</h2><button className="st-icon" aria-label="Close" onClick={onClose}><PiXBold /></button></header>
        <div className="st-dialog__body">{children}</div>
        {foot && <footer>{foot}</footer>}
      </div>
    </dialog>
  );
}

export function Confirm({ title, text, action, danger, onYes, onClose }) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog title={title} onClose={onClose} foot={<>
      <button className="st-btn" onClick={onClose}>Cancel</button>
      <button className={`st-btn ${danger ? 'st-btn--danger' : 'st-btn--main'}`} disabled={busy} onClick={async () => { setBusy(true); try { await onYes(); } finally { setBusy(false); onClose(); } }}>{action}</button>
    </>}>
      <p className="st-lead">{text}</p>
    </Dialog>
  );
}

/* ---------- inputs ---------- */
export function Field({ label, hint, children, htmlFor, className = '' }) {
  return (
    <div className={`st-field ${className}`}>
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function Text({ label, hint, value, onChange, area, rows = 3, ...rest }) {
  const id = useId();
  const ref = useRef(null);
  useEffect(() => {
    if (!area || !ref.current) return;
    ref.current.style.height = 'auto';
    ref.current.style.height = `${ref.current.scrollHeight + 2}px`;
  }, [value, area]);
  const props = { id, ref, value: value ?? '', onChange: (e) => onChange(e.target.value), ...rest };
  return <Field label={label} hint={hint} htmlFor={id}>{area ? <textarea rows={rows} {...props} /> : <input type="text" {...props} />}</Field>;
}

export function NumberField({ label, hint, value, onChange, prefix, suffix, min = 0, max, step = 1, empty = false }) {
  const id = useId();
  const [txt, setTxt] = useState(value ?? '');
  const shown = useRef(value);
  if (shown.current !== value) { shown.current = value; if (Number(txt) !== value) setTxt(value ?? ''); }
  const commit = (raw) => {
    setTxt(raw);
    if (raw === '') { if (empty) { shown.current = null; onChange(null); } return; }
    const n = Number(raw);
    if (Number.isFinite(n) && n >= min && (max == null || n <= max)) { shown.current = n; onChange(n); }
  };
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="st-num">
        {prefix && <span>{prefix}</span>}
        <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={txt} onChange={(e) => commit(e.target.value)} onBlur={() => setTxt(value ?? '')} />
        {suffix && <span>{suffix}</span>}
      </div>
    </Field>
  );
}

export function Toggle({ label, hint, value, onChange }) {
  return (
    <label className="st-toggle">
      <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
      <input type="checkbox" role="switch" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}

export function Choice({ label, hint, value, options, onChange }) {
  const name = useId();
  return (
    <Field label={label} hint={hint}>
      <div className="st-seg" role="radiogroup" aria-label={label}>
        {options.map(([v, text]) => (
          <label key={v} className={value === v ? 'is-on' : undefined}>
            <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />{text}
          </label>
        ))}
      </div>
    </Field>
  );
}

/** A dropdown in the dashboard's own style. Works with mouse, touch and keyboard (arrows, Home, End, Enter, Escape, typing a letter). */
export function Dropdown({ id, value, options, onChange, className = '', label }) {
  const auto = useId();
  const bid = id || auto;
  const lid = `${bid}-list`;
  const btn = useRef(null);
  const list = useRef(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [pos, setPos] = useState(null);
  const cur = options.findIndex(([v]) => String(v) === String(value ?? ''));
  const place = useCallback(() => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const want = Math.min(320, options.length * 44 + 14);
    const below = window.innerHeight - r.bottom - 12, up = below < want && r.top > below;
    setPos({ left: r.left, width: r.width, top: up ? undefined : r.bottom + 6, bottom: up ? window.innerHeight - r.top + 6 : undefined, max: Math.max(140, (up ? r.top : below) - 12), up });
  }, [options.length]);
  const show = () => { place(); setAt(Math.max(0, cur)); setOpen(true); };
  const hide = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };
  const choose = (i) => { if (options[i]) onChange(options[i][0]); hide(); };
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const away = (e) => { if (!btn.current?.contains(e.target) && !list.current?.contains(e.target)) hide(false); };
    const move = () => place();
    document.addEventListener('pointerdown', away);
    window.addEventListener('resize', move);
    window.addEventListener('scroll', move, true);
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('resize', move); window.removeEventListener('scroll', move, true); };
  }, [open, place]);
  useEffect(() => { if (open) list.current?.querySelector('[data-at="true"]')?.scrollIntoView({ block: 'nearest' }); }, [open, at]);
  const onKey = (e) => {
    const k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(options.length - 1, i + 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(0, i - 1)); }
    else if (k === 'Home') { e.preventDefault(); setAt(0); }
    else if (k === 'End') { e.preventDefault(); setAt(options.length - 1); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(at); }
    else if (k === 'Escape') { e.preventDefault(); hide(); }
    else if (k === 'Tab') hide(false);
    else if (k.length === 1) { const n = options.findIndex(([, t], i) => i > at && String(t).toLowerCase().startsWith(k.toLowerCase())); const m = n >= 0 ? n : options.findIndex(([, t]) => String(t).toLowerCase().startsWith(k.toLowerCase())); if (m >= 0) setAt(m); }
  };
  const onBtnKey = (e) => { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); } };
  const host = btn.current?.closest('dialog') || document.body;
  return (
    <>
      <button type="button" id={bid} ref={btn} className={`st-dd${open ? ' is-open' : ''} ${className}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? lid : undefined} aria-label={label}
        onClick={() => (open ? hide() : show())} onKeyDown={onBtnKey}>
        <span>{options[cur]?.[1] ?? 'Choose…'}</span><PiCaretDownBold aria-hidden="true" />
      </button>
      {open && pos && createPortal(
        <ul ref={list} id={lid} role="listbox" tabIndex={-1} aria-labelledby={bid} aria-activedescendant={`${lid}-${at}`} onKeyDown={onKey}
          className={`st-dd__list${pos.up ? ' is-up' : ''}`} style={{ left: pos.left, top: pos.top, bottom: pos.bottom, minWidth: pos.width, maxHeight: pos.max }}>
          {options.map(([v, t], i) => (
            <li key={String(v)} id={`${lid}-${i}`} role="option" aria-selected={i === cur} data-at={i === at} onPointerMove={() => setAt(i)} onClick={() => choose(i)}>
              <span>{t}</span>{i === cur && <PiCheckBold aria-hidden="true" />}
            </li>
          ))}
        </ul>, host)}
    </>
  );
}

export function Select({ label, hint, value, options, onChange }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <Dropdown id={id} value={value} options={options} onChange={onChange} label={label ? undefined : 'Choose'} />
    </Field>
  );
}

export function Color({ label, hint, value, onChange, optional }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="st-color">
        <input id={id} type="color" value={value || '#a3173a'} onChange={(e) => onChange(e.target.value)} />
        <span>{value || 'Automatic'}</span>
        {optional && value && <button type="button" onClick={() => onChange('')}>Use automatic</button>}
      </div>
    </Field>
  );
}

/** A plain list of short lines, e.g. what's inside a hamper. */
export function Lines({ label, hint, value, onChange, placeholder }) {
  const id = useId();
  const [txt, setTxt] = useState(value.join('\n'));
  const mine = useRef(value);
  if (mine.current !== value) { mine.current = value; setTxt(value.join('\n')); }
  return (
    <Field label={label} hint={hint || 'One item on each line.'} htmlFor={id}>
      <textarea id={id} rows={Math.max(3, txt.split('\n').length)} value={txt} placeholder={placeholder}
        onChange={(e) => { setTxt(e.target.value); const next = e.target.value.split('\n').map((x) => x.trim()).filter(Boolean); mine.current = next; onChange(next); }} />
    </Field>
  );
}

/* ---------- drag to reorder (mouse, touch and keyboard) ---------- */
export function Sortable({ items, onChange, children, grid, getId = (x) => x.id }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const ids = items.map(getId);
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => { if (over && active.id !== over.id) onChange(arrayMove(items, ids.indexOf(active.id), ids.indexOf(over.id))); }}>
      <SortableContext items={ids} strategy={grid ? rectSortingStrategy : verticalListSortingStrategy}>
        {items.map((it, i) => children(it, i))}
      </SortableContext>
    </DndContext>
  );
}

/** One movable item. Place <handle /> wherever the grip should be. */
export function SortItem({ id, as: As = 'div', className, children, name = 'item', ...rest }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const grip = <button type="button" ref={setActivatorNodeRef} className="st-grip" {...attributes} {...listeners} aria-label={`Move ${name}`}><PiDotsSixVerticalBold /></button>;
  return (
    <As ref={setNodeRef} className={`${className || ''}${isDragging ? ' is-dragging' : ''}`} style={{ transform: CSS.Translate.toString(transform), transition }} {...rest}>
      {children(grip)}
    </As>
  );
}

/** A small app icon: a coloured rounded square with a white symbol. */
export const AppIcon = ({ icon: I, tone = 'ruby' }) => <i className={`st-app st-app--${tone}`} aria-hidden="true"><I /></i>;

export function Empty({ icon, title, text, children }) {
  return <div className="st-empty">{icon}<h3>{title}</h3><p>{text}</p>{children}</div>;
}

export const ago = (iso) => {
  if (!iso) return '';
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};
