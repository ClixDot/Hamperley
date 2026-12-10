/* HAMPERLEY — About page */
(function () {
  'use strict';
  const H = window.H;
  if (!H) return;
  const wa = H.$('#about-wa');
  if (wa) wa.href = H.helloWA();

  if (!H.hasGSAP || H.RM) return;
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
  tl.from('.ab-hero__title .line > span', { yPercent: 110, duration: 1.4, stagger: .14 })
    .from('[data-ab-hero]', { y: 24, opacity: 0, duration: 1 }, .5)
    .from('[data-ab-img]', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, stagger: .15, ease: 'power4.inOut' }, .2)
    .from('[data-ab-img] img', { scale: 1.4, duration: 2, stagger: .15, ease: 'power3.out' }, .2);
  H.ready.then(() => tl.play());
})();
