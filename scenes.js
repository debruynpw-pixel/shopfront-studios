/* Lumework - scroll-linked SVG scenes. Each scene reads a 0→1 progress from its
   own position in the viewport, so scrolling back up reverses it. One rAF loop. */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v,a=0,b=1) => Math.max(a, Math.min(b, v));
function prog(el, startVh = .92, endVh = .30){
  const r = el.getBoundingClientRect(), vh = innerHeight;
  return clamp((vh*startVh - r.top) / (vh*(startVh - endVh)));
}
const NS = 'http://www.w3.org/2000/svg';

const waveG = document.querySelector('[data-svg="wave"] #wavebars');
if (waveG){
  for (let i=0;i<46;i++){
    const r = document.createElementNS(NS,'rect');
    r.setAttribute('x', i*10); r.setAttribute('width', 5); r.setAttribute('rx', 2.5);
    waveG.appendChild(r);
  }
}
const calG = document.querySelector('[data-svg="cal"] #calcells');
if (calG){
  for (let i=0;i<35;i++){
    const c = document.createElementNS(NS,'rect');
    c.setAttribute('x', (i%14)*40); c.setAttribute('y', Math.floor(i/14)*40);
    c.setAttribute('width',32); c.setAttribute('height',32); c.setAttribute('rx',9);
    calG.appendChild(c);
  }
}

const peopleG = document.querySelector('[data-svg="buyers"] .people');
if (peopleG){                                           // 3×12 market grid; 8 of them "fit"
  const fit = [3, 8, 14, 17, 21, 26, 30, 33];
  for (let i = 0; i < 36; i++){
    const c = document.createElementNS(NS,'circle');
    c.setAttribute('cx', 40 + (i % 12) * 40); c.setAttribute('cy', 70 + Math.floor(i / 12) * 38); c.setAttribute('r', 9);
    if (fit.includes(i)) c.dataset.fit = '1';
    peopleG.appendChild(c);
  }
}
const along = (path, t) => {                            // point on a path at 0..1, length cached
  if (!path.dataset.len) path.dataset.len = path.getTotalLength();
  return path.getPointAtLength(t * +path.dataset.len);
};
const place = (g, pt, show) => { g.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`); g.setAttribute('opacity', show ? 1 : 0); };

const scenes = [...document.querySelectorAll('[data-svg]')];
if (!scenes.length) return;
let ticking = false;

function frame(pOverride){
  ticking = false;
  scenes.forEach(el => {
    const p = pOverride ?? prog(el);
    switch (el.dataset.svg){
      case 'crack': {                                   // crack seals, piers rise
        const crack = el.querySelector('#crackpath');
        crack.setAttribute('stroke-width', (9 - p*8.2).toFixed(2));
        crack.setAttribute('opacity', (1 - p*0.82).toFixed(2));
        el.querySelectorAll('.pier').forEach((pier, i) => {
          pier.setAttribute('height', (clamp((p - i*0.09) / 0.6)*62).toFixed(1));
        });
        break;
      }
      case 'path': {                                    // connector draws between steps
        const fg = el.querySelector('#joinfg');
        if (!fg.dataset.len) fg.dataset.len = fg.getTotalLength();
        const L = +fg.dataset.len;
        fg.style.strokeDasharray = L;
        fg.style.strokeDashoffset = L * (1 - p);
        el.querySelectorAll('.joindot').forEach((d, i) => {
          const on = p > (i * 0.42);
          d.setAttribute('opacity', on ? 1 : .18);
          d.setAttribute('r', on ? 8 : 5);
        });
        break;
      }
      case 'rank': {                                    // your listing climbs 4th → 1st
        const slot = 48, from = 3;
        const youSlot = from - from * p;
        el.querySelector('#yourow').setAttribute('transform', `translate(0, ${(youSlot*slot).toFixed(1)})`);
        el.querySelectorAll('.rankrow').forEach((r, i) => {
          const pushed = clamp(i + 1 - youSlot);
          r.setAttribute('transform', `translate(0, ${((i + pushed) * slot).toFixed(1)})`);
        });
        break;
      }
      case 'wave': {                                    // waveform amplitude
        el.querySelectorAll('#wavebars rect').forEach((b, i) => {
          const seed = Math.sin(i*0.9)*0.5 + Math.sin(i*2.3)*0.35 + 0.65;
          const h = Math.max(3, 4 + seed * 62 * p);
          b.setAttribute('height', h.toFixed(1));
          b.setAttribute('y', (45 - h/2).toFixed(1));
          b.setAttribute('opacity', (0.35 + p*0.65).toFixed(2));
        });
        break;
      }
      case 'spine': {                                   // track line draws down, step numbers light up
        const vh = innerHeight, list = el.querySelector('.tsteps').getBoundingClientRect();
        const sp = pOverride ?? clamp((vh * .62 - list.top) / list.height);
        el.style.setProperty('--p', sp.toFixed(3));
        el.querySelectorAll('.tno').forEach(n => n.classList.toggle('on', pOverride != null || n.getBoundingClientRect().top < vh * .62));
        break;
      }
      case 'site': {                                    // website builds piece by piece
        const parts = el.querySelectorAll('.bld'), n = parts.length;
        parts.forEach((g, i) => {
          const t = clamp(p * 1.15 * n - i);
          g.setAttribute('opacity', t.toFixed(2));
          g.setAttribute('transform', `translate(0,${((1 - t) * 8).toFixed(1)})`);
        });
        break;
      }
      case 'traffic': {                                 // clicks flow from the ad into the site
        const path = el.querySelector('#tpath');
        el.querySelectorAll('.tdots circle').forEach((d, i) => {
          const t = p * 1.9 - i * 0.14, on = t >= 0 && t <= 1;
          const pt = along(path, clamp(t));
          d.setAttribute('cx', pt.x.toFixed(1)); d.setAttribute('cy', pt.y.toFixed(1)); d.setAttribute('opacity', on ? 1 : 0);
        });
        el.querySelector('.siteglow').setAttribute('opacity', (clamp(p * 1.3 - .25) * .9).toFixed(2));
        break;
      }
      case 'leads': {                                   // phone rings, calls land as booked jobs
        el.querySelectorAll('.rings circle').forEach((c, i) => {
          const ph = (p * 3 + i / 3) % 1;
          c.setAttribute('r', (36 + ph * 34).toFixed(1));
          c.setAttribute('opacity', (p > .03 ? (1 - ph) * .6 : 0).toFixed(2));
        });
        const rows = el.querySelectorAll('.lrow');
        rows.forEach((g, i) => {
          const t = clamp(p * 1.3 * rows.length - i);
          g.setAttribute('opacity', t.toFixed(2));
          g.setAttribute('transform', `translate(${((1 - t) * 24).toFixed(1)},0)`);
        });
        break;
      }
      case 'inbox': {                                   // new inboxes warm up; main domain stays safe
        el.querySelectorAll('.ibox').forEach((g, i) => {
          const t = clamp((p * 1.25 - i * .12) / .75);
          g.querySelector('.wbar').setAttribute('width', (170 * t).toFixed(1));
          const st = g.querySelector('.wstat');
          st.textContent = t >= 1 ? 'Ready ✓' : `Warming up ${Math.round(t * 100)}%`;
          st.setAttribute('fill', t >= 1 ? '#5fe9d2' : '#8aabc4');
        });
        el.querySelector('.shieldok').setAttribute('opacity', clamp(p * 2 - 1).toFixed(2));
        break;
      }
      case 'buyers': {                                  // market filters down to decision-makers who fit
        el.querySelectorAll('.fchip').forEach((g, i) => {
          const on = p > .12 + i * .13;
          g.querySelector('rect').setAttribute('fill', on ? '#0f4a56' : '#16324b');
          g.querySelector('text').setAttribute('fill', on ? '#5fe9d2' : '#8aabc4');
        });
        const f = clamp((p - .15) / .6);
        el.querySelectorAll('.people circle').forEach(c => {
          if (c.dataset.fit){ c.setAttribute('fill', f > .5 ? '#5fe9d2' : '#22496a'); c.setAttribute('r', (9 + f * 3).toFixed(1)); c.setAttribute('opacity', 1); }
          else { c.setAttribute('fill', '#22496a'); c.setAttribute('r', 9); c.setAttribute('opacity', (1 - f * .75).toFixed(2)); }
        });
        el.querySelector('.bcount').textContent = f <= 0 ? 'Your whole market' : f < 1 ? 'Filtering your market…' : 'Named, verified decision-makers who fit';
        break;
      }
      case 'send': {                                    // emails go out, replies come back, a meeting lands
        el.querySelector('.sendcount').textContent = Math.round(clamp(p * 1.15) * 360);
        const paths = [el.querySelector('#sp1'), el.querySelector('#sp2'), el.querySelector('#sp3')];
        el.querySelectorAll('.envs > g').forEach((g, i) => {
          const t = p * 1.7 - i * .12;
          place(g, along(paths[i % 3], clamp(t)), t >= 0 && t <= 1);
        });
        el.querySelectorAll('.replies > g').forEach((g, i) => {
          const t = (p - .55) / .3 - i * .15;
          place(g, along(paths[i ? 2 : 0], 1 - clamp(t)), t >= 0 && t <= 1);
        });
        const m = clamp((p - .8) / .15);
        const mtg = el.querySelector('.mtg');
        mtg.setAttribute('opacity', m.toFixed(2));
        mtg.setAttribute('transform', `translate(0,${((1 - m) * 10).toFixed(1)})`);
        break;
      }
      case 'cal': {                                     // calendar fills
        const booked = Math.round(p * 25);
        el.querySelectorAll('#calcells rect').forEach((c, i) => {
          const isBooked = ((i*7) % 35 + Math.floor(i/5)) % 35 < booked || i < booked;
          c.setAttribute('fill', isBooked ? '#5fe9d2' : '#16324b');
          c.setAttribute('opacity', isBooked ? 1 : .55);
        });
        break;
      }
    }
  });
}
if (!reduce){
  const onScroll = () => { if (!ticking){ ticking = true; requestAnimationFrame(() => frame()); } };
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll, {passive:true});
  frame();
} else {
  frame(1);                                             // static end state
}
})();
