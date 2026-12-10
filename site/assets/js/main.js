/* ==========================================================================
   HAMPERLEY — SHARED SITE SCRIPT
   Shell (header, menu, search, footer, WhatsApp button), loader, page
   transitions, scroll animations and the WhatsApp ordering flow.
   ========================================================================== */
(function () {
  'use strict';

  const CFG = window.HAMPERLEY_CONFIG;
  const PRODUCTS = window.HAMPERLEY_PRODUCTS || [];
  const OCCASIONS = window.HAMPERLEY_OCCASIONS || [];
  const LOGO = window.HAMPERLEY_LOGO;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const page = document.body.dataset.page;

  const sizeById = (id) => CFG.sizes.find((s) => s.id === id);
  const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
  const occasionById = (id) => OCCASIONS.find((o) => o.id === id);
  const fromPrice = (p) => Math.min.apply(null, p.sizes.map((id) => (sizeById(id) || { price: Infinity }).price));
  const forLabel = (p) => p.for.length > 1 ? 'For Her & Him' : (p.for[0] === 'her' ? 'For Her' : 'For Him');

  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke-linecap="round"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrowL: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrowUR: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.6 17.9L0 24l6.3-1.6a11.8 11.8 0 0 0 5.7 1.4C18.5 23.8 24 18.5 24 12c0-3.2-1.2-6.2-3.6-8.4z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" stroke-linejoin="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const logoSVG = (extraClass = '') =>
    `<svg class="${extraClass}" viewBox="${LOGO.viewBox}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(CFG.brand)}"><g class="logo-letters">${LOGO.letters}</g>${LOGO.heart}</svg>`;

  /* Illustrated fallback used wherever a photo is missing */
  const giftArt = (label) => `
    <div class="art-fallback" role="img" aria-label="${esc(label || 'Gift hamper illustration')}">
      <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="42" y="86" width="116" height="84" rx="8" fill="#fff" fill-opacity=".55"/>
        <rect x="34" y="66" width="132" height="24" rx="6" fill="#fff" fill-opacity=".8"/>
        <path d="M100 66v104"/>
        <path d="M100 66c-10-22-44-30-44-10 0 12 26 12 44 10z" fill="#f5e3de"/>
        <path d="M100 66c10-22 44-30 44-10 0 12-26 12-44 10z" fill="#f5e3de"/>
        <path d="M100 66l-14 26M100 66l14 26" />
        <path d="M150 40c4-6 12-4 12 2 0 7-12 12-12 12s-12-5-12-12c0-6 8-8 12-2z" fill="#f5e3de" stroke-width="1.6"/>
        <circle cx="46" cy="42" r="2" fill="currentColor"/><circle cx="168" cy="96" r="1.6" fill="currentColor"/><circle cx="30" cy="120" r="1.6" fill="currentColor"/>
      </svg>
      ${label ? `<span class="ph-label">${esc(label)}</span>` : ''}
    </div>`;

  const media = (src, alt, opts = {}) => src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" ${opts.cls ? `class="${opts.cls}"` : ''} loading="${opts.eager ? 'eager' : 'lazy'}" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'img-missing',innerHTML:window.H.giftArt('')}))">`
    : giftArt(opts.label || '');

  /* ==========================================================================
     SHELL
     ========================================================================== */
  const NAV = [
    { href: 'index.html', label: 'Home', id: 'home' },
    { href: 'shop.html', label: 'Shop', id: 'shop' },
    { href: 'about.html', label: 'About', id: 'about' }
  ];
  const navLinks = () => NAV.map((n) => `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ''}>${n.label}</a>`).join('');

  function waLink(text) {
    const num = (CFG.whatsappNumber || '').replace(/\D/g, '');
    const base = num ? `https://wa.me/${num}` : 'https://wa.me/';
    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
  }
  const helloWA = () => waLink(`Hello ${CFG.brand}! I’d love some help choosing a gift hamper.`);

  function renderShell() {
    const header = document.createElement('header');
    header.className = 'header';
    header.innerHTML = `
      <div class="wrap header__inner">
        <nav class="nav" aria-label="Primary">${navLinks()}</nav>
        <a class="brand" href="index.html" aria-label="${esc(CFG.brand)} home">${logoSVG()}</a>
        <div class="header__tools">
          <button class="icon-btn" type="button" data-open-search aria-label="Search hampers">${ICON.search}</button>
          <button class="icon-btn menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mmenu"><span class="bars"><span></span><span></span></span></button>
        </div>
      </div>`;
    document.body.prepend(header);

    const mm = document.createElement('div');
    mm.className = 'mmenu'; mm.id = 'mmenu';
    mm.setAttribute('role', 'dialog'); mm.setAttribute('aria-modal', 'true'); mm.setAttribute('aria-label', 'Menu');
    mm.innerHTML = `
      <nav class="mmenu__links" aria-label="Mobile">
        ${NAV.map((n, i) => `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ''}><small>0${i + 1}</small>${n.label}</a>`).join('')}
      </nav>
      <div class="mmenu__foot">
        <span class="script" style="font-size:2rem">Little gifts, big happiness</span>
        <a href="${helloWA()}" target="_blank" rel="noopener">WhatsApp us</a>
        ${CFG.instagramUrl ? `<a href="${esc(CFG.instagramUrl)}" target="_blank" rel="noopener">Instagram ${esc(CFG.instagramHandle)}</a>` : ''}
      </div>`;
    header.after(mm);

    const search = document.createElement('div');
    search.className = 'search';
    search.setAttribute('role', 'dialog'); search.setAttribute('aria-modal', 'true'); search.setAttribute('aria-label', 'Search');
    search.innerHTML = `
      <div class="search__scrim" data-close-search></div>
      <div class="search__panel">
        <div class="wrap">
          <form class="search__form" action="shop.html" role="search">
            <label for="q" class="sr-only">Search hampers</label>
            <input id="q" name="q" type="search" placeholder="Search for a hamper or occasion…" autocomplete="off">
            <button class="icon-btn" type="button" data-close-search aria-label="Close search">${ICON.close}</button>
          </form>
          <div class="search__hint"><span>Popular:</span>${OCCASIONS.slice(0, 4).map((o) => `<a class="chip" href="shop.html?occasion=${o.id}">${esc(o.name)}</a>`).join('')}</div>
          <div class="search__results" aria-live="polite"></div>
        </div>
      </div>`;
    document.body.appendChild(search);

    const footer = document.createElement('footer');
    footer.className = 'footer';
    footer.innerHTML = `
      <div class="wrap">
        <div class="footer__top">
          <div class="footer__brand-wrap">
            <a class="footer__brand" href="index.html" aria-label="${esc(CFG.brand)} home" style="display:block">${logoSVG()}</a>
            <p>Thoughtfully curated hampers, bouquets and surprises, hand-wrapped for the people you love.</p>
            <div class="footer__social">
              <a href="${helloWA()}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.wa}</a>
              ${CFG.instagramUrl ? `<a href="${esc(CFG.instagramUrl)}" target="_blank" rel="noopener" aria-label="Instagram">${ICON.ig}</a>` : ''}
              ${CFG.mapsUrl ? `<a href="${esc(CFG.mapsUrl)}" target="_blank" rel="noopener" aria-label="Location on Google Maps">${ICON.pin}</a>` : ''}
            </div>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>${NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}</ul>
          </div>
          <div>
            <h4>Occasions</h4>
            <ul>${OCCASIONS.map((o) => `<li><a href="shop.html?occasion=${o.id}">${esc(o.title)}</a></li>`).join('')}</ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href="${helloWA()}" target="_blank" rel="noopener">WhatsApp: chat with us</a></li>
              ${CFG.phoneHref ? `<li><a href="${esc(CFG.phoneHref)}">${esc(CFG.phoneDisplay)}</a></li>` : ''}
              ${CFG.instagramUrl ? `<li><a href="${esc(CFG.instagramUrl)}" target="_blank" rel="noopener">${esc(CFG.instagramHandle)}</a></li>` : ''}
              ${CFG.email ? `<li><a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a></li>` : ''}
              ${CFG.mapsUrl ? `<li><a href="${esc(CFG.mapsUrl)}" target="_blank" rel="noopener">${esc(CFG.locationAddress)}</a></li>` : ''}
            </ul>
          </div>
        </div>
        <div class="footer__big" aria-hidden="true">${logoSVG()}</div>
        <div class="footer__bottom">
          <span>© ${new Date().getFullYear()} ${esc(CFG.brand)}. All rights reserved.</span>
          <nav aria-label="Legal"><button type="button" data-legal="privacy">Privacy Policy</button><button type="button" data-legal="terms">Terms of Service</button></nav>
        </div>
      </div>`;
    document.body.appendChild(footer);

    const wa = document.createElement('div');
    wa.className = 'wa-float';
    wa.innerHTML = `<a class="wa-float__btn" href="${helloWA()}" target="_blank" rel="noopener" aria-label="Chat with ${esc(CFG.brand)} on WhatsApp">${ICON.wa}</a><span class="wa-float__label" aria-hidden="true">Chat with us on WhatsApp</span>`;
    document.body.appendChild(wa);

    const legal = document.createElement('dialog');
    legal.className = 'dialog'; legal.id = 'legal';
    document.body.appendChild(legal);
  }

  /* ---------- Legal dialogs ---------- */
  const LEGAL = {
    privacy: { title: 'Privacy Policy', body: `
      <p>We only ask for the details we need to prepare and deliver your gift: your name, phone number, delivery location, preferred date and any message you want on the card.</p>
      <h3>How your order details travel</h3>
      <p>When you order, this website writes your details into a WhatsApp message on your own device. Nothing is stored on this website or sent anywhere until you press Send in WhatsApp yourself.</p>
      <h3>How we use them</h3>
      <p>We use your details only to confirm, prepare and deliver your order and to reply to you. We never sell or share them for marketing.</p>
      <h3>Questions</h3>
      <p>Message us on WhatsApp any time to ask about, update or delete the details you have shared with us.</p>` },
    terms: { title: 'Terms of Service', body: `
      <p>Prices on this website are starting prices for each hamper size. Your final price, availability and delivery charges are confirmed by our team on WhatsApp before your order is accepted.</p>
      <h3>Orders</h3>
      <p>Sending a WhatsApp message is an order request. Your order is confirmed only once we reply to confirm the details and the payment.</p>
      <h3>Fresh flowers and seasonal items</h3>
      <p>Flowers and some items are seasonal. If something is unavailable we will suggest a close match of equal or greater value before we go ahead.</p>
      <h3>Changes and cancellations</h3>
      <p>Message us as early as possible. Once a hamper has been prepared we may not be able to change or cancel it.</p>` }
  };
  function openLegal(key) {
    const d = $('#legal'); const L = LEGAL[key]; if (!d || !L) return;
    d.innerHTML = `<div class="dialog__inner"><div class="dialog__head"><h2>${L.title}</h2><button class="icon-btn" type="button" aria-label="Close" data-close-dialog>${ICON.close}</button></div><div class="legal-body">${L.body}</div></div>`;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }

  /* ==========================================================================
     HEADER BEHAVIOUR
     ========================================================================== */
  function initHeader() {
    const header = $('.header');
    let lastY = window.scrollY, ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 30);
      const hide = y > 400 && y > lastY && !document.documentElement.classList.contains('menu-open');
      header.classList.toggle('is-hidden', hide);
      document.body.classList.toggle('header-hidden', hide);
      lastY = y; ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    const btn = $('.menu-btn'), mm = $('#mmenu');
    let open = false;
    const set = (v) => {
      open = v;
      document.documentElement.classList.toggle('menu-open', v);
      btn.setAttribute('aria-expanded', String(v));
      btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
      document.body.style.overflow = v ? 'hidden' : '';
      if (hasGSAP && !RM) {
        if (v) {
          gsap.set(mm, { visibility: 'visible' });
          gsap.to(mm, { clipPath: 'circle(150% at calc(100% - 44px) 42px)', duration: .9, ease: 'power3.inOut' });
          gsap.fromTo($$('.mmenu__links a', mm), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .07, delay: .25, ease: 'power3.out' });
          gsap.fromTo($('.mmenu__foot', mm), { opacity: 0 }, { opacity: 1, delay: .5, duration: .6 });
        } else {
          gsap.to(mm, { clipPath: 'circle(0% at calc(100% - 44px) 42px)', duration: .7, ease: 'power3.inOut', onComplete: () => gsap.set(mm, { visibility: 'hidden' }) });
        }
      } else {
        mm.style.visibility = v ? 'visible' : 'hidden';
        mm.style.clipPath = v ? 'none' : '';
      }
      if (v) setTimeout(() => $('a', mm).focus(), 300); else btn.focus();
    };
    btn.addEventListener('click', () => set(!open));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) set(false); });
    window.addEventListener('resize', () => { if (open && window.innerWidth > 900) set(false); });
  }

  /* ---------- Search ---------- */
  function searchProducts(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter((p) => {
      const o = occasionById(p.occasion);
      return [p.name, p.short, o && o.name, forLabel(p), p.includes.join(' ')].join(' ').toLowerCase().includes(q);
    });
  }
  function initSearch() {
    const el = $('.search'), input = $('#q', el), out = $('.search__results', el);
    let lastFocus = null;
    const open = () => {
      lastFocus = document.activeElement;
      el.classList.add('is-open'); document.body.style.overflow = 'hidden';
      if (hasGSAP && !RM) gsap.fromTo($('.search__panel', el), { yPercent: -100 }, { yPercent: 0, duration: .7, ease: 'power3.out' });
      setTimeout(() => input.focus(), 50);
    };
    const close = () => { el.classList.remove('is-open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    $$('[data-open-search]').forEach((b) => b.addEventListener('click', open));
    $$('[data-close-search]', el).forEach((b) => b.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('is-open')) close(); });
    input.addEventListener('input', () => {
      const res = searchProducts(input.value);
      if (!input.value.trim()) { out.innerHTML = ''; return; }
      out.innerHTML = res.length
        ? res.map((p) => `<a class="search-item" href="shop.html?product=${p.slug}">${p.images[0] ? `<img src="${esc(p.images[0])}" alt="">` : '<span class="ph" style="background:var(--blush)"></span>'}<div><strong>${esc(p.name)}</strong><span>${esc(forLabel(p))} · from ${inr(fromPrice(p))}</span></div></a>`).join('')
        : `<p style="color:var(--muted)">No hampers match “${esc(input.value)}” yet. <a class="link-u" href="${helloWA()}" target="_blank" rel="noopener">Ask us on WhatsApp</a></p>`;
    });
  }

  /* ==========================================================================
     LOADER + PAGE TRANSITIONS
     ========================================================================== */
  let resolveReady; const ready = new Promise((r) => (resolveReady = r));

  function runLoader() {
    const loader = $('.loader');
    const showLoader = loader && !document.documentElement.classList.contains('no-loader');
    try { sessionStorage.setItem('hl-visited', '1'); } catch (e) { /* storage blocked */ }

    if (!showLoader) { if (loader) loader.remove(); curtainIn(); return; }

    const logo = $('.loader__logo', loader), bar = $('.loader__bar span', loader), tag = $('.loader__tag', loader);
    const ribbon = $$('.loader__ribbon path', loader);
    const minTime = RM ? 200 : 1300, maxWait = 2600;
    const start = performance.now();
    const loaded = new Promise((r) => { if (document.readyState === 'complete') r(); else window.addEventListener('load', r, { once: true }); });
    const capped = Promise.race([loaded, new Promise((r) => setTimeout(r, maxWait))]);

    if (hasGSAP && !RM) {
      ribbon.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
      const tl = gsap.timeline();
      tl.to(ribbon, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: .15 }, 0)
        .fromTo(logo, { clipPath: 'inset(0 100% 0 0)', scale: .96 }, { clipPath: 'inset(0 0% 0 0)', scale: 1, duration: 1.1, ease: 'power3.inOut' }, .1)
        .to(bar, { scaleX: .85, duration: 1.1, ease: 'power2.out' }, .1)
        .to(tag, { opacity: 1, duration: .6 }, .7);
    } else if (logo) { logo.style.clipPath = 'none'; if (tag) tag.style.opacity = 1; }

    capped.then(() => {
      const wait = Math.max(0, minTime - (performance.now() - start));
      setTimeout(() => {
        if (hasGSAP && !RM) {
          gsap.timeline({ onComplete: () => loader.remove() })
            .to(bar, { scaleX: 1, duration: .35, ease: 'power2.out' })
            .to([logo, tag, $('.loader__bar', loader)], { y: -16, opacity: 0, duration: .5, ease: 'power2.in', stagger: .04 })
            .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'power4.inOut', onStart: resolveReady }, '-=.15');
        } else { loader.remove(); resolveReady(); }
      }, wait);
    });
  }

  function curtainIn() {
    const c = $('.curtain');
    let fromNav = false;
    try { fromNav = sessionStorage.getItem('hl-curtain') === '1'; sessionStorage.removeItem('hl-curtain'); } catch (e) { /* ignore */ }
    document.documentElement.classList.remove('curtain-cover');
    if (c && fromNav && hasGSAP && !RM) {
      gsap.fromTo(c, { scaleY: 1, transformOrigin: 'top' }, { scaleY: 0, duration: .8, ease: 'power4.inOut', onComplete: resolveReady });
      setTimeout(resolveReady, 250);
    } else { if (c) c.style.transform = 'scaleY(0)'; resolveReady(); }
  }

  function initPageTransitions() {
    const c = $('.curtain');
    if (!c || !hasGSAP || RM) return;
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return; // same-page (shop handles its own routing)
      e.preventDefault();
      try { sessionStorage.setItem('hl-curtain', '1'); } catch (err) { /* ignore */ }
      gsap.fromTo(c, { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: .6, ease: 'power4.inOut', onComplete: () => { location.href = url.href; } });
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(c, { scaleY: 0 }); });
  }

  /* ==========================================================================
     SCROLL ANIMATIONS
     ========================================================================== */
  function splitLines(el) {
    // Wraps each word in an inline-block so headings can rise word by word.
    if (el.dataset.split) return;
    el.dataset.split = '1';
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const outer = document.createElement('span');
            outer.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em';
            const inner = document.createElement('span');
            inner.className = 'w'; inner.style.display = 'inline-block'; inner.textContent = w;
            outer.appendChild(inner); frag.appendChild(outer);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches('br')) {
          if (getComputedStyle(n).display === 'block') walk(n);
          else { n.style.display = 'inline-block'; n.style.overflow = 'hidden'; n.style.verticalAlign = 'top'; const inner = document.createElement('span'); inner.className = 'w'; inner.style.display = 'inline-block'; while (n.firstChild) inner.appendChild(n.firstChild); n.appendChild(inner); }
        }
      });
    };
    walk(el);
  }

  function initScrollAnimations(scope = document) {
    if (!hasGSAP || RM || !window.ScrollTrigger) return;

    $$('[data-split]', scope).forEach((el) => {
      if (el.dataset.animated) return; el.dataset.animated = '1';
      splitLines(el);
      gsap.from($$('.w', el), { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: .045, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    $$('[data-reveal]', scope).forEach((el) => {
      if (el.dataset.animated) return; el.dataset.animated = '1';
      gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', delay: parseFloat(el.dataset.delay || 0), scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    $$('[data-stagger]', scope).forEach((el) => {
      if (el.dataset.animated) return; el.dataset.animated = '1';
      gsap.from(el.children, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    $$('[data-reveal-img]', scope).forEach((el) => {
      if (el.dataset.animated) return; el.dataset.animated = '1';
      const img = $('img', el);
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 86%' } });
      tl.from(el, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power4.inOut' });
      if (img) tl.from(img, { scale: 1.35, duration: 1.8, ease: 'power3.out' }, 0);
    });

    $$('[data-parallax]', scope).forEach((el) => {
      if (el.dataset.animated) return; el.dataset.animated = '1';
      const amt = parseFloat(el.dataset.parallax) || 12;
      gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* Magnetic hover for round/CTA buttons on pointer devices */
  function initMagnetic() {
    if (!hasGSAP || RM || !window.matchMedia('(hover: hover)').matches) return;
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest('[data-magnetic]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .3, duration: .5, ease: 'power3.out' });
    });
    document.addEventListener('pointerout', (e) => {
      const el = e.target.closest('[data-magnetic]');
      if (el && !el.contains(e.relatedTarget)) gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1, .4)' });
    });
  }

  /* ==========================================================================
     WHATSAPP ORDERING FLOW
     ========================================================================== */
  const Order = (() => {
    let modal, state = {}, lastFocus = null, step = 1;

    function build() {
      modal = document.createElement('div');
      modal.className = 'modal';
      modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'order-title');
      modal.innerHTML = `
        <div class="modal__scrim" data-close-order></div>
        <div class="modal__panel">
          <div class="modal__head"><h2 id="order-title">Order via WhatsApp</h2><button class="icon-btn" type="button" aria-label="Close order form" data-close-order>${ICON.close}</button></div>
          <ol class="steps" aria-label="Order steps"><li data-s="1"><b>1</b>Details</li><li data-s="2"><b>2</b>Review</li><li data-s="3"><b>3</b>Send</li></ol>
          <div class="modal__body"></div>
          <div class="modal__foot"></div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => { if (e.target.closest('[data-close-order]')) close(); });
      modal.addEventListener('keydown', trap);
    }

    function trap(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      const f = $$('a[href], button:not([disabled]), input, select, textarea', modal).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    function setStep(n) {
      step = n;
      $$('.steps li', modal).forEach((li) => {
        const s = +li.dataset.s;
        li.toggleAttribute('aria-current', s === n); if (s === n) li.setAttribute('aria-current', 'step');
        li.classList.toggle('done', s < n);
      });
      $('.modal__body', modal).scrollTop = 0;
    }

    const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

    function productHead() {
      const p = state.product, sz = sizeById(state.size);
      return `<div class="order-product">${p.images[0] ? `<img src="${esc(p.images[0])}" alt="">` : '<span class="ph" style="background:var(--blush-2)"></span>'}<div><strong>${esc(p.name)}</strong><span>${esc(occasionById(p.occasion).title)} · ${esc(forLabel(p))}${sz ? ` · ${esc(sz.label)} from ${inr(sz.price)}` : ''}</span></div></div>`;
    }

    function renderForm() {
      setStep(1);
      const p = state.product;
      $('.modal__body', modal).innerHTML = `
        ${productHead()}
        <form id="order-form" class="form-grid" novalidate>
          <div class="field full">
            <label for="o-size">Hamper size <span class="req">*</span></label>
            <select id="o-size" name="size" required>${p.sizes.map((id) => { const s = sizeById(id); return `<option value="${id}"${id === state.size ? ' selected' : ''}>${esc(s.label)}: from ${inr(s.price)}</option>`; }).join('')}</select>
          </div>
          <div class="field">
            <label for="o-name">Your name <span class="req">*</span></label>
            <input id="o-name" name="name" autocomplete="name" required maxlength="60" value="${esc(state.name || '')}">
            <span class="err">Please tell us your name.</span>
          </div>
          <div class="field">
            <label for="o-phone">Phone number <span class="req">*</span></label>
            <input id="o-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="10-digit mobile" value="${esc(state.phone || '')}">
            <span class="err">Enter a valid phone number (10 digits, optional +91).</span>
          </div>
          <div class="field">
            <label for="o-qty">Quantity <span class="req">*</span></label>
            <input id="o-qty" name="qty" type="number" min="1" max="50" required value="${state.qty || 1}">
            <span class="err">Choose a quantity between 1 and 50.</span>
          </div>
          <div class="field">
            <label for="o-date">Preferred delivery date <span class="req">*</span></label>
            <input id="o-date" name="date" type="date" min="${todayISO()}" required value="${esc(state.date || '')}">
            <span class="err">Pick today or a later date.</span>
          </div>
          <div class="field full">
            <label for="o-loc">Delivery location <span class="req">*</span></label>
            <input id="o-loc" name="location" autocomplete="street-address" required maxlength="200" placeholder="Area, city and pincode" value="${esc(state.location || '')}">
            <span class="err">Please add where the hamper should go.</span>
          </div>
          <div class="field full">
            <label for="o-ribbon">Ribbon colour preference</label>
            <select id="o-ribbon" name="ribbon"><option value="">No preference</option>${CFG.ribbons.map((r) => `<option${r === state.ribbon ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>
          </div>
          <div class="field full">
            <label for="o-msg">Gift message for the card</label>
            <textarea id="o-msg" name="message" maxlength="250" placeholder="Write the words you’d like on the card…">${esc(state.message || '')}</textarea>
            <span class="count"><span data-count>0</span>/250</span>
          </div>
          <div class="field full">
            <label for="o-notes">Special instructions</label>
            <textarea id="o-notes" name="notes" maxlength="300" placeholder="Surprise timing, recipient’s name, dietary notes…">${esc(state.notes || '')}</textarea>
          </div>
        </form>`;
      $('.modal__foot', modal).innerHTML = `<button class="btn btn--ghost" type="button" data-close-order>Cancel</button><button class="btn" type="submit" form="order-form">Review order <span class="arrow">${ICON.arrow}</span></button>`;
      const form = $('#order-form', modal);
      const msg = $('#o-msg', form), count = $('[data-count]', form);
      const upd = () => (count.textContent = msg.value.length); upd(); msg.addEventListener('input', upd);
      form.addEventListener('input', (e) => { const f = e.target.closest('.field'); if (f) f.classList.remove('has-error'); });
      form.addEventListener('submit', (e) => { e.preventDefault(); if (validate(form)) renderSummary(); });
    }

    function validate(form) {
      const v = Object.fromEntries(new FormData(form).entries());
      const errs = [];
      const digits = (v.phone || '').replace(/[^\d]/g, '');
      if (!v.name || v.name.trim().length < 2) errs.push('name');
      if (!(digits.length === 10 || (digits.length === 12 && digits.startsWith('91')) || (digits.length >= 10 && digits.length <= 13 && /^\+/.test(v.phone.trim())))) errs.push('phone');
      const q = parseInt(v.qty, 10); if (!(q >= 1 && q <= 50)) errs.push('qty');
      if (!v.date || v.date < todayISO()) errs.push('date');
      if (!v.location || v.location.trim().length < 4) errs.push('location');
      $$('.field', form).forEach((f) => f.classList.remove('has-error'));
      errs.forEach((name) => { const el = form.elements[name]; el.closest('.field').classList.add('has-error'); el.setAttribute('aria-invalid', 'true'); });
      if (errs.length) { form.elements[errs[0]].focus(); return false; }
      Object.assign(state, { size: v.size, name: v.name.trim(), phone: v.phone.trim(), qty: q, date: v.date, location: v.location.trim(), ribbon: v.ribbon, message: (v.message || '').trim(), notes: (v.notes || '').trim() });
      return true;
    }

    const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

    function message() {
      const p = state.product, sz = sizeById(state.size);
      const link = new URL(`shop.html?product=${p.slug}`, location.href).href;
      const lines = [
        `Hello ${CFG.brand}! I’d like to place an order request.`,
        '',
        `*Product:* ${p.name}`,
        `*Occasion:* ${occasionById(p.occasion).title} (${forLabel(p)})`,
        `*Size:* ${sz.label}, from ${inr(sz.price)}`,
        `*Quantity:* ${state.qty}`,
        `*Estimated total:* from ${inr(sz.price * state.qty)}`,
        state.ribbon ? `*Ribbon colour:* ${state.ribbon}` : null,
        `*Product link:* ${link}`,
        '',
        `*Name:* ${state.name}`,
        `*Phone:* ${state.phone}`,
        `*Delivery location:* ${state.location}`,
        `*Preferred delivery date:* ${fmtDate(state.date)}`,
        state.message ? `\n*Gift message:*\n${state.message}` : null,
        state.notes ? `\n*Special instructions:*\n${state.notes}` : null,
        '',
        'Please confirm availability, the final price and delivery. Thank you!'
      ];
      return lines.filter((l) => l !== null).join('\n');
    }

    function renderSummary() {
      setStep(2);
      const p = state.product, sz = sizeById(state.size);
      const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';
      $('.modal__body', modal).innerHTML = `
        ${productHead()}
        <div class="summary"><dl>
          ${row('Hamper', `${p.name} (${sz.label})`)}
          ${row('Quantity', String(state.qty))}
          ${row('Name', state.name)}
          ${row('Phone', state.phone)}
          ${row('Deliver to', state.location)}
          ${row('Preferred date', fmtDate(state.date))}
          ${row('Ribbon', state.ribbon)}
          ${row('Gift message', state.message)}
          ${row('Instructions', state.notes)}
          <div class="total"><dt>Estimated total</dt><dd>from ${inr(sz.price * state.qty)}</dd></div>
        </dl></div>
        <p class="note">${ICON.info}<span>This is a starting price. Our team will confirm the final price, delivery charges and availability on WhatsApp before your order is accepted.</span></p>
        <details class="msg-preview"><summary class="link-u" style="cursor:pointer">Preview your WhatsApp message</summary><pre>${esc(message())}</pre></details>`;
      $('.modal__foot', modal).innerHTML = `<button class="btn btn--ghost" type="button" data-back>Edit details</button><a class="btn btn--wa" href="${esc(waLink(message()))}" target="_blank" rel="noopener" data-send>${ICON.wa.replace('<svg', '<svg width="18" height="18"')} Continue to WhatsApp</a>`;
      $('[data-back]', modal).addEventListener('click', renderForm);
      $('[data-send]', modal).addEventListener('click', () => setTimeout(renderSent, 300));
      $('[data-send]', modal).focus();
    }

    function renderSent() {
      setStep(3);
      $('.modal__body', modal).innerHTML = `
        <div class="sent" role="status">
          <div class="art">${ICON.wa}</div>
          <h3>One last step in WhatsApp</h3>
          <p>We have opened WhatsApp with your order message ready. <strong>Check it and press Send</strong> to send us your request.</p>
          <p>Your order is confirmed only after our team replies with availability, the final price and payment details.</p>
        </div>`;
      $('.modal__foot', modal).innerHTML = `<button class="btn btn--ghost" type="button" data-reopen>WhatsApp didn’t open?</button><button class="btn" type="button" data-close-order>Done</button>`;
      $('[data-reopen]', modal).addEventListener('click', () => window.open(waLink(message()), '_blank', 'noopener'));
    }

    function open(slug, preset = {}) {
      const p = productBySlug(slug);
      if (!p) return;
      if (!modal) build();
      lastFocus = document.activeElement;
      const keep = state.product && state.product.slug === slug ? state : {};
      state = Object.assign({}, keep, { product: p, size: preset.size || keep.size || p.sizes[0], qty: preset.qty || keep.qty || 1 });
      if (preset.ribbon !== undefined) state.ribbon = preset.ribbon;
      if (preset.message !== undefined) state.message = preset.message;
      renderForm();
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (hasGSAP && !RM) {
        const mobile = window.innerWidth <= 640;
        gsap.fromTo($('.modal__panel', modal), mobile ? { yPercent: 100 } : { xPercent: 100 }, { xPercent: 0, yPercent: 0, duration: .7, ease: 'power4.out' });
        gsap.fromTo($('.modal__scrim', modal), { opacity: 0 }, { opacity: 1, duration: .5 });
      }
      setTimeout(() => { const f = $('#o-name', modal); if (f) f.focus(); }, 80);
    }

    function close() {
      if (!modal || !modal.classList.contains('is-open')) return;
      const done = () => { modal.classList.remove('is-open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
      if (hasGSAP && !RM) {
        const mobile = window.innerWidth <= 640;
        gsap.to($('.modal__panel', modal), Object.assign({ duration: .45, ease: 'power3.in', onComplete: done }, mobile ? { yPercent: 100 } : { xPercent: 100 }));
        gsap.to($('.modal__scrim', modal), { opacity: 0, duration: .4 });
      } else done();
    }

    return { open, close };
  })();

  /* Any element with data-order="<slug>" opens the order flow */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-order]');
    if (t) { e.preventDefault(); Order.open(t.dataset.order); return; }
    const l = e.target.closest('[data-legal]');
    if (l) { openLegal(l.dataset.legal); return; }
    const c = e.target.closest('[data-close-dialog]');
    if (c) { const d = c.closest('dialog'); if (d) d.close(); }
  });

  /* ==========================================================================
     BOOT
     ========================================================================== */
  window.H = { $, $$, esc, inr, ICON, CFG, PRODUCTS, OCCASIONS, sizeById, productBySlug, occasionById, fromPrice, forLabel, giftArt, media, logoSVG, waLink, helloWA, Order, ready, RM, hasGSAP, initScrollAnimations };

  renderShell();
  initHeader();
  initMenu();
  initSearch();
  initPageTransitions();
  initMagnetic();
  runLoader();

  // Page scripts run after this file; wait for them before wiring scroll animations.
  document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    ready.then(() => { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  });
})();
