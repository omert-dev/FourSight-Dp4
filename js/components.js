// ---- Reusable UI pieces (match the Figma components) ----
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5v10H14v-6h-4v6H3z"/>',
  shop: '<path d="M6 8h12l1 13H5L6 8zM9 9V6a3 3 0 0 1 6 0v3"/>',
  orders: '<path d="M4 7l8-4 8 4-8 4-8-4zm0 0v10l8 4 8-4V7M12 11v10"/>',
  help: '<path d="M4 5h16v12H9l-5 4V5zM8 11h.01M12 11h.01M16 11h.01"/>',
  cart: '<path d="M3 4h2l2 11h10l3-8H6M9 20h.01M17 20h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1"/>',
  coffee: '<path d="M5 8h12v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8zm12 2h2a3 3 0 0 1 0 6h-3M8 3v2m4-2v2"/>',
  kettle: '<path d="M6 20h12l-1-9a5 5 0 0 0-10 0zM9 6h6M17 12l3-2M12 3v3"/>',
  bowl: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 20h8"/>',
  blanket: '<path d="M4 5h16v11H4zM4 16c0 2 2 3 4 3h12v-3M8 5v11M12 5v11M16 5v11"/>',
  lamp: '<path d="M8 3h8l3 7H5zM12 10v8M8 21h8"/>',
  towel: '<path d="M6 3h12v15H6zM6 18l2 3h8l2-3M6 8h12"/>',
  crossbody: '<path d="M6 11h12v9H6zM6 11 12 3l6 8M9 15h6"/>',
  tote: '<path d="M4 9h16l-2 12H6zM8 9V5h8v4"/>',
  mini: '<path d="M7 12h10v7H7zM9 12a3 3 0 0 1 6 0"/>',
  pouch: '<path d="M4 8h16v11H4zM4 11h16M16 8v3"/>',
  shoulder: '<path d="M5 10h14l-1 10H6zM8 10c0-5 8-5 8 0"/>',
  purse: '<path d="M5 12h14l-2 8H7zM8 12a4 4 0 0 1 8 0M12 15v2"/>',
  satchel: '<path d="M4 9h16v11H4zM4 9l2-3h12l2 3M12 9v5M9 6V4h6v2"/>',
  duffel: '<path d="M3 11a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8H3zM8 7V5h8v2M3 13h18"/>',
  phonebag: '<path d="M8 7h8v13H8zM8 7l4-4 4 4M11 17h2"/>',
  clutch: '<path d="M3 9h18v9H3zM3 9l9 5 9-5"/>'
};
const icon = name => `<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.shop}</svg>`;
const bar = active => `<nav class="bar" aria-label="Main">${[['Home','A1','home'],['Shop','B1','shop'],['Orders','A2','orders'],['Help','A4','help']]
  .map(([label,target,name]) => `<button data-go="${target}" class="${active===label?'on':''}" ${active===label?'aria-current="page"':''}>${icon(name)}${label}</button>`).join('')}</nav>`;
const btn = (label, attrs, kind = 'primary') => `<button class="btn ${kind}" ${attrs}>${label}</button>`;
const TAGS = { req: ['Required','p-req'], opt: ['Optional','p-opt'] };
// Every Coach step offers the same two kinds of help: an explanation and a family helper.
const coach = (step, total, tag, text, topic) => `<div class="coach"><div class="row"><b>Step ${step} of ${total}</b><span class="pill ${TAGS[tag][1]}">${TAGS[tag][0]}</span></div><p>${text}</p>
  <div class="coach-links"><button class="link" data-overlay="${topic}">What does this mean?</button>${S.helping ? '' : `<button class="link family-link" data-act="askHelp">Ask family for help</button>`}</div></div>`;
const optCard = (key, val, title, price, detail, on, act = 'pick') => `<button class="opt ${on?'on':''}" role="radio" aria-checked="${!!on}" data-act="${act}" data-key="${key}" data-val="${val}"><span class="dot"></span><span class="txt"><b>${title}</b><small>${detail}</small></span><b class="price">${price}</b></button>`;
const checkRow = (key, label, on, extra = '', cls = '') => `<button class="check ${on?'on':''} ${cls}" role="checkbox" aria-checked="${!!on}" data-act="toggle" data-key="${key}"><span class="box">${on?'✓':''}</span><span>${label}</span><b>${extra}</b></button>`;
const avatar = (n, c) => `<div class="av" style="background:${c}" aria-hidden="true">${n[0]}</div>`;
const tile = (it, size = '') => `<div class="tile ${size}" style="background:${it.color}" aria-hidden="true">${icon(it.icon)}</div>`;
const escapeHTML = text => String(text || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stars = r => `<span class="stars" aria-label="${r} out of 5 stars">★ ${r}</span>`;
const cartButton = () => { const count = cartCount();
  return `<button class="cart" data-go="CART" aria-label="Cart, ${count} ${count === 1 ? 'item' : 'items'}">${icon('cart')}${count ? `<em>${count}</em>` : ''}</button>`; };
const field = (id, label, value, opts = {}) => { const err = S.errors[id];
  return `<div class="field ${err ? 'bad' : ''}"><label for="${id}">${label}</label><input id="${id}" value="${escapeHTML(value)}" ${opts.attrs || ''} placeholder="${opts.ph || ''}" ${err ? `aria-invalid="true" aria-describedby="${id}-err"` : ''}>
  ${err ? `<p class="err" id="${id}-err">⚠ ${err}</p>` : opts.hint ? `<small>${opts.hint}</small>` : ''}</div>`; };
const helpBanner = () => `<div class="banner help"><span>${S.helper} is helping. ${S.helper} can point, but only you can tap.</span><button data-act="endHelp">End help</button></div>`;
const page = (body, o = {}) => `${S.helping && o.banner !== false ? helpBanner() : o.banner ? `<div class="banner">${o.banner}</div>` : ''}${o.top === false ? '' : `<div class="top">${o.back === false ? '<span></span>' : `<button class="back" ${o.backTo ? `data-go="${o.backTo}"` : 'data-back'} aria-label="Go back">← Back</button>`}${o.cart === false ? '' : cartButton()}</div>`}<main>${body}</main>${bar(o.nav)}`;

const HELP = {
  shipping: ['Where it goes', 'Check the name and full address. This is where your package will go.'],
  delivery: ['Delivery speed', 'Free delivery takes longer. Express costs $10 and arrives sooner.'],
  protect: ['Protection plan', 'This costs $8. It helps pay for repairs if the item breaks. You can skip it.'],
  payment: ['Paying', 'Choose a card. Nothing is charged until you tap Pay on the Safe to Pay screen.'],
  gift: ['Gift choices', 'A gift receipt hides the price. Gift wrap costs $5. A message is free. You can skip any of these.'],
  who: ['Who it is for', 'If it is for you, we send it to your address. If it is a gift, you pick who gets it and can add gift wrap or a message.'],
  safe: ['Safe to Pay', 'Check the items, total, card, delivery date and address before you pay. You can cancel within 1 hour.'],
  track: ['Package tracking', 'Oct 28 · Order placed<br>Oct 30 · Shipped from Dallas, TX<br>Nov 2 · Arrived at the Richardson post office<br>Next: out for delivery on Fri, Nov 6'],
  helpshare: ['What your helper sees', 'Your helper sees the screen you are on and your choices. They do not see your full card number and cannot tap or pay.']
};
const FAQ = [
  ['How do I check when my order arrives?', 'Tap Orders at the bottom, then tap the order. The arrival date is at the top.'],
  ['How do I cancel an order?', 'Within 1 hour of paying, open the order in My Orders and tap Cancel order.'],
  ['How do I return something?', 'After it arrives, open the order in My Orders and tap Start a return. We email you a free return label.'],
  ['What do Required and Optional mean?', 'Required steps must be done to finish. Optional steps can be skipped.'],
  ['How can my family help me?', 'On any checkout step, tap Ask family for help. Lisa or Mark can call or open a link. They can point, but only you can tap or pay.'],
  ['Is it safe to pay?', 'Maple & Main is a verified store. The Safe to Pay screen shows everything before you are charged.']
];
