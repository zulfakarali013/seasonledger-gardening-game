// What the Keeper owns: a seed pouch, a basket of harvested fruit by quality, and a purse.
// Selling and delivering move fruit out of the basket; the shop moves coins into seeds,
// spray charges and the Longspout can.

import { CROPS, QUALITY_MULT, priceOf } from './crops.js';

export function makeInventory() {
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 0;
  seeds.zipbean = 3;
  seeds.dewlentil = 2;
  seeds.starcarrot = 1;
  return {
    seeds,                 // cropId -> count
    basket: {},            // cropId -> [pale, standard, gold] counts
    coins: 40,
    earnedSeason: 0,       // coins earned since the season began (the Ledger's target line)
    earnedYear: 0,
    harvestedYear: 0,
    harvestedSeason: 0,
  };
}

export function addFruit(inv, cropId, quality, count) {
  if (!inv.basket[cropId]) inv.basket[cropId] = [0, 0, 0];
  inv.basket[cropId][quality] += count;
}

export function basketCount(inv, cropId) {
  const row = inv.basket[cropId];
  return row ? row[0] + row[1] + row[2] : 0;
}

export function basketTotal(inv) {
  return Object.keys(inv.basket).reduce((sum, id) => sum + basketCount(inv, id), 0);
}

export function seedTotal(inv) {
  return Object.values(inv.seeds).reduce((a, b) => a + b, 0);
}

// Take up to `count` fruit of a crop out of the basket, best quality first (orders pay for
// the fruit, and a Keeper delivers the good ones). Returns how many were taken and their
// plain market worth at quality multipliers.
export function takeFruit(inv, cropId, count, day, seasonIdx, crop) {
  const row = inv.basket[cropId];
  if (!row) return { taken: 0, worth: 0 };
  let left = count;
  let worth = 0;
  const base = priceOf(crop, day, seasonIdx);
  for (let q = 2; q >= 0 && left > 0; q -= 1) {
    const take = Math.min(left, row[q]);
    row[q] -= take;
    left -= take;
    worth += Math.round(base * QUALITY_MULT[q]) * take;
  }
  return { taken: count - left, worth };
}

// Sell the whole basket at the market stall. Returns the coins gained.
export function sellBasket(inv, day, seasonIdx) {
  let gained = 0;
  for (const crop of CROPS) {
    const row = inv.basket[crop.id];
    if (!row) continue;
    const base = priceOf(crop, day, seasonIdx);
    for (let q = 0; q < 3; q += 1) {
      gained += Math.round(base * QUALITY_MULT[q]) * row[q];
      row[q] = 0;
    }
  }
  inv.coins += gained;
  inv.earnedSeason += gained;
  inv.earnedYear += gained;
  return gained;
}
