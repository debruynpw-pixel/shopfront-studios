/* Lumework - shared behaviour for every page.
   ═══ CONFIG · the ONLY place to change contact details / IDs ═══ */
const LW = {
  WA_NUMBER:     '27790227258',                                   // WhatsApp, digits only
  EMAIL:         'pieter@trylumework.com',
  FORM_ENDPOINT: 'https://formsubmit.co/ajax/pieter@trylumework.com',
  CAL_URL:       '',   // TODO: Calendly link, e.g. https://calendly.com/lumework/15min  (empty = "Book a call" buttons stay hidden)
  GA4_ID:        'G-DB6QSNHC4B',   // GA4 property lumework.studio, stream 'Lumework website'
  ADS_ID:        'AW-18351834383', // Google Ads tag (same account as the main site)
  CLARITY_ID:    '',   // TODO: Microsoft Clarity project ID
  ADS_SEND_TO:   ''    // TODO: Google Ads conversion, e.g. AW-123456789/AbCdEfGh
};

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── WhatsApp links: <a data-wa="prefilled message"> ── */
document.querySelectorAll('[data-wa]').forEach(a => {
  const msg = a.dataset.wa || "Hi Pieter - I'd like the free audit for my business.";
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
  if (window.__lwAnalytics) return;
  if (!['lumework.studio', 'www.lumework.studio'].includes(location.hostname)) return; // never from previews / localhost
  window.__lwAnalytics = true;
  const tagId = LW.GA4_ID || LW.ADS_ID || (LW.ADS_SEND_TO && LW.ADS_SEND_TO.split('/')[0]);
  if (tagId){
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${tagId}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    if (LW.GA4_ID) gtag('config', LW.GA4_ID);
    const adsId = LW.ADS_ID || (LW.ADS_SEND_TO && LW.ADS_SEND_TO.split('/')[0]);
    if (adsId) gtag('config', adsId);
  }
  if (LW.CLARITY_ID){
    (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",LW.CLARITY_ID);
  }
}
function track(name, params){ if (window.gtag) gtag('event', name, params || {}); }

/* ── GA4 click events: call_click (tel: links), whatsapp_click (WhatsApp links) ── */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
  const href = a.getAttribute('href') || '';
  const where = a.closest('header, nav') ? 'header' : a.closest('footer') ? 'footer' : a.closest('form') ? 'form' : 'page';
  if (href.startsWith('tel:')) track('call_click', { link_url: href, link_location: where, site_country: 'us' });
  else if (/wa\.me|api\.whatsapp\.com|whatsapp:/.test(href)) track('whatsapp_click', { link_location: where, site_country: 'us' });
});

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

  // "who do you sell to" decides which questions show; hidden fields are disabled so they don't submit
  const branches = [...form.querySelectorAll('[data-branch]')];
  const setMarket = m => branches.forEach(el => {
    const on = el.dataset.branch === m;
    el.hidden = !on;
    el.querySelectorAll('input,select,textarea').forEach(i => { i.disabled = !on; });
  });
  if (branches.length){
    setMarket(form.querySelector('input[name=market]:checked')?.value || null);
    form.querySelectorAll('input[name=market][type=radio]').forEach(r => r.addEventListener('change', () => setMarket(r.value)));
  }

  const validate = stepEl => {
    let ok = true;
    stepEl.querySelectorAll('.field').forEach(f => {
      if (f.closest('[hidden]')) return;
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
        body: JSON.stringify({ ...data, _subject:`Free audit request (${(data.market || '').toUpperCase()}) - ${data.industry || ''} - ${data.company || data.name}`, _template:'table', _captcha:'false' })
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

/* ═════════ ROI CALCULATOR · <div data-calc [data-niche="slug"]> ═════════
   Niche benchmarks come from /niches.js (generated from _build/niches.mjs). */
const NICHES = window.LW_NICHES || [];
const usd = n => '$' + Math.round(n).toLocaleString('en-US');
const lc = s => s.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());   // 'Roofing avg' -> 'roofing avg', 'AC avg' stays
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

document.querySelectorAll('[data-calc]').forEach(host => {
  const fixed = host.dataset.niche;
  let niche = NICHES.find(n => n.slug === fixed) || NICHES.find(n => n.market === 'b2c');
  if (!niche) return;

  host.innerHTML = (fixed ? '' : `<div class="calctop">
      <div class="tabs" role="tablist" aria-label="Business type">
        <button type="button" role="tab" data-mode="b2c">Local business</button>
        <button type="button" role="tab" data-mode="b2b">B2B company</button>
      </div>
      <label class="calcsel"><span>Industry</span><select aria-label="Industry"></select></label>
    </div>`) + `<div class="calc">
      <form class="calcrows" onsubmit="return false" aria-label="Return calculator"></form>
      <div class="result" aria-live="polite"></div>
    </div>
    <p class="micro calc-note"></p>`;
  const rows = host.querySelector('.calcrows'), res = host.querySelector('.result'), note = host.querySelector('.calc-note');
  const sel = host.querySelector('.calcsel select');

  const paint = i => i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%');
  const slider = (k, label, min, max, step, val, fmt, small = '') =>
    `<div class="slide"><div class="slabel"><label for="c-${k}">${label}</label><output id="o-${k}" for="c-${k}" data-fmt="${fmt}"></output></div>
     <input type="range" id="c-${k}" min="${min}" max="${max}" step="${step}" value="${val}">${small}</div>`;
  const fmtv = (f, v) => f === 'usd' ? usd(v) : v + (f === 'pct' ? '%' : '');
  const v = k => +host.querySelector('#c-' + k).value;

  function build(){
    const c = niche.calc;
    if (niche.market === 'b2c'){
      rows.innerHTML =
        slider('spend', 'Monthly ad spend', 500, 10000, 250, 2000, 'usd', '<small>Paid to Google directly by you, never through us.</small>') +
        slider('cpl', 'Cost per lead', c.cplMin, c.cplMax, 1, c.cpl, 'usd',
          `<div class="chips"><button type="button" class="cpl-chip" data-cpl="${c.cpl}">${esc(c.cplLabel)} · ${usd(c.cpl)}</button><button type="button" class="cpl-chip" data-cpl="${Math.round(c.cpl * .7)}">30% lower · ${usd(c.cpl * .7)}</button></div>`) +
        slider('book', `Leads that book ${esc(niche.unitA)}`, 10, 90, 1, c.book, 'pct') +
        slider('close', `${esc(niche.unitsCap)} that turn into paid work`, 10, 90, 1, c.close, 'pct') +
        slider('job', esc(c.jobLabel), c.jobMin, c.jobMax, c.jobStep, c.job, 'usd');
    } else {
      rows.innerHTML =
        slider('meet', 'Qualified sales meetings per month', 2, 40, 1, c.meetings, 'num', '<small>An input for the math, not a promise. The audit sizes your market.</small>') +
        slider('win', 'Meetings that become clients', 5, 60, 1, c.close, 'pct') +
        slider('val', esc(c.valueLabel), c.valueMin, c.valueMax, c.valueStep, c.value, 'usd');
    }
    rows.querySelectorAll('.cpl-chip').forEach(b => b.addEventListener('click', () => { host.querySelector('#c-cpl').value = b.dataset.cpl; run(); }));
    note.innerHTML = c.note;
    run();
  }

  function run(){
    rows.querySelectorAll('input[type=range]').forEach(i => { paint(i); const o = host.querySelector('#o-' + i.id.slice(2)); o.textContent = fmtv(o.dataset.fmt, +i.value); });
    const c = niche.calc;
    if (niche.market === 'b2c'){
      const out = cpl => { const leads = Math.floor(v('spend') / cpl), booked = Math.round(leads * v('book') / 100), won = Math.round(booked * v('close') / 100); return { leads, booked, won, rev: won * v('job') }; };
      const r = out(v('cpl')), base = out(c.cpl);
      const cmp = v('cpl') < c.cpl && r.rev > base.rev
        ? `At the ${esc(lc(c.cplLabel))} of ${usd(c.cpl)} a lead, the same budget buys <b>${base.leads} leads, ${usd(base.rev)}</b>. That's <b>${usd(r.rev - base.rev)} a month</b> of difference.`
        : `At ${usd(v('cpl'))} a lead you're at or above the ${esc(lc(c.cplLabel))}. Cut it 30% and the same budget buys <b>${out(Math.round(v('cpl') * .7)).leads - r.leads} more leads</b> a month.`;
      res.innerHTML = `<h4>Every month, on these numbers</h4><div class="roi">${usd(r.rev)}</div>
        <p class="roas-line">in ${esc(niche.revLabel)} · <b>${(r.rev / v('spend')).toFixed(1)}×</b> your ad spend</p>
        <div class="rgrid"><div><b>${r.leads}</b><span>Leads</span></div><div><b>${r.booked}</b><span>${esc(niche.unitsCap)}</span></div><div><b>${r.won}</b><span>Paid jobs</span></div></div>
        <p class="compare">${cmp}</p><a href="#quote" class="btn btn-ink">Check these against my real account →</a>`;
      rows.querySelectorAll('.cpl-chip').forEach(b => b.setAttribute('aria-pressed', +b.dataset.cpl === v('cpl')));
    } else {
      const clients = v('meet') * v('win') / 100, added = clients * v('val');
      res.innerHTML = `<h4>Every month, on these numbers</h4><div class="roi">${usd(added)}</div>
        <p class="roas-line">in new first-year client value · <b>${usd(added * 12)}</b> over 12 months of meetings</p>
        <div class="rgrid"><div><b>${v('meet')}</b><span>Meetings</span></div><div><b>${+clients.toFixed(1)}</b><span>New clients</span></div><div><b>${usd(v('val') / 1000)}k</b><span>Per client</span></div></div>
        <p class="compare">${esc(c.compare)}</p><a href="#quote" class="btn btn-ink">Size my market in the audit →</a>`;
    }
  }

  function setMode(m){
    host.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === m));
    sel.innerHTML = NICHES.filter(n => n.market === m).map(n => `<option value="${n.slug}">${esc(n.name)}</option>`).join('');
    if (niche.market !== m) niche = NICHES.find(n => n.market === m);
    sel.value = niche.slug;
    build();
  }
  rows.addEventListener('input', run);
  if (sel){
    host.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
    sel.addEventListener('change', () => { niche = NICHES.find(n => n.slug === sel.value); build(); });
    setMode(niche.market);
  } else build();
});

/* ═════════ AI RECEPTIONIST DEMO · tabs swap the call per industry ═════════ */
const demo = document.getElementById('aidemo');
if (demo){
  const tabs = [...demo.querySelectorAll('[role=tab]')];
  const show = slug => {
    const n = NICHES.find(x => x.slug === slug);
    if (!n || !n.chat) return;
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.niche === slug));
    demo.querySelector('[data-chat=time]').textContent = 'Incoming call · ' + n.chat.time;
    demo.querySelector('[data-chat=lines]').innerHTML = n.chat.lines.map(([who, txt]) =>
      `<div class="msg ${who === 'c' ? 'them' : 'ai'}">${esc(who === 'c' ? `"${txt}"` : txt)}</div>`).join('');
    demo.querySelector('[data-chat=booked]').textContent = n.chat.booked;
  };
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.niche)));
}
