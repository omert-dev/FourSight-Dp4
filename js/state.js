// ---- Shared data + app state. Edit hardcoded data here. ----
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const SAVED_CARD = 'Visa ••1234';
const TAX = 0.10; // whole-dollar tax to keep prices simple
const ROBERT = { name: 'Robert Hall', street: '123 Real St', city: 'Richardson', state: 'TX', zip: '75080' };
const EMMA = { name: 'Emma Hall', street: '456 Real St', city: 'Plano', state: 'TX', zip: '75024' };
const fullAddress = a => `${a.street}, ${a.city}, ${a.state} ${a.zip}`;
const HELPERS = {
  Lisa: { name: 'Lisa', role: 'Daughter', color: '#7A4E9E' },
  Mark: { name: 'Mark', role: 'Son', color: '#2E7D4F' }
};

// Each bag has its own shape so the thumbnails are easy to tell apart.
const BAGS = [
  { id: 'tan',   name: 'Tan crossbody bag',    price: 20, color: '#D9B98F', icon: 'crossbody', says: 'sturdy, color matches photo, good gift' },
  { id: 'black', name: 'Black tote',           price: 15, color: '#AEB7BE', icon: 'tote',      says: 'roomy, easy to clean, comfortable straps' },
  { id: 'red',   name: 'Red mini bag',         price: 10, color: '#E39A86', icon: 'mini',      says: 'small but holds a phone, bright color' },
  { id: 'sage',  name: 'Sage green pouch bag', price: 25, color: '#9DB59E', icon: 'pouch',     says: 'light, zipper works well, nice size' },
  { id: 'navy',  name: 'Navy shoulder bag',    price: 40, color: '#9FB1CF', icon: 'shoulder',  says: 'looks nicer than the price, holds a lot' },
  { id: 'cream', name: 'Cream leather purse',  price: 45, color: '#EADFCB', icon: 'purse',     says: 'soft leather, shows dirt a little' },
  { id: 'brown', name: 'Brown satchel',        price: 50, color: '#C79E80', icon: 'satchel',   says: 'heavy duty, feels like it will last' },
  { id: 'plum',  name: 'Plum travel bag',      price: 65, color: '#C2A0B8', icon: 'duffel',    says: 'great size for trips, a bit heavy' },
  { id: 'blue',  name: 'Blue phone bag',       price: 18, color: '#A9C0E0', icon: 'phonebag',  says: 'easy to carry, fits a phone and keys' },
  { id: 'rose',  name: 'Rose zip pouch',       price: 22, color: '#E2B3B9', icon: 'pouch',     says: 'smooth zipper, useful pockets, cheerful color' },
  { id: 'gray',  name: 'Gray work tote',       price: 35, color: '#C3C9CD', icon: 'tote',      says: 'stands upright, roomy inside, strong handles' },
  { id: 'gold',  name: 'Golden evening bag',   price: 55, color: '#DCC690', icon: 'clutch',    says: 'dressy but simple, secure clasp, compact size' }
];
const ITEMS = {
  coffee:  { name: 'Coffee maker', cat: 'kitchen', price: 50, icon: 'coffee', color: '#E8DCCB', protect: true, rating: 4.5, buyers: 318,
             says: 'makes 12 cups, easy to clean, simple on/off switch', about: '12-cup drip coffee maker with a glass pot, a large on/off switch and a 1-year warranty.' },
  kettle:  { name: 'Electric kettle', cat: 'kitchen', price: 25, icon: 'kettle', color: '#D7E4E2', protect: true, rating: 4.7, buyers: 540,
             says: 'boils fast, shuts off by itself, light to lift', about: '1.7-liter kettle that turns off by itself when the water boils.' },
  bowls:   { name: 'Mixing bowl set', cat: 'kitchen', price: 18, icon: 'bowl', color: '#F0E2C8', rating: 4.6, buyers: 205,
             says: 'nests together, non-slip bottoms, sturdy', about: 'Set of 3 bowls that stack inside each other to save space.' },
  blanket: { name: 'Soft throw blanket', cat: 'home', price: 30, icon: 'blanket', color: '#D9CDE6', rating: 4.8, buyers: 410,
             says: 'very soft, warm but light, washes well', about: '50 × 60 inch fleece blanket. Machine washable.' },
  lamp:    { name: 'Reading lamp', cat: 'home', price: 35, icon: 'lamp', color: '#F3E6B5', protect: true, rating: 4.4, buyers: 167,
             says: 'bright, easy touch switch, bends where you need it', about: 'Touch lamp with three brightness levels and a bendable neck.' },
  towels:  { name: 'Dish towels (6)', cat: 'home', price: 15, icon: 'towel', color: '#CFE0EA', rating: 4.5, buyers: 289,
             says: 'thick, dries fast, nice colors', about: 'Six cotton dish towels in three colors.' }
};
BAGS.forEach(b => ITEMS[b.id] = { name: b.name, cat: 'bags', price: b.price, icon: b.icon, color: b.color, rating: 4.6, buyers: 212,
  says: b.says, about: 'A bag from our Gifts collection. Free returns for 30 days.' });
const CATS = { kitchen: 'Kitchen', home: 'Home', bags: 'Bags' };

const searchProducts = query => {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return Object.entries(ITEMS).filter(([, item]) => {
    const text = `${item.name} ${CATS[item.cat]} ${item.cat === 'bags' ? 'gift gifts handbag purse' : ''}`.toLowerCase();
    return terms.every(term => text.includes(term));
  });
};

const STAGES = ['Ordered', 'Shipped', 'Out for delivery', 'Delivered'];
const fresh = () => ({
  cart: [], purpose: null, delivery: 'free', protect: false, searchQuery: '',
  card: 'saved', newCard: null, dontSave: true, errors: {}, form: {},
  receipt: false, wrap: false, note: false, giftMessage: '',
  ship: { ...ROBERT }, overlay: null, lastOrderId: null, nextId: 1046,
  helper: 'Lisa', helping: false, helpFrom: null, helpStage: null, tipSaved: {},
  tipFilter: 'all', orderSort: 'new',
  tips: [
    { text: 'Check the delivery date before you pay.', topic: 'pay', from: 'Lisa' },
    { text: 'Never read your card number to someone who calls you.', topic: 'safe', from: 'Mark' }
  ],
  orders: [
    { id: '1045', name: 'Toaster', items: 'Toaster', stage: 1, ordered: 'Wed, Oct 28', orderedN: 1028, shipped: 'Fri, Oct 30', arrives: 'Fri, Nov 6', arrivesN: 1106,
      paid: '$30', card: SAVED_CARD, shipTo: fullAddress(ROBERT) },
    { id: '1032', name: 'Kettle', items: 'Kettle', stage: 3, ordered: 'Tue, Sep 8', orderedN: 908, delivered: 'Sat, Sep 12', arrivesN: 912,
      paid: '$25', card: SAVED_CARD, shipTo: fullAddress(ROBERT) },
    { id: '1017', name: 'Dish towels', items: 'Dish towels (6)', stage: 3, ordered: 'Thu, Jul 30', orderedN: 730, delivered: 'Mon, Aug 3', arrivesN: 803,
      paid: '$15', card: SAVED_CARD, shipTo: fullAddress(ROBERT) }
  ]
});
let S = fresh();

const cartCount = () => S.cart.reduce((n, line) => n + line.qty, 0);
const cartHasProtectable = () => S.cart.some(line => ITEMS[line.id].protect);
const isGift = () => S.purpose === 'gift';
const cardLabel = () => S.card === 'new' && S.newCard ? `Card ••${S.newCard.last4} (${S.newCard.name})` : SAVED_CARD;
const arrivalText = () => !isGift() && S.delivery === 'express' ? 'Thu, Nov 5' : 'Mon, Nov 9 – Wed, Nov 11';
const meSteps = () => cartHasProtectable() ? 4 : 3;

function totals() {
  const items = S.cart.reduce((sum, line) => sum + ITEMS[line.id].price * line.qty, 0);
  const ship = !isGift() && S.delivery === 'express' ? 10 : 0;
  const prot = !isGift() && S.protect && cartHasProtectable() ? 8 : 0;
  const wrap = isGift() && S.wrap ? 5 : 0;
  const tax = Math.round(items * TAX);
  return { items, ship, prot, wrap, tax, total: items + ship + prot + wrap + tax };
}
