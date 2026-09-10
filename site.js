/* Lumework - shared behaviour for every page.
   ═══ CONFIG · the ONLY place to change contact details / IDs ═══ */
const LW = {
  WA_NUMBER:     '27790227258',                                   // WhatsApp, digits only
  EMAIL:         'pieter@trylumework.com',
  FORM_ENDPOINT: 'https://formsubmit.co/ajax/pieter@trylumework.com',
  CAL_URL:       '',   // TODO: Calendly link, e.g. https://calendly.com/lumework/15min  (empty = "Book a call" buttons stay hidden)
  GA4_ID:        '',   // TODO: GA4 measurement ID, e.g. G-XXXXXXXXXX
  CLARITY_ID:    '',   // TODO: Microsoft Clarity project ID
  ADS_SEND_TO:   ''    // TODO: Google Ads conversion, e.g. AW-123456789/AbCdEfGh
};

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── WhatsApp links: <a data-wa="prefilled message"> ── */
document.querySelectorAll('[data-wa]').forEach(a => {
  const msg = a.dataset.wa || "Hi Pieter - I'd like the free audit for my foundation repair company.";
  a.href = `https://wa.me/${LW.WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  a.target = '_blank'; a.rel = 'noopener noreferrer';
});

/* ── Calendly: <a data-cal hidden> shows only once CAL_URL is set ── */
document.querySelectorAll('[data-cal]').forEach(a => {
  if (!LW.CAL_URL) return;
  a.href = LW.CAL_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.hidden = false;
  a.addEventListener('click', () => track('book_call_click'));
});

/* ── header shadow + mobile menu (pages that have them) ── */
const hdr = document.getElementById('hdr');
if (hdr){
  const onSc = () => hdr.classList.toggle('scrolled', scrollY > 24);
  onSc(); addEventListener('scroll', onSc, {passive:true});
}
const burger = document.getElementById('burger'), mob = document.getElementById('mobmenu');
if (burger && mob){
  const close = () => { mob.classList.remove('open'); burger.setAttribute('aria-expanded','false'); burger.textContent='☰'; };
  burger.addEventListener('click', () => {
    const open = mob.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? '✕' : '☰';
  });
  mob.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* ── reveal on enter ── */
if ('IntersectionObserver' in window){
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold:.14, rootMargin:'0px 0px -6% 0px' });
  document.querySelectorAll('[data-anim]').forEach(el => io.observe(el));
}
// fail-safe: never leave content hidden if the observer misfires
setTimeout(() => document.querySelectorAll('[data-anim]').forEach(el => el.classList.add('in')), 4000);

/* ── storage helpers (storage can throw in private mode) ── */
const store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
};

/* ── analytics: loads only after cookie consent ── */
function loadAnalytics(){
  if (window.__lwAnalytics) return; window.__lwAnalytics = true;
  const tagId = LW.GA4_ID || (LW.ADS_SEND_TO && LW.ADS_SEND_TO.split('/')[0]);
  if (tagId){
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${tagId}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    if (LW.GA4_ID) gtag('config', LW.GA4_ID);
    if (LW.ADS_SEND_TO) gtag('config', LW.ADS_SEND_TO.split('/')[0]);
  }
  if (LW.CLARITY_ID){
    (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",LW.CLARITY_ID);
  }
}
function track(name, params){ if (window.gtag) gtag('event', name, params || {}); }

/* ── cookie banner (injected, so every page gets the same one) ── */
(function cookie(){
  const choice = store.get('lw_cookie');
  if (choice === 'accepted') { loadAnalytics(); return; }
  if (choice === 'declined') return;
  const ck = document.createElement('div');
  ck.id = 'cookie'; ck.setAttribute('role','dialog'); ck.setAttribute('aria-label','Cookie notice');
  ck.innerHTML = '<p>We use a small number of cookies to measure how the site is used. Read our <a href="/privacy">privacy policy</a>.</p>'
    + '<button type="button" class="btn btn-ghost btn-sm" data-ck="declined">Decline</button>'
    + '<button type="button" class="btn btn-glow btn-sm" data-ck="accepted">Accept</button>';
  document.body.appendChild(ck);
  setTimeout(() => ck.classList.add('show'), 1200);
  ck.querySelectorAll('[data-ck]').forEach(b => b.addEventListener('click', () => {
    store.set('lw_cookie', b.dataset.ck); ck.classList.remove('show');
    if (b.dataset.ck === 'accepted') loadAnalytics();
  }));
})();

/* ── remember where the visitor came from (sent with the lead) ── */
(function source(){
  const p = new URLSearchParams(location.search);
  const utm = ['utm_source','utm_medium','utm_campaign','utm_term','gclid'].map(k => p.get(k) ? `${k}=${p.get(k)}` : '').filter(Boolean).join('&');
  if (utm) store.set('lw_src', utm);
  if (!store.get('lw_ref') && document.referrer && !document.referrer.includes(location.host)) store.set('lw_ref', document.referrer);
})();

/* ═════════ AUDIT REQUEST FORM (#qform) ═════════ */
const form = document.getElementById('qform');
if (form){
  const steps  = [...form.querySelectorAll('.qstep')];
  const bars   = [...form.querySelectorAll('.qbar i')];
  const status = document.getElementById('qstatus');
  const loadedAt = Date.now();
  let cur = 0;

  const show = i => {
    steps.forEach((s,n) => s.classList.toggle('active', n===i));
    bars.forEach((b,n) => b.classList.toggle('on', n<=i));
    cur = i;
    if (status) status.textContent = `Step ${i+1} of ${steps.length}`;
    form.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'start'});
    const first = steps[i].querySelector('input,select,textarea');
    if (first) setTimeout(() => first.focus({preventScroll:true}), 350);
  };

  const validate = stepEl => {
    let ok = true;
    stepEl.querySelectorAll('.field').forEach(f => {
      const inp = f.querySelector('input[required]:not([type=radio]),select[required],textarea[required]');
      const radios = f.querySelectorAll('input[type=radio]');
      let bad = false;
      if (radios.length){
        if ([...radios].some(r=>r.required) && ![...radios].some(r=>r.checked)) bad = true;
      } else if (inp){
        if (!inp.value.trim()) bad = true;
        else if (inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim())) bad = true;
      }
      f.classList.toggle('invalid', bad);
      if (bad && ok){ ok = false; (inp || radios[0])?.focus(); }
    });
    return ok;
  };

  form.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => {
    if (validate(steps[cur])){ if (cur === 0) track('audit_form_start'); show(cur+1); }
  }));
  form.querySelectorAll('[data-prev]').forEach(b => b.addEventListener('click', () => show(cur-1)));
  ['input','change'].forEach(ev => form.addEventListener(ev, e => e.target.closest('.field')?.classList.remove('invalid')));

  // same-tab navigation: a window.open() after an await gets popup-blocked
  const waUrl = data => `https://wa.me/${LW.WA_NUMBER}?text=` + encodeURIComponent(
    'Free audit request\n\n' + Object.entries(data).map(([k,v]) => `${k}: ${v}`).join('\n'));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validate(steps[cur])) return;
    if (form.company_url && form.company_url.value) return;          // honeypot tripped
    if (Date.now() - loadedAt < 3000) return;                        // bot-speed submit
    const last = +store.get('lw_last_submit') || 0;                  // simple rate limit
    if (Date.now() - last < 30000){ alert('Already sent - we have your request.'); return; }

    const btn = form.querySelector('[type=submit]');
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Sending…';

    const data = Object.fromEntries(new FormData(form).entries());
    delete data.company_url;
    data.page = location.pathname;
    if (store.get('lw_src')) data.source = store.get('lw_src');
    if (store.get('lw_ref')) data.referrer = store.get('lw_ref');

    let sent = false;
    try {
      const res = await fetch(LW.FORM_ENDPOINT, {
        method:'POST',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body: JSON.stringify({ ...data, _subject:`Free audit request - ${data.company || data.name}`, _template:'table', _captcha:'false' })
      });
      const j = await res.json().catch(() => ({}));
      sent = res.ok && String(j.success) === 'true';
    } catch (err) { sent = false; }

    store.set('lw_last_submit', Date.now());
    track('generate_lead', { form:'audit', page: location.pathname });
    if (LW.ADS_SEND_TO) track('conversion', { send_to: LW.ADS_SEND_TO });
    btn.innerHTML = label; btn.disabled = false;
    // never lose a lead: if the email service didn't confirm, hand the details to WhatsApp instead
    setTimeout(() => { location.href = sent ? '/thank-you' : waUrl(data); }, 250);
  });
}
