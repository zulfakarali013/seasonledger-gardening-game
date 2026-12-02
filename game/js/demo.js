// Screenshot scenes, staged through the game's own state so the frames are frames of the
// real game: a day-19 autumn harvest for the cover, a summer storm with pests for the
// diagnosis, the Crop Book, and the day-28 festival. Same seed, same scene, every time.

import { makeState } from './state.js';
import { makeRng } from './random.js';
import { drawYear, WEATHERS } from './weather.js';
import { plant } from './beds.js';

function setBed(state, i, cropId, progress, moisture, richness, extra = {}) {
  const bed = state.beds[i];
  if (cropId) {
    plant(bed, cropId);
    bed.progress = progress;
    bed.ageDays = Math.max(1, Math.round(progress * 4));
    bed.caredDays = bed.ageDays;
  }
  bed.moisture = moisture;
  bed.richness = richness;
  Object.assign(bed, extra);
}

function setSeeds(state, table) {
  for (const [id, n] of Object.entries(table)) state.inv.seeds[id] = n;
}

function setBasket(state, table) {
  for (const [id, row] of Object.entries(table)) state.inv.basket[id] = row;
}

// COVER — Autumn, day 19/28: the harvest at its height, the Keeper mid-watering.
function sceneHarvest() {
  const state = makeState(7);
  state.day = 19;
  state.weatherYear = drawYear(makeRng(99), 0);
  state.weatherYear[18] = WEATHERS.sun;
  const B = (i, c, p, m, r, x) => setBed(state, i, c, p, m, r, x);
  B(0, 'plumpkin', 1, 70, 55); B(1, 'ambercorn', 1, 64, 48); B(2, 'plumpkin', 0.66, 58, 40);
  B(3, 'orchardplum', 0.3, 72, 66); B(4, 'zipbean', 1, 50, 35); B(5, 'sunberry', 0.55, 44, 30);
  B(6, 'ambercorn', 0.85, 61, 52); setBed(state, 7, null, 0, 40, 78);
  B(8, 'moonmelon', 1, 68, 44); B(9, 'pepperbell', 0.4, 52, 58); B(10, 'starcarrot', 0.12, 80, 70);
  B(11, 'plumpkin', 0.55, 36, 28); B(12, 'frostkale', 0.25, 66, 60); B(13, 'ambercorn', 1, 74, 50);
  setBed(state, 14, null, 0, 30, 45);
  B(15, 'dewlentil', 0.62, 57, 42); B(16, 'snowpea', 0.08, 82, 72); B(17, 'orchardplum', 1, 63, 38);
  B(18, 'emberroot', 0.45, 49, 64); B(19, 'sunberry', 1, 59, 33); B(20, 'zipbean', 0.3, 71, 55);
  B(21, 'plumpkin', 0.75, 54, 47); B(22, 'ambercorn', 0.5, 62, 51); B(23, 'frostkale', 0.9, 69, 57);
  state.inv.coins = 186;
  state.inv.earnedSeason = 168;
  state.inv.harvestedSeason = 23;
  setSeeds(state, { zipbean: 2, dewlentil: 1, starcarrot: 0, sunberry: 1, moonmelon: 0, pepperbell: 2, plumpkin: 3, ambercorn: 2, orchardplum: 1, frostkale: 2, snowpea: 1, emberroot: 0 });
  setBasket(state, { plumpkin: [0, 1, 1], ambercorn: [0, 2, 1], sunberry: [1, 1, 0] });
  state.belt.hand = 'can';
  state.belt.canWater = 6;
  state.belt.spray = 4;
  state.belt.seedInHand = 'plumpkin';
  state.book.stars = 2;
  state.book.deliveredSeason = 1;
  state.book.orders = [
    { id: 91, folkId: 'sari', cropId: 'ambercorn', count: 3, dueDay: 21, bonus: 0.5 },
    { id: 92, folkId: 'rye', cropId: 'plumpkin', count: 2, dueDay: 20, bonus: 0.55 },
  ];
  state.book.nextId = 93;
  state.pickedBed = 8;
  state.pluck = { bed: 8, kind: 'water', t: 0.2 };
  state.harvestMarks = [{ bed: 0, text: '+1 Plumpkin', t: 0.3 }, { bed: 13, text: '+2 Ambercorn', t: 0.55 }];
  state.ticker = 'PANEN RAYA — the great picking is on. Festival prices come on day 28.';
  state.dayFrac = 0.45;
  state.screen = 'garden';
  return state;
}

// Screenshot 2 — Summer, day 11: a storm over the garden, caterpillars found at dawn.
function sceneStorm() {
  const state = makeState(11);
  state.day = 11;
  state.weatherYear = drawYear(makeRng(41), 0);
  state.weatherYear[10] = WEATHERS.storm;
  const B = (i, c, p, m, r, x) => setBed(state, i, c, p, m, r, x);
  B(0, 'sunberry', 1, 62, 50); B(1, 'moonmelon', 0.62, 55, 44);
  B(2, 'pepperbell', 0.6, 48, 40, { pest: 'caterpillar', pestDays: 1 });
  B(3, 'zipbean', 1, 70, 36); B(4, 'sunberry', 0.35, 58, 52); B(5, 'ambercorn', 0.22, 66, 60);
  B(6, 'moonmelon', 0.3, 44, 34); B(7, 'pepperbell', 1, 73, 47);
  B(8, 'starcarrot', 0.55, 51, 43);
  B(9, 'sunberry', 0.5, 39, 30, { pest: 'aphid', pestDays: 1 });
  B(10, 'dewlentil', 0.8, 68, 49); setBed(state, 11, null, 0, 58, 66);
  B(12, 'plumpkin', 0.15, 77, 71); B(13, 'zipbean', 0.45, 60, 38);
  setBed(state, 14, null, 0, 47, 55);
  B(15, 'sunberry', 0.9, 64, 41); B(16, 'pepperbell', 0.28, 53, 57);
  B(17, 'moonmelon', 1, 69, 46); B(18, 'ambercorn', 0.4, 57, 62);
  B(19, 'frostkale', 0.18, 74, 68); B(20, 'sunberry', 0.66, 46, 33);
  B(21, 'zipbean', 0.1, 81, 73); B(22, 'pepperbell', 0.75, 59, 44);
  B(23, 'dewlentil', 0.33, 63, 50);
  state.inv.coins = 96;
  state.inv.earnedSeason = 74;
  state.inv.harvestedSeason = 9;
  setSeeds(state, { zipbean: 1, dewlentil: 2, starcarrot: 1, sunberry: 2, moonmelon: 1, pepperbell: 1, plumpkin: 1, ambercorn: 0, orchardplum: 0, frostkale: 1, snowpea: 0, emberroot: 0 });
  setBasket(state, { sunberry: [0, 1, 1], zipbean: [0, 2, 0] });
  state.belt.hand = 'spray';
  state.belt.canWater = 8;
  state.belt.spray = 5;
  state.book.stars = 1;
  state.book.orders = [
    { id: 51, folkId: 'pip', cropId: 'sunberry', count: 2, dueDay: 13, bonus: 0.6 },
    { id: 52, folkId: 'bram', cropId: 'moonmelon', count: 2, dueDay: 15, bonus: 0.4 },
  ];
  state.book.nextId = 53;
  state.pickedBed = 2;
  state.pluck = { bed: 2, kind: 'spray', t: 0.2 };
  state.morning = ['Caterpillars arrived on bed 3 in the night.', 'Aphids were seen on bed 10.'];
  state.dayFrac = 0.3;
  state.screen = 'garden';
  return state;
}

// Screenshot 3 — the Crop Book & Shop, summer day 8, purse full enough to plan with.
function sceneBook() {
  const state = makeState(5);
  state.day = 8;
  state.inv.coins = 132;
  state.book.stars = 2;
  setSeeds(state, { zipbean: 2, dewlentil: 1, starcarrot: 1, sunberry: 2, moonmelon: 0, pepperbell: 1, plumpkin: 1, ambercorn: 2, orchardplum: 0, frostkale: 1, snowpea: 1, emberroot: 0 });
  setBed(state, 0, 'sunberry', 0.5, 60, 50);
  setBed(state, 1, 'zipbean', 1, 55, 40);
  setBed(state, 6, 'moonmelon', 0.25, 66, 58);
  state.screen = 'book';
  return state;
}

// Screenshot 4 — Day 28: the Harvest Festival reads the year's Ledger aloud.
function sceneFestival() {
  const state = makeState(3);
  state.day = 28;
  const B = (i, c, p, m, r, x) => setBed(state, i, c, p, m, r, x);
  B(0, 'plumpkin', 1, 66, 52); B(1, 'ambercorn', 1, 70, 48); B(2, 'frostkale', 1, 74, 55);
  B(3, 'emberroot', 0.85, 60, 61); B(4, 'plumpkin', 1, 63, 44); B(5, 'snowpea', 1, 78, 58);
  B(6, 'ambercorn', 0.9, 68, 50); B(7, 'orchardplum', 1, 59, 39);
  B(8, 'frostkale', 0.7, 72, 63); B(9, 'plumpkin', 0.95, 65, 47);
  state.inv.coins = 402;
  state.inv.earnedSeason = 236;
  state.inv.harvestedSeason = 31;
  state.book.stars = 5;
  state.book.deliveredSeason = 2;
  state.book.orders = [];
  state.yearReport = {
    year: 1, earned: 913, harvested: 88, orders: 6, stars: 5,
    byCrop: { plumpkin: 14, ambercorn: 18, zipbean: 12, sunberry: 11, moonmelon: 6, frostkale: 9, starcarrot: 7, pepperbell: 6, snowpea: 5 },
  };
  state.screen = 'festival';
  return state;
}

export function stageShot(name) {
  if (name === 'storm') return sceneStorm();
  if (name === 'book') return sceneBook();
  if (name === 'festival') return sceneFestival();
  return sceneHarvest();
}
