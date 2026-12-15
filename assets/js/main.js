/* Lumework ads site — motion + UI. GSAP + ScrollTrigger + Lenis load deferred from CDN; content stays visible without them. */
(() => {
  const html = document.documentElement;
  html.classList.remove('no-js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  if (reduced) html.classList.add('reduced');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- tracking: one gtag loader, two configs (GA4 + Google Ads), only on the real domain.
     South Africa (POPIA): loads only after the visitor presses OK. United States: loads unless the visitor presses "No thanks". ---------- */
  const LIVE_HOSTS = ['lumework.studio', 'www.lumework.studio'];
  const US = document.body.dataset.country === 'us';
  const AW = 'AW-18351834383', GA4 = 'G-DB6QSNHC4B';
  const CONV = US ? { quote: [AW + '/ileWCJXgntccEI-K665E', 25], wa: [AW + '/hizCCN_ch9ccEI-K665E', 10] } : { quote: [AW + '/ileWCJXgntccEI-K665E', 100], wa: [AW + '/hizCCN_ch9ccEI-K665E', 50] };
  const live = LIVE_HOSTS.includes(location.hostname);
  let tagOn = false;
  const loadTag = () => {
    if (tagOn || !live) return; tagOn = true;
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', GA4); gtag('config', AW);
  };
  /* GA4 events: only sent when the tag is on (same consent rules as above) */
  window.lwEv = (name, params) => { if (tagOn && window.gtag) gtag('event', name, Object.assign({ site_country: US ? 'us' : 'za' }, params || {})); };
  window.lwConv = (type, cb) => {
    const c = CONV[type];
    if (!tagOn || !window.gtag || !c) { cb && cb(); return; }
    let done = false; const fin = () => { if (!done) { done = true; cb && cb(); } };
    gtag('event', 'conversion', { send_to: c[0], value: c[1], currency: US ? 'USD' : 'ZAR', event_callback: fin });
    setTimeout(fin, 700);
  };
  const ck = $('.ck'), consent = localStorage.getItem('lw-ck');
  if (consent === 'yes' || (US && consent !== 'no')) loadTag();
  if (!consent && ck && live) ck.hidden = false;
  ck?.addEventListener('click', e => {
    const b = e.target.closest('[data-ck]'); if (!b) return;
    localStorage.setItem('lw-ck', b.dataset.ck); ck.hidden = true;
    if (b.dataset.ck === 'yes') loadTag();
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href') || '', where = a.closest('header, .mcta, footer, .qd, .menu') ? (a.closest('header, .menu') ? 'header' : a.closest('footer') ? 'footer' : a.closest('.qd') ? 'form' : 'bar') : 'page';
    if (href.startsWith('tel:')) window.lwEv('call_click', { link_url: href, link_location: where });
    else if (/wa\.me|api\.whatsapp\.com|whatsapp:/.test(href)) {
      window.lwEv('whatsapp_click', { link_location: where });
      if (!a.closest('.qd')) window.lwConv('wa');
    }
  });

  /* ---------- year, menu (own close X inside the overlay) ---------- */
  $$('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));
  const menu = $('#menu'), burger = $('[data-menu]');
  const setMenu = open => {
    if (!menu) return;
    menu.classList.toggle('open', open);
    html.classList.toggle('menu-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    burger?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    window.__lenis && (open ? window.__lenis.stop() : window.__lenis.start());
    if (open) $('.menu-x', menu)?.focus(); else burger?.focus({ preventScroll: true });
    window.__lwScroll?.();
  };
  if (menu) menu.inert = true;
  burger?.addEventListener('click', () => setMenu(true));
  $('.menu-x')?.addEventListener('click', () => setMenu(false));
  menu?.addEventListener('click', e => { if (e.target.closest('nav a,[data-quote],.btn')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.classList.contains('open')) setMenu(false); });

  /* ---------- header + floating CTAs ---------- */
  const hdr = $('.hdr'), mcta = $('.mcta'), fab = $('.fab'), fin = $('.final'), ftr = $('.ftr');
  let lastY = 0;
  const onScroll = y => {
    hdr?.classList.toggle('solid', y > 30);
    if (y > 500 && y > lastY + 4 && !html.classList.contains('menu-open')) hdr?.classList.add('hide');
    else if (y < lastY - 4 || y < 500) hdr?.classList.remove('hide');
    lastY = y;
    let show = y > 420 && !html.classList.contains('qd-open') && !html.classList.contains('menu-open');
    if (fin) { const r = fin.getBoundingClientRect(); if (r.top < innerHeight * .55 && r.bottom > 0) show = false; }
    if (ftr && ftr.getBoundingClientRect().top < innerHeight - 40) show = false;
    mcta?.classList.toggle('show', show);
    fab?.classList.toggle('show', show);
  };
  window.__lwScroll = () => onScroll(scrollY);

  /* ---------- motif field: brand pins, dots and rings at random depths ---------- */
  const MOT = [
    '<svg viewBox="0 0 120 120"><path d="M60 6C33 6 14 26 14 52c0 27 31 49 42 57a6 6 0 0 0 8 0c11-8 42-30 42-57C106 26 87 6 60 6z" fill="#FF2D6F"/><circle cx="60" cy="50" r="16" fill="#fff" opacity=".9"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#89FA00"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#14202B" stroke-width="3"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M7 3v13h10" fill="none" stroke="#FF2D6F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  ];
  $$('.mot-field').forEach(field => {
    const n = +field.dataset.motifs || 9, dark = field.closest('.dark,.story');
    for (let i = 0; i < n; i++) {
      const m = document.createElement('i'), d = Math.random();
      m.className = 'mot'; m.dataset.depth = d.toFixed(2);
      // keep motifs off the copy: edge bands only (hero on desktop: the media side too)
      const heroWide = field.closest('.hero') && innerWidth > 900, r = Math.random();
      const x = heroWide ? 54 + r * 43 : (r < .5 ? 1 + r * 20 : 88 + (r - .5) * 18);
      m.style.cssText = `--s:${14 + d * 40}px;--o:${(.35 + d * .55).toFixed(2)};left:${x.toFixed(1)}%;top:${4 + Math.random() * 88}%;filter:blur(${((1 - d) * 1.8).toFixed(1)}px)`;
      let svg = MOT[i % MOT.length];
      if (dark) svg = svg.replace('stroke="#14202B"', 'stroke="#89FA00"');
      m.innerHTML = svg;
      field.appendChild(m);
    }
  });

  if (!window.gsap || !window.ScrollTrigger) { html.classList.add('reduced'); addEventListener('scroll', () => onScroll(scrollY), { passive: true }); onScroll(scrollY); storyStatic(); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: .1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = $(id); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { offset: -10, duration: 1.3 });
    }));
  }
  (lenis ? lenis.on.bind(lenis, 'scroll') : f => addEventListener('scroll', f, { passive: true }))(() => onScroll(scrollY));
  onScroll(scrollY);

  if (reduced) { $$('[data-reveal]').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); storyStatic(); return; }

  /* ---------- hero intro + depth ---------- */
  const hero = $('.hero');
  if (hero) {
    const media = $('.hero-media', hero);
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from(hero.querySelectorAll('h1 .line>span'), { yPercent: 115, duration: 1.3, stagger: .09 }, .1)
      .from(hero.querySelectorAll('[data-intro]'), { y: 26, opacity: 0, duration: 1.1, stagger: .08 }, .4)
      .from(hero.querySelectorAll('.mot'), { scale: 0, opacity: 0, duration: 1.4, stagger: .03, ease: 'back.out(1.6)' }, .2);
    if (media) {
      tl.from($$('.frame, .rc', media), { y: 80, opacity: 0, scale: .92, duration: 1.4, stagger: .14 }, .35)
        .from($$('.sticker', media), { scale: 0, rotate: -90, duration: 1, ease: 'back.out(1.8)' }, 1)
        .from($$('.drop-pin', media), { y: -260, opacity: 0, duration: 1, ease: 'bounce.out' }, .9);
      $$('[data-depth]', media).forEach(el => gsap.fromTo(el, { y: 0 }, { y: -60 * +el.dataset.depth, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } }));
      if (fine) hero.addEventListener('pointermove', e => {
        const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
        $$('[data-depth]', media).forEach(el => gsap.to(el, { x: x * 30 * +el.dataset.depth, rotateY: x * 5, rotateX: -y * 5, transformPerspective: 1200, duration: 1.2, ease: 'power3.out', overwrite: 'auto' }));
        $$('.mot', hero).forEach(m => gsap.to(m, { x: x * 80 * +m.dataset.depth, duration: 1.2, ease: 'power3.out', overwrite: 'auto' }));
      });
    }
    gsap.to($('.hero-copy', hero), { y: -60, opacity: .3, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }
  $$('.mot').forEach(m => {
    const d = +m.dataset.depth, sec = m.closest('section');
    gsap.to(m, { y: -(40 + d * 220), rotate: (d - .5) * 60, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to(m.firstElementChild, { y: 8 + d * 14, duration: 2.6 + Math.random() * 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });

  /* ---------- reveals ---------- */
  $$('[data-reveal]').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('[data-stagger]').forEach(g => gsap.from(g.children, { y: 50, opacity: 0, scale: .96, duration: 1.1, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: g, start: 'top 85%' } }));
  $$('h2[data-split]').forEach(h => {
    h.innerHTML = h.innerHTML.split(/(<[^>]+>[^<]*<\/[^>]+>|\s+)/).map(p => (!p.trim() || p.startsWith('<')) ? p : `<span class="w" style="display:inline-block">${p}</span>`).join('');
    gsap.from(h.querySelectorAll('.w,.mk'), { yPercent: 70, opacity: 0, rotate: 5, duration: 1, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: h, start: 'top 86%' } });
  });
  $$('.tl').forEach(t => gsap.fromTo(t, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: t, start: 'top 75%', end: 'bottom 55%', scrub: true } }));
  $$('[data-count]').forEach(el => {
    const to = +el.dataset.count, dec = (el.dataset.count.split('.')[1] || '').length, o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => (el.textContent = o.v.toFixed(dec) + (el.dataset.suffix || '')) });
  });

  /* ---------- tilt + magnetic (desktop) / straighten on scroll (touch) ---------- */
  if (fine) {
    $$('[data-tilt]').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(c, { rotateY: x * 6, rotateX: -y * 8, duration: .6, ease: 'power3.out', transformPerspective: 1000 }); });
      c.addEventListener('pointerleave', () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: .9, ease: 'elastic.out(1,.5)' }));
    });
    $$('.btn-primary').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .2, y: (e.clientY - r.top - r.height / 2) * .35, duration: .5, ease: 'power3.out' }); });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)' }));
    });
  } else {
    $$('[data-tilt]').forEach(c => gsap.fromTo(c, { rotateX: 14, scale: .94, transformPerspective: 900 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 60%', scrub: true } }));
  }

  /* ---------- signature story (pinned, scrubbed) ---------- */
  const story = $('.story');
  if (story) {
    const box = $('.story-in', story), steps = $$('.steps li', story), cnt = $('.st-count b', story), bar = $('.st-bar i', story), now = $('.st-now', story);
    const kind = story.dataset.story, N = steps.length;
    const CUT = kind === 'leads' ? [0, .16, .36, .58, .8] : [0, .18, .4, .62, .84];
    const MAX = kind === 'leads' ? 8 : 14;
    let cur = -1;
    const setStep = p => {
      const i = CUT.reduce((a, c, k) => (p >= c ? k : a), 0);
      cnt.textContent = String(Math.min(MAX, 1 + Math.floor(p * MAX))).padStart(2, '0');
      bar.style.width = (p * 100).toFixed(1) + '%';
      if (i === cur) return; cur = i;
      steps.forEach((s, k) => s.classList.toggle('on', k === i));
      if (now) now.innerHTML = `${steps[i].querySelector('b').textContent}<small>${steps[i].querySelector('span').textContent}</small>`;
    };
    setStep(0);
    if (box.scrollHeight > box.clientHeight + 2) { story.classList.add('free'); storyStatic(); }
    else {
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: story, start: 'top top', end: '+=3200', pin: true, scrub: .6, anticipatePin: 1, refreshPriority: 2, onUpdate: s => setStep(s.progress) } });
      if (kind === 'leads') {
        const pcs = $$('.pc', story);
        pcs.forEach((pc, k) => tl.to(pc, { opacity: 1, x: 0, duration: .5, ease: 'power2.out' }, .2 + k * .95));
        const nums = $$('[data-n]', story), o = { v: 0 };
        tl.to(o, { v: 1, duration: 1.2, onUpdate: () => nums.forEach(n => (n.textContent = Math.round(+n.dataset.n * o.v))) }, .9);
        tl.to({}, { duration: .6 });
      } else {
        tl.to($('.l0', story), { opacity: 0, duration: .3 }, .55)
          .to($('.l1', story), { opacity: 1, duration: .2 }, .6)
          .to($$('.wf .d', story), { strokeDashoffset: 0, stagger: .08, duration: .7 }, .65)
          .to($('.l2', story), { opacity: 1, duration: .5 }, 1.9)
          .from($$('.l2 .blk', story), { scale: .6, opacity: 0, stagger: .06, duration: .4, transformOrigin: '0 0' }, 1.9)
          .to($('.l3', story), { opacity: 1, duration: .1 }, 2.9)
          .to($$('.cmt, .cmt-t', story), { scale: 1, stagger: .12, duration: .3, ease: 'back.out(2.5)' }, 3)
          .to($('.l4', story), { opacity: 1, duration: .5 }, 3.95)
          .to($('.live-pin', story), { scale: 1, duration: .35, ease: 'back.out(2.4)' }, 4.4)
          .to({}, { duration: .5 });
      }
    }
  }
  function storyStatic() {
    const s = document.querySelector('.story'); if (!s) return;
    s.querySelectorAll('.pc').forEach(p => { p.style.opacity = 1; p.style.transform = 'none'; });
    s.querySelectorAll('[data-n]').forEach(n => (n.textContent = n.dataset.n));
    s.querySelectorAll('.bw .layer').forEach(l => (l.style.opacity = l.classList.contains('l4') ? 1 : 0));
    const lp = s.querySelector('.live-pin'); if (lp) lp.style.transform = 'none';
    s.querySelectorAll('.steps li').forEach(li => li.classList.add('on'));
  }

  /* ---------- pinned horizontal gallery ---------- */
  const gal = $('.gal');
  if (gal) {
    const box = $('.gal-in', gal), track = $('.gal-track', gal), bar = $('.gal-bar i', gal);
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    if (box.scrollHeight > box.clientHeight + 2) gal.classList.add('free');
    else {
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: gal, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1, onUpdate: s => (bar.style.width = s.progress * 100 + '%') } });
      $$('.gal-img img', gal).forEach(img => gsap.fromTo(img, { xPercent: -8 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: gal, start: 'top top', end: () => '+=' + dist(), scrub: true, invalidateOnRefresh: true } }));
    }
  }
  ScrollTrigger.sort();

  /* ---------- final: big pin drops in ---------- */
  const fp = $('.final .drop-pin');
  fp && gsap.from(fp, { y: -300, opacity: 0, duration: 1.1, ease: 'bounce.out', scrollTrigger: { trigger: '.final', start: 'top 70%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
