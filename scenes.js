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
const mk = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const bez = (a, c, b, t) => [                            // point on a quadratic curve
  (1-t)*(1-t)*a[0] + 2*(1-t)*t*c[0] + t*t*b[0],
  (1-t)*(1-t)*a[1] + 2*(1-t)*t*c[1] + t*t*b[1]];
const at = (g, pt, s = 1) => g.setAttribute('transform', `translate(${pt[0].toFixed(1)},${pt[1].toFixed(1)}) scale(${s.toFixed(2)})`);

const waveG = document.querySelector('[data-svg="wave"] #wavebars');
if (waveG) for (let i=0;i<46;i++) mk('rect', { x:i*10, width:5, rx:2.5 }, waveG);
const calG = document.querySelector('[data-svg="cal"] #calcells');
if (calG) for (let i=0;i<35;i++) mk('rect', { x:(i%14)*40, y:Math.floor(i/14)*40, width:32, height:32, rx:9 }, calG);

/* ── "How it works" lane illustrations ──
   pull: homeowners already searching drift in to your business (B2C)
   push: emails go out to businesses, a few replies come back (B2B)   */
const TXT = { 'font-family':'Bricolage Grotesque,sans-serif', 'font-weight':700 };
function buildPull(svg){
  const N = [412, 66], S = [[34,30],[62,108],[128,58],[190,22],[226,112],[272,70]];
  const s = { people: [], curves: [] };
  S.forEach((a, i) => {
    const b = [364, 56 + (i % 3) * 10], c = [(a[0] + b[0]) / 2, a[1]];
    mk('path', { d:`M${a} Q${c} ${b}`, fill:'none', stroke:'rgba(143,208,255,.14)', 'stroke-width':1.5, 'stroke-dasharray':'3 5' }, svg);
    const g = mk('g', {}, svg);
    mk('circle', { r:11, fill:'#8fd0ff', opacity:.12 }, g);
    mk('circle', { r:5, fill:'#8fd0ff' }, g);
    s.people.push(g); s.curves.push([a, c, b]);
  });
  s.node = mk('rect', { x:364, y:38, width:96, height:56, rx:16, fill:'#16324b', stroke:'#8fd0ff', 'stroke-opacity':.35, 'stroke-width':1.5 }, svg);
  const ph = mk('g', { transform:'translate(398 52) scale(1.15)', fill:'none', stroke:'#5fe9d2', 'stroke-width':2, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, svg);
  mk('path', { d:'M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z' }, ph);
  mk('text', { ...TXT, x:N[0], y:114, 'text-anchor':'middle', 'font-size':11, fill:'#8aabc4' }, svg).textContent = 'Your business';
  s.badge = mk('g', { opacity:0 }, svg);
  mk('rect', { x:366, y:10, width:92, height:20, rx:10, fill:'#8fd0ff' }, s.badge);
  s.badgeT = mk('text', { ...TXT, x:N[0], y:24, 'text-anchor':'middle', 'font-size':10, 'font-weight':800, fill:'#04263f' }, s.badge);
  mk('text', { ...TXT, x:18, y:132, 'font-size':10, 'font-weight':800, 'letter-spacing':1.6, fill:'#8fd0ff', opacity:.8 }, svg).textContent = 'THEY COME TO YOU';
  svg._s = s;
}
function drawPull(svg, p){
  const s = svg._s; let n = 0;
  s.people.forEach((g, i) => {
    const t = clamp(p * 1.5 - i * .1);
    if (t >= 1){ g.setAttribute('opacity', 0); n++; return; }
    at(g, bez(...s.curves[i], t), 1 - t * .35);
    g.setAttribute('opacity', .95);
  });
  s.node.setAttribute('stroke-opacity', (.35 + n * .11).toFixed(2));
  s.badge.setAttribute('opacity', n ? 1 : 0);
  s.badgeT.textContent = `${n} new call${n === 1 ? '' : 's'}`;
}
function buildPush(svg){
  const A = [116, 66], T = [[330,26],[402,38],[452,80],[392,110],[316,112]], REPLY = [1, 3];
  const s = { env: [], curves: [], tiles: [], reps: [], REPLY };
  T.forEach((b, i) => {
    const c = [(A[0] + b[0]) / 2, b[1] < A[1] ? b[1] - 22 : b[1] + 22];
    mk('path', { d:`M${A} Q${c} ${b}`, fill:'none', stroke:'rgba(95,233,210,.14)', 'stroke-width':1.5, 'stroke-dasharray':'3 5' }, svg);
    s.curves.push([A, c, b]);
    const tile = mk('rect', { x:b[0]-13, y:b[1]-13, width:26, height:26, rx:8, fill:'#16324b', stroke:'#5fe9d2', 'stroke-opacity':.3, 'stroke-width':1.5 }, svg);
    mk('circle', { cx:b[0], cy:b[1]-3, r:3.2, fill:'#8aabc4' }, svg);
    mk('path', { d:`M${b[0]-6},${b[1]+7} a6,5 0 0 1 12,0`, fill:'#8aabc4' }, svg);
    s.tiles.push(tile);
  });
  T.forEach(() => {
    const g = mk('g', { opacity:0 }, svg);
    mk('rect', { x:-7, y:-5, width:14, height:10, rx:2, fill:'#8fd0ff' }, g);
    mk('path', { d:'M-7,-5 L0,1 L7,-5', fill:'none', stroke:'#04263f', 'stroke-width':1.3 }, g);
    s.env.push(g);
  });
  REPLY.forEach(() => s.reps.push(mk('circle', { r:5, fill:'#5fe9d2', opacity:0 }, svg)));
  s.node = mk('rect', { x:20, y:38, width:96, height:56, rx:16, fill:'#16324b', stroke:'#5fe9d2', 'stroke-opacity':.35, 'stroke-width':1.5 }, svg);
  const bl = mk('g', { transform:'translate(54 52) scale(1.15)', fill:'none', stroke:'#8fd0ff', 'stroke-width':2, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, svg);
  mk('path', { d:'M4 21V5l8-2v18M12 8l8 2v11M3 21h18M8 8v.01M8 12v.01M8 16v.01M16 13v.01M16 17v.01' }, bl);
  mk('text', { ...TXT, x:68, y:114, 'text-anchor':'middle', 'font-size':11, fill:'#8aabc4' }, svg).textContent = 'Your business';
  s.badge = mk('g', { opacity:0 }, svg);
  mk('rect', { x:14, y:10, width:108, height:20, rx:10, fill:'#5fe9d2' }, s.badge);
  s.badgeT = mk('text', { ...TXT, x:68, y:24, 'text-anchor':'middle', 'font-size':10, 'font-weight':800, fill:'#01312a' }, s.badge);
  mk('text', { ...TXT, x:214, y:132, 'text-anchor':'middle', 'font-size':10, 'font-weight':800, 'letter-spacing':1.6, fill:'#5fe9d2', opacity:.8 }, svg).textContent = 'WE GO TO THEM';
  svg._s = s;
}
function drawPush(svg, p){
  const s = svg._s; let m = 0;
  s.env.forEach((g, i) => {
    const t = clamp(p * 1.45 - i * .09);
    at(g, bez(...s.curves[i], t));
    g.setAttribute('opacity', t > 0 && t < 1 ? 1 : 0);
    s.tiles[i].setAttribute('stroke-opacity', t >= 1 ? .9 : .3);
  });
  s.REPLY.forEach((ti, k) => {
    const t = clamp((p - .6) / .26 - k * .14);
    at(s.reps[k], bez(...s.curves[ti], 1 - t));
    s.reps[k].setAttribute('opacity', t > 0 && t < 1 ? 1 : 0);
    s.tiles[ti].setAttribute('fill', t > 0 ? '#0f4a56' : '#16324b');
    if (t >= 1) m++;
  });
  s.node.setAttribute('stroke-opacity', (.35 + m * .3).toFixed(2));
  s.badge.setAttribute('opacity', m ? 1 : 0);
  s.badgeT.textContent = `${m} meeting${m === 1 ? '' : 's'} booked`;
}
document.querySelectorAll('.lane-art').forEach(svg => (svg.dataset.kind === 'push' ? buildPush : buildPull)(svg));

const scenes = [...document.querySelectorAll('[data-svg]')];
if (!scenes.length) return;
let ticking = false;

function frame(pOverride){
  ticking = false;
  scenes.forEach(el => {
    const p = pOverride ?? prog(el);
    switch (el.dataset.svg){
      case 'lane': {                                    // steps light up in order, line fills, art plays
        const vh = innerHeight, flow = el.querySelector('.flow'), r = flow.getBoundingClientRect();
        const line = vh * .72;
        const fp = pOverride ?? clamp((line - r.top - 24) / Math.max(1, r.height - 48));
        flow.style.setProperty('--p', fp.toFixed(3));
        flow.querySelectorAll('li').forEach(li => li.classList.toggle('on', pOverride != null || li.getBoundingClientRect().top + 24 <= line));
        el.classList.toggle('done', fp >= 1);
        const art = el.querySelector('.lane-art');
        const ap = pOverride ?? prog(art, .95, .32);
        (art.dataset.kind === 'push' ? drawPush : drawPull)(art, ap);
        break;
      }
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
