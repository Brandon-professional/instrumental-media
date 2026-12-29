const $ = s => document.querySelector(s);
const app = $('#app'), nav = $('#nav'), menu = $('#menu');
const money = n => '$' + n.toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st = { who: 'agents', tier: { agents: 'twice', builders: 'twice', creators: 'videos' }, flex: false, mix: {}, ans: {}, loc: '', brief: '', name: '', email: '', phone: '', note: '' };
const plan = () => {
  const p = IM_PLANS[st.who], id = st.tier[st.who];
  const t = id === 'custom' && st.mix[st.who] ? customPlan(st.who, st.mix[st.who]) : p.tiers.find(t => t.id === id) || p.tiers[1];
  // st.flex: month to month, with the smaller discount.
  const price = planPrice(t.single, st.flex);
  return [p, { ...t, price, saves: t.single - price }];
};
// The survey address for the current plan, keeping answers already given for this audience.
const pct = flex => Math.round((flex ? OFF.month : OFF.three) * 100) + '% off';
const term = () => st.flex ? 'Month to month' : '3-month minimum';
const planId = () => { const t = plan()[1]; return `plan/${st.who}/${t.custom ? 'custom-' + IM_ITEMS.map(i => t.mix[i.id]).join('-') : t.id}${st.flex ? '-flex' : ''}`; };
const surveyHref = () => esc(IM_FLOWS.buildHash(planId(), 1, st.ans[st.who] || {}));
const opened = new Set();
// Reads the plan out of the address and registers its questions with the flow engine.
function openPlan() {
  const m = location.hash.match(/^#\/plan\/(agents|builders|creators)\/(custom-(\d+)-(\d+)-(\d+)-(\d+)|[a-z]+)(-flex)?(?=[/?]|$)/);
  if (!m) return false;
  const p = IM_PLANS[m[1]];
  if (m[3]) {
    const mix = {}; IM_ITEMS.forEach((i, k) => mix[i.id] = Math.min(i.max, +m[k + 3]));
    const t = customPlan(m[1], mix); if (t.empty || t.call) return false;
    st.mix[m[1]] = mix; st.tier[m[1]] = 'custom';
  } else if (p.tiers.some(t => t.id === m[2])) st.tier[m[1]] = m[2]; else return false;
  st.who = m[1]; st.flex = !!m[7];
  const id = planId(), t = plan()[1];
  IM_DATA.flows[id] = { id, title: 'Monthly plan', eyebrow: '', backdropKey: { agents: 'real-estate', builders: 'default', creators: 'editing' }[m[1]], allowPackages: false, backHref: '#/plans', backLabel: 'Change plan', steps: planSteps(m[1], t) };
  if (!opened.has(id)) { opened.add(id); IM_FLOWS.setMemoryNote(id, 'shoot_location', st.loc); IM_FLOWS.setMemoryNote(id, 'brief', st.brief); }
  st.loc = IM_FLOWS.getMemoryNote(id, 'shoot_location'); st.brief = IM_FLOWS.getMemoryNote(id, 'brief');
  return true;
}
// Travel for the month: a fee per trip once the area is known.
function travel(t, area) {
  const trips = t.mix.shoot + t.mix.visit; if (!trips) return null;
  const fee = { 'phoenix-metro': 0, 'outer-21-35': 25, 'outer-36-50': 45 }[area];
  if (fee === undefined) return { add: 0, open: true, text: area ? 'Quoted by distance' : 'To confirm' };
  return { add: fee * trips, text: fee ? `${trips} ${trips === 1 ? 'trip' : 'trips'} × ${money(fee)} = ${money(fee * trips)}` : 'Included' };
}
const onSite = t => t.mix.shoot + t.mix.visit > 0;
const cost = t => t.empty ? 'Nothing added yet' : t.call ? 'Priced on a call' : `${money(t.price)} a month${onSite(t) ? ' + tax' : ''}`;

function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
nav.addEventListener('click', closeMenu);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });

const kind = c => /Shoot|Site visit/.test(c) ? 'shoot' : c === 'Clip' ? 'clip' : 'file';
function chips(week) {
  const n = {}; week.forEach(c => n[c] = (n[c] || 0) + 1);
  return Object.entries(n).map(([c, k]) => k > 4 ? `<i class="${kind(c)}">${c} × ${k}</i>` : `<i class="${kind(c)}">${c}</i>`.repeat(k)).join('');
}
function ticket(t) {
  const call = '<a class="button alt" href="#/plan-call">Design my plan on a call</a>';
  if (t.empty) return `<p class="price word">Add something to your month</p><p class="save">Use the plus buttons to choose what you need, or let us suggest a mix.</p>${call}`;
  const list = `<ul>${t.gets.map(g => `<li>${g}</li>`).join('')}<li>2 rounds of revisions</li>${onSite(t) ? '<li>Travel within 20 miles of Phoenix</li>' : ''}</ul>`;
  if (t.call) return `<p class="price word">Let’s plan this one together</p><p class="save">A month this full needs a schedule we’ve both agreed on, so we’ll price it on a call.</p>${list}<a class="button" href="#/plan-call">Design my plan on a call</a><p class="fine">Your choices carry over to the call request.</p>`;
  const more = t.single - planPrice(t.single, false) - t.saves;
  return `<div class="seg term" role="group" aria-label="How long"><button id="term-1" data-term="1" aria-pressed="${st.flex}"><b>Month to month</b>${pct(true)}</button><button id="term-3" data-term="3" aria-pressed="${!st.flex}"><b>3 months</b>${pct(false)}</button></div>
    <p class="price">${money(t.price)}<small> a month${onSite(t) ? ' + tax' : ''}</small></p>
    <p class="save"><b>Save ${money(t.saves)} a month</b> compared with ${money(t.single)} for the same single projects. ${st.flex ? `Commit to 3 months and save ${money(more)} more each month.` : '3-month minimum, then month to month.'}</p>
    ${list}<a class="button" href="${surveyHref()}">Continue with this plan</a>${call}
    <p class="fine">Draft plans and prices, not yet final.</p>`;
}
function builder() {
  const [p, t] = plan();
  const needs = t.custom && !onSite(t) && !t.empty ? 'With no shoots in the mix, clips and videos are edited from footage you send.' : t.custom ? 'Clips are cut from your shoots and any footage you send.' : p.note;
  return `<div class="seg" role="group" aria-label="Who is it for">${Object.entries(IM_PLANS).map(([k, v]) => `<button id="who-${k}" data-who="${k}" aria-pressed="${k === st.who}">${v.tab}</button>`).join('')}</div>
  <p class="lead">${p.lead}</p>
  <div class="plan"><div class="month">
    <div class="tiers" role="group" aria-label="How much each month">${p.tiers.map(x => `<button id="tier-${x.id}" data-tier="${x.id}" aria-pressed="${x.id === t.id}"><b>${x.name}</b><span>${money(planPrice(x.single, st.flex))}/mo</span></button>`).join('')}<button id="tier-custom" data-tier="custom" aria-pressed="${!!t.custom}"><b>Build your own</b><span>${!t.custom || t.empty ? 'Pick your mix' : t.call ? 'Price on a call' : money(t.price) + '/mo'}</span></button></div>
    ${t.custom ? `<div class="mix">${IM_ITEMS.map(i => { const n = t.mix[i.id]; return `<div role="group" aria-label="${i.name} each month"><p><b>${i.name}</b><span>${i.hint}</span></p><button id="less-${i.id}" data-step="-1" data-item="${i.id}" aria-label="Fewer ${i.name.toLowerCase()}" aria-disabled="${n === 0}">−</button><output>${n}</output><button id="more-${i.id}" data-step="1" data-item="${i.id}" aria-label="More ${i.name.toLowerCase()}" aria-disabled="${n === i.max}">+</button></div>`; }).join('')}</div>` : ''}
    <ol class="weeks" aria-label="A sample month">${t.weeks.map((w, i) => `<li><span>Week ${i + 1}</span><div>${chips(w) || `<em>${t.custom ? 'Open' : 'Next visit already on the calendar'}</em>`}</div></li>`).join('')}</ol>
    <p class="fine">A sample month once you’re up and running. ${needs}</p></div>
  <div class="ticket" aria-live="polite">${ticket(t)}</div></div>`;
}
function home() {
  return `<section class="hero"><div><h1>New content every month, already on the calendar.</h1>
  <p>Aerial shoots, finished video and ready-to-post clips for Phoenix agents, builders and creators. Pick a pace once and it keeps coming.</p>
  <div class="actions"><a class="button" href="#/plans">Build a monthly plan</a><a class="button secondary" href="#/single">Book a single project</a></div></div>
  <small>AI-generated concept image, not portfolio work</small></section>
  <section class="band" id="plans"><h2>Build your month</h2><div id="builder">${builder()}</div></section>
  <section class="band how"><h2>You plan it once</h2><ol>
    <li><h3>We set the dates</h3><p>One short call to agree on locations, style and shoot days. If weather gets in the way, moving the shoot is free.</p></li>
    <li><h3>We shoot and edit</h3><p>Every edit follows the style we agreed on, so month six looks like it belongs with month one.</p></li>
    <li><h3>You post</h3><p>Files arrive finished and sized for where they’re going. One bill a month covers the plan.</p></li></ol></section>
  <section class="band pale" id="single"><h2>Just need one project?</h2><p class="lead">Everything is still available on its own. Choose one to answer a few questions and see an estimate.</p>
  <div class="menu3">${IM_SINGLES.map(([h, rows]) => `<div><h3>${h}</h3>${rows.map(([n, d, p, href]) => `<a href="#/${href}"><span><b>${n}</b>${d}</span><strong>${p}</strong></a>`).join('')}</div>`).join('')}</div>
  <p class="fine">Shoots are plus Arizona tax. Remote editing is not taxed.</p></section>
  <section class="band" id="questions"><h2>Before you ask</h2><div class="faq">
    <details open><summary>Can I start with one project and move to a plan?</summary><p>Yes. Book a single project first, then pick a monthly pace if you want more of it.</p></details>
    <details><summary>Do I have to commit?</summary><p>No. Go month to month and every plan is ${pct(true)} the price of the same single projects. Commit to 3 months and it’s ${pct(false)}, then carries on month to month.</p></details>
    <details><summary>What if I leave a 3-month plan early?</summary><p>If you stayed a month or more, the months you used are charged at the month-to-month price. If you leave before one full month, that month is charged at the full single-project price. <a href="#/cancellation">Read the cancellation policy</a></p></details>
    <details><summary>What if I don’t send enough footage for my clips?</summary><p>You get a credit for each clip we couldn’t make. Credits last 30 days, and you can hold up to two weeks’ worth. If we miss a delivery when you sent enough on time, we owe you the clips or a refund. <a href="#/terms">Read the plan terms</a></p></details>
    <details><summary>Can I pause my plan?</summary><p>Yes, with advance notice. Paused months don’t count toward a 3-month minimum, so it ends that much later.</p></details>
    <details><summary>What if the weather is bad on shoot day?</summary><p>We move it at no charge. That covers wind and any other conditions that make flying unsafe.</p></details>
    <details><summary>How far do you travel?</summary><p>Travel is included within 20 miles of Phoenix. It’s $25 for 21–35 miles and $45 for 36–50 miles, per trip. Farther than that, we’ll quote it.</p></details>
    <details><summary>What if I want changes?</summary><p>Two rounds of revisions are included, within 7 days of delivery. Extra rounds are $65 an hour, with a $35 minimum.</p></details>
    <details><summary>How do I pay for a single project?</summary><p>A deposit of half the job or $100, whichever is more, books it. The balance is due at delivery. Jobs under $100 are paid up front.</p></details>
  </div><div class="actions"><a class="button" href="#/plans">Build a monthly plan</a><a class="button secondary" href="#/plan-call">Design my plan on a call</a></div></section>`;
}
const answers = q => IM_FLOWS.collectAnswers(IM_DATA.flows[q.flowId], q.params);
const top3 = (href, label) => `<div class="im-top-nav"><a class="back" href="${esc(href)}">← ${label}</a><a class="back im-restart" href="#/">Start over</a></div>`;
function recap(q) {
  const [p, t] = plan(), tr = travel(t, q.params.area), n = IM_DATA.flows[q.flowId].steps.length, tax = onSite(t) ? ' + tax' : '';
  return `${top3(IM_FLOWS.buildHash(q.flowId, n, q.params), 'Previous question')}<section class="details"><h1>Here’s your plan</h1>
  <div class="recap big"><p class="price">${money(t.price + (tr ? tr.add : 0))}<small> a month${tax}${tr && tr.open ? ' + travel' : ''}</small></p>
    <p class="saved"><b>You save ${money(t.saves)} a month</b><span>${term()}, ${pct(st.flex)}</span></p>
    <p><b>${p.tab}: ${t.name}</b><span>${money(t.price)}</span></p>${tr ? `<p><b>Travel</b><span>${tr.text}</span></p>` : ''}
    <ul>${t.gets.map(g => `<li>${g}</li>`).join('')}<li>2 rounds of revisions</li></ul>${st.flex ? '' : `<p class="fine">Leave early and the months you used are charged at the month-to-month price, ${money(planPrice(t.single, true))}. Leave before one full month and that month is the full ${money(t.single)}.</p>`}<p class="fine">Draft plans and prices, not yet final.</p></div>
  <div class="actions"><a class="button" href="${esc(IM_FLOWS.buildHash(q.flowId, 'quote', q.params))}">Request this plan</a><a class="button secondary" href="${esc(IM_FLOWS.buildHash(q.flowId, 'call', q.params))}">Talk it through on a call</a></div>
  <ul class="im-summary-list"><li><span><strong>${t.name}</strong> <span class="im-muted">${p.tab}, ${term().toLowerCase()}</span></span><a class="im-edit-link" href="#/plans">Change</a></li>${answers(q).map(x => `<li><span><strong>${esc(x.stepId === 'location' && !st.loc ? 'Location not set yet' : x.label)}</strong></span><a class="im-edit-link" href="${esc(IM_FLOWS.buildHash(q.flowId, x.stepIndex + 1, q.params))}">Change</a></li>`).join('')}</ul></section>`;
}
// q is set when they come from the survey; without it this is the direct call form.
function request(call, q) {
  const [p, t] = plan(), tr = q && travel(t, q.params.area);
  const price = q ? `${money(t.price + (tr ? tr.add : 0))} a month${onSite(t) ? ' + tax' : ''}${tr && tr.open ? ' + travel' : ''}` : cost(t);
  return `${q ? top3(IM_FLOWS.buildHash(q.flowId, 'summary', q.params), 'Back to your plan') : '<a class="back" href="#/plans">← Monthly plans</a>'}<section class="details"><h1>${call ? 'Design your plan on a call' : 'Request your plan'}</h1>
  ${call ? '<p class="intro">Tell us how to reach you. We’ll work out the mix, the schedule and the price together.</p>' : ''}
  ${t.empty ? '' : `<div class="recap">${call ? '<p>Your starting point. We can change any of it on the call.</p>' : ''}<p><b>${p.tab}: ${t.name}</b><span>${price}</span></p>${t.empty || t.call ? '' : `<p>${term()}</p>`}<p>${t.gets.join(' · ')}</p>${q ? `<p>${answers(q).filter(x => x.stepId !== 'location' || st.loc).map(x => esc(x.label)).join(' · ')}</p>` : ''}</div>`}
  ${requestForm({ kind: call ? 'Plan call request' : 'Plan request', call, project: t.empty ? '' : `${p.tab}: ${t.name}, ${price}${t.call ? '' : ', ' + term()}`,
    details: [t.empty ? '' : t.gets.join('; '), ...(q ? answers(q).filter(x => x.stepId !== 'location' || st.loc).map(x => x.stepId + ': ' + x.label) : [])].filter(Boolean).join('\n'),
    note: !call ? 'Anything to add? (optional)' : q ? 'When is a good time to talk?' : 'What do you need, and when is a good time to talk?', button: call ? 'Request a call' : 'Send request' })}
  <p class="notice">This is a request, not a booking. Prices are drafts, and we confirm the final price before you pay anything. <a href="#/terms">Terms</a></p></section>`;
}
// Request a quote or a call for a single project.
function singleRequest(q) {
  const flow = IM_DATA.flows[q.flowId], call = q.stage === 'call', est = IM_FLOWS.buildEstimate(flow, q.params, IM_FLOWS.resolvePlaceholderPackage(flow, q.params, IM_DATA));
  const list = answers(q), other = call ? 'quote' : 'call';
  return `${top3(IM_FLOWS.buildHash(q.flowId, 'summary', q.params), 'Back to your estimate')}<section class="details"><h1>${call ? 'Request a call' : 'Request a quote'}</h1>
  <div class="recap"><p><b>${esc(flow.title)}</b><span>${esc(est.headline)}</span></p><p>${list.map(x => esc(x.label)).join(' · ')}</p></div>
  ${requestForm({ kind: call ? 'Call request' : 'Quote request', call, project: `${flow.title}, ${est.headline}`, details: [...list.map(x => x.stepId + ': ' + x.label), ...est.lines.map(l => l.label + ': ' + l.amount)].join('\n'),
    loc: IM_FLOWS.isCaptureFlow(flow, q.params) ? IM_FLOWS.getMemoryNote(flow.id, 'shoot_location') : null, note: call ? 'When is a good time to talk?' : 'Anything to add? (optional)', button: call ? 'Request a call' : 'Send request' })}
  <p class="notice">This is a request, not a booking. Prices are drafts, and we confirm the final price before you pay anything. <a href="#/terms">Terms</a></p>
  <p><a class="back" href="${esc(IM_FLOWS.buildHash(q.flowId, other, q.params))}">${call ? 'Request a written quote instead' : 'Talk it through on a call instead'}</a></p></section>`;
}
const chooser = (h, items) => `<a class="back" href="#/single">← Single projects</a><section><h1>${h}</h1><div class="choices">${items.map(([l, u]) => `<a class="choice" href="#/${u}"><strong>${l}</strong></a>`).join('')}</div></section>`;
const pages = {
  'choose-editing': () => chooser('What are we editing?', [['YouTube', 'editing/youtube'], ['Short film', 'editing/short-film'], ['Social clips', 'editing/social'], ['Something else', 'custom']]),
  'choose-capture': () => chooser('What are we capturing?', [['Real estate', 'real-estate'], ['Video shoot', 'videography'], ['Aerial', 'real-estate/aerial'], ['Something else', 'custom']]),
  'plan-call': () => request(true),
  about: aboutPage,
  contact: () => `<a class="back" href="#/">← Home</a><section class="details"><h1>Contact</h1><p class="intro">Send a message, or email us at ${EMAIL}. We’re based in Phoenix.</p>${requestForm({ kind: 'Message', note: 'Message', noteRequired: true, button: 'Send message' })}</section>`
};
for (const [k, [h, intro, parts]] of Object.entries(IM_LEGAL)) pages[k] = () => `<a class="back" href="#/">← Home</a><section class="details legal"><h1>${h}</h1><p class="intro">${intro}</p><p class="notice">Draft, not yet reviewed or in effect.</p>${parts.map(([t, ps]) => `<h2>${t}</h2>${ps.map(p => `<p>${p}</p>`).join('')}`).join('')}</section>`;
const TITLE = document.title;

function render(first) {
  const key = location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  const planned = openPlan();
  const isHome = !pages[key] && !IM_FLOWS.parseHash(location.hash);
  document.body.classList.toggle('home', isHome);
  if (isHome) {
    if (!$('.hero')) app.innerHTML = home(); else $('#builder').innerHTML = builder();
    document.title = TITLE;
    const el = ['plans', 'single', 'questions'].includes(key) && document.getElementById(key);
    if (el) el.scrollIntoView(); else if (!first) scrollTo(0, 0);
    return;
  }
  if (pages[key]) { app.innerHTML = pages[key](); document.title = TITLE; IM_FLOWS.syncBackdrop({ image: key.startsWith('plan-') ? IM_PLANS[st.who].img : 'assets/city-dusk.webp' }); }
  else {
    IM_FLOWS.render(location.hash, app);
    if (planned) {
      const q = IM_FLOWS.parseHash(location.hash);
      st.ans[st.who] = q.params;
      if (q.stage === 'summary') app.innerHTML = recap(q); else if (q.stage !== 'step') app.innerHTML = request(q.stage === 'call', q);
    } else if (/\/(quote|call)(\?|$)/.test(location.hash)) app.innerHTML = singleRequest(IM_FLOWS.parseHash(location.hash));
    else if (/\/summary(\?|$)/.test(location.hash)) $('#app .details').insertAdjacentHTML('beforeend', '<a class="upsell" href="#/plans"><b>Need this more than once?</b> See what it costs on a monthly plan</a>');
  }
  if (!first) { app.focus({ preventScroll: true }); scrollTo(0, 0); }
}
app.addEventListener('click', e => {
  const go = e.target.closest('[data-plan]'); if (go) st.who = go.dataset.plan;
  if (e.target.closest('.im-restart')) { IM_FLOWS.clearMemoryNotes(); opened.clear(); st.ans = {}; st.loc = st.brief = st.note = ''; }
  const b = e.target.closest('[data-who],[data-tier],[data-step],[data-term]'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
  if (b.dataset.who) st.who = b.dataset.who;
  else if (b.dataset.term) st.flex = b.dataset.term === '1';
  else if (b.dataset.step) st.mix[st.who][b.dataset.item] += +b.dataset.step;
  else {
    // A first custom plan starts from the preset they were looking at.
    if (b.dataset.tier === 'custom' && !st.mix[st.who]) st.mix[st.who] = { ...plan()[1].mix };
    st.tier[st.who] = b.dataset.tier;
  }
  const id = b.id; $('#builder').innerHTML = builder(); document.getElementById(id).focus({ preventScroll: true });
});
app.addEventListener('input', e => {
  if (!e.target.closest('#req') || e.target.name === 'company-site') return;
  if (e.target.name === 'location') IM_FLOWS.setMemoryNote(IM_FLOWS.parseHash(location.hash).flowId, 'shoot_location', e.target.value); else st[e.target.name] = e.target.value;
});
app.addEventListener('submit', e => { if (e.target.id === 'req') { e.preventDefault(); sendRequest(e.target); } });
// In-page links to the section already in the address bar should still scroll.
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) render(); });
addEventListener('hashchange', () => render());
const start = d => { if (d && d.who) Object.assign(st, d); render(true); };
const hot = window.claude?.hot;
hot?.snapshot?.(() => st);
if (hot?.ready) hot.ready(start); else start(hot?.data);
