/* Draws an editing form from the list of fields in schema.js. */
import { useState } from 'react';
import { PiCaretDownBold, PiCopyDuotone, PiEyeDuotone, PiEyeSlashDuotone, PiPlusBold, PiTrashDuotone } from 'react-icons/pi';
import { Choice, Color, Confirm, Field, NumberField, Select, Sortable, SortItem, Text, Toggle } from './ui.jsx';
import { getAt, setAt, useStudio } from './studio.jsx';
import { MediaField, Thumb } from './media.jsx';
import { uid } from './api.js';

/* ---------- where a button or banner leads ---------- */
export function LinkField({ label, value = '/', onChange }) {
  const { content } = useStudio();
  const kind = value.startsWith('whatsapp:') ? 'wa' : value.startsWith('/') ? 'page' : 'web';
  const pages = [
    ['/', 'Home'], ['/shop', 'Shop'], ['/shop?for=her', 'Shop, for her'], ['/shop?for=him', 'Shop, for him'], ['/about', 'About'],
    ...content.customPages.map((p) => [`/${p.slug}`, p.title]),
    ...content.occasions.map((o) => [`/shop?occasion=${o.id}`, `Occasion: ${o.name}`]),
    ...content.products.map((p) => [`/shop/${p.slug}`, `Hamper: ${p.name}`])
  ];
  const known = pages.some(([v]) => v === value);
  return (
    <div className="st-link-field">
      <Choice label={label} value={kind} options={[['page', 'A page'], ['wa', 'WhatsApp'], ['web', 'Web address']]}
        onChange={(k) => onChange(k === 'page' ? '/shop' : k === 'wa' ? 'whatsapp:' : 'https://')} />
      {kind === 'page' && <Select value={value} onChange={onChange} options={known ? pages : [[value, value], ...pages]} />}
      {kind === 'wa' && <Text area rows={2} hint="The message the customer sends. Leave empty for your usual greeting." value={value.slice(9)} onChange={(v) => onChange(`whatsapp:${v}`)} />}
      {kind === 'web' && <Text type="url" placeholder="https://" value={value} hint={/^https?:\/\/\S+\.\S+/.test(value) ? undefined : 'Paste the full address, starting with https://'} onChange={(v) => onChange(v.startsWith('/') || v.startsWith('whatsapp:') ? `https://${v}` : v || 'https://')} />}
    </div>
  );
}

/* ---------- a list: slides, questions, photos ---------- */
function ListField({ f, value, onChange, onSlide }) {
  const items = value || [];
  const [open, setOpen] = useState(null);
  const [del, setDel] = useState(null);
  const patch = (id, next) => onChange(items.map((x) => (x.id === id ? next : x)));
  const show = (id) => { const next = open === id ? null : id; setOpen(next); if (next && f.slide) onSlide?.(next); };
  const add = () => { const it = f.make(); onChange([...items, it]); setOpen(it.id); if (f.slide) setTimeout(() => onSlide?.(it.id), 400); };
  return (
    <div className="st-list">
      <div className="st-list__head"><b>{f.label}</b><button type="button" className="st-btn st-btn--s" onClick={add}><PiPlusBold /> Add {f.one}</button></div>
      <Sortable items={items} onChange={onChange}>
        {(it) => (
          <SortItem key={it.id} id={it.id} name={f.title(it)} className={`st-row${open === it.id ? ' is-open' : ''}${it.visible === false ? ' is-off' : ''}`}>
            {(grip) => (<>
              <div className="st-row__bar">
                {grip}
                <button type="button" className="st-row__main" aria-expanded={open === it.id} onClick={() => show(it.id)}>
                  {f.thumb && <span className="st-row__pic">{f.thumb(it)?.src || f.thumb(it)?.mobile ? <Thumb url={f.thumb(it).src || f.thumb(it).mobile} poster={f.thumb(it).poster} /> : null}</span>}
                  <span><b>{f.title(it)}</b>{f.sub && <small>{it.visible === false ? 'Hidden' : f.sub(it)}</small>}</span>
                  <PiCaretDownBold className="st-caret" />
                </button>
                {f.hide && <button type="button" className="st-icon" aria-label={it.visible === false ? 'Show' : 'Hide'} aria-pressed={it.visible === false} onClick={() => patch(it.id, { ...it, visible: it.visible === false })}>{it.visible === false ? <PiEyeSlashDuotone /> : <PiEyeDuotone />}</button>}
              </div>
              {open === it.id && (
                <div className="st-row__body">
                  <Form fields={f.fields} value={it} onChange={(next) => patch(it.id, next)} />
                  <div className="st-row__foot">
                    {f.duplicate && <button type="button" className="st-link" onClick={() => { const c = { ...structuredClone(it), id: uid() }; const i = items.indexOf(it); onChange([...items.slice(0, i + 1), c, ...items.slice(i + 1)]); setOpen(c.id); }}><PiCopyDuotone /> Duplicate</button>}
                    <button type="button" className="st-link st-link--bad" onClick={() => setDel(it)}><PiTrashDuotone /> Delete {f.one}</button>
                  </div>
                </div>
              )}
            </>)}
          </SortItem>
        )}
      </Sortable>
      {!items.length && <p className="st-note">Nothing here yet. Add your first {f.one}.</p>}
      {del && <Confirm title={`Delete this ${f.one}?`} text={`“${f.title(del)}” will be removed from the page. You can undo this.`} action={`Delete ${f.one}`} danger onClose={() => setDel(null)} onYes={() => onChange(items.filter((x) => x !== del))} />}
    </div>
  );
}

function One({ f, value, onChange, onSlide }) {
  const { content } = useStudio();
  const v = f.key ? getAt(value, f.key) : undefined;
  const set = (x) => onChange(setAt(value, f.key, x));
  switch (f.t) {
    case 'text': return <Text label={f.label} hint={f.hint} area={f.area} rows={f.rows} value={v} onChange={set} />;
    case 'media': return <MediaField label={f.label} hint={f.hint} tall={f.tall} optional={f.optional} value={v} onChange={set} />;
    case 'link': return (f.key.endsWith('link') && getAt(value, f.key.replace(/link$/, 'button')) === '') ? null : <LinkField label={f.label} value={v} onChange={set} />;
    case 'number': return <NumberField label={f.label} hint={f.hint} suffix={f.suffix} min={f.min} max={f.max} value={v} onChange={set} />;
    case 'toggle': return <Toggle label={f.label} hint={f.hint} value={v} onChange={set} />;
    case 'choice': return <Choice label={f.label} hint={f.hint} options={f.options} value={v} onChange={set} />;
    case 'color': return <Color label={f.label} optional={f.optional} value={v} onChange={set} />;
    case 'date': return <Field label={f.label}><input type="date" aria-label={f.label} value={v || ''} onChange={(e) => set(e.target.value)} /></Field>;
    case 'occasion': return <Select label={f.label} value={v} onChange={set} options={[['', 'All hampers'], ...content.occasions.map((o) => [o.id, o.name])]} />;
    case 'list': return <ListField f={f} value={v} onChange={set} onSlide={onSlide} />;
    case 'group': return <fieldset className="st-group"><legend>{f.title}</legend><Form fields={f.fields} value={value} onChange={onChange} /></fieldset>;
    case 'more': return <details className="st-more"><summary>{f.title}</summary><Form fields={f.fields} value={value} onChange={onChange} /></details>;
    default: return null;
  }
}

export function Form({ fields, value, onChange, onSlide }) {
  return <div className="st-form">{fields.map((f, i) => <One key={f.key || `${f.t}${i}`} f={f} value={value} onChange={onChange} onSlide={onSlide} />)}</div>;
}
