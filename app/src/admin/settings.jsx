/* Contact details, sizes, menu, footer, legal text, the login, and older versions. */
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PiClockCounterClockwiseDuotone, PiEyeDuotone, PiEyeSlashDuotone, PiPlusBold, PiTrashDuotone } from 'react-icons/pi';
import { useStudio } from './studio.jsx';
import { Confirm, Field, Lines, NumberField, Sortable, SortItem, Text, ago, useToast } from './ui.jsx';
import { ImageField } from './media.jsx';
import { api, uid } from './api.js';

const PARTS = [['contact', 'Contact'], ['messages', 'WhatsApp messages'], ['sizes', 'Sizes'], ['filter', 'Price filter'], ['menu', 'Logo and menu'], ['footer', 'Footer'], ['legal', 'Legal pages'], ['login', 'Your login'], ['versions', 'Older versions']];

const Part = ({ id, title, text, children }) => <section id={id} className="st-part"><header><h2>{title}</h2>{text && <p>{text}</p>}</header><div className="st-form">{children}</div></section>;

export const phoneProblem = (n) => { const d = (n || '').replace(/\D/g, ''); return d && (d.length < 11 || d.length > 15) ? 'Include the country code, for example 91 98765 43210.' : ''; };

export function SettingsPage() {
  const { content, set } = useStudio();
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }); }, [hash]);
  const s = content.settings;
  const put = (k) => (v) => set(`settings.${k}`, v);
  const f = s.priceFilter;
  const [del, setDel] = useState(null);

  return (
    <section className="st-page st-page--settings">
      <header className="st-page__head"><div><h1>Settings</h1></div></header>
      <nav className="st-toc" aria-label="Settings">{PARTS.map(([id, t]) => <Link key={id} to={`#${id}`} replace className={(hash || '#contact') === `#${id}` ? 'is-on' : undefined}>{t}</Link>)}</nav>
      <div className="st-parts">
        <Part id="contact" title="Contact" text="Used in every button, the contact section and the footer.">
          <Text label="WhatsApp number" inputMode="tel" placeholder="91 98765 43210" value={s.whatsappNumber} onChange={put('whatsappNumber')} hint={phoneProblem(s.whatsappNumber) || (s.whatsappNumber ? 'Orders open a chat with this number.' : 'Add your number. Until then, customers have to choose the chat themselves.')} />
          <div className="st-two"><Text label="Phone number" inputMode="tel" placeholder="+91 98765 43210" value={s.phone} onChange={put('phone')} /><Text label="Email" type="email" value={s.email} onChange={put('email')} /></div>
          <div className="st-two"><Text label="Instagram name" value={s.instagramHandle} onChange={put('instagramHandle')} /><Text label="Instagram link" type="url" value={s.instagramUrl} onChange={put('instagramUrl')} /></div>
          <div className="st-two"><Text label="Address heading" value={s.locationLabel} onChange={put('locationLabel')} /><Text label="Address" value={s.locationAddress} onChange={put('locationAddress')} /></div>
          <Text label="Google Maps link" type="url" hint="In Google Maps, choose Share, then Copy link." value={s.mapsUrl} onChange={put('mapsUrl')} />
        </Part>

        <Part id="messages" title="WhatsApp messages" text="The words already written when a customer opens WhatsApp.">
          <Text area rows={2} label="General greeting" value={s.messages.hello} onChange={put('messages.hello')} />
          <Text area rows={2} label="First line of an order" value={s.messages.orderIntro} onChange={put('messages.orderIntro')} hint="The hamper, size, price and delivery details are added after it." />
          <Text area rows={2} label="Last line of an order" value={s.messages.orderOutro} onChange={put('messages.orderOutro')} />
        </Part>

        <Part id="sizes" title="Sizes" text="Names used for every hamper. Each product sets its own prices.">
          {s.sizes.map((z, i) => (
            <div key={z.id} className="st-three">
              <Text label="Name" value={z.label} onChange={put(`sizes.${i}.label`)} />
              <Text label="Short note" value={z.note} onChange={put(`sizes.${i}.note`)} />
              <NumberField label="Starting price for new products" prefix="₹" value={z.price} onChange={put(`sizes.${i}.price`)} />
              {s.sizes.length > 1 && <button className="st-icon" aria-label={`Delete ${z.label}`} onClick={() => setDel(z)}><PiTrashDuotone /></button>}
            </div>
          ))}
          <button className="st-btn st-btn--s" onClick={() => put('sizes')([...s.sizes, { id: uid(), label: 'New size', note: '', price: 999 }])}><PiPlusBold /> Add size</button>
        </Part>

        <Part id="filter" title="Price filter" text="The price slider and quick choices on the Shop page.">
          <div className="st-three"><NumberField label="Lowest" prefix="₹" value={f.min} max={f.max - f.step} onChange={put('priceFilter.min')} /><NumberField label="Highest" prefix="₹" min={f.min + f.step} value={f.max} onChange={put('priceFilter.max')} /><NumberField label="Moves in steps of" prefix="₹" min={1} value={f.step} onChange={put('priceFilter.step')} /></div>
          {f.presets.map((p, i) => (
            <div key={p.id} className="st-three">
              <Text label="Quick choice" value={p.label} onChange={put(`priceFilter.presets.${i}.label`)} />
              <NumberField label="From" prefix="₹" value={p.min} onChange={put(`priceFilter.presets.${i}.min`)} /><NumberField label="To" prefix="₹" value={p.max} onChange={put(`priceFilter.presets.${i}.max`)} />
              <button className="st-icon" aria-label={`Delete ${p.label}`} onClick={() => put('priceFilter.presets')(f.presets.filter((x) => x !== p))}><PiTrashDuotone /></button>
            </div>
          ))}
          <button className="st-btn st-btn--s" onClick={() => put('priceFilter.presets')([...f.presets, { id: uid(), label: 'New range', min: f.min, max: f.max }])}><PiPlusBold /> Add quick choice</button>
        </Part>

        <Part id="menu" title="Logo and menu">
          <ImageField label="Logo image" hint="Leave empty to keep the Hamperley handwriting, which changes colour with the page." value={s.logo} onChange={put('logo')} />
          <Text label="Brand name" value={s.brand} onChange={put('brand')} />
          <div className="st-list">
            <Sortable items={content.nav} onChange={(l) => set('nav', l)}>
              {(n, i) => (
                <SortItem key={n.id} id={n.id} name={n.label} className={`st-row st-row--line${n.visible ? '' : ' is-off'}`}>
                  {(grip) => (<>{grip}<Text aria-label="Menu name" value={n.label} onChange={(v) => set(`nav.${i}.label`, v)} /><Text aria-label="Small line in the phone menu" value={n.sub} onChange={(v) => set(`nav.${i}.sub`, v)} />
                    <button className="st-icon" aria-label={`${n.visible ? 'Hide' : 'Show'} ${n.label}`} onClick={() => set(`nav.${i}.visible`, !n.visible)}>{n.visible ? <PiEyeDuotone /> : <PiEyeSlashDuotone />}</button></>)}
                </SortItem>
              )}
            </Sortable>
          </div>
          <div className="st-two"><Text label="Button in the phone menu" value={content.menuButton} onChange={(v) => set('menuButton', v)} /><Text label="Line in the phone menu" value={content.menuTagline} onChange={(v) => set('menuTagline', v)} /></div>
        </Part>

        <Part id="footer" title="Footer">
          <Text label="Heading" value={content.footer.title} onChange={(v) => set('footer.title', v)} />
          <Text area rows={2} label="Text" value={content.footer.text} onChange={(v) => set('footer.text', v)} />
          <Text label="Button text" value={content.footer.button} onChange={(v) => set('footer.button', v)} />
          <Lines label="Moving words" hint="One on each line." value={content.footer.words} onChange={(v) => set('footer.words', v)} />
        </Part>

        <Part id="legal" title="Legal pages" text="Opened from the footer.">
          {['privacy', 'terms'].map((k) => (
            <details key={k} className="st-more"><summary>{content.legal[k].title}</summary>
              <div className="st-form">
                <Text label="Title" value={content.legal[k].title} onChange={(v) => set(`legal.${k}.title`, v)} />
                {content.legal[k].body.map((b, i) => (
                  <div key={b.id} className="st-legal"><Text label="Heading" value={b.h} onChange={(v) => set(`legal.${k}.body.${i}.h`, v)} /><Text area label="Text" value={b.p} onChange={(v) => set(`legal.${k}.body.${i}.p`, v)} />
                    <button className="st-link st-link--bad" onClick={() => set(`legal.${k}.body`, (l) => l.filter((x) => x.id !== b.id))}><PiTrashDuotone /> Delete paragraph</button></div>
                ))}
                <button className="st-btn st-btn--s" onClick={() => set(`legal.${k}.body`, (l) => [...l, { id: uid(), h: '', p: '' }])}><PiPlusBold /> Add paragraph</button>
              </div>
            </details>
          ))}
        </Part>

        <Login />
        <Versions />
      </div>
      {del && <Confirm title={`Delete the ${del.label} size?`} text="It will disappear from every hamper. You can undo this." action="Delete size" danger onClose={() => setDel(null)} onYes={() => put('sizes')(s.sizes.filter((x) => x.id !== del.id))} />}
    </section>
  );
}

function Login() {
  const { user, setUser } = useStudio();
  const toast = useToast();
  const [v, setV] = useState({ name: user.name, email: user.email, current: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try { const r = await api('/admin/account', { method: 'PUT', body: v }); setUser(r.user); setV((x) => ({ ...x, current: '', password: '' })); toast('Login updated'); } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const pw = (k, label, auto, hint) => <Field label={label} hint={hint} htmlFor={`pw-${k}`}><input id={`pw-${k}`} type="password" autoComplete={auto} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>;
  return (
    <section id="login" className="st-part"><header><h2>Your login</h2></header>
      <form className="st-form" onSubmit={save}>
        <div className="st-two"><Text label="Name" autoComplete="name" value={v.name} onChange={(x) => setV({ ...v, name: x })} /><Text label="Email" type="email" autoComplete="username" value={v.email} onChange={(x) => setV({ ...v, email: x })} /></div>
        <div className="st-two">{pw('password', 'New password', 'new-password', 'At least 10 characters. Leave empty to keep the current one.')}{pw('current', 'Current password', 'current-password', 'Needed to save changes here.')}</div>
        {err && <p className="st-error" role="alert">{err}</p>}
        <button className="st-btn st-btn--main" disabled={busy || !v.current}>Save login</button>
      </form>
    </section>
  );
}

function Versions() {
  const { replaceWith, info } = useStudio();
  const toast = useToast();
  const [list, setList] = useState(null);
  const [ask, setAsk] = useState(null);
  const load = useCallback(() => api('/admin/history').then(setList).catch(() => setList([])), []);
  useEffect(() => { load(); }, [load, info.publishedAt]);
  return (
    <section id="versions" className="st-part"><header><h2>Older versions</h2><p>Each time you publish, the previous website is kept here. The last 30 are saved.</p></header>
      <div className="st-form">
        {list && !list.length && <p className="st-note">No older versions yet. The first one appears after you publish a change.</p>}
        <ul className="st-versions">{(list || []).map((h) => <li key={h.id}><PiClockCounterClockwiseDuotone /><span><b>{new Date(h.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</b><small>Replaced {ago(h.replacedAt)} by {h.by}</small></span><button className="st-btn st-btn--s" onClick={() => setAsk(h)}>Bring back</button></li>)}</ul>
      </div>
      {ask && <Confirm title="Bring back this version?" text="It opens as a draft, so you can look at it before publishing. The live website does not change yet." action="Bring back" onClose={() => setAsk(null)} onYes={async () => { try { await replaceWith(`/admin/history/${ask.id}/restore`); toast('Version opened as a draft. Publish to make it live.'); } catch (e) { toast(e.message, 'bad'); } }} />}
    </section>
  );
}
