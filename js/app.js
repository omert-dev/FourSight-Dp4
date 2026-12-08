// ---- Router, click handling, overlays, actions ----
let timer, lastId = null;

function hashParts() { return (location.hash.replace(/^#\/?/, '') || 'A1').split('/'); }
function overlayHTML() {
  const ov = S.overlay; if (!ov) return '';
  if (typeof ov === 'string') { const [title, body] = HELP[ov] || ['', ''];
    return `<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="ov-title"><h2 id="ov-title">${title}</h2><p>${body}</p>${btn('Got it', 'data-act="closeOv"')}</div></div>`; }
  return `<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="ov-title"><h2 id="ov-title">${ov.title}</h2><p>${ov.body}</p>
    ${btn(ov.yes.label, `data-act="${ov.yes.act}" data-val="${ov.yes.val || ''}"`, ov.yes.kind || 'primary')}${btn(ov.no || 'Cancel', 'data-act="closeOv"', 'secondary')}</div></div>`;
}
function render() {
  const [id, arg] = hashParts();
  const app = document.getElementById('app');
  const old = app.querySelector('main');
  const keep = old && lastId === id ? old.scrollTop : 0;
  app.innerHTML = (SCREENS[id] || SCREENS.A1)(arg) + overlayHTML();
  const m = app.querySelector('main'); if (m) m.scrollTop = keep;
  if (lastId !== id) { const h = app.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  const sheet = app.querySelector('.sheet .btn'); if (sheet) sheet.focus();
  lastId = id; clearTimeout(timer);
  // Simulated family helper answering the call or opening the link. The user decides when to continue.
  if ((id === 'C11' || id === 'C12') && S.helpStage === 'ringing') timer = setTimeout(() => { S.helpStage = 'connected'; render(); }, 2000);
}
function go(t) { S.overlay = null; const h = '#/' + t; if (location.hash === h) render(); else location.hash = h; }
function toast(msg, action) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${msg}</span>${action ? `<button data-act="${action.act}">${action.label}</button>` : ''}`;
  document.getElementById('phone').appendChild(t); setTimeout(() => t.remove(), action ? 6000 : 2500);
}
const val = id => ((document.getElementById(id) || {}).value || '').trim();
const confirmBox = (title, body, yes) => { S.overlay = { title, body, yes }; };

function updateSearch() {
  S.searchQuery = val('search-query');
  const results = document.getElementById('search-results');
  const content = document.createElement('div');
  content.innerHTML = searchResults();
  results.querySelector('[role="status"]').textContent = content.querySelector('[role="status"]').textContent;
  results.querySelector('.grid').replaceWith(content.querySelector('.grid'));
}

// ---- Form checks (show the exact field and how to fix it) ----
const STATES = 'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split(' ');
function checkAddress(f) {
  const e = {};
  if (!/^[A-Za-z][A-Za-z .'-]*\s+[A-Za-z .'-]+$/.test(f.name)) e.an = 'Enter a first and last name using letters only.';
  if (!/^\d+\s+[A-Za-z0-9 .'#-]{2,}$/.test(f.street)) e.as = 'Enter a house number and street, like 789 Elm St.';
  if (!/^[A-Za-z][A-Za-z .'-]+$/.test(f.city)) e.ac = 'Enter a city using letters only.';
  if (!STATES.includes(f.state.toUpperCase())) e.ast = 'Enter a 2-letter state, like TX.';
  if (!/^\d{5}$/.test(f.zip)) e.az = 'Enter a 5-digit ZIP code.';
  return e;
}
const luhn = n => { let s = 0; [...n].reverse().forEach((d, i) => { let x = +d; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; }); return s % 10 === 0; };
function checkCard(f) {
  const e = {}, num = f.number.replace(/\s|-/g, '');
  if (!/^[A-Za-z][A-Za-z .'-]*\s+[A-Za-z .'-]+$/.test(f.name)) e.cname = 'Enter the name exactly as it is printed on the card.';
  if (!/^\d{16}$/.test(num)) e.cn = 'A card number has 16 digits. You entered ' + num.replace(/\D/g, '').length + '.';
  else if (!luhn(num)) e.cn = 'This card number is not valid. Check each digit.';
  const m = f.exp.match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!m || +m[1] < 1 || +m[1] > 12) e.ce = 'Enter the month and year like 08/29.';
  else if (+m[2] < 26 || (+m[2] === 26 && +m[1] < 11)) e.ce = 'This card has expired. Use a card that is still valid.';
  if (!/^\d{3}$/.test(f.cvv)) e.cs = 'Enter the 3 digits on the back.';
  return e;
}
const focusFirstError = () => { const el = document.querySelector('[aria-invalid="true"]'); if (el) el.focus(); };

const ACTS = {
  clearSearch: () => { const input = document.getElementById('search-query'); input.value = ''; updateSearch(); input.focus(); return 'nav'; },
  pick: d => { S[d.key] = d.val; },
  toggle: d => { S[d.key] = !S[d.key]; },
  protect: d => { S.protect = d.val === '1'; },
  add: d => { const line = S.cart.find(l => l.id === d.val);
    if (line) line.qty++; else S.cart.push({ id: d.val, qty: 1 });
    go('CART'); toast(`${ITEMS[d.val].name} added. You have ${cartCount()} ${cartCount() === 1 ? 'item' : 'items'} in your cart.`); return 'nav'; },
  qty: d => { const line = S.cart.find(l => l.id === d.key); if (!line) return;
    if (line.qty + +d.val < 1) return ACTS.remove({ val: d.key });
    line.qty += +d.val; },
  remove: d => { const i = S.cart.findIndex(l => l.id === d.val); if (i < 0) return;
    S.removed = { line: S.cart[i], i }; S.cart.splice(i, 1); render();
    toast(`${ITEMS[d.val].name} removed.`, { act: 'undoRemove', label: 'Undo' }); return 'nav'; },
  undoRemove: () => { if (S.removed) { S.cart.splice(S.removed.i, 0, S.removed.line); S.removed = null; } document.querySelectorAll('.toast').forEach(t => t.remove()); },
  checkout: () => { S.purpose = null; go('WHO'); return 'nav'; },
  whoNext: () => { if (!S.purpose) { toast('Choose who this order is for.'); return 'stay'; }
    if (S.purpose === 'me') { S.ship = { ...ROBERT }; go('B3'); } else { go('C6'); } return 'nav'; },
  startAddr: () => { S.form.addr = null; S.errors = {}; },
  saveAddr: () => { const f = { name: val('an'), street: val('as'), city: val('ac'), state: val('ast').toUpperCase(), zip: val('az') };
    S.form.addr = f; S.errors = checkAddress(f);
    if (Object.keys(S.errors).length) { render(); focusFirstError(); toast('Please fix the highlighted fields.'); return 'nav'; }
    S.ship = f; S.form.addr = null; go(isGift() ? 'C9' : 'B4'); toast('Address saved.'); return 'nav'; },
  shipEmma: () => { S.ship = { ...EMMA }; },
  startCard: () => { S.form.card = null; S.errors = {}; },
  saveCard: () => { const f = { name: val('cname'), number: val('cn'), exp: val('ce'), cvv: val('cs') };
    S.form.card = f; S.errors = checkCard(f);
    if (Object.keys(S.errors).length) { render(); focusFirstError(); toast('Please fix the highlighted fields.'); return 'nav'; }
    const digits = f.number.replace(/\D/g, '');
    S.newCard = { name: f.name, last4: digits.slice(-4) }; S.card = 'new'; S.form.card = null;
    go('PAY'); toast(`Card ending in ${digits.slice(-4)} selected.`); return 'nav'; },
  pay: () => { if (!S.cart.length) return 'nav';
    const t = totals(), gift = isGift(), id = String(S.nextId++);
    const first = ITEMS[S.cart[0].id].name, more = S.cart.length - 1;
    S.orders.unshift({ id, gift, name: (gift ? 'Gift: ' : '') + first + (more ? ` + ${more} more` : ''),
      items: S.cart.map(l => ITEMS[l.id].name + (l.qty > 1 ? ' × ' + l.qty : '')).join(', '),
      stage: 0, ordered: 'Mon, Nov 2', orderedN: 1102, arrives: arrivalText(), arrivesN: !gift && S.delivery === 'express' ? 1105 : 1109,
      paid: money(t.total), card: cardLabel(), shipTo: `${S.ship.name}, ${fullAddress(S.ship)}`, shipName: S.ship.name,
      delivery: !gift && S.delivery === 'express' ? 'Express ($10)' : 'Free standard', protection: !!t.prot,
      giftWrap: gift && S.wrap, giftReceipt: gift && S.receipt, giftMessage: gift && S.note ? S.giftMessage : '' });
    Object.assign(S, { cart: [], lastOrderId: id, helping: false, helpStage: null, purpose: null, protect: false, delivery: 'free',
      receipt: false, wrap: false, note: false, giftMessage: '', card: S.dontSave ? 'saved' : S.card, newCard: S.dontSave ? null : S.newCard });
    go('DONE'); return 'nav'; },
  askHelp: () => { S.helpFrom = hashParts().join('/'); go('C10'); return 'nav'; },
  call: () => { S.helpStage = 'ringing'; go('C11'); return 'nav'; },
  askLink: () => { confirmBox(`Send ${S.helper} a help link?`, `We will text ${S.helper} a link to this screen. ${S.helper} will see your choices and total, but not your full card number. ${S.helper} cannot tap or pay.`, { label: 'Send link', act: 'sendLink' }); },
  sendLink: () => { S.overlay = null; S.helpStage = 'ringing'; go('C12'); return 'nav'; },
  startHelping: () => { S.helping = true; go(S.helpFrom || 'A1'); return 'nav'; },
  stopHelp: () => { S.helping = false; S.helpStage = null; go(S.helpFrom || 'A1'); toast('Help ended. You can ask again on any step.'); return 'nav'; },
  endHelp: () => { S.helping = false; S.helpStage = null; render(); toast(`${S.helper} is no longer helping.`); return 'nav'; },
  saveTip: d => { const tip = HELP_TIPS[d.val];
    S.tipSaved[d.val] = true;
    if (!S.tips.some(t => t.text === tip.text)) S.tips.unshift({ text: tip.text, topic: tip.topic, from: S.helper });
    render(); toast('Tip saved. Find it in Help › Saved tips.'); return 'nav'; },
  askCancel: d => { confirmBox('Cancel this order?', `Order #${d.val} will be cancelled and you will get a full refund to your card. This cannot be undone.`, { label: 'Yes, cancel order', act: 'cancelOrder', val: d.val, kind: 'danger' }); S.overlay.no = 'Keep my order'; },
  cancelOrder: d => { const o = S.orders.find(x => x.id === d.val); if (o) o.cancelled = true; S.overlay = null; render(); toast(`Order #${d.val} cancelled. ${o.paid} will be refunded.`); return 'nav'; },
  askReturn: d => { confirmBox('Start a return?', 'We will email you a free return label. Drop the package at any post office within 30 days.', { label: 'Start return', act: 'returnOrder', val: d.val }); },
  returnOrder: d => { const o = S.orders.find(x => x.id === d.val); if (o) o.returned = true; S.overlay = null; render(); toast('Return started. Check your email for the label.'); return 'nav'; },
  closeOv: () => { S.overlay = null; },
  askRestart: () => { confirmBox('Restart the demo?', 'This clears your cart, new orders and saved tips, and goes back to the Home screen.', { label: 'Restart', act: 'restart', kind: 'danger' }); render(); return 'nav'; },
  restart: () => { S = fresh(); go('A1'); return 'nav'; }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-go],[data-back],[data-act],[data-overlay]'); if (!el) return;
  const d = el.dataset;
  if (d.overlay) { S.overlay = d.overlay; render(); return; }
  if (d.back !== undefined) { S.overlay = null; history.length > 1 ? history.back() : go('A1'); return; }
  const r = d.act && ACTS[d.act] ? ACTS[d.act](d) : null;
  if (r === 'stay') return;
  if (d.go) go(d.go); else if (r !== 'nav') render();
});
document.addEventListener('submit', e => { if (e.target.id === 'product-search') { e.preventDefault(); updateSearch(); } });
document.addEventListener('input', e => { if (e.target.id === 'search-query') updateSearch(); if (e.target.dataset.bind) { S[e.target.dataset.bind] = e.target.value; const count = e.target.parentElement.querySelector('small'); if (count) count.textContent = `${e.target.value.length}/180 characters`; } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.overlay) { S.overlay = null; render(); return; }
  if ((e.key === 'r' || e.key === 'R') && !/INPUT|TEXTAREA/.test(e.target.tagName) && !S.overlay) ACTS.askRestart();
});
window.addEventListener('hashchange', render);
render();
