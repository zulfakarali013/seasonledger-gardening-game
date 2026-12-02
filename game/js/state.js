// State: the whole garden in one object, the day/night cycle that moves it, and the
// season and year turns. Everything deterministic — one seeded stream drives weather,
// pests and orders, so a seed always tells the same year.

import { makeRng } from './random.js';
import { makeBeds, nightInBed, clearBed, plant } from './beds.js';
import { drawYear, weatherOn } from './weather.js';
import { pestNight } from './pests.js';
import { makeInventory, addFruit, sellBasket, takeFruit, basketCount } from './inventory.js';
import { makeToolbelt, workBed, plantBed } from './tools.js';
import { makeOrderBook, topUpOrders, FOLK } from './orders.js';
import { cropById, qualityOf } from './crops.js';
import { seasonIndex, DAYS_PER_SEASON } from './seasons.js';
import { seasonGrade } from './ledger.js';

export function makeState(seed) {
  const rng = makeRng(seed);
  const state = {
    seed,
    rng,
    day: 1,
    year: 1,
    beds: makeBeds(),
    inv: makeInventory(),
    belt: makeToolbelt(),
    book: makeOrderBook(),
    weatherYear: drawYear(rng, 0),
    screen: 'title',        // title | garden | book | summary | festival
    ticker: 'Welcome to the Ledger Gardens of Tumbuh Vale.',
    morning: [],            // last night's report lines
    lastSeason: null,       // {season, grade, earned, harvested, orders} after a season closes
    yearReport: null,       // filled on day 28's festival
    pickedBed: -1,
    dayFrac: 0,             // 0..1 through the waking day (sun arc)
    harvestMarks: [],       // floating "+N" celebrations, {x, y, text, t}
    seasonHarvest: {},      // cropId -> count this season, for the audit
    yearHarvest: {},        // cropId -> count this year, for the festival report
  };
  topUpOrders(state.book, rng, 1, 0);
  return state;
}

export function todayWeather(state) {
  return weatherOn(state.weatherYear, state.day);
}

// Work a bed with whatever is in hand (or plant, when the seed pouch is the hand).
// Returns nothing; the result line lands in state.ticker.
export function actOnBed(state, index) {
  const bed = state.beds[index];
  state.pickedBed = index;
  if (state.belt.hand === 'seed') {
    const crop = cropById(state.belt.seedInHand);
    const res = plantBed(state.belt, bed, state.inv);
    if (res === 'PLANT') {
      plant(bed, crop.id);
      state.ticker = `Sowed ${crop.name} on bed ${index + 1}. It wants ${crop.days} nights.`;
      state.pluck = { bed: index, kind: 'plant', t: 0 };
    } else {
      state.ticker = res ?? 'The pouch cannot sow there.';
    }
    return;
  }
  const res = workBed(state.belt, bed, state.inv);
  if (res === 'HARVEST') {
    const crop = cropById(bed.cropId);
    const quality = qualityOf(bed);
    addFruit(state.inv, crop.id, quality, crop.yield);
    state.inv.harvestedYear += crop.yield;
    state.inv.harvestedSeason += crop.yield;
    state.seasonHarvest[crop.id] = (state.seasonHarvest[crop.id] ?? 0) + crop.yield;
    state.yearHarvest[crop.id] = (state.yearHarvest[crop.id] ?? 0) + crop.yield;
    state.harvestMarks.push({ bed: index, text: `+${crop.yield} ${crop.name}`, t: 0 });
    state.ticker = `Picked ${crop.yield} ${crop.name} (${['Pale', 'Standard', 'Gold'][quality]}) from bed ${index + 1}.`;
    state.pluck = { bed: index, kind: 'harvest', t: 0 };
    clearBed(bed);
  } else if (res) {
    state.ticker = res;
    if (res.startsWith('Watered')) state.pluck = { bed: index, kind: 'water', t: 0 };
    if (res.startsWith('Caterpillars') || res.startsWith('Aphids')) state.pluck = { bed: index, kind: 'spray', t: 0 };
  }
}

// Deliver an open order from the basket. Returns a result line.
export function deliverOrder(state, orderId) {
  const order = state.book.orders.find((o) => o.id === orderId);
  if (!order) return 'That order has left the book.';
  const crop = cropById(order.cropId);
  if (basketCount(state.inv, order.cropId) < order.count) {
    return `The basket holds ${basketCount(state.inv, order.cropId)} of ${order.count} ${crop.name}.`;
  }
  const { worth } = takeFruit(state.inv, order.cropId, order.count, state.day, seasonIndex(state.day), crop);
  const paid = worth + Math.round(worth * order.bonus);
  state.inv.coins += paid;
  state.inv.earnedSeason += paid;
  state.inv.earnedYear += paid;
  state.book.stars += 1;
  state.book.deliveredYear += 1;
  state.book.deliveredSeason += 1;
  state.book.orders = state.book.orders.filter((o) => o.id !== orderId);
  const folk = FOLK.find((f) => f.id === order.folkId);
  return `${folk.name} takes ${order.count} ${crop.name} ${folk.want} — paid ${paid} coins (+${Math.round(order.bonus * 100)}% thanks).`;
}

// Sleep: the night tick. Growth, weather, pests, expiries — then the morning report.
export function endDay(state) {
  const seasonIdx = seasonIndex(state.day);
  const weather = todayWeather(state);
  const report = [];
  for (const bed of state.beds) {
    for (const ev of nightInBed(bed, weather, seasonIdx)) {
      if (ev.kind === 'ripe') report.push(`${ev.crop} is ripe on bed ${ev.bed + 1}.`);
      if (ev.kind === 'withered') report.push(`${ev.crop} withered on bed ${ev.bed + 1} — three dry nights.`);
      if (ev.kind === 'eaten') report.push(`Caterpillars chewed the ${ev.crop} on bed ${ev.bed + 1}.`);
    }
  }
  for (const ev of pestNight(state.beds, state.rng, weather)) {
    if (ev.kind === 'pest') report.push(`${ev.pest === 'aphid' ? 'Aphids' : 'Caterpillars'} arrived on bed ${ev.bed + 1}.`);
    if (ev.kind === 'washed') report.push(`The storm washed the aphids off bed ${ev.bed + 1}.`);
    if (ev.kind === 'ladybird') report.push(`Ladybirds cleared bed ${ev.bed + 1} in the night.`);
  }
  const expired = state.book.orders.filter((o) => o.dueDay < state.day + 1);
  for (const o of expired) {
    const folk = FOLK.find((f) => f.id === o.folkId);
    report.push(`${folk.name}'s order for ${cropById(o.cropId).name} lapsed unfilled.`);
  }

  const wasSeasonEnd = state.day % DAYS_PER_SEASON === 0;
  const wasYearEnd = state.day === 28;
  state.day += 1;
  state.dayFrac = 0;
  state.morning = report.slice(0, 4);
  topUpOrders(state.book, state.rng, state.day, seasonIndex(state.day));

  if (wasYearEnd) {
    state.yearReport = {
      year: state.year,
      earned: state.inv.earnedYear,
      harvested: state.inv.harvestedYear,
      orders: state.book.deliveredYear,
      stars: state.book.stars,
      byCrop: { ...state.yearHarvest },
    };
    state.screen = 'festival';
  } else if (wasSeasonEnd) {
    state.lastSeason = {
      season: seasonIdx,
      grade: seasonGrade(state.inv, state.book),
      earned: state.inv.earnedSeason,
      harvested: state.inv.harvestedSeason,
      orders: state.book.deliveredSeason,
      byCrop: { ...state.seasonHarvest },
    };
    state.inv.earnedSeason = 0;
    state.inv.harvestedSeason = 0;
    state.book.deliveredSeason = 0;
    state.seasonHarvest = {};
    state.screen = 'summary';
  }
  const w = todayWeather(state);
  state.ticker = `Day ${state.day} — ${w.name}. ${w.note}`;
}

// Begin the next year after the festival: beds cleared, purse and tools kept.
export function nextYear(state) {
  state.year += 1;
  state.day = 1;
  state.dayFrac = 0;
  for (const bed of state.beds) clearBed(bed);
  state.inv.earnedYear = 0;
  state.inv.harvestedYear = 0;
  state.inv.earnedSeason = 0;
  state.inv.harvestedSeason = 0;
  state.book = makeOrderBook();
  state.weatherYear = drawYear(state.rng, 0);
  state.seasonHarvest = {};
  state.yearHarvest = {};
  state.yearReport = null;
  state.screen = 'garden';
  topUpOrders(state.book, state.rng, 1, 0);
  state.ticker = `Year ${state.year}. The Ledger opens a fresh page.`;
}

export { sellBasket };
