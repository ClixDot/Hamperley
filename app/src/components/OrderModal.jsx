import { useEffect, useRef, useState } from 'react';
import { useSite } from './SiteContext.jsx';
import { Close, Arrow, Info, WhatsApp } from './Icons.jsx';
import { CONFIG } from '../data/config.js';
import { productBySlug, sizeById, occasionById, forLabel, inr, waLink, prefersReducedMotion } from '../lib/helpers.js';
import { gsap } from '../lib/anim.js';

const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

function validPhone(v) {
  const t = (v || '').trim();
  const d = t.replace(/\D/g, '');
  return d.length === 10 || (d.length === 12 && d.startsWith('91')) || (/^\+/.test(t) && d.length >= 10 && d.length <= 13);
}

/** Builds the prefilled WhatsApp message from the product and the customer's details. */
export function buildMessage(p, f) {
  const sz = sizeById(f.size);
  const link = `${window.location.origin}/shop/${p.slug}`;
  return [
    `Hello ${CONFIG.brand}! I’d like to place an order request.`,
    '',
    `*Product:* ${p.name}`,
    `*Occasion:* ${occasionById(p.occasion).title} (${forLabel(p)})`,
    `*Size:* ${sz.label}, from ${inr(sz.price)}`,
    `*Quantity:* ${f.qty}`,
    `*Estimated total:* from ${inr(sz.price * f.qty)}`,
    f.ribbon ? `*Ribbon colour:* ${f.ribbon}` : null,
    `*Product link:* ${link}`,
    '',
    `*Name:* ${f.name}`,
    `*Phone:* ${f.phone}`,
    `*Delivery location:* ${f.location}`,
    `*Preferred delivery date:* ${fmtDate(f.date)}`,
    f.message ? `\n*Gift message:*\n${f.message}` : null,
    f.notes ? `\n*Special instructions:*\n${f.notes}` : null,
    '',
    'Please confirm availability, the final price and delivery. Thank you!'
  ].filter((l) => l !== null).join('\n');
}

const STEPS = ['Details', 'Review', 'Send'];

export default function OrderModal() {
  const { order, closeOrder } = useSite();
  const product = order ? productBySlug(order.slug) : null;
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const panel = useRef(null);
  const scrim = useRef(null);
  const body = useRef(null);
  const returnTo = useRef(null);
  const closing = useRef(false);

  /* Open: reset the form for the product, keep details already typed. */
  useEffect(() => {
    if (!order || !product) return undefined;
    returnTo.current = document.activeElement;
    closing.current = false;
    setStep(1);
    setErrors({});
    setForm((prev) => ({
      name: prev?.name || '', phone: prev?.phone || '', location: prev?.location || '', date: prev?.date || '', notes: '',
      size: order.preset.size || product.sizes[0],
      qty: order.preset.qty || 1,
      ribbon: order.preset.ribbon || '',
      message: order.preset.message || ''
    }));
    document.body.style.overflow = 'hidden';
    if (!prefersReducedMotion()) {
      const mobile = window.innerWidth <= 640;
      gsap.fromTo(panel.current, mobile ? { yPercent: 100 } : { xPercent: 100 }, { xPercent: 0, yPercent: 0, duration: 0.7, ease: 'power4.out' });
      gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    }
    setTimeout(() => panel.current?.querySelector('#o-name')?.focus(), 80);
    return () => { document.body.style.overflow = ''; };
  }, [order, product]);

  useEffect(() => { if (body.current) body.current.scrollTop = 0; }, [step]);

  if (!order || !product || !form) return null;

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const done = () => { closeOrder(); returnTo.current?.focus?.(); };
    if (prefersReducedMotion()) { done(); return; }
    const mobile = window.innerWidth <= 640;
    gsap.to(panel.current, { ...(mobile ? { yPercent: 100 } : { xPercent: 100 }), duration: 0.45, ease: 'power3.in', onComplete: done });
    gsap.to(scrim.current, { opacity: 0, duration: 0.4 });
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const f = Array.from(panel.current.querySelectorAll('a[href], button:not([disabled]), input, select, textarea')).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: false }); };

  const submitDetails = (e) => {
    e.preventDefault();
    const q = parseInt(form.qty, 10);
    const errs = {
      name: form.name.trim().length < 2,
      phone: !validPhone(form.phone),
      qty: !(q >= 1 && q <= 50),
      date: !form.date || form.date < todayISO(),
      location: form.location.trim().length < 4
    };
    setErrors(errs);
    const firstErr = Object.keys(errs).find((k) => errs[k]);
    if (firstErr) { panel.current.querySelector(`[name="${firstErr}"]`)?.focus(); return; }
    setForm({ ...form, qty: q, name: form.name.trim(), phone: form.phone.trim(), location: form.location.trim(), message: form.message.trim(), notes: form.notes.trim() });
    setStep(2);
  };

  const sz = sizeById(form.size);
  const occ = occasionById(product.occasion);
  const message = step >= 2 ? buildMessage(product, form) : '';
  const Field = ({ name, label, req, err, full, children }) => (
    <div className={`field${full ? ' full' : ''}${errors[name] ? ' has-error' : ''}`}>
      <label htmlFor={`o-${name}`}>{label} {req && <span className="req">*</span>}</label>
      {children}
      {err && <span className="err" id={`o-${name}-err`}>{err}</span>}
    </div>
  );
  const aria = (name) => ({ id: `o-${name}`, name, 'aria-invalid': errors[name] || undefined, 'aria-describedby': errors[name] ? `o-${name}-err` : undefined });

  return (
    <div className="modal is-open" role="dialog" aria-modal="true" aria-labelledby="order-title" onKeyDown={onKeyDown}>
      <div className="modal__scrim" ref={scrim} onClick={close} />
      <div className="modal__panel" ref={panel}>
        <div className="modal__head">
          <h2 id="order-title">Order via WhatsApp</h2>
          <button className="icon-btn" type="button" aria-label="Close order form" onClick={close}><Close /></button>
        </div>
        <ol className="steps" aria-label="Order steps">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={step === i + 1 ? 'step' : undefined} className={step > i + 1 ? 'done' : undefined}><b>{i + 1}</b>{s}</li>
          ))}
        </ol>

        <div className="modal__body" ref={body}>
          {step < 3 && (
            <div className="order-product">
              {product.images[0] ? <img src={product.images[0]} alt="" /> : <span className="ph" style={{ background: 'var(--blush-2)' }} />}
              <div><strong>{product.name}</strong><span>{occ.title} · {forLabel(product)} · {sz.label} from {inr(sz.price)}</span></div>
            </div>
          )}

          {step === 1 && (
            <form id="order-form" className="form-grid" noValidate onSubmit={submitDetails}>
              {Field({ name: 'size', label: 'Hamper size', req: true, full: true, children: (
                <select {...aria('size')} value={form.size} onChange={set('size')}>
                  {product.sizes.map((id) => { const s = sizeById(id); return <option key={id} value={id}>{s.label}: from {inr(s.price)}</option>; })}
                </select>) })}
              {Field({ name: 'name', label: 'Your name', req: true, err: 'Please tell us your name.', children: (
                <input {...aria('name')} autoComplete="name" maxLength={60} value={form.name} onChange={set('name')} required />) })}
              {Field({ name: 'phone', label: 'Phone number', req: true, err: 'Enter a valid phone number (10 digits, optional +91).', children: (
                <input {...aria('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={form.phone} onChange={set('phone')} required />) })}
              {Field({ name: 'qty', label: 'Quantity', req: true, err: 'Choose a quantity between 1 and 50.', children: (
                <input {...aria('qty')} type="number" min="1" max="50" value={form.qty} onChange={set('qty')} required />) })}
              {Field({ name: 'date', label: 'Preferred delivery date', req: true, err: 'Pick today or a later date.', children: (
                <input {...aria('date')} type="date" min={todayISO()} value={form.date} onChange={set('date')} required />) })}
              {Field({ name: 'location', label: 'Delivery location', req: true, full: true, err: 'Please add where the hamper should go.', children: (
                <input {...aria('location')} autoComplete="street-address" maxLength={200} placeholder="Area, city and pincode" value={form.location} onChange={set('location')} required />) })}
              {Field({ name: 'ribbon', label: 'Ribbon colour preference', full: true, children: (
                <select {...aria('ribbon')} value={form.ribbon} onChange={set('ribbon')}>
                  <option value="">No preference</option>
                  {CONFIG.ribbons.map((r) => <option key={r}>{r}</option>)}
                </select>) })}
              {Field({ name: 'message', label: 'Gift message for the card', full: true, children: (<>
                <textarea {...aria('message')} maxLength={250} placeholder="Write the words you’d like on the card…" value={form.message} onChange={set('message')} />
                <span className="count">{form.message.length}/250</span></>) })}
              {Field({ name: 'notes', label: 'Special instructions', full: true, children: (
                <textarea {...aria('notes')} maxLength={300} placeholder="Surprise timing, recipient’s name, dietary notes…" value={form.notes} onChange={set('notes')} />) })}
            </form>
          )}

          {step === 2 && (
            <>
              <div className="summary"><dl>
                {[
                  ['Hamper', `${product.name} (${sz.label})`], ['Quantity', String(form.qty)], ['Name', form.name], ['Phone', form.phone],
                  ['Deliver to', form.location], ['Preferred date', fmtDate(form.date)], ['Ribbon', form.ribbon], ['Gift message', form.message], ['Instructions', form.notes]
                ].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                <div className="total"><dt>Estimated total</dt><dd>from {inr(sz.price * form.qty)}</dd></div>
              </dl></div>
              <p className="note"><Info /><span>This is a starting price. Our team will confirm the final price, delivery charges and availability on WhatsApp before your order is accepted.</span></p>
              <details className="msg-preview"><summary className="link-u" style={{ cursor: 'pointer' }}>Preview your WhatsApp message</summary><pre>{message}</pre></details>
            </>
          )}

          {step === 3 && (
            <div className="sent" role="status">
              <div className="art"><WhatsApp /></div>
              <h3>One last step in WhatsApp</h3>
              <p>We have opened WhatsApp with your order message ready. <strong>Check it and press Send</strong> to send us your request.</p>
              <p>Your order is confirmed only after our team replies with availability, the final price and payment details.</p>
            </div>
          )}
        </div>

        <div className="modal__foot">
          {step === 1 && (<>
            <button className="btn btn--ghost" type="button" onClick={close}>Cancel</button>
            <button className="btn" type="submit" form="order-form">Review order <span className="arrow"><Arrow /></span></button>
          </>)}
          {step === 2 && (<>
            <button className="btn btn--ghost" type="button" onClick={() => setStep(1)}>Edit details</button>
            <a className="btn btn--wa" data-send href={waLink(message)} target="_blank" rel="noopener noreferrer" onClick={() => setTimeout(() => setStep(3), 300)}>
              <WhatsApp size={18} /> Continue to WhatsApp
            </a>
          </>)}
          {step === 3 && (<>
            <a className="btn btn--ghost" href={waLink(buildMessage(product, form))} target="_blank" rel="noopener noreferrer">WhatsApp didn’t open?</a>
            <button className="btn" type="button" onClick={close}>Done</button>
          </>)}
        </div>
      </div>
    </div>
  );
}
