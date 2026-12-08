/* Lumework ads site — 3-step request in a modal. Every [data-quote="website|leads"] opens it where the visitor is.
   On send: fires the quote conversion, opens WhatsApp with the details filled in, then goes to /thank-you. */
(() => {
  const dlg = document.getElementById('quote');
  if (!dlg || !dlg.showModal) return;
  const html = document.documentElement, WA = '27790227258';
  const forms = { website: dlg.querySelector('[data-flow=website]'), leads: dlg.querySelector('[data-flow=leads]') };
  const head = dlg.querySelector('.qd-top h2'), stepT = dlg.querySelector('.qf-step'), prog = dlg.querySelector('.qf-prog i');
  const TITLES = JSON.parse(dlg.dataset.titles), MSG = JSON.parse(dlg.dataset.msg);
  const BASE = document.body.dataset.base || '';
  let flow = 'website', step = 0, last = 0;

  const F = () => forms[flow];
  const steps = () => [...F().querySelectorAll('.qs')];
  const show = i => {
    step = i;
    steps().forEach((s, k) => (s.hidden = k !== i));
    stepT.textContent = TITLES[flow].s[i];
    prog.style.width = ((i + 1) / 3 * 100).toFixed(1) + '%';
    F().querySelector('[data-back]').hidden = i === 0;
    F().querySelector('[data-next] .t').textContent = i === 2 ? 'Send on WhatsApp' : 'Next';
    F().querySelector('.qf-body').scrollTop = 0;
    const first = steps()[i].querySelector('input:not([type=checkbox]):not([type=radio]),textarea');
    if (first && matchMedia('(pointer:fine)').matches) first.focus({ preventScroll: true });
  };
  const open = (which, opener) => {
    flow = forms[which] ? which : (document.body.dataset.offer || 'website');
    Object.entries(forms).forEach(([k, f]) => (f.hidden = k !== flow));
    const f = F(); f.reset();
    f.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
    f.querySelectorAll('.msg').forEach(e => e.remove());
    f.querySelectorAll('.err').forEach(e => (e.hidden = true));
    const area = f.querySelector('input[name=area]'); if (area && document.body.dataset.area) area.value = document.body.dataset.area;
    if (opener?.dataset.need) f.querySelectorAll('input[name=need]').forEach(c => (c.checked = c.value === opener.dataset.need));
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
  if (location.hash === '#start') setTimeout(() => open(document.body.dataset.offer), 400);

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
    s.querySelectorAll('input[required],textarea[required]').forEach(inp => { if (!inp.value.trim()) ok = fail(inp, 'Please fill this in.') && ok; });
    const ph = s.querySelector('input[name=phone]');
    if (ph && ph.value.trim() && ph.value.replace(/\D/g, '').length < 9) ok = fail(ph, 'That number looks too short. Include the area code.');
    const em = s.querySelector('input[name=email]');
    if (em && em.value.trim() && !/^\S+@\S+\.\S+$/.test(em.value.trim())) ok = fail(em, 'Check the email address.');
    if (!ok) s.querySelector('[aria-invalid]')?.focus();
    return ok;
  };

  Object.values(forms).forEach(form => {
    form.querySelector('[data-back]').addEventListener('click', () => show(step - 1));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!valid(step)) return;
      if (step < 2) return show(step + 1);
      const d = new FormData(form);
      if (d.get('company_site') || Date.now() - last < 2500) { location.href = BASE + '/thank-you'; return; } // honeypot / bot speed
      const sent = +sessionStorage.getItem('lw-sent') || 0;
      if (Date.now() - sent < 20000) { alert('Your request is already on its way. Check WhatsApp.'); return; } // simple rate limit
      sessionStorage.setItem('lw-sent', Date.now());
      const lines = flow === 'website' ? [
        MSG.website, '',
        'Need: ' + d.getAll('need').join(', '),
        'Business: ' + d.get('biz'), 'What we do: ' + d.get('trade'), 'Area: ' + d.get('area'),
        d.get('site') ? 'Current site: ' + d.get('site') : '', '',
        'Name: ' + d.get('name'), 'WhatsApp: ' + d.get('phone'), d.get('email') ? 'Email: ' + d.get('email') : ''
      ] : [
        MSG.leads, '',
        'We sell: ' + d.get('sell'), 'Our buyers: ' + d.get('buyer'), 'Typical deal: ' + (d.get('deal') || ''),
        'Area: ' + d.get('area'), 'Company: ' + d.get('biz'), d.get('site') ? 'Website: ' + d.get('site') : '', '',
        'Name: ' + d.get('name'), 'WhatsApp: ' + d.get('phone'), d.get('email') ? 'Email: ' + d.get('email') : ''
      ];
      const text = lines.filter((l, k, a) => l || (a[k - 1] && a[k - 1] !== '')).join('\n');
      const url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
      sessionStorage.setItem('lw-wa', url);
      const btn = form.querySelector('[data-next]'); btn.classList.add('loading');
      window.open(url, '_blank', 'noopener');
      window.lwConv('quote', () => { location.href = BASE + '/thank-you?o=' + flow; });
    });
  });
})();
