/* HAMPERLEY — Shop page: filters, listing and product detail (shop.html?product=<slug>) */
(function () {
  'use strict';
  const H = window.H;
  if (!H) return;
  const { $, $$, esc, inr, ICON, CFG, PRODUCTS, OCCASIONS, RM, hasGSAP } = H;
  const PF = CFG.priceFilter;

  const GENDERS = [
    { id: 'all', label: 'All' },
    { id: 'her', label: 'For Her', sym: '♀' },
    { id: 'him', label: 'For Him', sym: '♂' }
  ];

  /* ---------- State <-> URL ---------- */
  const state = { occasion: 'all', for: 'all', min: PF.min, max: PF.max, sort: 'featured', q: '' };
  function readURL() {
    const p = new URLSearchParams(location.search);
    const occ = p.get('occasion');
    state.occasion = OCCASIONS.some((o) => o.id === occ) ? occ : 'all';
    state.for = ['her', 'him'].includes(p.get('for')) ? p.get('for') : 'all';
    const mn = parseInt(p.get('min'), 10), mx = parseInt(p.get('max'), 10);
    state.min = Number.isFinite(mn) ? Math.max(PF.min, Math.min(mn, PF.max)) : PF.min;
    state.max = Number.isFinite(mx) ? Math.min(PF.max, Math.max(mx, state.min)) : PF.max;
    state.sort = ['low', 'high'].includes(p.get('sort')) ? p.get('sort') : 'featured';
    state.q = (p.get('q') || '').slice(0, 60);
    return p.get('product');
  }
  function writeURL(push) {
    const p = new URLSearchParams();
    if (state.occasion !== 'all') p.set('occasion', state.occasion);
    if (state.for !== 'all') p.set('for', state.for);
    if (state.min !== PF.min) p.set('min', state.min);
    if (state.max !== PF.max) p.set('max', state.max);
    if (state.sort !== 'featured') p.set('sort', state.sort);
    if (state.q) p.set('q', state.q);
    const url = 'shop.html' + (p.toString() ? '?' + p : '');
    history[push ? 'pushState' : 'replaceState'](null, '', url);
  }

  /* ---------- Filtering ---------- */
  const pricesInRange = (p) => p.sizes.map((id) => H.sizeById(id).price).filter((v) => v >= state.min && v <= state.max);
  const displayPrice = (p) => { const r = pricesInRange(p); return r.length ? Math.min(...r) : H.fromPrice(p); };
  function filtered() {
    const q = state.q.toLowerCase();
    let list = PRODUCTS.filter((p) =>
      (state.occasion === 'all' || p.occasion === state.occasion) &&
      (state.for === 'all' || p.for.includes(state.for)) &&
      pricesInRange(p).length > 0 &&
      (!q || [p.name, p.short, H.occasionById(p.occasion).name, p.includes.join(' ')].join(' ').toLowerCase().includes(q)));
    if (state.sort === 'low') list = list.slice().sort((a, b) => displayPrice(a) - displayPrice(b));
    if (state.sort === 'high') list = list.slice().sort((a, b) => displayPrice(b) - displayPrice(a));
    return list;
  }

  /* ---------- Product card ---------- */
  function card(p) {
    const o = H.occasionById(p.occasion);
    const img = p.images[0], img2 = p.images[1] || p.images[0];
    return `
    <article class="card">
      <a class="card__media" href="shop.html?product=${p.slug}" aria-label="View ${esc(p.name)}" tabindex="-1">
        ${img ? `<img class="img-a" src="${esc(img)}" alt="${esc(p.name)}" loading="lazy" decoding="async"><img class="img-b" src="${esc(img2)}" alt="" loading="lazy" decoding="async">` : H.giftArt(o.name)}
        <span class="card__badges"><span class="badge">${esc(H.forLabel(p))}</span></span>
      </a>
      <div class="card__body">
        <div class="card__meta"><span>${esc(o.title)}</span><span>${p.sizes.length} sizes</span></div>
        <h3 class="card__title"><a href="shop.html?product=${p.slug}">${esc(p.name)}</a></h3>
        <p class="card__desc">${esc(p.short)}</p>
        <div class="card__foot">
          <span class="price-tag"><small>from</small>${inr(displayPrice(p))}</span>
          <a class="link-u" href="shop.html?product=${p.slug}">View Details <span class="sr-only">of ${esc(p.name)}</span>${ICON.arrow}</a>
        </div>
        <button class="btn btn--wa btn--sm btn--block" type="button" data-order="${p.slug}" style="margin-top:.5rem">${ICON.wa.replace('<svg', '<svg width="16" height="16"')} Order via WhatsApp<span class="sr-only">: ${esc(p.name)}</span></button>
      </div>
    </article>`;
  }

  /* ---------- Occasion rail ---------- */
  function renderRail() {
    const rail = $('#occ-rail');
    const all = { id: 'all', name: 'All Hampers', image: 'assets/img/hero-giftbox.webp' };
    rail.innerHTML = [all].concat(OCCASIONS).map((o) => {
      const n = o.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.occasion === o.id).length;
      return `<button class="occ-tile" type="button" data-occ="${o.id}" aria-pressed="${state.occasion === o.id}">
        <span class="occ-tile__img">${H.media(o.image, '', { label: '' })}</span>
        <span class="occ-tile__name">${esc(o.id === 'all' ? o.name : o.name)}<small>${n ? n + (n === 1 ? ' hamper' : ' hampers') : 'Coming soon'}</small></span>
      </button>`;
    }).join('');
  }

  /* ---------- Gender segmented control ---------- */
  function renderGender() {
    const seg = $('#seg-gender');
    seg.insertAdjacentHTML('beforeend', GENDERS.map((g) => `<button type="button" data-for="${g.id}" aria-pressed="${state.for === g.id}">${g.label}${g.sym ? ` <span aria-hidden="true">${g.sym}</span>` : ''}</button>`).join(''));
    $('#sheet-gender').innerHTML = GENDERS.map((g) => `<button class="chip" type="button" data-for="${g.id}" aria-pressed="${state.for === g.id}">${g.label}</button>`).join('');
    $('#sheet-occ').innerHTML = [{ id: 'all', name: 'All' }].concat(OCCASIONS).map((o) => `<button class="chip" type="button" data-occ="${o.id}" aria-pressed="${state.occasion === o.id}">${esc(o.name)}</button>`).join('');
  }
  function movePill() {
    const seg = $('#seg-gender'), pill = $('.seg__pill', seg), on = $('[aria-pressed="true"]', seg);
    if (!on || !seg.offsetParent) return;
    pill.style.width = on.offsetWidth + 'px';
    pill.style.transform = `translateX(${on.offsetLeft - 4}px)`;
  }

  /* ---------- Dual price range ---------- */
  const ranges = [];
  function buildRange(host, idSuffix) {
    host.insertAdjacentHTML('beforeend', `
      <span class="price__out" aria-live="polite"></span>
      <div class="range">
        <div class="range__track"></div><div class="range__fill"></div>
        <label class="sr-only" for="min-${idSuffix}">Minimum price</label>
        <input id="min-${idSuffix}" type="range" min="${PF.min}" max="${PF.max}" step="${PF.step}" value="${state.min}">
        <label class="sr-only" for="max-${idSuffix}">Maximum price</label>
        <input id="max-${idSuffix}" type="range" min="${PF.min}" max="${PF.max}" step="${PF.step}" value="${state.max}">
      </div>`);
    const r = { out: $('.price__out', host), fill: $('.range__fill', host), min: $(`#min-${idSuffix}`), max: $(`#max-${idSuffix}`) };
    const onInput = (which) => {
      let a = +r.min.value, b = +r.max.value;
      if (a > b - PF.step) { if (which === 'min') a = b - PF.step; else b = a + PF.step; }
      state.min = Math.max(PF.min, a); state.max = Math.min(PF.max, b);
      update({ fromRange: true });
    };
    r.min.addEventListener('input', () => onInput('min'));
    r.max.addEventListener('input', () => onInput('max'));
    ranges.push(r);
  }
  function syncRanges() {
    ranges.forEach((r) => {
      r.min.value = state.min; r.max.value = state.max;
      const span = PF.max - PF.min;
      r.fill.style.left = ((state.min - PF.min) / span) * 100 + '%';
      r.fill.style.right = (100 - ((state.max - PF.min) / span) * 100) + '%';
      r.out.textContent = `${inr(state.min)} – ${inr(state.max)}${state.max === PF.max ? '+' : ''}`;
      r.min.setAttribute('aria-valuetext', inr(state.min)); r.max.setAttribute('aria-valuetext', inr(state.max));
      // keep the active thumb on top when they meet
      r.min.style.zIndex = state.min > PF.max - (PF.max - PF.min) * .1 ? 3 : 2;
    });
  }

  /* ---------- Listing render ---------- */
  let firstRender = true;
  function renderListing() {
    const list = filtered();
    const grid = $('#grid');
    const occ = state.occasion !== 'all' ? H.occasionById(state.occasion) : null;
    const forTxt = state.for === 'her' ? ' for her' : state.for === 'him' ? ' for him' : '';
    $('#results-title').innerHTML = occ ? `${esc(occ.name)} <em>hampers${forTxt}</em>` : `All <em>hampers${forTxt}</em>`;
    $('#results-count').textContent = `${list.length} ${list.length === 1 ? 'hamper' : 'hampers'}`;

    // active filter chips
    const chips = [];
    if (occ) chips.push({ k: 'occasion', label: occ.title });
    if (state.for !== 'all') chips.push({ k: 'for', label: state.for === 'her' ? 'For Her' : 'For Him' });
    if (state.min !== PF.min || state.max !== PF.max) chips.push({ k: 'price', label: `${inr(state.min)} – ${inr(state.max)}` });
    if (state.q) chips.push({ k: 'q', label: `“${state.q}”` });
    $('#active-filters').innerHTML = chips.length ? chips.map((c) => `<button class="chip" type="button" data-remove="${c.k}" aria-label="Remove filter ${esc(c.label)}">${esc(c.label)} ${ICON.close}</button>`).join('') + `<button class="chip" type="button" data-clear style="background:none">Clear all</button>` : '';
    $('#filter-count').textContent = chips.length ? `(${chips.length})` : '';
    $('#sheet-apply').textContent = `Show ${list.length} ${list.length === 1 ? 'hamper' : 'hampers'}`;

    if (list.length) {
      grid.innerHTML = list.map(card).join('');
    } else {
      const occHasNone = occ && !PRODUCTS.some((p) => p.occasion === occ.id);
      const ask = occHasNone
        ? H.waLink(`Hello ${CFG.brand}! I’m looking for a ${occ.title.toLowerCase().replace(/s$/, '')}. Could you share the options?`)
        : H.helloWA();
      grid.innerHTML = `
        <div class="empty">
          <div class="art">${H.giftArt('')}</div>
          <h3>${occHasNone ? `${esc(occ.title)} are being curated` : 'No hampers match these filters'}</h3>
          <p>${occHasNone ? `We’re putting the finishing touches on this collection. Message us and we’ll put together a ${esc(occ.name.toLowerCase())} hamper for you right now.` : 'Try a wider price range or a different occasion, or tell us what you have in mind and we’ll put it together.'}</p>
          <div class="actions">
            ${occHasNone ? '' : '<button class="btn btn--ghost" type="button" data-clear>Clear filters</button>'}
            <a class="btn btn--wa" href="${esc(ask)}" target="_blank" rel="noopener">Ask us on WhatsApp</a>
          </div>
        </div>`;
    }

    if (hasGSAP && !RM && !firstRender) {
      gsap.fromTo(grid.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: 'power3.out' });
    } else if (hasGSAP && !RM && firstRender) {
      H.ready.then(() => gsap.from(grid.children, { y: 60, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', delay: .2 }));
    }
    firstRender = false;
  }

  function syncControls() {
    $$('[data-for]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.for === state.for)));
    $$('#occ-rail [data-occ], #sheet-occ [data-occ]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.occ === state.occasion)));
    $('#sort').value = state.sort; $('#sort-sheet').value = state.sort;
    syncRanges(); movePill();
  }

  let rangeTimer;
  function update(opts = {}) {
    syncControls();
    if (opts.fromRange) { clearTimeout(rangeTimer); rangeTimer = setTimeout(() => { renderListing(); writeURL(false); }, 120); return; }
    renderListing(); writeURL(false);
  }

  /* ---------- Product detail ---------- */
  const RIBBON_HEX = { 'Blush Pink': '#f2c4c0', 'Ivory': '#f7efe3', 'Dusty Rose': '#c4857e', 'Espresso': '#3a241d' };

  function renderPDP(slug) {
    const p = H.productBySlug(slug);
    const host = $('#pdp');
    if (!p) {
      document.title = 'Hamper not found | ' + CFG.brand;
      host.innerHTML = `<section class="pdp wrap"><div class="empty" style="margin-top:2rem"><div class="art">${H.giftArt('')}</div><h3>We couldn’t find that hamper</h3><p>It may have been renamed or retired. Explore the collection, or ask us on WhatsApp for something similar.</p><div class="actions"><a class="btn" href="shop.html">Back to the shop</a><a class="btn btn--wa" href="${esc(H.helloWA())}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div></section>`;
      return;
    }
    const o = H.occasionById(p.occasion);
    const sel = { size: p.sizes.includes('signature') ? 'signature' : p.sizes[0], qty: 1, ribbon: '', message: '' };
    document.title = `${p.name} | ${o.title} | ${CFG.brand}`;
    const md = $('meta[name="description"]'); if (md) md.setAttribute('content', `${p.name}: ${p.short} From ${inr(H.fromPrice(p))}. Order on WhatsApp.`);

    const related = PRODUCTS.filter((x) => x.slug !== p.slug && (x.occasion === p.occasion || x.for.some((f) => p.for.includes(f)))).slice(0, 3);

    host.innerHTML = `
      <section class="pdp wrap" aria-labelledby="pdp-title">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="shop.html">Shop</a><span aria-hidden="true">/</span><a href="shop.html?occasion=${o.id}">${esc(o.title)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
        <div class="pdp__grid">
          <div class="gallery"${p.images.length > 1 ? '' : ' style="grid-template-columns:1fr"'}>
            <div class="gallery__main" id="g-main"${p.images.length > 1 ? '' : ' style="grid-column:1"'}>${p.images[0] ? `<img src="${esc(p.images[0])}" alt="${esc(p.name)}" width="800" height="840">` : H.giftArt(o.name)}</div>
            ${p.images.length > 1 ? `<div class="gallery__thumbs" role="group" aria-label="Product images">${p.images.map((src, i) => `<button type="button" data-src="${esc(src)}" aria-label="Show image ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}><img src="${esc(src)}" alt=""></button>`).join('')}</div>` : ''}
            ${p.images[0] ? `<p class="gallery__note"${p.images.length > 1 ? '' : ' style="grid-column:1"'}>Hover or tap the image to zoom</p>` : ''}
          </div>

          <div class="pdp__info">
            <span class="eyebrow">${esc(o.title)} &middot; ${esc(H.forLabel(p))}</span>
            <h1 id="pdp-title">${esc(p.name)}</h1>
            <div class="pdp__price"><span class="price-tag" id="pdp-price"></span><span class="muted">starting price &middot; confirmed on WhatsApp</span></div>
            <p class="pdp__desc">${esc(p.description)}</p>

            <div class="pdp__block">
              <span class="filters__label" id="size-label">Choose a size</span>
              <div class="sizes" role="radiogroup" aria-labelledby="size-label">
                ${p.sizes.map((id) => { const s = H.sizeById(id); return `<button class="size" type="button" role="radio" data-size="${id}" aria-checked="${id === sel.size}"><strong>${esc(s.label)}</strong><span>from ${inr(s.price)}</span><br><span>${esc(s.note)}</span></button>`; }).join('')}
              </div>
            </div>

            <div class="pdp__block">
              <span class="filters__label">What&rsquo;s inside</span>
              <ul class="includes">${p.includes.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
            </div>

            <div class="pdp__block">
              <span class="filters__label" id="ribbon-label">Ribbon colour <span style="text-transform:none;letter-spacing:0">(preference)</span></span>
              <div class="swatches" role="radiogroup" aria-labelledby="ribbon-label">
                ${CFG.ribbons.map((r) => `<button class="swatch" type="button" role="radio" data-ribbon="${esc(r)}" aria-checked="false"><i style="background:${RIBBON_HEX[r] || '#eee'}"></i>${esc(r)}</button>`).join('')}
              </div>
            </div>

            <div class="pdp__block field">
              <label class="filters__label" for="pdp-msg" style="letter-spacing:.24em">Gift message</label>
              <textarea id="pdp-msg" maxlength="250" placeholder="Write the words you’d like on the card…"></textarea>
              <span class="count"><span id="pdp-count">0</span>/250</span>
            </div>

            <div class="pdp__block" style="display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap">
              <span class="filters__label" id="qty-label">Quantity</span>
              <div class="qty" role="group" aria-labelledby="qty-label">
                <button type="button" data-q="-1" aria-label="Decrease quantity">&minus;</button>
                <input id="pdp-qty" type="number" min="1" max="50" value="1" aria-label="Quantity">
                <button type="button" data-q="1" aria-label="Increase quantity">+</button>
              </div>
              <span class="muted" id="pdp-total" style="color:var(--muted);font-size:.9rem"></span>
            </div>

            <div class="pdp__cta">
              <button class="btn btn--wa" type="button" id="pdp-order" data-magnetic>${ICON.wa.replace('<svg', '<svg width="20" height="20"')} Order via WhatsApp</button>
              <a class="btn btn--ghost" href="${esc(H.waLink(`Hello ${CFG.brand}! I have a question about the ${p.name}.`))}" target="_blank" rel="noopener">Ask a question</a>
            </div>

            <div class="pdp__assure">
              <div><strong>Ribbon-tied</strong>Finished by hand with a satin bow</div>
              <div><strong>Your words</strong>Gift message written on the card</div>
              <div><strong>No surprises</strong>Final price confirmed before you pay</div>
            </div>
          </div>
        </div>

        ${related.length ? `<div class="related"><div class="section-head"><div><span class="eyebrow">You may also love</span><h2 class="h2" style="margin-top:1rem">More <em>thoughtful</em> picks</h2></div><a class="link-u" href="shop.html?occasion=${o.id}">All ${esc(o.title.toLowerCase())} ${ICON.arrow}</a></div><div class="grid">${related.map(card).join('')}</div></div>` : ''}
      </section>`;

    // interactions
    const priceEl = $('#pdp-price'), totalEl = $('#pdp-total'), qtyEl = $('#pdp-qty');
    const refresh = () => {
      const s = H.sizeById(sel.size);
      priceEl.textContent = inr(s.price);
      totalEl.textContent = sel.qty > 1 ? `Estimated total: from ${inr(s.price * sel.qty)}` : '';
    };
    $$('.size', host).forEach((b) => b.addEventListener('click', () => {
      sel.size = b.dataset.size;
      $$('.size', host).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      refresh();
      if (hasGSAP && !RM) gsap.fromTo(priceEl, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power3.out' });
    }));
    $$('.swatch', host).forEach((b) => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-checked') !== 'true';
      $$('.swatch', host).forEach((x) => x.setAttribute('aria-checked', 'false'));
      b.setAttribute('aria-checked', String(on));
      sel.ribbon = on ? b.dataset.ribbon : '';
    }));
    // arrow keys for radio groups
    $$('[role="radiogroup"]', host).forEach((g) => g.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
      const items = $$('[role="radio"]', g); const i = items.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); const n = items[(i + (/Right|Down/.test(e.key) ? 1 : -1) + items.length) % items.length]; n.focus(); n.click();
    }));
    const setQty = (v) => { sel.qty = Math.max(1, Math.min(50, v || 1)); qtyEl.value = sel.qty; refresh(); };
    $$('[data-q]', host).forEach((b) => b.addEventListener('click', () => setQty(sel.qty + +b.dataset.q)));
    qtyEl.addEventListener('change', () => setQty(parseInt(qtyEl.value, 10)));
    const msg = $('#pdp-msg'); msg.addEventListener('input', () => { sel.message = msg.value; $('#pdp-count').textContent = msg.value.length; });
    $('#pdp-order').addEventListener('click', () => H.Order.open(p.slug, { size: sel.size, qty: sel.qty, ribbon: sel.ribbon, message: sel.message.trim() }));

    // zoom
    const main = $('#g-main'), mimg = $('img', main);
    if (mimg) {
      const fine = window.matchMedia('(hover: hover)').matches;
      const setOrigin = (e) => { const r = main.getBoundingClientRect(); main.style.setProperty('--zx', ((e.clientX - r.left) / r.width) * 100 + '%'); main.style.setProperty('--zy', ((e.clientY - r.top) / r.height) * 100 + '%'); };
      if (fine) {
        main.addEventListener('pointerenter', () => main.classList.add('is-zoom'));
        main.addEventListener('pointerleave', () => main.classList.remove('is-zoom'));
        main.addEventListener('pointermove', setOrigin);
      } else {
        main.addEventListener('click', (e) => { setOrigin(e); main.classList.toggle('is-zoom'); });
      }
    }
    $$('.gallery__thumbs button', host).forEach((b) => b.addEventListener('click', () => {
      $$('.gallery__thumbs button', host).forEach((x) => x.removeAttribute('aria-current'));
      b.setAttribute('aria-current', 'true');
      if (hasGSAP && !RM) gsap.to(mimg, { opacity: 0, duration: .25, onComplete: () => { mimg.src = b.dataset.src; gsap.to(mimg, { opacity: 1, duration: .5 }); } });
      else mimg.src = b.dataset.src;
    }));

    refresh();

    if (hasGSAP && !RM) {
      H.ready.then(() => {
        gsap.from('.gallery__main', { clipPath: 'inset(0 0 100% 0 round 44px)', duration: 1.3, ease: 'power4.inOut' });
        gsap.from('.gallery__main img', { scale: 1.3, duration: 1.8, ease: 'power3.out' });
        gsap.from('.pdp__info > *', { y: 30, opacity: 0, duration: .9, stagger: .06, ease: 'power3.out', delay: .2 });
      });
      H.initScrollAnimations(host);
    }
  }

  /* ---------- Router ---------- */
  function route(scroll) {
    const slug = readURL();
    const listing = $('#listing'), pdp = $('#pdp');
    if (slug) {
      listing.hidden = true; pdp.hidden = false;
      renderPDP(slug);
    } else {
      pdp.hidden = true; pdp.innerHTML = ''; listing.hidden = false;
      document.title = (state.occasion !== 'all' ? H.occasionById(state.occasion).title + ' | ' : 'Shop Gift Hampers by Occasion | ') + CFG.brand;
      syncControls(); renderListing();
    }
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  function navigate(href) {
    const go = () => { history.pushState(null, '', href); route(true); };
    if (hasGSAP && !RM) {
      const main = $('#main');
      gsap.to(main, { opacity: 0, y: 12, duration: .3, ease: 'power2.in', onComplete: () => { go(); gsap.fromTo(main, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', clearProps: 'transform,opacity' }); } });
    } else go();
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', (e) => {
    // in-page navigation for shop links
    const a = e.target.closest('a[href^="shop.html"]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0 && !a.target) {
      e.preventDefault();
      if (document.querySelector('.search.is-open')) { $$('[data-close-search]')[0].click(); }
      navigate(a.getAttribute('href'));
      return;
    }
    const occ = e.target.closest('[data-occ]');
    if (occ && occ.closest('#occ-rail, #sheet-occ')) { state.occasion = occ.dataset.occ; update(); return; }
    const g = e.target.closest('[data-for]');
    if (g) { state.for = g.dataset.for; update(); return; }
    const rm = e.target.closest('[data-remove]');
    if (rm) {
      const k = rm.dataset.remove;
      if (k === 'occasion') state.occasion = 'all';
      if (k === 'for') state.for = 'all';
      if (k === 'price') { state.min = PF.min; state.max = PF.max; }
      if (k === 'q') state.q = '';
      update(); return;
    }
    if (e.target.closest('[data-clear]')) { Object.assign(state, { occasion: 'all', for: 'all', min: PF.min, max: PF.max, sort: 'featured', q: '' }); update(); }
  });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; update(); });
  $('#sort-sheet').addEventListener('change', (e) => { state.sort = e.target.value; update(); });

  // search form submits stay in-page
  const sf = $('.search__form');
  if (sf) sf.addEventListener('submit', (e) => { e.preventDefault(); const q = $('#q').value.trim(); $$('[data-close-search]')[0].click(); navigate('shop.html' + (q ? '?q=' + encodeURIComponent(q) : '')); });

  // mobile sheet
  const sheet = $('#sheet');
  let sheetReturn = null;
  const openSheet = () => {
    sheetReturn = document.activeElement;
    sheet.classList.add('is-open'); document.body.style.overflow = 'hidden'; syncControls();
    if (hasGSAP && !RM) gsap.fromTo($('.sheet__panel', sheet), { yPercent: 100 }, { yPercent: 0, duration: .6, ease: 'power4.out' });
    setTimeout(() => $('[data-close-sheet].icon-btn', sheet).focus(), 60);
  };
  const closeSheet = () => {
    const done = () => { sheet.classList.remove('is-open'); document.body.style.overflow = ''; if (sheetReturn) sheetReturn.focus(); };
    if (hasGSAP && !RM) gsap.to($('.sheet__panel', sheet), { yPercent: 100, duration: .4, ease: 'power3.in', onComplete: done }); else done();
  };
  $('#open-sheet').addEventListener('click', openSheet);
  $$('[data-close-sheet]', sheet).forEach((b) => b.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('is-open')) closeSheet(); });

  window.addEventListener('popstate', () => route(true));
  window.addEventListener('resize', movePill);
  document.fonts && document.fonts.ready.then(movePill);

  /* ---------- Init ---------- */
  readURL();
  renderRail();
  renderGender();
  buildRange($('#price-bar'), 'bar');
  buildRange($('#price-sheet'), 'sheet');
  $('#bespoke-cta').href = H.waLink(`Hello ${CFG.brand}! I’d like a custom hamper. Here’s what I have in mind:`);
  route(false);
  H.ready.then(movePill);
})();
