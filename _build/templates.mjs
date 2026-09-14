// Niche landing page templates. Chrome (header/footer/form) is injected by build.mjs afterwards.
import { NICHES, SAFE_FAQ } from './niches.mjs';
import { ARROW, esc } from './partials.mjs';

const SITE = 'https://www.lumework.studio';

function head(n) {
  const url = `${SITE}/for/${n.slug}`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', '@id': `${url}#service`, name: n.serviceName, serviceType: n.serviceName, url,
        description: n.desc, provider: { '@id': `${SITE}/#org` }, areaServed: { '@type': 'Country', name: 'United States' },
        audience: { '@type': 'BusinessAudience', name: n.name } },
      { '@type': 'WebPage', '@id': `${url}#page`, url, name: n.title, isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${url}#service` } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: n.name, item: url } ] },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: n.faq.map(([q, a]) =>
        ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) },
    ],
  };
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(n.title)}</title>
<meta name="description" content="${esc(n.desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#061420">
<meta name="author" content="Lumework">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lumework">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(n.ogTitle)}">
<meta property="og:description" content="${esc(n.desc)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(n.ogTitle)}">
<meta name="twitter:description" content="${esc(n.desc)}">
<meta name="twitter:image" content="${SITE}/og-image.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap" rel="stylesheet">
<script type="application/ld+json">
${JSON.stringify(schema, null, 1)}
</script>
<link rel="stylesheet" href="/lw.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header id="hdr"></header>
<div id="mobmenu"></div>
<main id="main">`;
}

const tail = `</main>
<a id="wafloat" href="#" data-wa=""></a>
<div id="stickycta"></div>
<footer></footer>
<script src="/niches.js" defer></script>
<script src="/site.js" defer></script>
<script src="/scenes.js" defer></script>
</body>
</html>
`;

const heroCard = n => n.market === 'b2c' ? `
      <div class="door herocard" data-anim="rise">
        <span class="door-k">Your ${esc(n.noun)} lead system</span>
        <div class="flow-h" style="margin:6px 0 20px">
          <span class="pill pill-sm p1">Search</span><span class="arrow-h" aria-hidden="true">→</span>
          <span class="pill pill-sm p3">Verified</span><span class="arrow-h" aria-hidden="true">→</span>
          <span class="pill pill-sm p4">Answered</span><span class="arrow-h" aria-hidden="true">→</span>
          <span class="pill pill-sm p5">Booked</span>
        </div>
        <div class="chat" style="margin-top:0">
          <div class="msg them">"${esc(n.chat.lines[0][1])}"</div>
          <div class="msg ai">${esc(n.chat.lines[1][1])}</div>
        </div>
        <div class="booked"><span aria-hidden="true">📅</span> ${esc(n.chat.booked)}</div>
        <p class="micro" style="margin-top:14px">Illustration · ${esc(n.chat.time)} call answered by the AI receptionist</p>
      </div>` : `
      <div class="door door-b2b herocard" data-anim="rise">
        <span class="door-k">Who we'll find for you</span>
        <span class="door-chips" style="padding:0;margin:8px 0 22px">${n.buyers.map(([t]) => `<i>${t}</i>`).join('')}</span>
        <ul class="door-list">
          <li>Verified decision-makers, by name</li>
          <li>180–360 personalised emails a day</li>
          <li>Sent from separate domains — your main email stays safe</li>
        </ul>
        <div class="booked" style="color:var(--mint-2);background:rgba(56,224,200,.1);box-shadow:0 0 0 1px rgba(56,224,200,.28) inset"><span aria-hidden="true">⏱</span> Week 3: first emails · Week 4+: prospects land</div>
      </div>`;

const hero = n => `
<section class="pagehero nichehero">
  <div class="wrap">
    <div class="nh-grid">
      <div>
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/#industries">Industries</a> / ${esc(n.name)}</nav>
        <span class="eyebrow"><i></i> ${esc(n.eyebrow)}</span>
        <h1>${n.h1}</h1>
        <p class="sub">${n.sub}</p>
        <div class="cta-row" style="margin-top:30px">
          <a href="#quote" class="btn btn-glow">Get your free audit ${ARROW}</a>
          <a href="#how" class="btn btn-ghost">How it works</a>
        </div>
        <div class="trust" style="margin-top:34px">
          ${n.stats.map(([b, t]) => `<div><b>${b}</b>${t}</div>`).join('\n          ')}
        </div>
      </div>${heroCard(n)}
    </div>
  </div>
</section>`;

const pains = (n, eyebrow, h2) => `
<section class="nsec" id="why">
  <div class="wrap">
    <div class="g2">
      <div class="sec-head" data-anim="fade" style="margin-bottom:0">
        <span class="eyebrow warn">${eyebrow}</span>
        <h2>${h2}</h2>
        <p>${n.moment}</p>
      </div>
      <div class="gaplist">
        ${n.pains.map(([t, d], i) => `<div class="gapitem" data-anim="rise" style="--d:${i * 90}ms"><div class="k k-no" aria-hidden="true">✕</div><div><b>${t}</b><span>${d}</span></div></div>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>`;

const steps = (list, head) => `
<section id="how">
  <div class="wrap">
    <div class="sec-head center" data-anim="fade">
      <span class="eyebrow">How it works</span>
      <h2>${head}</h2>
    </div>
    <div class="steps">
      ${list.map(([t, d], i) => `<div class="step" data-anim="rise" style="--d:${i * 110}ms"><div class="stepno n${i + 1}">0${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>`;

const calc = n => `
<section id="math">
  <div class="wrap">
    <div class="sec-head" data-anim="fade">
      <span class="eyebrow">Run your numbers</span>
      <h2>${n.calcHead}</h2>
      <p>${n.calcSub}</p>
    </div>
    <div data-calc data-niche="${n.slug}"></div>
  </div>
</section>`;

const quote = n => `
<section id="quote">
  <div class="wrap">
    <div class="sec-head center" data-anim="fade">
      <span class="eyebrow">Free · no call required</span>
      <h2>Get your free ${esc(n.noun)} audit.</h2>
      <p>${n.auditLine} In writing, within 24 hours on a working day.</p>
    </div>
    <form class="qform" id="qform" novalidate></form>
    <div class="cta-row center" style="margin-top:26px">
      <a data-cal hidden class="btn btn-ghost">Rather talk? Book 15 minutes</a>
      <a class="btn btn-wa" href="#" data-wa="Hi Pieter - I'd like the free audit for my ${esc(n.noun)} business.">Rather WhatsApp us</a>
    </div>
  </div>
</section>`;

const faq = n => `
<section id="faq">
  <div class="wrap">
    <div class="sec-head center" data-anim="fade">
      <span class="eyebrow">Straight answers</span>
      <h2>${esc(n.name)}: the questions<br>we always get.</h2>
    </div>
    <div class="qs">
      ${n.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)} <span class="pm" aria-hidden="true">+</span></summary><div class="a">${a}</div></details>`).join('\n      ')}
    </div>
  </div>
</section>`;

const related = n => {
  const same = NICHES.filter(x => x.market === n.market && x.slug !== n.slug);
  return `
<section id="related" style="padding-top:0">
  <div class="wrap">
    <h2 class="relhead">Other ${n.market === 'b2c' ? 'local businesses' : 'B2B industries'} we work with</h2>
    <div class="related">${same.map(x => `<a href="/for/${x.slug}">${esc(x.name)}<span>${esc(x.card)}</span></a>`).join('')}<a href="/audit">Free audit<span>Your numbers checked, in writing within 24 hours.</span></a></div>
  </div>
</section>`;
};

/* ═══ B2C · local service business ═══ */
export function b2cPage(n) {
  const chat = n.chat.lines.map(([w, t]) => `<div class="msg ${w === 'c' ? 'them' : 'ai'}">${esc(w === 'c' ? `"${t}"` : t)}</div>`).join('\n          ');
  return head(n) + hero(n) + pains(n, 'Why the phone rings', n.painHead) + steps(n.steps, n.stepsHead) + `
<section id="ai">
  <div class="wrap">
    <div class="grid">
      <div class="stack">
        <span class="eyebrow mint"><i></i> AI receptionist</span>
        <h2 style="font-size:clamp(30px,4vw,52px)">Every ${esc(n.noun)} call answered.<br><span class="bold">Day or night.</span></h2>
        <p class="sub">${n.aiSub}</p>
        <div class="ailist">
          <div class="aiitem" data-anim="rise"><div class="tick" aria-hidden="true">✓</div><div><b>Answers 24/7, in seconds</b><span>${n.aiWhen}</span></div></div>
          <div class="aiitem" data-anim="rise" style="--d:80ms"><div class="tick" aria-hidden="true">✓</div><div><b>Qualifies before it books</b><span>${n.qualify}</span></div></div>
          <div class="aiitem" data-anim="rise" style="--d:160ms"><div class="tick" aria-hidden="true">✓</div><div><b>Books into YOUR system</b><span>Straight into the calendar and CRM you already use, in your format.</span></div></div>
        </div>
      </div>
      <div class="callbox" data-anim="rise">
        <div class="callhead">
          <div class="ring" aria-hidden="true">☎</div>
          <div><b>Incoming call · ${esc(n.chat.time)}</b><span>Answered in 2 seconds · illustration</span></div>
        </div>
        <div class="chat">
          ${chat}
        </div>
        <div class="booked"><span aria-hidden="true">📅</span> ${esc(n.chat.booked)}</div>
      </div>
    </div>
  </div>
</section>

<section id="migrate">
  <div class="wrap">
    <div class="warnbox" data-anim="rise">
      <span class="eyebrow warn">${esc(n.lsa.tag)}</span>
      <h2 style="font-size:clamp(28px,3.4vw,44px);margin:18px 0 14px;color:#fff">${n.lsa.head}</h2>
      <p class="sub" style="max-width:70ch">${n.lsa.body}</p>
      <div class="cta-row" style="margin-top:26px">
        <a href="#quote" class="btn btn-accent">Check my migration exposure ${ARROW}</a>
        <a href="/lsa-migration" class="btn btn-ghost">Read the migration guide</a>
      </div>
    </div>
  </div>
</section>` + calc(n) + `
<section id="guarantee" style="padding-top:0">
  <div class="wrap">
    <div class="gbox" data-anim="rise">
      <span class="eyebrow mint"><i></i> The guarantee</span>
      <h2>25 qualified leads in 90 days — or you don't pay the management fee.</h2>
      <p class="fine">Tied to an agreed monthly ad budget, because lead volume is a function of spend. We size that budget up front so 25 leads fits comfortably inside 90 days at typical ${esc(n.noun)} cost per lead.</p>
    </div>
  </div>
</section>` + quote(n) + faq(n) + related(n) + tail;
}

/* ═══ B2B · lead generation ═══ */
export function b2bPage(n) {
  n = { ...n, faq: [...n.faq, SAFE_FAQ] };                // every B2B page answers the domain-safety fear
  return head(n) + hero(n) + `
<section class="nsec" id="buyers">
  <div class="wrap">
    <div class="sec-head center" data-anim="fade">
      <span class="eyebrow mint"><i></i> Who we find for you</span>
      <h2>${n.buyersHead}</h2>
      <p>${n.buyersSub}</p>
    </div>
    <div class="buyers">
      ${n.buyers.map(([t, d], i) => `<div class="buyer" data-anim="rise" style="--d:${i * 70}ms"><b>${t}</b><span>${d}</span></div>`).join('\n      ')}
    </div>
  </div>
</section>` + pains(n, 'The problem', n.painHead) + steps(n.steps, n.stepsHead) + `
<section id="setup" style="padding-top:0">
  <div class="wrap">
    <div class="b2bgrid">
      <div class="timeline" data-anim="rise">
        <h3>Quick to set up</h3>
        <ol>
          <li><b>Week 1</b><span>A 30-minute kickoff call. We agree exactly who your ideal ${esc(n.clientWord)} is, register your sending domains and start building your list.</span></li>
          <li><b>Weeks 1–3</b><span>Your new inboxes warm up so emails land in the inbox, not spam. Nothing for you to install or learn.</span></li>
          <li><b>Week 3</b><span>Your first emails go out — 180 to 360 every working day.</span></li>
          <li><b>Week 4 onward</b><span>Replies come in. We sort them and hand you the interested prospects.</span></li>
        </ol>
        <p class="micro">Typical timeline. Your market and offer set the pace.</p>
      </div>
      <div class="nolist" data-anim="rise" style="--d:120ms">
        <h3>What you don't have to do</h3>
        <div class="gapitem"><div class="k k-yes" aria-hidden="true">✓</div><div><b>No hiring a sales rep</b><span>No salary, no ramp-up, no months of training.</span></div></div>
        <div class="gapitem"><div class="k k-yes" aria-hidden="true">✓</div><div><b>No buying lists</b><span>We find and check every contact ourselves.</span></div></div>
        <div class="gapitem"><div class="k k-yes" aria-hidden="true">✓</div><div><b>No risk to your main email</b><span>Everything is sent from separate domains we set up and warm up for you.</span></div></div>
        <div class="gapitem"><div class="k k-yes" aria-hidden="true">✓</div><div><b>No writing emails</b><span>We write them, you approve the message once.</span></div></div>
      </div>
    </div>
  </div>
</section>` + calc(n) + `
<section id="founding" style="padding-top:0">
  <div class="wrap">
    <div class="gbox" data-anim="rise">
      <span class="eyebrow mint"><i></i> Founding clients</span>
      <h2>We're taking on a small number of founding ${esc(n.noun)} clients.</h2>
      <p>Founding clients get founding terms and a direct line to the founder. Ask about it in your audit.</p>
      <div class="cta-row" style="justify-content:center;margin-top:28px"><a href="#quote" class="btn btn-glow">Get your free audit ${ARROW}</a></div>
    </div>
  </div>
</section>` + quote(n) + faq(n) + related(n) + tail;
}
