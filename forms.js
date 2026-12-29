/* Every request form on the site. Netlify receives the post and emails it (see README).
 * Fields sent here must also exist in the hidden "request" form in index.html,
 * because Netlify only accepts fields it saw at deploy time. */
const MAILBOX = 'contact@instrumental-media.co';
let sending = null; // the request on screen: { kind, project, details }

function requestForm({ kind, project = '', details = '', call = false, note = '', noteRequired = false, loc = null, button }) {
  sending = { kind, project, details };
  return `<form id="req" novalidate>
  <label for="r-name">Name</label><input id="r-name" name="name" autocomplete="name" maxlength="100" value="${esc(st.name)}">
  <div class="two"><div><label for="r-email">Email</label><input id="r-email" name="email" type="email" autocomplete="email" maxlength="200" value="${esc(st.email)}"></div>
  <div><label for="r-phone">Phone</label><input id="r-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" value="${esc(st.phone)}"></div></div>
  <p class="hint">${call ? 'Give us a phone number, or an email to set a time.' : 'Either one is fine.'}</p>
  ${loc === null ? '' : `<label for="r-loc">Shoot address, city or ZIP (optional)</label><input id="r-loc" name="location" maxlength="160" value="${esc(loc)}">`}
  <label for="r-note">${note}</label><textarea id="r-note" name="note" rows="4" maxlength="3000"${noteRequired ? ' data-required' : ''}>${esc(st.note)}</textarea>
  <p class="trap" aria-hidden="true"><label>Leave this empty <input name="company-site" tabindex="-1" autocomplete="off"></label></p>
  <button class="button">${button}</button><div id="fb" role="alert"></div>
  <p class="hint">We only use this to reply to you. <a href="#/privacy">Privacy notice</a></p></form>`;
}
function formError(f) {
  const v = n => f.elements[n].value.trim();
  if (!v('name')) return ['name', 'Please add your name.'];
  if (!v('email') && !v('phone')) return ['email', 'Please add an email or a phone number so we can reply.'];
  if (v('email') && !/^\S+@\S+\.\S+$/.test(v('email'))) return ['email', 'That email address doesn’t look complete.'];
  if (v('phone') && v('phone').replace(/\D/g, '').length < 7) return ['phone', 'That phone number looks too short.'];
  if (f.elements.note.hasAttribute('data-required') && !v('note')) return ['note', 'Please add a short message.'];
}
async function sendRequest(f) {
  const fb = $('#fb'), button = f.querySelector('.button'), bad = formError(f);
  for (const el of f.elements) el.removeAttribute('aria-invalid');
  if (bad) { fb.textContent = bad[1]; f.elements[bad[0]].setAttribute('aria-invalid', 'true'); f.elements[bad[0]].focus(); return; }
  if (button.disabled) return;
  const val = n => f.elements[n] ? f.elements[n].value.trim() : '';
  const data = { 'form-name': 'request', subject: `${sending.kind} from ${val('name').replace(/\s+/g, ' ')}`, kind: sending.kind, name: val('name'), email: val('email'), phone: val('phone'),
    project: sending.project, details: sending.details, location: val('location'), note: val('note'), 'company-site': val('company-site') };
  button.disabled = true; fb.textContent = 'Sending…';
  try {
    // Previews on claude.ai have no form service behind them.
    if (window.claude) throw 0;
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });
    if (!r.ok) throw 0;
    if (!f.isConnected) return;
    st.note = '';
    f.closest('section').innerHTML = `<h1 tabindex="-1">Request sent</h1><p class="intro">Thanks, ${esc(data.name)}. We’ll reply by ${data.email ? 'email' : 'phone'}${data.email && data.phone ? ' or phone' : ''}. Nothing is booked or charged until we’ve agreed on the details.</p><div class="actions"><a class="button" href="#/">Back to home</a></div>`;
    $('#app h1').focus({ preventScroll: true }); scrollTo(0, 0);
  } catch {
    button.disabled = false;
    const text = [['Name', data.name], ['Email', data.email], ['Phone', data.phone], ['Project', data.project], ['Details', data.details], ['Location', data.location], ['Note', data.note]].filter(x => x[1]).map(x => x.join(': ')).join('\n');
    fb.innerHTML = `That didn’t send. Your details are still here, so you can try again, or <a href="mailto:${MAILBOX}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(text)}">email us instead</a>.`;
  }
}
