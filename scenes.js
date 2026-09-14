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
