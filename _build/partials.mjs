// Shared page chrome: header, mobile menu, floating WhatsApp, sticky CTA, footer, audit form.
// build.mjs injects these into every lw.css page, so nav/footer changes happen HERE only.
import { NICHES } from './niches.mjs';

const b2c = NICHES.filter(n => n.market === 'b2c');
const b2b = NICHES.filter(n => n.market === 'b2b');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const WA_ICON = '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35zM12 2A10 10 0 0 0 2 12a9.9 9.9 0 0 0 1.34 4.98L2 22l5.16-1.32A10 10 0 1 0 12 2z"/></svg>';
export const ARROW = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
export { WA_ICON, esc };

/* ── header + mobile menu ── */
export function header({ hasForm }) {
  const cta = hasForm ? '#quote' : '/audit#quote';
  return `<header id="hdr">
  <div class="wrap nav">
    <a href="/" class="logo"><span class="mark" aria-hidden="true">L</span> Lumework</a>
    <nav class="navlinks" aria-label="Main">
      <a href="/#local">Local businesses</a>
      <a href="/#b2b">B2B</a>
      <a href="/#industries">Industries</a>
      <a href="/#math">Calculator</a>
      <a href="/guides">Guides</a>
      <a href="/audit">Free audit</a>
    </nav>
    <a href="${cta}" class="btn btn-glow btn-sm">Get your free audit</a>
    <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mobmenu">☰</button>
  </div>
</header>
<div id="mobmenu">
  <a href="/">Home</a>
  <a href="/#local">For local businesses</a>
  <a href="/#b2b">For B2B companies</a>
  <a href="/#industries">Industries</a>
  <a href="/#math">Calculator</a>
  <a href="/guides">Guides</a>
  <a href="${cta}">Get your free audit</a>
</div>`;
}

/* ── floating WhatsApp + mobile sticky bar ── */
export function floaters({ hasForm }) {
  const cta = hasForm ? '#quote' : '/audit#quote';
  return `<a id="wafloat" href="#" data-wa="" aria-label="Chat with us on WhatsApp">
  ${WA_ICON.replace('width="19" height="19"', 'width="30" height="30"')}
</a>
<div id="stickycta">
  <a href="${cta}" class="btn btn-glow">Free audit</a>
  <a href="#" data-wa="" class="btn btn-wa">WhatsApp</a>
</div>`;
}

/* ── footer ── */
export function footer() {
  const links = list => list.map(n => `<a href="/for/${n.slug}">${esc(n.name)}</a>`).join('');
  return `<footer>
  <div class="wrap">
    <div class="fgrid">
      <div>
        <a href="/" class="logo"><span class="mark" aria-hidden="true">L</span> Lumework</a>
        <p class="sm">Lead generation for US businesses. More calls for local service companies, more sales meetings for B2B.</p>
        <address>
          Lumework · Pieter de Bruyn<br>
          Mailing address: 18484 Preston Rd, Ste 102 #661, Dallas, TX 75252<br>
          <a href="mailto:pieter@trylumework.com">pieter@trylumework.com</a><br>
          Mon–Fri · 8:00–16:00 Central
        </address>
      </div>
      <nav class="fnav" aria-label="Local businesses"><b>Local businesses</b>${links(b2c)}</nav>
      <nav class="fnav" aria-label="B2B companies"><b>B2B companies</b>${links(b2b)}</nav>
      <nav class="fnav" aria-label="Guides"><b>Guides</b>
        <a href="/guides">All guides</a><a href="/lsa-migration">LSA → Google Ads migration</a><a href="/google-guaranteed">Google Guaranteed → Verified</a><a href="/ai-receptionist">AI receptionist</a>
      </nav>
      <nav class="fnav" aria-label="Company"><b>Company</b>
        <a href="/#local">How it works</a><a href="/#math">Calculator</a><a href="/audit">Free audit</a><a href="/#faq">FAQ</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms</a>
      </nav>
    </div>
    <div class="fbot">
      <span>© 2026 Lumework. All rights reserved.</span>
      <span>Sources: <sup>1</sup> LocaliQ Home Services Search Advertising Benchmarks (2025, 3,211 campaigns) · <sup>2</sup> Angi cost data via This Old House (Mar 2026) · <sup>3</sup> Harvard Business Review, "The Short Life of Online Sales Leads" (2011). Industry figures on each page are cited beside them. Benchmarks, not a guarantee of individual results.</span>
    </div>
  </div>
</footer>`;
}

/* ── audit request form ──
   Unset niche  → 3 steps: who you sell to + industry · branch questions · contact.
   Niche preset → 2 steps: that niche's branch questions · contact. */
const opt = v => `<option>${esc(v)}</option>`;
const field = (id, label, inner, { req = true, err = 'Please choose one.', branch = '' } = {}) =>
  `<div class="field"${branch ? ` data-branch="${branch}"` : ''}>
          <label for="${id}">${label}${req ? ' <span class="req">*</span>' : ''}</label>
          ${inner}${req ? `\n          <span class="err">${err}</span>` : ''}
        </div>`;
const select = (id, name, options, req = true, placeholder = 'Select one…') =>
  `<select id="${id}" name="${name}"${req ? ' required' : ''}>${placeholder ? `<option value="">${placeholder}</option>` : ''}${options.map(opt).join('')}</select>`;

function b2cQuestions(branch) {
  const b = branch ? 'b2c' : '';
  return [
    field('f-channels', 'Where your leads come from now', select('f-channels', 'lead_sources', ['Google Local Services Ads', 'Google Search Ads', 'Both Local Services and Search', 'Facebook / Meta ads', 'Lead sites (Angi, Thumbtack…)', 'Word of mouth only', 'Nothing right now']), { branch: b }),
    field('f-spend', 'Monthly ad spend', select('f-spend', 'ad_spend', ['Not sure', 'Under $1,000', '$1,000 – $3,000', '$3,000 – $6,000', '$6,000 – $12,000', 'Over $12,000'], false, ''), { req: false, branch: b }),
    `<div class="field"${b ? ' data-branch="b2c"' : ''}>
          <label>Do you have the Google Verified badge (Local Services)? <span class="req">*</span></label>
          <div class="opts">
            <label class="opt"><input type="radio" name="google_verified" value="Yes" required><span>Yes</span></label>
            <label class="opt"><input type="radio" name="google_verified" value="No"><span>No</span></label>
            <label class="opt"><input type="radio" name="google_verified" value="Not sure"><span>Not sure</span></label>
            <label class="opt"><input type="radio" name="google_verified" value="Applied, waiting"><span>Applied, waiting</span></label>
          </div>
          <span class="err">Please pick one.</span>
        </div>`,
    field('f-capacity', 'New jobs your team can take per week', select('f-capacity', 'capacity', ['Fewer than 5', '5 – 10', '10 – 20', 'More than 20']), { branch: b }),
  ].join('\n        ');
}
function b2bQuestions(branch) {
  const b = branch ? 'b2b' : '';
  return [
    field('f-source', 'How most new clients find you today', select('f-source', 'client_source', ['Referrals', 'Networking / events', 'Our own sales team', 'Ads', 'Directories / marketplaces', 'Nothing consistent']), { branch: b }),
    field('f-value', 'Average first-year value of a new client', select('f-value', 'client_value', ['Under $5,000', '$5,000 – $15,000', '$15,000 – $50,000', '$50,000 – $150,000', 'Over $150,000']), { branch: b }),
    field('f-ideal', 'Your ideal client, in a sentence', `<input type="text" id="f-ideal" name="ideal_client" placeholder="e.g. Office buildings over 20,000 sq ft in Dallas">`, { req: false, branch: b }),
    field('f-take', 'New clients you could take on per month', select('f-take', 'new_client_capacity', ['1 – 2', '3 – 5', '6 – 10', 'More than 10']), { branch: b }),
  ].join('\n        ');
}

export function auditForm({ niche } = {}) {
  const contact = `<div class="qstep" data-step="LAST">
        <h3>Where do we send it?</h3>
        <p>No call required. We send the audit in writing.</p>
        ${field('name', 'Your name', '<input type="text" id="name" name="name" autocomplete="name" placeholder="Jane Doe" required>', { err: 'Please tell us your name.' })}
        ${field('company', 'Company', '<input type="text" id="company" name="company" autocomplete="organization" placeholder="Doe &amp; Co." required>', { err: 'Please add your company name.' })}
        ${field('email', 'Email', '<input type="email" id="email" name="email" autocomplete="email" placeholder="jane@doeco.com" required>', { err: 'Please enter a valid email address.' })}
        ${field('website', 'Your website', '<input type="text" id="website" name="website" autocomplete="url" placeholder="doeco.com">', { req: false })}
        <!-- honeypot · spam protection -->
        <div class="hp" aria-hidden="true"><label for="company_url">Leave this blank</label><input type="text" id="company_url" name="company_url" tabindex="-1" autocomplete="off"></div>
        <div class="qnav">
          <button type="button" class="btn btn-ghost" data-prev>← Back</button>
          <button type="submit" class="btn btn-glow" id="qsubmit">Send my free audit</button>
        </div>
        <p class="micro" style="margin-top:16px">We'll only use this to send your audit. See our <a href="/privacy" style="color:var(--ice)">privacy policy</a>.</p>
      </div>`;
  const location = field('f-location', 'Where you work', '<input type="text" id="f-location" name="location" autocomplete="address-level2" placeholder="City, state" required>', { err: 'Please add your city and state.' });
  const next = '<div class="qnav"><button type="button" class="btn btn-glow" data-next>Continue →</button></div>';
  const backNext = `<div class="qnav">
          <button type="button" class="btn btn-ghost" data-prev>← Back</button>
          <button type="button" class="btn btn-glow" data-next>Continue →</button>
        </div>`;

  let steps;
  if (niche) {
    const qs = niche.market === 'b2c' ? b2cQuestions(false) : b2bQuestions(false);
    steps = [`<div class="qstep active" data-step="1">
        <input type="hidden" name="market" value="${niche.market}">
        <input type="hidden" name="industry" value="${esc(niche.name)}">
        <h3>Tell us about your ${esc(niche.noun)} business</h3>
        <p>Rough is fine — we'll verify it in the audit.</p>
        ${location}
        ${qs}
        ${next}
      </div>`, contact];
  } else {
    steps = [`<div class="qstep active" data-step="1">
        <h3>Who do you sell to?</h3>
        <p>So we audit the right thing.</p>
        <div class="field">
          <label>Your customers are mostly… <span class="req">*</span></label>
          <div class="opts">
            <label class="opt"><input type="radio" name="market" value="b2c" required><span>Homeowners &amp; consumers</span></label>
            <label class="opt"><input type="radio" name="market" value="b2b"><span>Other businesses</span></label>
          </div>
          <span class="err">Please pick one.</span>
        </div>
        ${field('f-ind-c', 'Your industry', select('f-ind-c', 'industry', [...b2c.map(n => n.name), 'Other home service']), { branch: 'b2c', err: 'Please choose your industry.' })}
        ${field('f-ind-b', 'Your industry', select('f-ind-b', 'industry', [...b2b.map(n => n.name), 'Other B2B service']), { branch: 'b2b', err: 'Please choose your industry.' })}
        ${location}
        ${next}
      </div>`, `<div class="qstep" data-step="2">
        <h3>What's working now?</h3>
        <p>Rough is fine — we'll verify it in the audit.</p>
        ${b2cQuestions(true)}
        ${b2bQuestions(true)}
        ${backNext}
      </div>`, contact];
  }
  const n = steps.length;
  const bars = Array.from({ length: n }, (_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('');
  return `<form class="qform" id="qform" novalidate>
      <div class="qbar" aria-hidden="true">${bars}</div>
      <p class="sr" role="status" id="qstatus"></p>
      ${steps.join('\n\n      ').replace('data-step="LAST"', `data-step="${n}"`)}
    </form>`;
}
