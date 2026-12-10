/* HAMPERLEY — Home page */
(function () {
  'use strict';
  const H = window.H;
  if (!H) return;
  const { $, $$, esc, ICON, CFG, OCCASIONS, PRODUCTS, RM, hasGSAP } = H;

  /* ---------- Occasion index + sticky preview ---------- */
  const list = $('#occ-list'), preview = $('#occ-preview');
  const countFor = (id) => PRODUCTS.filter((p) => p.occasion === id).length;
  list.innerHTML = OCCASIONS.map((o, i) => {
    const n = countFor(o.id);
    return `<li class="occ__item${i === 0 ? ' is-active' : ''}" data-occ="${o.id}">
      <a class="occ__link" href="shop.html?occasion=${o.id}">
        <span class="n">0${i + 1}</span>
        <span class="thumb">${H.media(o.image, '', { label: '' })}</span>
        <span><span class="t">${esc(o.name)}<i>hampers</i></span><span class="sr-only">: ${esc(o.line)}. ${n ? n + ' hampers' : 'Being curated'}</span></span>
        <span class="go" aria-hidden="true">${ICON.arrow}</span>
      </a></li>`;
  }).join('');
  preview.innerHTML = OCCASIONS.map((o, i) =>
    `<figure data-occ="${o.id}" class="${i === 0 ? 'is-active' : ''}">${H.media(o.image, '', { label: o.line })}<figcaption>${esc(o.line)}</figcaption></figure>`).join('');

  const activate = (id) => {
    $$('.occ__item', list).forEach((li) => li.classList.toggle('is-active', li.dataset.occ === id));
    $$('figure', preview).forEach((f) => f.classList.toggle('is-active', f.dataset.occ === id));
  };
  list.addEventListener('pointerover', (e) => { const li = e.target.closest('.occ__item'); if (li) activate(li.dataset.occ); });
  list.addEventListener('focusin', (e) => { const li = e.target.closest('.occ__item'); if (li) activate(li.dataset.occ); });

  /* ---------- Stay connected ---------- */
  const rows = [];
  rows.push({ href: H.helloWA(), ext: true, icon: ICON.wa, k: 'WhatsApp', v: 'Chat with us' });
  if (CFG.phoneHref) rows.push({ href: CFG.phoneHref, icon: ICON.phone, k: 'Call us', v: CFG.phoneDisplay });
  if (CFG.instagramUrl) rows.push({ href: CFG.instagramUrl, ext: true, icon: ICON.ig, k: 'Instagram', v: CFG.instagramHandle });
  if (CFG.mapsUrl) rows.push({ href: CFG.mapsUrl, ext: true, icon: ICON.pin, k: CFG.locationLabel, v: CFG.locationAddress });
  $('#connect-list').innerHTML = rows.map((r) => `
    <a class="connect__row" href="${esc(r.href)}"${r.ext ? ' target="_blank" rel="noopener"' : ''}>
      <span class="connect__ico">${r.icon}</span>
      <span><small>${esc(r.k)}</small><strong>${esc(r.v)}</strong></span>
      <span class="go" aria-hidden="true">${ICON.arrowUR}</span>
    </a>`).join('');
  $('#contact-cta').href = H.helloWA();

  /* ---------- Reviews slider ---------- */
  const stage = $('#reviews'), dotsEl = $('#rev-dots'), prog = $('.reviews__progress span');
  const reviews = CFG.reviews || [];
  const section = stage.closest('section');
  if (!reviews.length) { section.hidden = true; }
  else {
    const stars = `<div class="stars" role="img" aria-label="5 out of 5 stars">${ICON.star.repeat(5)}</div>`;
    stage.innerHTML = reviews.map((r, i) => `
      <article class="review${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${reviews.length}">
        ${stars}
        <span class="review__quote-mark" aria-hidden="true">&ldquo;</span>
        <blockquote>${esc(r.text)}</blockquote>
        <div class="review__by"><strong>${esc(r.name)}</strong><span>${esc(r.occasion)}</span></div>
      </article>`).join('');
    dotsEl.innerHTML = reviews.map((_, i) => `<button type="button" aria-label="Show review ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('');

    const slides = $$('.review', stage), dots = $$('button', dotsEl);
    let idx = 0, timer = null, progTween = null;
    const DURATION = 6;

    const go = (n, dir = 1) => {
      n = (n + slides.length) % slides.length;
      if (n === idx) return;
      const from = slides[idx], to = slides[n];
      dots[idx].removeAttribute('aria-current'); dots[n].setAttribute('aria-current', 'true');
      if (hasGSAP && !RM) {
        gsap.to(from, { opacity: 0, x: -30 * dir, duration: .5, ease: 'power2.in', onComplete: () => { from.classList.remove('is-active'); gsap.set(from, { clearProps: 'all' }); } });
        to.classList.add('is-active');
        gsap.fromTo(to, { opacity: 0, x: 40 * dir }, { opacity: 1, x: 0, duration: .9, delay: .35, ease: 'power3.out' });
        gsap.fromTo($$('.stars svg', to), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, stagger: .06, delay: .5, ease: 'back.out(2)' });
      } else { from.classList.remove('is-active'); to.classList.add('is-active'); }
      idx = n; restart();
    };
    const restart = () => {
      clearTimeout(timer);
      if (progTween) progTween.kill();
      if (RM) return; // no auto-advance with reduced motion
      if (hasGSAP) progTween = gsap.fromTo(prog, { scaleX: 0 }, { scaleX: 1, duration: DURATION, ease: 'none' });
      timer = setTimeout(() => go(idx + 1, 1), DURATION * 1000);
    };
    $('[data-rev="prev"]').addEventListener('click', () => go(idx - 1, -1));
    $('[data-rev="next"]').addEventListener('click', () => go(idx + 1, 1));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i, i > idx ? 1 : -1)));
    // pause on hover / focus
    const wrap = stage.parentElement;
    const pause = () => { clearTimeout(timer); if (progTween) progTween.pause(); };
    const resume = () => { if (progTween && !RM) { progTween.resume(); timer = setTimeout(() => go(idx + 1, 1), (1 - progTween.progress()) * DURATION * 1000); } };
    wrap.addEventListener('mouseenter', pause); wrap.addEventListener('mouseleave', resume);
    wrap.addEventListener('focusin', pause); wrap.addEventListener('focusout', resume);
    // touch swipe
    let sx = null;
    stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); sx = null; });
    // only start once visible
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { restart(); io.disconnect(); } }, { threshold: .3 });
      io.observe(stage);
    } else restart();
  }

  /* ---------- Hero intro ---------- */
  (function heroIntro() {
    if (!hasGSAP || RM) return;
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
    H.ready.then(() => tl.play());
    $$('.hero__ribbon path').forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
    tl.from('.hero__title .line > span', { yPercent: 110, duration: 1.4, stagger: .14 })
      .from('.hero__arch', { clipPath: 'inset(100% 0 0 0 round 999px 999px 28px 28px)', duration: 1.5, ease: 'power4.inOut' }, .1)
      .from('.hero__arch img', { scale: 1.6, duration: 2, ease: 'power3.out' }, .1)
      .to('.hero__ribbon path', { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: .2 }, .2)
      .from('.hero__seal', { scale: 0, rotate: -90, duration: 1.1, ease: 'back.out(1.6)' }, .9)
      .from('[data-float]', { y: 60, opacity: 0, duration: 1.2, stagger: .15 }, .7)
      .from('[data-hero]', { y: 24, opacity: 0, duration: 1, stagger: .08 }, .6);

    // gentle drift on scroll
    if (window.ScrollTrigger) {
      gsap.to('.hero__stage', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__float--a', { y: -80, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__float--b', { y: -140, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__title .l2', { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // subtle pointer parallax on desktop
    if (window.matchMedia('(hover: hover) and (min-width: 901px)').matches) {
      const hero = $('.hero');
      const qx = gsap.quickTo('.hero__arch img', 'x', { duration: 1.2, ease: 'power3.out' });
      const qy = gsap.quickTo('.hero__arch img', 'y', { duration: 1.2, ease: 'power3.out' });
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        qx(((e.clientX - r.left) / r.width - .5) * -18);
        qy(((e.clientY - r.top) / r.height - .5) * -14);
      });
    }
  })();
})();
