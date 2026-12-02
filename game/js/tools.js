// The four tools of the Keeper, one always in hand, and what each does to a bed.
// The IN HAND panel on screen is drawn from this table and the live charges below.

import { clamp } from './beds.js';

export const TOOLS = [
  { id: 'can',    name: 'Watering Can', key: '1', blurb: 'Pour: bed moisture +40. Refills at the well.' },
  { id: 'hoe',    name: 'Hoe',          key: '2', blurb: 'Till an empty bed: richness +18. Clears the withered.' },
  { id: 'spray',  name: 'Pest Spray',   key: '3', blurb: 'One charge cures one bed of pests.' },
  { id: 'basket', name: 'Harvest Basket', key: '4', blurb: 'Pick a ripe bed into the basket.' },
];

export function makeToolbelt() {
  return {
    hand: 'can',        // tool id currently held
    canWater: 10,       // pours left before the well
    canSize: 10,        // 10, or 14 after the Longspout upgrade
    spray: 6,           // spray charges
    seedInHand: 'zipbean',
  };
}

// Try to work `bed` with the tool in hand. Returns a short result line for the ticker,
// or null when the tool does nothing there. `inv` is the inventory (seeds are spent from it).
export function workBed(belt, bed, inv) {
  if (belt.hand === 'can') {
    if (!bed.cropId || bed.dead) return 'Nothing planted there to water.';
    if (belt.canWater <= 0) return 'The can is empty — click the well to refill.';
    if (bed.moisture >= 97) return 'That bed is already soaked.';
    belt.canWater -= 1;
    bed.moisture = clamp(bed.moisture + 40, 0, 100);
    return `Watered bed ${bed.index + 1} (${Math.round(bed.moisture)}% moist).`;
  }
  if (belt.hand === 'hoe') {
    if (bed.dead) {
      bed.cropId = null; bed.dead = false; bed.progress = 0; bed.pest = null;
      return `Cleared the withered bed ${bed.index + 1}.`;
    }
    if (bed.cropId) return 'The hoe cannot work a planted bed.';
    if (bed.tilledToday) return 'Already tilled today.';
    bed.tilledToday = true;
    bed.richness = clamp(bed.richness + 18, 0, 100);
    return `Tilled bed ${bed.index + 1} (richness ${Math.round(bed.richness)}%).`;
  }
  if (belt.hand === 'spray') {
    if (!bed.pest) return 'No pests on that bed.';
    if (belt.spray <= 0) return 'The spray is empty — buy charges at the shop (B).';
    belt.spray -= 1;
    const what = bed.pest === 'aphid' ? 'Aphids' : 'Caterpillars';
    bed.pest = null;
    return `${what} cleared from bed ${bed.index + 1}.`;
  }
  if (belt.hand === 'basket') {
    if (!bed.cropId || bed.dead) return 'Nothing to pick there.';
    if (bed.progress < 1) return 'Not ripe yet.';
    return 'HARVEST'; // the state module turns this into fruit, quality and coins-worth
  }
  return null;
}

// Plant the seed in hand on an empty bed. Returns a result line or null.
export function plantBed(belt, bed, inv) {
  if (bed.cropId || bed.dead) return null;
  if ((inv.seeds[belt.seedInHand] ?? 0) <= 0) return `No ${belt.seedInHand} seed left — buy more at the shop (B).`;
  inv.seeds[belt.seedInHand] -= 1;
  return 'PLANT';
}
