/* Pages: pick a page, pick a section, change it, and watch it change on both screens. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PiArrowUpRightBold, PiFileTextFill, PiHeartFill, PiHouseFill, PiStorefrontFill, PiArrowRightBold, PiCaretLeftBold, PiCaretRightBold, PiCopyDuotone, PiEyeDuotone, PiEyeSlashDuotone, PiMagnifyingGlassDuotone, PiPencilSimpleLineDuotone, PiPlusBold, PiSidebarSimpleDuotone, PiTrashDuotone } from 'react-icons/pi';
import { useStudio } from './studio.jsx';
import { Confirm, Dialog, Sortable, SortItem, Text, Toggle, useToast } from './ui.jsx';
import { Form } from './form.jsx';
import { Preview } from './preview.jsx';
import { Thumb } from './media.jsx';
import { ADDABLE, SECTIONS } from './schema.js';
import { uid } from './api.js';

const BUILT_IN = { home: ['Home', '/'], shop: ['Shop', '/shop'], about: ['About', '/about'] };

/** First picture found on a page, for its card. */
export function pagePicture(page, skip) {
  const all = [];
  const walk = (v) => { if (!v || typeof v !== 'object') return; if ('posM' in v && (v.src || v.mobile)) { all.push(v); return; } Object.values(v).forEach(walk); };
  page.sections.filter((s) => s.visible).forEach((s) => walk(s.data));
  return (skip && all.find((m) => !skip.has(m.src || m.mobile))) || all[0] || null;
}

const PAGE_ICON = { home: PiHouseFill, shop: PiStorefrontFill, about: PiHeartFill };
const TONES = ['wine', 'rose', 'gold'];

export function PagesPage() {
  const { content } = useStudio();
  const list = [...Object.entries(BUILT_IN).map(([id, [name, path]]) => ({ id, name, path, page: content.pages[id] })), ...content.customPages.map((p) => ({ id: p.id, name: p.title, path: `/${p.slug}`, page: p, off: !p.visible }))];
  return (
    <section className="st-page">
      <header className="st-page__head"><div><h1>Pages</h1><p>Choose a page to change its text, pictures and sections.</p></div></header>
      <div className="st-pages">
        {list.map(({ id, name, path, page, off }, i) => {
          const I = PAGE_ICON[id] || PiFileTextFill;
          const n = page.sections.filter((x) => x.visible).length;
          return (
            <Link key={id} to={`/pages/${id}`} className={`st-hcard st-hcard--${TONES[i % 3]}${off ? ' is-sold' : ''}`}>
              <span className="st-hcard__art" aria-hidden="true"><I /></span>
              <span className="st-hcard__title"><b>{name}</b><small>{off ? 'Hidden' : `${n} ${n === 1 ? 'section' : 'sections'}`} · {path}</small></span>
              <span className="st-hcard__more"><PiArrowUpRightBold />Edit page</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function AddSection({ onAdd, onClose }) {
  return (
    <Dialog title="Add a section" onClose={onClose}>
      <ul className="st-types">
        {ADDABLE.map((t) => { const { name, about, icon: I } = SECTIONS[t]; return <li key={t}><button onClick={() => { onAdd(t); onClose(); }}><I /><span><b>{name}</b><small>{about}</small></span></button></li>; })}
      </ul>
    </Dialog>
  );
}

export function PageEditor() {
  const { id } = useParams();
  const studio = useStudio();
  const { content, set } = studio;
  const toast = useToast();
  const go = useNavigate();
  const [sp, setSp] = useSearchParams();
  const preview = useRef(null);
  const [adding, setAdding] = useState(false);
  const [del, setDel] = useState(null);
  const [tab, setTab] = useState('edit');
  const customAt = content.customPages.findIndex((p) => p.id === id);
  const builtIn = BUILT_IN[id];
  const page = builtIn ? content.pages[id] : content.customPages[customAt];
  const base = builtIn ? `pages.${id}` : `customPages.${customAt}`;
  const openId = sp.get('section');
  const at = page ? page.sections.findIndex((s) => s.id === openId) : -1;
  const section = page?.sections[at];

  const open = useCallback((sid) => setSp(sid ? { section: sid } : {}, { replace: true }), [setSp]);
  const pick = useCallback((sid) => {
    if (sid === 'header') { go('/settings#menu'); return; }
    if (sid === 'footer') { go('/settings#footer'); return; }
    open(sid);
    setTab('edit');
  }, [open, go]);
  useEffect(() => { preview.current?.send({ type: 'focus', id: openId || '' }); }, [openId]);

  if (!page) return <section className="st-page"><h1>This page was deleted</h1><Link className="st-btn" to="/pages">See all pages</Link></section>;

  const name = builtIn ? builtIn[0] : page.title;
  const path = builtIn ? builtIn[1] : `/${page.slug}`;
  const sections = (fn) => set(`${base}.sections`, fn);
  const isAdded = (s) => ADDABLE.includes(s.type);
  const toggle = (s) => sections((l) => l.map((x) => (x.id === s.id ? { ...x, visible: !x.visible } : x)));
  const add = (type) => { const s = { id: uid(), type, visible: true, data: SECTIONS[type].make() }; sections((l) => [...l, s]); open(s.id); setTimeout(() => preview.current?.send({ type: 'focus', id: s.id }), 300); };

  return (
    <div className={`st-editor is-${tab}`}>
      <div className="st-editor__tabs st-seg" role="group" aria-label="View">
        <button className={tab === 'edit' ? 'is-on' : undefined} aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}><PiPencilSimpleLineDuotone /> Edit</button>
        <button className={tab === 'view' ? 'is-on' : undefined} aria-pressed={tab === 'view'} onClick={() => setTab('view')}><PiEyeDuotone /> Preview</button>
      </div>

      <div className="st-editor__panel" key={openId || 'list'}>
        {section ? (() => {
          const type = SECTIONS[section.type];
          return (<>
            <header className="st-panel__head">
              <button className="st-back" onClick={() => open(null)}><PiCaretLeftBold /> {name}</button>
              <h1>{type.name}</h1>
              <Toggle label="Show this section" value={section.visible} onChange={() => toggle(section)} />
            </header>
            {type.linkTo && <Link className="st-jump" to={type.linkTo[0]}>{type.linkTo[1]} <PiArrowRightBold /></Link>}
            <Form fields={type.fields} value={section.data} onChange={(v) => set(`${base}.sections.${at}.data`, v)} onSlide={(slide) => preview.current?.send({ type: 'slide', id: slide })} />
            {isAdded(section) && <div className="st-panel__foot">
              <button className="st-link" onClick={() => { const c = { ...structuredClone(section), id: uid() }; sections((l) => [...l.slice(0, at + 1), c, ...l.slice(at + 1)]); open(c.id); }}><PiCopyDuotone /> Duplicate section</button>
              <button className="st-link st-link--bad" onClick={() => setDel('section')}><PiTrashDuotone /> Delete section</button>
            </div>}
          </>);
        })() : openId === 'page' ? (<>
          <header className="st-panel__head"><button className="st-back" onClick={() => open(null)}><PiCaretLeftBold /> {name}</button><h1>Page settings</h1></header>
          <div className="st-form">
            {!builtIn && <>
              <Text label="Page name" value={page.title} onChange={(v) => set(`${base}.title`, v)} />
              <Text label="Name in the menu" value={page.menuLabel} onChange={(v) => set(`${base}.menuLabel`, v)} />
              <Toggle label="Show in the menu" value={page.inMenu} onChange={(v) => set(`${base}.inMenu`, v)} />
              <Toggle label="Page is live" hint="Turn off to hide the page from visitors." value={page.visible} onChange={(v) => set(`${base}.visible`, v)} />
            </>}
            <Text label="Title on Google" hint={`${(page.seo.title || '').length} of about 60 characters`} value={page.seo.title} onChange={(v) => set(`${base}.seo.title`, v)} />
            <Text area label="Description on Google" hint={`${(page.seo.description || '').length} of about 155 characters`} value={page.seo.description} onChange={(v) => set(`${base}.seo.description`, v)} />
            <div className="st-google"><span>{window.location.host}{path === '/' ? '' : path}</span><b>{page.seo.title || page.title}</b><p>{page.seo.description}</p></div>
          </div>
          {!builtIn && <div className="st-panel__foot"><button className="st-link st-link--bad" onClick={() => setDel('page')}><PiTrashDuotone /> Delete page</button></div>}
        </>) : (<>
          <header className="st-panel__head"><Link className="st-back" to="/pages"><PiCaretLeftBold /> Pages</Link><h1>{name}</h1><p>Choose a section here, or select it in the preview.</p></header>
          <div className="st-sections">
            <Sortable items={page.sections} onChange={(l) => sections(() => l)}>
              {(s) => { const { name: n, icon: I } = SECTIONS[s.type]; const m = pagePicture({ sections: [{ ...s, visible: true }] }); return (
                <SortItem key={s.id} id={s.id} name={n} className={`st-sec${s.visible ? '' : ' is-off'}`}>
                  {(grip) => (<>
                    {grip}
                    <button className="st-sec__main" onClick={() => open(s.id)}><span className="st-sec__pic">{m ? <Thumb url={m.src || m.mobile} poster={m.poster} /> : <I />}</span><span><b>{n}</b>{!s.visible ? <small>Hidden</small> : isAdded(s) && s.data.title ? <small>{s.data.title}</small> : null}</span><PiCaretRightBold /></button>
                    <button className="st-icon" aria-label={s.visible ? `Hide ${n}` : `Show ${n}`} onClick={() => toggle(s)}>{s.visible ? <PiEyeDuotone /> : <PiEyeSlashDuotone />}</button>
                  </>)}
                </SortItem>); }}
            </Sortable>
          </div>
          <button className="st-btn st-btn--wide" onClick={() => setAdding(true)}><PiPlusBold /> Add a section</button>
          <button className="st-jump" onClick={() => open('page')}><PiMagnifyingGlassDuotone /> Page settings and Google <PiArrowRightBold /></button>
          <Link className="st-jump" to="/settings#menu"><PiSidebarSimpleDuotone /> Menu and footer <PiArrowRightBold /></Link>
        </>)}
      </div>

      <Preview ref={preview} path={path} onPick={pick} />

      {adding && <AddSection onAdd={add} onClose={() => setAdding(false)} />}
      {del === 'section' && section && <Confirm title="Delete this section?" text={`“${SECTIONS[section.type].name}” will be removed from ${name}. You can undo this.`} action="Delete section" danger onClose={() => setDel(null)}
        onYes={() => { sections((l) => l.filter((x) => x.id !== section.id)); open(null); toast('Section deleted', 'good', { label: 'Undo', run: studio.undo }); }} />}
      {del === 'page' && <Confirm title={`Delete “${name}”?`} text="The page and its sections will be removed when you publish. You can undo this." action="Delete page" danger onClose={() => setDel(null)}
        onYes={() => { set('customPages', (l) => l.filter((p) => p.id !== id)); go('/pages'); toast('Page deleted', 'good', { label: 'Undo', run: studio.undo }); }} />}
    </div>
  );
}
