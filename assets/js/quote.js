/* Lumework site: 4-step request + call booking in a modal. Every [data-quote="website|leads"] opens it where the visitor is.
   Steps: needs → business → pick a call time (shown in the visitor's own time zone) → contact.
   On send: fires the quote conversion, opens WhatsApp with the details and the booked time filled in, then goes to /thank-you. */
(() => {
  const SA_TZ = 'Africa/Johannesburg', SA_OFF = 2; // South Africa = UTC+2 all year
  const LANG = document.documentElement.lang || 'en-US';
  const pad = n => String(n).padStart(2, '0');
  const tzName = (style, t = new Date()) => { try { return new Intl.DateTimeFormat(LANG, { timeZoneName: style }).formatToParts(t).find(x => x.type === 'timeZoneName')?.value || ''; } catch { return ''; } };
  const inSA = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === SA_TZ || new Date().getTimezoneOffset() === -SA_OFF * 60; } catch { return false; } };
  const fmtTime = t => new Date(t).toLocaleTimeString(LANG, { hour: 'numeric', minute: '2-digit' });
  const fmtDay = t => new Date(t).toLocaleDateString(LANG, { weekday: 'short', day: 'numeric', month: 'short' });
  const saTime = t => new Intl.DateTimeFormat('en-ZA', { timeZone: SA_TZ, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
  const gcal = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');

  /* ---- thank-you page: show the booked time + add-to-calendar ---- */
  const box = document.getElementById('bk-box');
  if (box) {
    let b = null; try { b = JSON.parse(sessionStorage.getItem('lw-book') || 'null'); } catch { }
    if (b && b.t) {
      const end = b.t + b.mins * 6e4, title = 'Call with Lumework';
      const det = `${b.how}. We confirm this time on WhatsApp.`;
      const g = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${gcal(b.t)}/${gcal(end)}&details=${encodeURIComponent(det)}`;
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lumework//Booking//EN', 'BEGIN:VEVENT', `UID:${b.t}-${Math.random().toString(36).slice(2)}@lumework.studio`, `DTSTAMP:${gcal(Date.now())}`, `DTSTART:${gcal(b.t)}`, `DTEND:${gcal(end)}`, `SUMMARY:${title}`, `DESCRIPTION:${det}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      box.innerHTML = `<span class="kick">Your call</span><p class="bk-when">${fmtDay(b.t)}, ${fmtTime(b.t)}</p><p>${b.how} · ${b.mins} minutes · ${tzName('long', new Date(b.t))}</p><p>Press send in WhatsApp and we confirm the time there.</p><div class="bk-cal"><a href="${g}" target="_blank" rel="noopener">Add to Google Calendar</a><a href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}" download="lumework-call.ics">Add to Apple or Outlook</a></div>`;
      box.hidden = false;
    }
  }

  const dlg = document.getElementById('quote');
  if (!dlg || !dlg.showModal) return;
  const html = document.documentElement, WA = '27790227258', EMAIL = 'pieter@trylumework.com';
  const forms = { website: dlg.querySelector('[data-flow=website]'), leads: dlg.querySelector('[data-flow=leads]') };
  const head = dlg.querySelector('.qd-top h2'), stepT = dlg.querySelector('.qf-step'), prog = dlg.querySelector('.qf-prog i');
  const TITLES = JSON.parse(dlg.dataset.titles), MSG = JSON.parse(dlg.dataset.msg), BOOK = JSON.parse(dlg.dataset.book || '{}');
  const BASE = document.body.dataset.base || '';
  let flow = 'website', step = 0, last = 0;
  const leadVal = () => (document.body.dataset.country === 'us' ? { value: 25, currency: 'USD' } : { value: 100, currency: 'ZAR' });

  const F = () => forms[flow];
  const steps = () => [...F().querySelectorAll('.qs')];

  /* ---- call slots: owner hours in SA time → visitor's own clock, grouped by the visitor's day ---- */
  const buildSlots = () => {
    const now = Date.now(), min = now + (BOOK.notice || 2) * 36e5, sa = new Date(now + SA_OFF * 36e5), days = [];
    for (let k = 0; k < 28 && days.length < (BOOK.days || 5); k++) {
      const d = new Date(Date.UTC(sa.getUTCFullYear(), sa.getUTCMonth(), sa.getUTCDate() + k));
      if (d.getUTCDay() === 0 || d.getUTCDay() === 6 || (BOOK.closed || []).includes(d.toISOString().slice(0, 10))) continue;
      for (const h of BOOK.hours || []) {
        const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), Math.floor(h) - SA_OFF, Math.round(h % 1 * 60));
        if (t < min) continue;
        const L = new Date(t), lh = L.getHours() + L.getMinutes() / 60;
        if (BOOK.local && (lh < BOOK.local[0] || lh > BOOK.local[1])) continue;
        const key = `${L.getFullYear()}-${pad(L.getMonth() + 1)}-${pad(L.getDate())}`;
        let day = days.find(x => x.key === key);
        if (!day) { if (days.length >= (BOOK.days || 5)) break; days.push(day = { key, t, slots: [] }); }
        day.slots.push(t);
      }
    }
    return days;
  };
  const dayLabel = (t) => {
    const L = new Date(t);
    const top = L.toDateString() === new Date().toDateString() ? 'Today' : L.toLocaleDateString(LANG, { weekday: 'short' });
    return `<small>${top}</small><b>${L.toLocaleDateString(LANG, { day: 'numeric', month: 'short' })}</b>`;
  };
  const renderBook = f => {
    const st = f.querySelector('.qs-book'); if (!st) return;
    const daysEl = st.querySelector('[data-days]'), timesEl = st.querySelector('[data-times]'), days = buildSlots();
    st._days = days;
    st.querySelector('[data-tz]').textContent = days.length ? `Times are in your time zone${tzName('long') ? ' (' + tzName('long') + ')' : ''}.` : '';
    if (!days.length) { daysEl.innerHTML = '<p class="bk-none">No open times this week. Tick the box below and we message you.</p>'; timesEl.innerHTML = ''; return; }
    daysEl.innerHTML = days.map((d, i) => `<label class="chip chip-day"><input type="radio" name="day" value="${d.key}"${i ? '' : ' checked'}><span>${dayLabel(d.t)}</span></label>`).join('');
    renderTimes(st);
  };
  const renderTimes = st => {
    const key = st.querySelector('input[name=day]:checked')?.value, day = (st._days || []).find(d => d.key === key);
    st.querySelector('[data-times]').innerHTML = day ? day.slots.map(t => `<label class="chip"><input type="radio" name="slot" value="${t}"><span>${fmtTime(t)}</span></label>`).join('') : '';
  };
  const setFinalLabel = () => {
    if (step !== steps().length - 1) return;
    const booked = F().querySelector('input[name=slot]:checked') && !F().querySelector('input[name=nocall]:checked');
    F().querySelector('[data-next] .t').textContent = booked ? 'Book on WhatsApp' : 'Send on WhatsApp';
  };
  Object.values(forms).forEach(f => {
    f.addEventListener('change', e => {
      const st = e.target.closest('.qs-book'); if (!st) return;
      if (e.target.name === 'day') renderTimes(st);
      if (e.target.name === 'slot') { const n = st.querySelector('input[name=nocall]'); if (n) n.checked = false; }
      if (e.target.name === 'nocall' && e.target.checked) st.querySelectorAll('input[name=slot]').forEach(r => (r.checked = false));
      st.classList.toggle('off', !!st.querySelector('input[name=nocall]:checked'));
      st.querySelector('[data-err=slot]').hidden = true;
    });
  });

  const show = i => {
    step = i;
    const all = steps(), n = all.length;
    all.forEach((s, k) => (s.hidden = k !== i));
    stepT.textContent = TITLES[flow].s[i] || `${i + 1} of ${n}`;
    prog.style.width = ((i + 1) / n * 100).toFixed(1) + '%';
    F().querySelector('[data-back]').hidden = i === 0;
    F().querySelector('[data-next] .t').textContent = 'Next';
    setFinalLabel();
    F().querySelector('.qf-body').scrollTop = 0;
    const first = all[i].querySelector('input:not([type=checkbox]):not([type=radio]),textarea');
    if (first && matchMedia('(pointer:fine)').matches) first.focus({ preventScroll: true });
  };
  const open = (which, opener) => {
    flow = forms[which] ? which : (document.body.dataset.offer || 'website');
    Object.entries(forms).forEach(([k, f]) => (f.hidden = k !== flow));
    const f = F(); f.reset();
    f.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
    f.querySelectorAll('.msg').forEach(e => e.remove());
    f.querySelectorAll('.err').forEach(e => (e.hidden = true));
    f.querySelector('.qs-book')?.classList.remove('off');
    const area = f.querySelector('input[name=area]'); if (area && document.body.dataset.area) area.value = document.body.dataset.area;
    if (opener?.dataset.need) f.querySelectorAll('input[name=need]').forEach(c => (c.checked = c.value === opener.dataset.need));
    renderBook(f);
    head.textContent = TITLES[flow].h;
    show(0);
    last = Date.now();
    dlg.showModal();
    html.classList.add('qd-open');
    window.__lenis?.stop();
    window.__lwScroll?.();
  };
  const close = () => dlg.open && dlg.close();
  dlg.addEventListener('close', () => { html.classList.remove('qd-open'); window.__lenis?.start(); window.__lwScroll?.(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.querySelector('[data-close]').addEventListener('click', close);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-quote]');
    if (!b) return;
    e.preventDefault();
    open(b.dataset.quote, b);
  });
  if (location.hash === '#start' || location.hash === '#book') setTimeout(() => open(document.body.dataset.offer), 400);

  const fail = (input, msg) => {
    input.setAttribute('aria-invalid', 'true');
    const m = document.createElement('span'); m.className = 'msg'; m.textContent = msg;
    input.closest('.fld').appendChild(m);
    return false;
  };
  const valid = i => {
    const s = steps()[i];
    s.querySelectorAll('.msg').forEach(e => e.remove());
    s.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
    let ok = true;
    s.querySelectorAll('[data-group]').forEach(g => {
      const has = !!g.querySelector('input:checked');
      s.querySelector(`[data-err="${g.dataset.group}"]`).hidden = has;
      if (!has) ok = false;
    });
    if (s.classList.contains('qs-book')) {
      const has = !!s.querySelector('input[name=slot]:checked') || !!s.querySelector('input[name=nocall]:checked');
      s.querySelector('[data-err=slot]').hidden = has;
      if (!has) { ok = false; s.querySelector('[data-err=slot]').scrollIntoView({ block: 'nearest' }); }
    }
    s.querySelectorAll('input[required],textarea[required]').forEach(inp => { if (!inp.value.trim()) ok = fail(inp, 'Please fill this in.') && ok; });
    const ph = s.querySelector('input[name=phone]');
    if (ph && ph.value.trim() && ph.value.replace(/\D/g, '').length < 9) ok = fail(ph, 'That number looks too short. Include the area code.');
    const em = s.querySelector('input[name=email]');
    if (em && em.value.trim() && !/^\S+@\S+\.\S+$/.test(em.value.trim())) ok = fail(em, 'Check the email address.');
    if (!ok) s.querySelector('[aria-invalid]')?.focus();
    return ok;
  };

  /* the booked call, as text for the message + data for the thank-you page */
  const booking = d => {
    const t = +d.get('slot');
    if (d.get('nocall') || !t) return { line: 'Call: no call needed, message me on WhatsApp', data: null };
    const local = `${fmtDay(t)}, ${fmtTime(t)}`;
    const line = inSA() ? `Call: ${local} (SA time)` : `Call: ${local} ${tzName('short', new Date(t))} = ${saTime(t)} SA time`;
    return { line: line + '\nHow: ' + (d.get('how') || 'Call'), data: { t, mins: BOOK.mins || 15, how: d.get('how') || 'Call' } };
  };
  const message = (form, d) => {
    const bk = booking(d);
    const lines = flow === 'website' ? [
      MSG.website, '', bk.line, '',
      'Need: ' + d.getAll('need').join(', '),
      'Business: ' + d.get('biz'), 'What we do: ' + d.get('trade'), 'Area: ' + d.get('area'),
      d.get('site') ? 'Current site: ' + d.get('site') : '', '',
      'Name: ' + d.get('name'), 'WhatsApp: ' + d.get('phone'), d.get('email') ? 'Email: ' + d.get('email') : ''
    ] : [
      MSG.leads, '', bk.line, '',
      'We sell: ' + d.get('sell'), 'Our buyers: ' + d.get('buyer'), 'Typical deal: ' + (d.get('deal') || ''),
      'Area: ' + d.get('area'), 'Company: ' + d.get('biz'), d.get('site') ? 'Website: ' + d.get('site') : '', '',
      'Name: ' + d.get('name'), 'WhatsApp: ' + d.get('phone'), d.get('email') ? 'Email: ' + d.get('email') : ''
    ];
    return { text: lines.filter((l, k, a) => l || (a[k - 1] && a[k - 1] !== '')).join('\n').trim(), book: bk.data };
  };
  const guard = form => {
    const d = new FormData(form);
    if (d.get('company_site') || Date.now() - last < 2500) { location.href = BASE + '/thank-you'; return null; } // honeypot / bot speed
    const sent = +sessionStorage.getItem('lw-sent') || 0;
    if (Date.now() - sent < 20000) { alert('Your request is already on its way. Check WhatsApp.'); return null; } // simple rate limit
    sessionStorage.setItem('lw-sent', Date.now());
    return d;
  };

  Object.values(forms).forEach(form => {
    form.querySelector('[data-back]').addEventListener('click', () => show(step - 1));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!valid(step)) return;
      if (step < steps().length - 1) return show(step + 1);
      const d = guard(form); if (!d) return;
      const m = message(form, d);
      const url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(m.text);
      sessionStorage.setItem('lw-wa', url);
      m.book ? sessionStorage.setItem('lw-book', JSON.stringify(m.book)) : sessionStorage.removeItem('lw-book');
      const btn = form.querySelector('[data-next]'); btn.classList.add('loading');
      window.open(url, '_blank', 'noopener');
      window.lwEv?.('generate_lead', Object.assign({ form_name: 'quote_4step', lead_type: flow, method: 'whatsapp' }, leadVal()));
      window.lwConv('quote', () => { location.href = BASE + '/thank-you?o=' + flow; });
    });
    form.querySelector('[data-mail]')?.addEventListener('click', () => {
      if (!valid(step)) return;
      const d = guard(form); if (!d) return;
      const m = message(form, d);
      m.book ? sessionStorage.setItem('lw-book', JSON.stringify(m.book)) : sessionStorage.removeItem('lw-book');
      window.lwEv?.('generate_lead', Object.assign({ form_name: 'quote_4step', lead_type: flow, method: 'email' }, leadVal()));
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(flow === 'website' ? 'Free audit request' : 'Free audit request (B2B)')}&body=${encodeURIComponent(m.text)}`;
      window.lwConv('quote', () => { setTimeout(() => { location.href = BASE + '/thank-you?o=' + flow; }, 600); });
    });
  });
})();
