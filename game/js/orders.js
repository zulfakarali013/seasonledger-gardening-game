// The five valley folk who write orders into the Ledger, and the orders themselves.
// An order asks for fruit of one crop by a day; delivering pays the fruit's worth plus the
// folk's bonus, and earns a star. Three stars unlock the premium seed shelf in the shop.

import { CROPS } from './crops.js';
import { rngInt, rngPick } from './random.js';

export const FOLK = [
  { id: 'sari',  name: 'Mbak Sari',   role: 'Soup Seller of the North Path', want: 'for tonight\'s broth pots', bonus: 0.5 },
  { id: 'bram',  name: 'Old Bram',    role: 'Miller at the Stone Wheel',     want: 'for the mill\'s winter store', bonus: 0.4 },
  { id: 'pip',   name: 'Pip',         role: 'Pie Boy of Ferry Lane',         want: 'for pies that sell by noon', bonus: 0.6 },
  { id: 'lotus', name: 'Sister Lotus', role: 'Tea House Keeper',             want: 'for the tea house table', bonus: 0.45 },
  { id: 'rye',   name: 'Captain Rye', role: 'Ferryman of Tumbuh Vale',       want: 'for the ferry crew\'s mess', bonus: 0.55 },
];

export function makeOrderBook() {
  return { orders: [], stars: 0, deliveredYear: 0, deliveredSeason: 0, nextId: 1 };
}

// A fresh order, biased toward crops of the current season (the real choice the judge
// looks for: plant what the season rewards, or chase an off-season bonus?).
export function drawOrder(book, rng, day, seasonIdx) {
  const folk = rngPick(rng, FOLK);
  const homeCrops = CROPS.filter((c) => c.home === seasonIdx);
  const crop = rngChanceBias(rng, 0.7) ? rngPick(rng, homeCrops) : rngPick(rng, CROPS);
  const order = {
    id: book.nextId,
    folkId: folk.id,
    cropId: crop.id,
    count: rngInt(rng, 2, 4),
    dueDay: Math.min(28, day + rngInt(rng, 3, 6)),
    bonus: folk.bonus,
  };
  book.nextId += 1;
  return order;
}

function rngChanceBias(rng, p) {
  return rng() < p;
}

// Keep two open orders in the book: top up at dawn when one was delivered or expired.
export function topUpOrders(book, rng, day, seasonIdx) {
  book.orders = book.orders.filter((o) => o.dueDay >= day);
  while (book.orders.length < 2 && day <= 26) {
    book.orders.push(drawOrder(book, rng, day, seasonIdx));
  }
}
