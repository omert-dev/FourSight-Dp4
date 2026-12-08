// ---- One function per screen. Shared steps are reused by both checkout paths. ----
const HELP_TIPS = {
  C9: { text: 'Pick a gift receipt so Emma can exchange the gift without seeing the price.', topic: 'gift' },
  B5: { text: 'You can skip the protection plan. The coffee maker already has a 1-year warranty.', topic: 'pay' },
  B4: { text: 'Free delivery is fine unless you need it before Nov 9.', topic: 'pay' },
  PAY: { text: 'Use your saved Visa. Never read your card number out loud on a call.', topic: 'safe' },
  SAFE: { text: 'Check the total and the delivery date before you tap Pay.', topic: 'pay' }
};
const TIP_TOPICS = { all: 'All', pay: 'Paying', gift: 'Gifts', safe: 'Safety' };

// Shown on a step while a family member is helping: their tip, with a secondary Save action.
const helperNote = screen => {
  const tip = S.helping && HELP_TIPS[screen]; if (!tip) return '';
  return `<div class="note"><b>${S.helper}’s tip</b><p>${tip.text}</p>${S.tipSaved[screen]
    ? `<p class="saved">✓ Saved. Find it in Help › Saved tips.</p>`
    : btn('Save this tip', `data-act="saveTip" data-val="${screen}"`, 'secondary small')}</div>`;
};

const orderStatus = o => o.cancelled ? 'Cancelled' : o.returned ? 'Return started' : o.stage === 0 ? 'Placed' : STAGES[o.stage];
const statusClass = o => o.cancelled || o.returned ? 'b-gray' : o.stage === 3 ? 'b-green' : 'b-teal';
const orderCard = o => `<button class="card order" data-go="A3/${o.id}">
  <div class="row between"><b>${o.name}</b><span class="badge ${statusClass(o)}">${orderStatus(o)}</span></div>
  <span>Order #${o.id} · Ordered ${o.ordered}</span>
  <span>${o.cancelled ? 'Refunded to your card' : o.stage === 3 ? 'Delivered ' + o.delivered : 'Arrives ' + o.arrives}</span>
  <span class="more">View details ›</span></button>`;
const sortedOrders = () => [...S.orders].sort((a, b) => S.orderSort === 'arrive' ? (a.stage === 3) - (b.stage === 3) || (a.stage === 3 ? b.arrivesN - a.arrivesN : a.arrivesN - b.arrivesN) : b.orderedN - a.orderedN);

const cartScreen = () => {
  if (!S.cart.length) return page(`<h1>Your cart is empty</h1><p>Find something in the store, then come back here to check out.</p>${btn('Keep shopping','data-go="B1"')}`, { banner: 'Coach is on', nav: 'Shop' });
  const t = totals();
  return page(`<h1>Your cart</h1>${S.cart.map(line => { const it = ITEMS[line.id];
    return `<div class="card cartline"><div class="row">${tile(it,'sm')}<div class="grow"><b>${it.name}</b><span>${money(it.price)} each</span></div></div>
    <div class="row between"><div class="qty" role="group" aria-label="Quantity of ${it.name}"><button data-act="qty" data-key="${line.id}" data-val="-1" aria-label="One fewer">−</button><b aria-live="polite">${line.qty}</b><button data-act="qty" data-key="${line.id}" data-val="1" aria-label="One more">+</button></div>
    <button class="remove" data-act="remove" data-val="${line.id}">Remove</button></div></div>`; }).join('')}
  <div class="line big"><span>Items (${cartCount()})</span><span>${money(t.items)}</span></div>
  ${btn('Check out with Coach','data-act="checkout"')}${btn('Keep shopping','data-go="B1"','secondary')}`, { banner: 'Coach is on', nav: 'Shop' }); };

const payScreen = () => { const step = isGift() ? 3 : meSteps();
  return page(coach(step, step, 'req', 'Choose a card.', 'payment') + helperNote('PAY') +
  optCard('card', 'saved', SAVED_CARD, '', 'Your saved card', S.card === 'saved') +
  (S.newCard ? optCard('card', 'new', `Card ••${S.newCard.last4}`, '', `New card · ${escapeHTML(S.newCard.name)}`, S.card === 'new') : '') +
  btn(S.newCard ? 'Use another new card' : 'Add a different card', 'data-act="startCard" data-go="B7"', 'secondary') +
  `<p class="hint">You will see everything before you pay. Nothing is charged yet.</p>` +
  btn('Review order', 'data-go="SAFE"'), { banner: 'Coach is on', nav: 'Shop' }); };

const safeScreen = () => { const t = totals(), gift = isGift();
  if (!S.cart.length) return cartScreen();
  return page(`<h1>Safe to Pay</h1><p class="hint">Check everything below. You are charged only when you tap Pay.</p>
  <div class="card">${S.cart.map(line => `<div class="line"><span>${ITEMS[line.id].name}${line.qty > 1 ? ' × ' + line.qty : ''}</span><span>${money(ITEMS[line.id].price * line.qty)}</span></div>`).join('')}
  <div class="line"><span>Delivery</span><span>${t.ship ? money(t.ship) : 'Free'}</span></div>
  ${t.prot ? `<div class="line"><span>Protection plan</span><span>${money(t.prot)}</span></div>` : ''}
  ${t.wrap ? `<div class="line"><span>Gift wrap</span><span>${money(t.wrap)}</span></div>` : ''}
  ${gift && S.receipt ? `<div class="line"><span>Gift receipt</span><span>Price hidden</span></div>` : ''}
  <div class="line"><span>State tax</span><span>${money(t.tax)}</span></div>
  <div class="total"><span>Total</span><span>${money(t.total)}</span></div></div>
  ${gift && S.note ? `<div class="card msg"><div class="row between"><b>Gift message</b><button class="link" data-go="C9">Edit</button></div><p>“${escapeHTML(S.giftMessage) || '(empty message)'}”</p></div>` : ''}
  <div class="facts small"><p><b>Paying with</b>${cardLabel()} <button class="link" data-go="PAY">Change</button></p>
  <p><b>Arrives</b>${arrivalText()}</p><p><b>Ships to</b>${escapeHTML(S.ship.name)}, ${escapeHTML(fullAddress(S.ship))}</p></div>
  ${helperNote('SAFE')}
  <p class="ver">✓ Maple &amp; Main is a verified store<br>✓ You can cancel within 1 hour</p>
  ${btn('Pay ' + money(t.total), 'data-act="pay"')}
  ${btn('Change something', `data-go="${gift ? 'C9' : 'B4'}"`, 'secondary')}`, { banner: 'Coach is on', nav: 'Shop' }); };

const productGrid = entries => `<div class="grid">${entries.map(([id, item]) => `<button class="prod" data-go="P/${id}">${tile(item)}<b>${item.name}</b><span>${money(item.price)}</span></button>`).join('')}</div>`;
const under30 = BAGS.filter(b => b.price < 30).map(b => [b.id, ITEMS[b.id]]);
const inCat = cat => Object.entries(ITEMS).filter(([, it]) => it.cat === cat);

const searchResults = () => {
  const matches = searchProducts(S.searchQuery);
  const query = S.searchQuery.trim();
  return `<p role="status" aria-live="polite" aria-atomic="true">${matches.length
    ? `${matches.length} ${matches.length === 1 ? 'product' : 'products'}${query ? ' found' : ' available'}.`
    : 'No products match your search. Try another name or category, such as “bag” or “Kitchen”, or clear your search.'}</p>
  ${productGrid(matches)}`;
};

const addressForm = () => { const f = S.form.addr || (isGift() ? { name: '', street: '', city: '', state: 'TX', zip: '' } : S.ship);
  return page(`<h1>Where should it go?</h1><p class="hint">All fields are required.</p>
  ${field('an', 'Full name', f.name, { ph: 'First and last name', attrs: 'autocomplete="name"' })}
  ${field('as', 'Street address', f.street, { ph: 'Example: 789 Elm St', attrs: 'autocomplete="address-line1"' })}
  ${field('ac', 'City', f.city, { ph: 'Example: Dallas', attrs: 'autocomplete="address-level2"' })}
  <div class="two">${field('ast', 'State', f.state, { ph: 'TX', attrs: 'maxlength="2" autocomplete="address-level1"' })}
  ${field('az', 'ZIP code', f.zip, { ph: '75080', attrs: 'inputmode="numeric" maxlength="5" autocomplete="postal-code"' })}</div>
  ${btn('Save address', 'data-act="saveAddr"')}`, { banner: 'Coach is on', nav: 'Shop' }); };

const SCREENS = {
// ---------- A: Home, Orders, Help ----------
A1: () => { const latest = sortedOrders().find(o => !o.cancelled && o.stage < 3) || sortedOrders()[0];
  return page(`<h1>Hi Robert</h1>
  <h2 class="sec">Your latest order</h2>
  <button class="card order latest" data-go="A3/${latest.id}"><div class="row">${icon('truck')}<div class="grow"><b>${latest.name} · ${orderStatus(latest)}</b>
  <span>${latest.stage === 3 ? 'Delivered ' + latest.delivered : 'Arrives ' + latest.arrives}</span></div></div><span class="more">View details ›</span></button>
  ${btn(`${icon('shop')} Shop at Maple &amp; Main`, 'data-go="B1"')}
  <div class="btns">${btn(`${icon('orders')} My Orders`, 'data-go="A2"', 'secondary tall')}${btn(`${icon('help')} Help &amp; family`, 'data-go="A4"', 'secondary tall')}</div>
  <div class="note"><b>Coach tip</b><p>${S.tips[0].text}</p></div>`, { back: false, nav: 'Home' }); },
A2: () => page(`<h1>My Orders</h1>
  <div class="chips" role="radiogroup" aria-label="Sort orders">${[['new','Newest first'],['arrive','Arriving soonest']].map(([k, l]) => `<button role="radio" aria-checked="${S.orderSort===k}" class="${S.orderSort===k?'filter-primary':''}" data-act="pick" data-key="orderSort" data-val="${k}">${l}</button>`).join('')}</div>
  ${sortedOrders().map(orderCard).join('')}`, { nav: 'Orders' }),
A3: id => { const o = S.orders.find(item => item.id === id) || S.orders[0];
  const done = o.stage === 3;
  return page(`<h1>${o.name}</h1><p class="sub">Order #${o.id} · Ordered ${o.ordered}</p>
  ${o.cancelled ? `<div class="arrive gray"><span>Status</span><strong>Cancelled</strong><small>${o.paid} refunded to ${o.card}</small></div>`
    : `<div class="arrive"><span>${done ? 'Delivered' : 'Arrives'}</span><strong>${done ? o.delivered : o.arrives}</strong></div>`}
  ${o.cancelled ? '' : `<ol class="timeline" aria-label="Delivery progress">${STAGES.map((s, i) => `<li class="${i < o.stage ? 'done' : i === o.stage ? 'now' : ''}"><span></span>${s}${i === o.stage ? ' <em>(now)</em>' : ''}</li>`).join('')}</ol>`}
  <div class="facts">
  <p><b>Items</b>${o.items}</p>
  ${o.shipped ? `<p><b>Shipped</b>${o.shipped}</p>` : ''}
  <p><b>Paid</b>${o.paid} with ${o.card}</p>
  <p><b>Ships to</b>${escapeHTML(o.shipTo)}</p>
  ${o.delivery ? `<p><b>Delivery</b>${o.delivery}</p>` : ''}
  ${o.protection ? `<p><b>Protection plan</b>$8</p>` : ''}
  ${o.giftWrap ? `<p><b>Gift wrap</b>$5</p>` : ''}
  ${o.giftReceipt ? `<p><b>Gift receipt</b>Included. Price hidden.</p>` : ''}
  ${o.giftMessage ? `<p><b>Gift message</b>${escapeHTML(o.giftMessage)}</p>` : ''}
  ${o.returned ? `<p><b>Return</b>Started. A free return label was emailed to you.</p>` : ''}</div>
  ${!o.cancelled && (o.stage === 1 || o.stage === 2) ? btn(`${icon('truck')} Track package`, 'data-overlay="track"', 'secondary') : ''}
  ${!o.cancelled && o.stage === 0 ? `<p class="hint">You can cancel until 1 hour after you paid.</p>${btn('Cancel order', `data-act="askCancel" data-val="${o.id}"`, 'danger')}` : ''}
  ${done && !o.returned ? btn('Start a return', `data-act="askReturn" data-val="${o.id}"`, 'secondary') : ''}
  <p class="ver">✓ Maple &amp; Main is a verified store</p>`, { nav: 'Orders', backTo: 'A2' }); },
A4: () => { const tips = S.tips.filter(t => S.tipFilter === 'all' || t.topic === S.tipFilter);
  return page(`<h1>Help</h1>
  <h2>Family helpers</h2>
  ${Object.values(HELPERS).map(h => `<div class="card row">${avatar(h.name, h.color)}<div class="grow"><b>${h.name}</b><span>${h.role}. Can call you or open a help link.</span></div></div>`).join('')}
  <h2>Common questions</h2>
  <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  <h2>Saved tips (${S.tips.length})</h2>
  <div class="chips wrap" role="radiogroup" aria-label="Filter tips">${Object.entries(TIP_TOPICS).map(([k, l]) => `<button role="radio" aria-checked="${S.tipFilter===k}" class="${S.tipFilter===k?'filter-primary':''}" data-act="pick" data-key="tipFilter" data-val="${k}">${l}</button>`).join('')}</div>
  ${tips.length ? tips.map(t => `<div class="note"><p>${t.text}</p><small>From ${t.from} · ${TIP_TOPICS[t.topic]}</small></div>`).join('') : '<p>No tips in this group yet.</p>'}`, { nav: 'Help' }); },

// ---------- Shop ----------
B1: () => page(`<div class="storehead"><div class="logo"><i>M</i><span>Maple &amp; Main</span></div></div>
  <button class="search" data-go="C1">${icon('search')}Search the store</button>
  <h2>Shop by kind</h2>
  <div class="cats"><button data-go="CAT/kitchen">${icon('coffee')}Kitchen</button><button data-go="GIFTS">${icon('crossbody')}Gifts</button><button data-go="CAT/home">${icon('lamp')}Home</button></div>
  <h2>Popular this week</h2>
  <button class="card row" data-go="P/coffee">${tile(ITEMS.coffee,'sm')}<div class="grow"><b>Coffee maker</b><span>$50 · ${stars(4.5)}</span></div><span class="more">View ›</span></button>
  <button class="card row" data-go="P/blanket">${tile(ITEMS.blanket,'sm')}<div class="grow"><b>Soft throw blanket</b><span>$30 · ${stars(4.8)}</span></div><span class="more">View ›</span></button>`,
  { banner: 'Coach is on', nav: 'Shop', backTo: 'A1' }),
CAT: cat => page(`<h1>${CATS[cat] || 'Shop'}</h1><p class="hint">${inCat(cat).length} products</p>${productGrid(inCat(cat))}`, { banner: 'Coach is on', nav: 'Shop' }),
GIFTS: () => page(`<h1>Gifts</h1><p class="hint">Pick a kind of gift.</p>
  <button class="card row" data-go="CAT/bags">${tile(ITEMS.tan,'sm')}<div class="grow"><b>Bags</b><span>12 styles</span></div><span class="more">›</span></button>
  <button class="card row" data-go="C2">${tile(ITEMS.red,'sm')}<div class="grow"><b>Bags under $30</b><span>${under30.length} styles</span></div><span class="more">›</span></button>
  <button class="card row" data-go="CAT/kitchen">${tile(ITEMS.kettle,'sm')}<div class="grow"><b>For the kitchen</b><span>${inCat('kitchen').length} products</span></div><span class="more">›</span></button>
  <button class="card row" data-go="CAT/home">${tile(ITEMS.blanket,'sm')}<div class="grow"><b>For the home</b><span>${inCat('home').length} products</span></div><span class="more">›</span></button>`, { banner: 'Coach is on', nav: 'Shop' }),
C1: () => page(`<h1>Search the store</h1>
  <form id="product-search" role="search"><label for="search-query">Product name or category</label>
  <div class="search search-field">${icon('search')}<input id="search-query" type="search" value="${escapeHTML(S.searchQuery)}" placeholder="Try bag or Kitchen" aria-controls="search-results"></div>
  <div class="btns">${btn('Search', 'type="submit"')}${btn('Clear search', 'type="button" data-act="clearSearch"', 'secondary')}</div></form>
  <div class="chips"><button class="filter-primary" data-go="C2">Bags under $30</button><button data-go="GIFTS">Gifts</button></div>
  <div id="search-results">${searchResults()}</div>`, { banner: 'Coach is on', nav: 'Shop' }),
C2: () => page(`<h1>Bags under $30</h1>${productGrid(under30)}`, { banner: 'Coach is on', nav: 'Shop' }),
P: id => { const it = ITEMS[id] || ITEMS.coffee, line = S.cart.find(l => l.id === id);
  return page(`${tile(it, 'big')}<h1>${it.name}</h1><div class="row between"><b class="price">${money(it.price)}</b>${stars(it.rating)} <small>${it.buyers} buyers</small></div>
  <p>${it.about}</p><p><b>What buyers say, in plain words:</b> ${it.says}.</p>
  ${line ? `<p class="saved">✓ ${line.qty} already in your cart</p>` : ''}
  ${btn('Add to cart', `data-act="add" data-val="${id}"`)}`, { banner: 'Coach is on', nav: 'Shop' }); },
CART: cartScreen,

// ---------- Checkout ----------
WHO: () => page(`<h1>Who is this order for?</h1><p class="hint">Coach will show the right steps.</p>
  ${optCard('purpose', 'me', 'For me', '', `Send to ${ROBERT.street}`, S.purpose === 'me')}
  ${optCard('purpose', 'gift', 'A gift for someone', '', 'Add gift wrap, a receipt or a message', S.purpose === 'gift')}
  <button class="link" data-overlay="who">What does this mean?</button>
  ${btn('Next', 'data-act="whoNext"')}`, { banner: 'Coach is on', nav: 'Shop' }),
B3: () => page(coach(1, meSteps(), 'req', 'Check where your package will go.', 'shipping') +
  `<div class="card"><b>${escapeHTML(S.ship.name)}</b><span>${escapeHTML(fullAddress(S.ship))}</span></div>` +
  btn('Send to this address', 'data-go="B4"') + btn('Use another address', 'data-act="startAddr" data-go="ADDR"', 'secondary'),
  { banner: 'Coach is on', nav: 'Shop' }),
B4: () => page(coach(2, meSteps(), 'req', 'Choose a delivery speed.', 'delivery') + helperNote('B4') +
  optCard('delivery', 'free', 'Free standard', 'Free', 'Arrives Nov 9 – 11', S.delivery === 'free') +
  optCard('delivery', 'express', 'Express', '$10', 'Arrives Thu, Nov 5', S.delivery === 'express') +
  btn('Next', `data-go="${cartHasProtectable() ? 'B5' : 'PAY'}"`), { banner: 'Coach is on', nav: 'Shop' }),
B5: () => page(coach(3, 4, 'opt', 'You can skip this.', 'protect') + helperNote('B5') +
  `<p>Protection helps pay for repairs if an item breaks.</p>` +
  optCard('protect', '0', 'Skip protection', '$0', 'No extra charge', !S.protect, 'protect') +
  optCard('protect', '1', 'Add protection', '$8', 'Covers repairs', S.protect, 'protect') +
  btn('Next', 'data-go="PAY"'), { banner: 'Coach is on', nav: 'Shop' }),
PAY: payScreen,
B7: () => { const f = S.form.card || {};
  return page(`<h1>Add a card</h1><p class="hint">All fields are required. Example test card: 4111 1111 1111 1111</p>
  ${field('cname', 'Name on card', f.name, { ph: 'As printed on the card', attrs: 'autocomplete="cc-name"' })}
  ${field('cn', 'Card number', f.number, { ph: '16 digits', attrs: 'inputmode="numeric" autocomplete="cc-number" maxlength="19"' })}
  <div class="two">${field('ce', 'Expires (MM/YY)', f.exp, { ph: '08/29', attrs: 'inputmode="numeric" autocomplete="cc-exp" maxlength="5"' })}
  ${field('cs', 'Security code', f.cvv, { ph: '3 digits', attrs: 'inputmode="numeric" autocomplete="cc-csc" maxlength="3"', hint: 'On the back of the card' })}</div>
  ${checkRow('dontSave', 'Don’t save this card after this order', S.dontSave)}
  ${btn('Use this card', 'data-act="saveCard"')}`, { banner: 'Coach is on', nav: 'Shop' }); },
ADDR: addressForm,
SAFE: safeScreen,
DONE: () => { const o = S.orders.find(x => x.id === S.lastOrderId);
  if (!o) return SCREENS.A1();
  return page(`<div class="ok" aria-hidden="true">✓</div><h1>${o.gift ? 'Gift ordered for Emma!' : 'Order placed'}</h1>
  <div class="card"><div class="line"><span>Order</span><b>#${o.id}</b></div><div class="line"><span>Items</span><b>${o.items}</b></div>
  <div class="line"><span>Total paid</span><b>${o.paid}</b></div><div class="line"><span>Card</span><b>${o.card}</b></div>
  <div class="line"><span>Arrives</span><b>${o.arrives}</b></div><div class="line"><span>Ships to</span><b>${escapeHTML(o.shipName)}</b></div></div>
  <p>We’ll email you when it ships. You can cancel within 1 hour in My Orders.</p>
  ${Object.keys(S.tipSaved).length ? `<p class="saved">✓ ${S.helper}’s tip is saved in Help › Saved tips.</p>` : ''}
  ${btn('See it in My Orders', `data-go="A3/${o.id}"`)}${btn('Back to Home', 'data-go="A1"', 'secondary')}`, { back: false, nav: 'Orders' }); },

// ---------- Gift steps ----------
C6: () => page(
  coach(1, 3, 'req', 'Choose who gets this gift.', 'shipping') +
  `<button class="card row address" data-act="shipEmma" data-go="C9">${avatar('Emma','#C0612B')}<div class="grow"><b>Emma (granddaughter)</b><span>${fullAddress(EMMA)}</span></div></button>` +
  btn('Enter a new address', 'data-act="startAddr" data-go="ADDR"', 'secondary'),
  { banner: 'Coach is on', nav: 'Shop' }),
C9: () => page(
  coach(2, 3, 'opt', 'Choose any gift extras you want. You can skip all of them.', 'gift') + helperNote('C9') +
  checkRow('receipt', 'Gift receipt (no prices shown)', S.receipt, 'Free') +
  checkRow('wrap', 'Gift wrap', S.wrap, '+$5') +
  checkRow('note', 'Gift message', S.note, 'Free') +
  (S.note ? `<div><label for="giftMessage">Message for ${escapeHTML(S.ship.name.split(' ')[0])}</label><textarea id="giftMessage" data-bind="giftMessage" maxlength="180" placeholder="Write your message">${escapeHTML(S.giftMessage)}</textarea><small>${S.giftMessage.length}/180 characters</small></div>` : '') +
  btn('Next', 'data-go="PAY"'), { banner: 'Coach is on', nav: 'Shop' }),

// ---------- Family help ----------
C10: () => { const h = HELPERS[S.helper];
  return page(`<h1>Ask family for help</h1><p class="hint">Who should help you?</p>
  ${Object.values(HELPERS).map(x => optCard('helper', x.name, x.name, '', x.role, S.helper === x.name)).join('')}
  <div class="card share"><b>What ${h.name} will see</b>
  <p>✓ The screen you are on and your choices<br>✓ Your cart and total<br>✗ Not your full card number<br>✗ ${h.name} cannot tap or pay</p></div>
  <div class="btns">${btn(`${icon('phone')} Call ${h.name}`, 'data-act="call"')}${btn(`${icon('link')} Send a link`, 'data-act="askLink"', 'secondary')}</div>
  ${btn('Not now', `data-go="${S.helpFrom || 'A1'}"`, 'secondary ghost')}`, { banner: 'Coach is on', nav: 'Help', backTo: S.helpFrom || 'A1' }); },
C11: () => { const h = HELPERS[S.helper], on = S.helpStage === 'connected';
  return page(`${avatar(h.name, h.color)}<h1>${on ? h.name + ' is on the call' : 'Calling ' + h.name + '…'}</h1>
  <span class="badge ${on ? 'b-green' : 'b-teal'}" role="status">${on ? '● Connected' : 'Ringing…'}</span>
  <p>${on ? h.name + ' can now see your screen. Only you can tap or pay.' : 'Waiting for ' + h.name + ' to answer.'}</p>
  ${on ? btn('Continue with ' + h.name, 'data-act="startHelping"') : ''}${btn('Hang up', 'data-act="stopHelp"', 'danger')}`, { nav: 'Help', backTo: 'C10', cart: false })
  .replace('<main>', '<main class="big-center">'); },
C12: () => { const h = HELPERS[S.helper], on = S.helpStage === 'connected';
  return page(`${avatar(h.name, h.color)}<h1>${on ? h.name + ' opened the link' : 'Link sent to ' + h.name}</h1>
  <span class="badge ${on ? 'b-green' : 'b-teal'}" role="status">${on ? '● Connected' : 'Waiting for ' + h.name + ' to open it…'}</span>
  <p>${on ? h.name + ' can now see your screen. Only you can tap or pay.' : 'We sent a text message with a help link.'}</p>
  ${on ? btn('Continue with ' + h.name, 'data-act="startHelping"') : ''}${btn('Stop sharing', 'data-act="stopHelp"', 'danger')}`, { nav: 'Help', backTo: 'C10', cart: false })
  .replace('<main>', '<main class="big-center">'); }
};
