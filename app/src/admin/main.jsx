import { StrictMode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { PiArrowRightBold, PiEyeBold, PiEyeSlashBold, PiLockSimpleFill, PiArrowCounterClockwiseBold, PiArrowUUpLeftBold, PiArrowUUpRightBold, PiArrowSquareOutFill, PiCloudArrowUpFill, PiDotsThreeOutlineFill, PiGearSixFill, PiGiftFill, PiHouseFill, PiImagesFill, PiLayoutFill, PiMagnifyingGlassBold, PiMoonFill, PiPlusBold, PiSunFill, PiQuotesFill, PiSignOutFill, PiTagFill } from 'react-icons/pi';
import { api } from './api.js';
import { StudioProvider, useStudio } from './studio.jsx';
import { AppIcon, Confirm, Dialog, ToastProvider, ago, useToast } from './ui.jsx';
import { AddMenu, Overview } from './overview.jsx';
import { PageEditor, PagesPage } from './pages.jsx';
import { CategoriesPage, ProductEditor, ProductsPage, ReviewsPage } from './catalog.jsx';
import { MediaPage } from './media.jsx';
import { SettingsPage } from './settings.jsx';
import { LOGO } from '../data/logo.js';
import './admin.css';

/* ---------- light and dark ---------- */
const THEME_KEY = 'hp-theme';
const META = { light: '#f6f5f2', dark: '#131012' };
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[t]);
}
/* Every visit opens in light mode. Dark mode lasts only while this tab is open (sessionStorage),
   so a reload keeps it, but the next visit starts light again. */
try { localStorage.removeItem(THEME_KEY); } catch { /* private mode */ } // old setting that kept dark for good
const savedTheme = () => { try { return sessionStorage.getItem(THEME_KEY); } catch { return null; } };
applyTheme(savedTheme() === 'dark' ? 'dark' : 'light');
function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const choose = useCallback((t) => { applyTheme(t); try { sessionStorage.setItem(THEME_KEY, t); } catch { /* private mode */ } setTheme(t); }, []);
  return [theme, choose];
}
function ThemeSwitch({ theme, onChange }) {
  const dark = theme === 'dark';
  const flip = () => onChange(dark ? 'light' : 'dark');
  return (<>
    <button type="button" className="st-theme" role="switch" aria-checked={dark} onClick={flip}>
      <span className="st-theme__icon">{dark ? <PiMoonFill /> : <PiSunFill />}</span>
      <span className="st-theme__label">Dark mode</span>
      <span className="st-theme__track" aria-hidden="true"><span /></span>
    </button>
    <button type="button" className="st-theme-one" role="switch" aria-checked={dark} aria-label="Dark mode" title={dark ? 'Dark mode on' : 'Dark mode off'} onClick={flip}>{dark ? <PiMoonFill /> : <PiSunFill />}</button>
  </>);
}

/* path, name, icon, colour of its app icon */
const MENU = [
  ['/', 'Overview', PiHouseFill, 'ruby'], ['/pages', 'Pages', PiLayoutFill, 'blue'], ['/products', 'Products', PiGiftFill, 'orange'], ['/categories', 'Occasions', PiTagFill, 'purple'],
  ['/reviews', 'Reviews', PiQuotesFill, 'yellow'], ['/media', 'Media', PiImagesFill, 'green'], ['/settings', 'Settings', PiGearSixFill, 'grey']
];
const DOCK = ['/', '/pages', '/products', '/media'];

const Wordmark = () => <svg className="st-logo" viewBox={LOGO.viewBox} role="img" aria-label="Hamperley" dangerouslySetInnerHTML={{ __html: `<g>${LOGO.letters}</g>${LOGO.heart}` }} />;

/* ---------- search the whole dashboard ---------- */
const SETTINGS = [['contact', 'Contact details', 'WhatsApp, phone, email, address'], ['messages', 'WhatsApp messages', ''], ['sizes', 'Sizes', 'Classic, Signature, Luxe'], ['filter', 'Price filter', ''], ['menu', 'Logo and menu', ''], ['footer', 'Footer', ''], ['legal', 'Legal pages', 'Privacy, terms'], ['login', 'Your login', 'Email and password'], ['versions', 'Older versions', 'Restore a published website']];
function Finder() {
  const { content } = useStudio();
  const go = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const box = useRef(null);
  const all = useMemo(() => [
    ...[['home', 'Home'], ['shop', 'Shop'], ['about', 'About']].map(([id, name]) => ({ name, sub: 'Page', to: `/pages/${id}`, I: PiLayoutFill, tone: 'blue' })),
    ...content.customPages.map((p) => ({ name: p.title, sub: 'Page', to: `/pages/${p.id}`, I: PiLayoutFill, tone: 'blue' })),
    ...content.products.map((p) => ({ name: p.name, sub: `Hamper · ${content.occasions.find((o) => o.id === p.occasion)?.name || ''}`, to: `/products/${p.id}`, I: PiGiftFill, tone: 'orange' })),
    ...content.occasions.map((o) => ({ name: o.name, sub: 'Occasion', to: '/categories', I: PiTagFill, tone: 'purple' })),
    ...MENU.map(([to, name, I, tone]) => ({ name, sub: 'Section', to, I, tone })),
    ...SETTINGS.map(([id, name, sub]) => ({ name, sub: sub ? `Settings · ${sub}` : 'Settings', to: `/settings#${id}`, I: PiGearSixFill, tone: 'grey' }))
  ], [content]);
  const words = q.trim().toLowerCase();
  const found = words ? all.filter((x) => `${x.name} ${x.sub}`.toLowerCase().includes(words)).slice(0, 8) : [];
  const pick = (x) => { go(x.to); setQ(''); setOpen(false); box.current?.blur(); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(i + 1, found.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && found[at]) { e.preventDefault(); pick(found[at]); }
    else if (e.key === 'Escape') { setOpen(false); setQ(''); }
  };
  return (
    <div className="st-find" role="search">
      <label className="st-find__box"><PiMagnifyingGlassBold /><span className="sr">Search the dashboard</span>
        <input ref={box} type="search" placeholder="Search hampers, pages, settings…" value={q} role="combobox" aria-expanded={open && !!words} aria-controls="st-find-list" aria-autocomplete="list"
          aria-activedescendant={found[at] ? `st-find-${at}` : undefined} onChange={(e) => { setQ(e.target.value); setAt(0); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKey} />
      </label>
      {open && words && (
        <ul className="st-find__list" id="st-find-list" role="listbox">
          {found.map((x, i) => <li key={`${x.to}-${x.name}`} id={`st-find-${i}`} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onMouseDown={(e) => { e.preventDefault(); pick(x); }}><AppIcon icon={x.I} tone={x.tone} /><span><b>{x.name}</b><small>{x.sub}</small></span></li>)}
          {!found.length && <li className="st-find__none">Nothing found for “{q.trim()}”</li>}
        </ul>
      )}
    </div>
  );
}

/* ---------- top control bar ---------- */
function ControlBar() {
  const { status, info, undo, redo, canUndo, canRedo, publish, replaceWith, retry, reload, user } = useStudio();
  const toast = useToast();
  const [ask, setAsk] = useState('');
  const [busy, setBusy] = useState(false);
  const dirty = info.dirty || status !== 'saved';
  const go = async () => {
    setBusy(true);
    try { await publish(); toast('Published. Your website is updated.', 'good', { label: 'View website', run: () => window.open('/', '_blank', 'noopener') }); } catch (e) { toast(e.message, 'bad'); }
    setBusy(false);
  };
  const words = { saved: dirty ? 'Draft saved' : info.publishedAt ? `Live, published ${ago(info.publishedAt)}` : 'Live', editing: 'Saving', saving: 'Saving', error: 'Not saved' }[status];
  const state = status === 'saved' && !dirty ? 'live' : status;
  const h = new Date().getHours();
  return (
    <div className="st-bar">
      <div className="st-hello">
        <span className={`st-avatar is-${state}`} aria-hidden="true">{user.name.trim()[0]?.toUpperCase() || 'H'}<i /></span>
        <span><small>{h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}</small><b>{user.name}</b></span>
      </div>
      <Finder />
      <span className="st-bar__gap" />
      <span className={`st-status is-${state}`} role="status">{words}</span>
      {status === 'error' && <><button className="st-link" onClick={retry}>Try again</button><button className="st-link" onClick={reload}>Reload</button></>}
      <button className="st-icon st-icon--box" aria-label="Undo" title="Undo" disabled={!canUndo} onClick={undo}><PiArrowUUpLeftBold /></button>
      <button className="st-icon st-icon--box" aria-label="Redo" title="Redo" disabled={!canRedo} onClick={redo}><PiArrowUUpRightBold /></button>
      {dirty && <button className="st-btn st-bar__discard" aria-label="Discard changes" onClick={() => setAsk('discard')}><PiArrowCounterClockwiseBold /><span>Discard changes</span></button>}
      <button className="st-btn st-btn--main" disabled={!dirty || busy} onClick={go}>{busy ? <span className="st-spin st-spin--s" /> : <PiCloudArrowUpFill />}{busy ? 'Publishing' : 'Publish'}</button>
      {ask && <Confirm title="Discard your changes?" text="Your draft goes back to what is live on the website now. You can undo this." action="Discard changes" danger onClose={() => setAsk('')}
        onYes={async () => { try { await replaceWith('/admin/discard'); toast('Draft matches the live website again.'); } catch (e) { toast(e.message, 'bad'); } }} />}
    </div>
  );
}

function Shell() {
  const [theme, setTheme] = useTheme();
  const { user, setUser, info } = useStudio();
  const { pathname } = useLocation();
  const go = useNavigate();
  const [add, setAdd] = useState(false);
  const [more, setMore] = useState(false);
  const editing = /^\/(pages|products)\/./.test(pathname);
  const signOut = async () => { await api('/admin/logout', { method: 'POST', body: {} }).catch(() => {}); setUser(null); };
  useEffect(() => { document.querySelector('.st-main')?.scrollTo(0, 0); }, [pathname]);
  const openAdd = useCallback(() => setAdd(true), []);

  return (
    <div className={`st${editing ? ' is-editing' : ''}`}>
      <a className="sr st-skip" href="#st-main">Skip to content</a>
      <aside className="st-side">
        <NavLink to="/" className="st-side__logo"><Wordmark /></NavLink>
        <button className="st-btn st-btn--main st-side__add" onClick={openAdd} aria-label="Add new"><PiPlusBold /><span>Add new</span></button>
        <nav aria-label="Dashboard">
          {MENU.map(([to, name, I, tone]) => <NavLink key={to} to={to} end={to === '/'} className="st-nav" title={editing ? name : undefined}><AppIcon icon={I} tone={tone} /><span>{name}</span></NavLink>)}
        </nav>
        <div className="st-side__foot">
          <ThemeSwitch theme={theme} onChange={setTheme} />
          <a className="st-nav" href="/" target="_blank" rel="noopener noreferrer" title="View website"><AppIcon icon={PiArrowSquareOutFill} tone="teal" /><span>View website</span></a>
          <button className="st-nav" onClick={signOut} title={editing ? 'Sign out' : undefined}><AppIcon icon={PiSignOutFill} tone="dark" /><span>Sign out</span></button>
        </div>
      </aside>

      <div className="st-work">
        <ControlBar />
        <main className="st-main" id="st-main">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="pages" element={<PagesPage />} />
            <Route path="pages/:id" element={<PageEditor key={pathname} />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:id" element={<ProductEditor key={pathname} />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <nav className="st-dock" aria-label="Dashboard">
        {MENU.filter(([to]) => DOCK.includes(to)).map(([to, name, I, tone], i) => [
          i === 2 && <button key="add" className="st-dock__add" aria-label="Add new" onClick={openAdd}><PiPlusBold /></button>,
          <NavLink key={to} to={to} end={to === '/'}><AppIcon icon={I} tone={tone} /><span>{name}</span></NavLink>
        ])}
        <button onClick={() => setMore(true)} aria-haspopup="dialog"><AppIcon icon={PiDotsThreeOutlineFill} tone="grey" /><span>More</span></button>
      </nav>

      {add && <AddMenu onClose={() => setAdd(false)} />}
      {more && <Dialog title={user.name} onClose={() => setMore(false)}>
        <ul className="st-types">
          {MENU.filter(([to]) => !DOCK.includes(to)).map(([to, name, I, tone]) => <li key={to}><button onClick={() => { setMore(false); go(to); }}><AppIcon icon={I} tone={tone} /><span><b>{name}</b></span></button></li>)}
          <li><button onClick={() => window.open('/', '_blank', 'noopener')}><AppIcon icon={PiArrowSquareOutFill} tone="teal" /><span><b>View website</b>{info.dirty && <small>Shows the last published version</small>}</span></button></li>
          <li><button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><AppIcon icon={theme === 'dark' ? PiSunFill : PiMoonFill} tone={theme === 'dark' ? 'yellow' : 'purple'} /><span><b>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</b><small>{theme === 'dark' ? 'Switch to the light look' : 'Easier on the eyes at night'}</small></span></button></li>
          <li><button onClick={signOut}><AppIcon icon={PiSignOutFill} tone="dark" /><span><b>Sign out</b></span></button></li>
        </ul>
      </Dialog>}
    </div>
  );
}

/* ---------- sign in / first login ---------- */
function DoorField({ id, label, type = 'text', value, onChange, autoComplete, minLength, autoFocus, after }) {
  return (
    <div className={`st-door__field${after ? ' has-after' : ''}`}>
      <input id={id} type={type} placeholder=" " required value={value} minLength={minLength} autoComplete={autoComplete} autoFocus={autoFocus}
        autoCapitalize="none" spellCheck={false} onChange={(e) => onChange(e.target.value)} />
      <label htmlFor={id}>{label}</label>
      {after}
    </div>
  );
}

function Door({ state, onIn }) {
  const first = state.needsSetup;
  const [theme, setTheme] = useTheme();
  const [v, setV] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const card = useRef(null);
  const shake = () => { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) card.current?.animate([{ translate: '0' }, { translate: '-7px 0' }, { translate: '6px 0' }, { translate: '-4px 0' }, { translate: '0' }], { duration: 420, easing: 'ease-out' }); };
  const put = (k) => (x) => { setV((o) => ({ ...o, [k]: x })); setErr(''); };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try { onIn((await api(first ? '/auth/setup' : '/auth/login', { method: 'POST', body: v })).user); } catch (x) { setErr(x.message); setBusy(false); shake(); }
  };
  const dark = theme === 'dark';
  return (
    <div className="st-door">
      <span className="st-door__beam" aria-hidden="true" /><span className="st-door__beam st-door__beam--thin" aria-hidden="true" />
      <button type="button" className="st-door__theme" role="switch" aria-checked={dark} aria-label="Dark mode" title={dark ? 'Light mode' : 'Dark mode'} onClick={() => setTheme(dark ? 'light' : 'dark')}>{dark ? <PiSunFill /> : <PiMoonFill />}</button>
      <main className="st-door__card" ref={card}>
        <Wordmark />
        {first && !state.canSetup ? (<>
          <h1>Almost ready</h1>
          <p className="st-door__sub">The owner login hasn’t been created on this server. Add ADMIN_EMAIL and ADMIN_PASSWORD to the server’s settings, then restart it.</p>
        </>) : (<>
          <header><h1>{first ? 'Create your login' : 'Sign in'}</h1><p className="st-door__sub">{first ? 'This is the owner login for your website.' : 'Welcome back. Enter your details to open the dashboard.'}</p></header>
          <form onSubmit={submit} noValidate={false}>
            {first && <DoorField id="door-name" label="Your name" value={v.name} onChange={put('name')} autoComplete="name" autoFocus />}
            <DoorField id="door-email" label="Email address" type="email" value={v.email} onChange={put('email')} autoComplete="username" autoFocus={!first} />
            <DoorField id="door-pw" label={first ? 'Password (10 characters or more)' : 'Password'} type={show ? 'text' : 'password'} value={v.password} onChange={put('password')}
              autoComplete={first ? 'new-password' : 'current-password'} minLength={first ? 10 : undefined}
              after={<button type="button" className="st-door__eye" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow((x) => !x)}>{show ? <PiEyeSlashBold /> : <PiEyeBold />}</button>} />
            <p className="st-error st-door__error" role="alert">{err}</p>
            <button className="st-door__go" disabled={busy}>{busy ? <span className="st-spin st-spin--s" /> : null}<span>{busy ? 'Signing in' : first ? 'Create login' : 'Sign in'}</span>{!busy && <PiArrowRightBold />}</button>
          </form>
        </>)}
        <p className="st-door__foot"><PiLockSimpleFill /> Private dashboard · only the shop owner can sign in</p>
      </main>
    </div>
  );
}

function Root() {
  const [state, setState] = useState(null);
  const [err, setErr] = useState('');
  const check = useCallback(() => { setErr(''); api('/auth').then(setState).catch((e) => setErr(e.message)); }, []);
  useEffect(check, [check]);
  const setUser = useCallback((user) => setState({ user, needsSetup: false, canSetup: false }), []);
  if (err) return <div className="st-center"><p>{err}</p><button className="st-btn st-btn--main" onClick={check}>Try again</button></div>;
  if (!state) return <div className="st-center" role="status"><span className="st-spin" /><span className="sr">Loading</span></div>;
  if (!state.user) return <Door state={state} onIn={setUser} />;
  return <StudioProvider user={state.user} setUser={setUser}><Shell /></StudioProvider>;
}

createRoot(document.getElementById('admin')).render(
  <StrictMode><BrowserRouter basename="/admin"><ToastProvider><Root /></ToastProvider></BrowserRouter></StrictMode>
);
