/* Products, occasions and reviews. */
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PiCaretLeftBold, PiCopyDuotone, PiEyeDuotone, PiEyeSlashDuotone, PiGiftDuotone, PiMagnifyingGlassBold, PiPlusBold, PiTagDuotone, PiTrashDuotone } from 'react-icons/pi';
import { useStudio } from './studio.jsx';
import { Choice, Confirm, Dialog, Empty, Lines, NumberField, Select, Sortable, SortItem, Text, Toggle, useToast } from './ui.jsx';
import { ImageField, MediaField, Thumb, emptyMedia } from './media.jsx';
import { Preview } from './preview.jsx';
import { uid } from './api.js';

const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const unique = (base, taken) => { const b = base || 'item'; let s = b; for (let i = 2; taken.includes(s); i++) s = `${b}-${i}`; return s; };
const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const pic = (m) => m && (m.src || m.mobile || m.phone);
const WHO = [['her', 'For her'], ['him', 'For him'], ['both', 'Both']];
const whoOf = (f) => (f.length > 1 ? 'both' : f[0] || 'her');
const forOf = (w) => (w === 'both' ? ['her', 'him'] : [w]);

export function newProduct(content) {
  return {
    id: uid(), slug: unique('new-hamper', content.products.map((p) => p.slug)), autoSlug: true, name: 'New hamper', occasion: content.occasions[0]?.id || '', for: ['her'], short: '', visible: false, soldOut: false, media: [emptyMedia()],
    sizes: content.settings.sizes.map((s) => ({ id: s.id, on: true, price: s.price, offer: null, description: '', includes: [] }))
  };
}

export function ProductsPage() {
  const { content, set } = useStudio();
  const go = useNavigate();
  const [q, setQ] = useState('');
  const [occ, setOcc] = useState('');
  const add = () => { const p = newProduct(content); set('products', (l) => [p, ...l]); go(`/products/${p.id}`); };
  const shown = content.products.filter((p) => (!occ || p.occasion === occ) && p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const filtered = shown.length !== content.products.length;
  const occName = (id) => content.occasions.find((o) => o.id === id)?.name || 'No occasion';
  return (
    <section className="st-page">
      <header className="st-page__head"><div><h1>Products</h1><p>{filtered ? `${shown.length} of ${content.products.length} hampers` : 'Drag a hamper to change its place in the shop.'}</p></div><button className="st-btn st-btn--main" onClick={add}><PiPlusBold /> Add product</button></header>
      <div className="st-filters">
        <label className="st-search"><PiMagnifyingGlassBold /><span className="sr">Search products</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" /></label>
        <Select value={occ} onChange={setOcc} options={[['', 'All occasions'], ...content.occasions.map((o) => [o.id, o.name])]} />
      </div>
      {shown.length ? (
        <div className="st-products">
          <Sortable grid items={shown} onChange={(l) => { if (!filtered) set('products', l); }}>
            {(p) => {
              const on = p.sizes.filter((s) => s.on);
              const low = Math.min(...on.map((s) => s.offer || s.price));
              return (
                <SortItem key={p.id} id={p.id} name={p.name} className={`st-product${p.visible ? '' : ' is-off'}`}>
                  {(grip) => (<>
                    <Link to={`/products/${p.id}`} className="st-product__pic" aria-label={`${p.name}${p.visible ? (p.soldOut ? ', sold out' : '') : ', hidden'}`}>{pic(p.media[0]) ? <Thumb url={pic(p.media[0])} poster={p.media[0].poster} /> : <PiGiftDuotone />}
                      {(p.soldOut || !p.visible) && <span className="st-tag">{p.visible ? 'Sold out' : 'Hidden'}</span>}
                    </Link>
                    <div className="st-product__row">
                      <Link to={`/products/${p.id}`}><b>{p.name}</b><small>{occName(p.occasion)}, {on.length ? `from ${inr(low)}` : 'no sizes'}</small></Link>
                      {!filtered && grip}
                    </div>
                  </>)}
                </SortItem>
              );
            }}
          </Sortable>
        </div>
      ) : <Empty icon={<PiGiftDuotone />} title={q || occ ? 'No hampers match' : 'Add your first hamper'} text={q || occ ? 'Try another search or occasion.' : 'Photos, prices and what’s inside, all in one place.'}>{!(q || occ) && <button className="st-btn st-btn--main" onClick={add}><PiPlusBold /> Add product</button>}</Empty>}
    </section>
  );
}

export function ProductEditor() {
  const { id } = useParams();
  const studio = useStudio();
  const { content, set } = studio;
  const go = useNavigate();
  const toast = useToast();
  const preview = useRef(null);
  const [del, setDel] = useState(false);
  const [tab, setTab] = useState('edit');
  const [size, setSize] = useState(content.settings.sizes[0]?.id);
  const at = content.products.findIndex((p) => p.id === id);
  const p = content.products[at];
  if (!p) return <section className="st-page"><h1>This product was deleted</h1><Link className="st-btn" to="/products">See all products</Link></section>;
  const base = `products.${at}`;
  const put = (k, v) => set(`${base}.${k}`, v);
  const z = p.sizes.findIndex((s) => s.id === size);
  const cur = p.sizes[z];
  const global = content.settings.sizes;
  const rename = (name) => {
    // A new product's web address follows its name until it is shown; after that it stays, so shared links keep working.
    if (!p.autoSlug || p.visible) put('name', name);
    else set(base, { ...p, name, slug: unique(slugify(name) || 'new-hamper', content.products.filter((x) => x !== p).map((x) => x.slug)) });
  };
  const show = (v) => set(base, { ...p, visible: v, autoSlug: false });
  const addSize = () => set(`${base}.sizes`, [...p.sizes, ...global.filter((g) => !p.sizes.some((s) => s.id === g.id)).map((g) => ({ id: g.id, on: false, price: g.price, offer: null, description: '', includes: [] }))]);
  const missing = global.some((g) => !p.sizes.some((s) => s.id === g.id));

  return (
    <div className={`st-editor is-${tab}`}>
      <div className="st-editor__tabs st-seg" role="group" aria-label="View">
        <button className={tab === 'edit' ? 'is-on' : undefined} aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}>Edit</button>
        <button className={tab === 'view' ? 'is-on' : undefined} aria-pressed={tab === 'view'} onClick={() => setTab('view')}>Preview</button>
      </div>
      <div className="st-editor__panel">
        <header className="st-panel__head"><Link className="st-back" to="/products"><PiCaretLeftBold /> Products</Link><h1>{p.name || 'Untitled hamper'}</h1>
          <Toggle label="Show in the shop" value={p.visible} onChange={show} />
          <Toggle label="Sold out" hint="Stays visible, but can’t be ordered." value={p.soldOut} onChange={(v) => put('soldOut', v)} />
        </header>
        <div className="st-form">
          <Text label="Name" value={p.name} onChange={rename} />
          <Text area rows={2} label="One-line description" hint="Shown in search and on Google." value={p.short} onChange={(v) => put('short', v)} />
          <Select label="Occasion" value={p.occasion} onChange={(v) => put('occasion', v)} options={content.occasions.map((o) => [o.id, o.name])} />
          <Choice label="Who is it for" value={whoOf(p.for)} options={WHO} onChange={(v) => put('for', forOf(v))} />

          <fieldset className="st-group"><legend>Photos and videos</legend>
            {p.media.map((m, i) => (
              <div key={i} className="st-photo">
                <MediaField label={i ? `Photo ${i + 1}` : 'Main photo'} value={m} onChange={(v) => put(`media.${i}`, v || emptyMedia())} />
                {p.media.length > 1 && <div className="st-row__foot">
                  {i > 0 && <button className="st-link" onClick={() => put('media', [m, ...p.media.filter((x) => x !== m)])}>Make main photo</button>}
                  <button className="st-link st-link--bad" onClick={() => put('media', p.media.filter((x) => x !== m))}><PiTrashDuotone /> Remove</button>
                </div>}
              </div>
            ))}
            <button className="st-btn st-btn--wide" onClick={() => put('media', [...p.media, emptyMedia()])}><PiPlusBold /> Add another photo or video</button>
          </fieldset>

          <fieldset className="st-group"><legend>Sizes and prices</legend>
            <div className="st-seg st-seg--fill" role="tablist" aria-label="Size">
              {p.sizes.filter((s) => global.some((g) => g.id === s.id)).map((s) => { const g = global.find((x) => x.id === s.id); return <button key={s.id} role="tab" aria-selected={size === s.id} className={`${size === s.id ? 'is-on' : ''}${s.on ? '' : ' is-off'}`} onClick={() => setSize(s.id)}>{g.label}<small>{s.on ? inr(s.offer || s.price) : 'Off'}</small></button>; })}
            </div>
            {missing && <button className="st-link" onClick={addSize}>Add the new sizes to this hamper</button>}
            {cur && <div className="st-form" key={cur.id}>
              <Toggle label={`Sell the ${global.find((g) => g.id === cur.id)?.label} size`} value={cur.on} onChange={(v) => put(`sizes.${z}.on`, v)} />
              {cur.on && <>
                <div className="st-two">
                  <NumberField label="Price" prefix="₹" value={cur.price} onChange={(v) => put(`sizes.${z}.price`, v)} />
                  <NumberField label="Offer price" prefix="₹" empty value={cur.offer} onChange={(v) => put(`sizes.${z}.offer`, v)} hint={cur.offer && cur.offer >= cur.price ? 'Must be lower than the price.' : 'Leave empty for no offer.'} />
                </div>
                <Text area label="Description" value={cur.description} onChange={(v) => put(`sizes.${z}.description`, v)} />
                <Lines label="What’s inside" value={cur.includes} onChange={(v) => put(`sizes.${z}.includes`, v)} placeholder={'Plush teddy bear\nRed rose bouquet'} />
              </>}
            </div>}
          </fieldset>
        </div>
        <div className="st-panel__foot">
          <button className="st-link" onClick={() => { const c = { ...structuredClone(p), id: uid(), name: `${p.name} copy`, slug: unique(`${p.slug}-copy`, content.products.map((x) => x.slug)), autoSlug: true, visible: false }; set('products', (l) => [...l.slice(0, at + 1), c, ...l.slice(at + 1)]); go(`/products/${c.id}`); toast('Copy made. It stays hidden until you show it.'); }}><PiCopyDuotone /> Duplicate</button>
          <button className="st-link st-link--bad" onClick={() => setDel(true)}><PiTrashDuotone /> Delete product</button>
        </div>
      </div>
      {p.visible ? <Preview ref={preview} path={`/shop/${p.slug}`} /> : <div className="st-preview st-preview--off"><Empty icon={<PiEyeSlashDuotone />} title="This hamper is hidden" text="Turn on “Show in the shop” to see it here. Visitors see it only after you publish." ><button className="st-btn st-btn--main" onClick={() => show(true)}><PiEyeDuotone /> Show in the shop</button></Empty></div>}
      {del && <Confirm title={`Delete “${p.name}”?`} text="It will leave the shop when you publish. You can undo this." action="Delete product" danger onClose={() => setDel(false)} onYes={() => { set('products', (l) => l.filter((x) => x.id !== p.id)); go('/products'); toast('Product deleted', 'good', { label: 'Undo', run: studio.undo }); }} />}
    </div>
  );
}

/* ---------- a page that is one sortable list ---------- */
/** A grid of cards you can drag to reorder. A card opens its editor in a dialog. */
function ListPage({ title, text, add, items, onChange, pic, info, body, name, heading, startOpen }) {
  const [open, setOpen] = useState(startOpen || null);
  const at = items.findIndex((x) => x.id === open);
  const cur = items[at];
  return (
    <section className="st-page">
      <header className="st-page__head"><div><h1>{title}</h1><p>{text}</p></div><button className="st-btn st-btn--main" onClick={() => setOpen(add.run())}><PiPlusBold /> {add.label}</button></header>
      <div className="st-tiles-grid">
        <Sortable items={items} onChange={onChange} grid>
          {(it) => (
            <SortItem key={it.id} id={it.id} name={name(it)} className={`st-tcard${it.visible ? '' : ' is-off'}`}>
              {(grip) => (<>
                <button className="st-tcard__main" onClick={() => setOpen(it.id)} aria-label={`Edit ${name(it)}`}>
                  <span className="st-tcard__pic">{pic(it)}</span>
                  <span className="st-tcard__info">{info(it)}</span>
                </button>
                <div className="st-tcard__tools">{grip}
                  <button className="st-icon" aria-label={it.visible ? `Hide ${name(it)}` : `Show ${name(it)}`} title={it.visible ? 'Showing on the website' : 'Hidden'} onClick={() => onChange(items.map((x) => (x === it ? { ...x, visible: !x.visible } : x)))}>{it.visible ? <PiEyeDuotone /> : <PiEyeSlashDuotone />}</button>
                </div>
              </>)}
            </SortItem>
          )}
        </Sortable>
        <button className="st-tcard st-tcard--add" onClick={() => setOpen(add.run())}><PiPlusBold /><span>{add.label}</span></button>
      </div>
      {cur && <Dialog title={heading(cur)} className="st-dialog--form" onClose={() => setOpen(null)} foot={<button className="st-btn st-btn--main" onClick={() => setOpen(null)}>Done</button>}>{body(cur, at)}</Dialog>}
    </section>
  );
}

export function CategoriesPage() {
  const studio = useStudio();
  const { content, set } = studio;
  const toast = useToast();
  const [del, setDel] = useState(null);
  const count = (id) => content.products.filter((p) => p.occasion === id).length;
  return (<>
    <ListPage title="Occasions" text="The cards customers use to find a hamper." name={(o) => o.name} items={content.occasions} onChange={(l) => set('occasions', l)}
      add={{ label: 'Add occasion', run: () => { const id = unique('occasion', content.occasions.map((o) => o.id)); set('occasions', (l) => [...l, { id, name: 'New occasion', title: 'New occasion hampers', line: '', visible: false, for: ['her', 'him'], media: emptyMedia() }]); return id; } }}
      heading={(o) => o.name || 'Occasion'}
      pic={(o) => (pic(o.media) ? <Thumb url={pic(o.media)} poster={o.media.poster} /> : <PiTagDuotone />)}
      info={(o) => (<><b>{o.name}</b><small>{o.visible ? `${count(o.id)} ${count(o.id) === 1 ? 'hamper' : 'hampers'}` : 'Hidden'}</small></>)}
      body={(o, i) => (<>
        <div className="st-form">
          <MediaField label="Card image or video" value={o.media} onChange={(v) => set(`occasions.${i}.media`, v)} />
          <div className="st-two"><Text label="Name" value={o.name} onChange={(v) => set(`occasions.${i}.name`, v)} /><Text label="Full name" value={o.title} onChange={(v) => set(`occasions.${i}.title`, v)} /></div>
          <Choice label="Shows for" value={whoOf(o.for)} options={WHO} onChange={(v) => set(`occasions.${i}.for`, forOf(v))} />
        </div>
        <div className="st-row__foot"><button className="st-link st-link--bad" onClick={() => (count(o.id) ? toast(`Move its ${count(o.id)} hampers to another occasion first.`, 'bad') : setDel(o))}><PiTrashDuotone /> Delete occasion</button></div>
      </>)} />
    {del && <Confirm title={`Delete “${del.name}”?`} text="Its card will leave the website when you publish. You can undo this." action="Delete occasion" danger onClose={() => setDel(null)} onYes={() => { set('occasions', (l) => l.filter((x) => x.id !== del.id)); toast('Occasion deleted', 'good', { label: 'Undo', run: studio.undo }); }} />}
  </>);
}

export function ReviewsPage() {
  const studio = useStudio();
  const { content, set } = studio;
  const toast = useToast();
  return (
    <ListPage title="Reviews" text="Use real words from real customers, and ask before adding their photo." name={(r) => `review by ${r.name}`} items={content.reviews} onChange={(l) => set('reviews', l)}
      add={{ label: 'Add review', run: () => { const id = uid(); set('reviews', (l) => [...l, { id, visible: true, name: '', occasion: '', text: '', photo: '' }]); return id; } }}
      heading={(r) => (r.name ? `Review by ${r.name}` : 'New review')}
      pic={(r) => (<span className="st-quote"><span className="st-quote__face">{r.photo ? <Thumb url={r.photo} /> : (r.name || '?').charAt(0).toUpperCase()}</span><q>{r.text ? `“${r.text}”` : 'No words yet'}</q></span>)}
      info={(r) => (<><b>{r.name || 'New review'}</b><small>{r.visible ? r.occasion || 'Customer review' : 'Hidden'}</small></>)}
      body={(r, i) => (<>
        <div className="st-form">
          <Text area label="Their words" value={r.text} onChange={(v) => set(`reviews.${i}.text`, v)} />
          <div className="st-two"><Text label="Customer name" value={r.name} onChange={(v) => set(`reviews.${i}.name`, v)} /><Text label="What they ordered" placeholder="Birthday hamper" value={r.occasion} onChange={(v) => set(`reviews.${i}.occasion`, v)} /></div>
          <ImageField label="Customer photo" hint="Without one, their initial is shown." value={r.photo} onChange={(v) => set(`reviews.${i}.photo`, v)} />
        </div>
        <div className="st-row__foot"><button className="st-link st-link--bad" onClick={() => { set('reviews', (l) => l.filter((x) => x.id !== r.id)); toast('Review deleted', 'good', { label: 'Undo', run: studio.undo }); }}><PiTrashDuotone /> Delete review</button></div>
      </>)} />
  );
}
