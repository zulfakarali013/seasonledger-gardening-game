// The twelve crops of the Ledger Gardens. Three belong to each season, but any seed may be
// sown in any season: a crop in its own season grows faster and sells at the season bonus,
// a crop far from home crawls. Fields:
//   seed  price of one seed        days   nights of growth from sowing to ripe
//   value market price of one fruit thirst water the bed loses each night
//   appetite  soil richness the crop eats while it grows
//   yield how many fruit one ripe bed gives   home  the season it belongs to

export const CROPS = [
  // Spring — quick, forgiving, small money.
  { id: 'zipbean',    name: 'Zipbean',    home: 0, seed: 3,  days: 2, value: 8,  thirst: 9,  appetite: 4, yield: 2, hue: '#58b368', fruit: '#3f9950' },
  { id: 'dewlentil',  name: 'Dew Lentil', home: 0, seed: 4,  days: 3, value: 11, thirst: 7,  appetite: 5, yield: 2, hue: '#7cc47f', fruit: '#a8d97c' },
  { id: 'starcarrot', name: 'Starcarrot', home: 0, seed: 5,  days: 4, value: 15, thirst: 8,  appetite: 7, yield: 1, hue: '#7fae4c', fruit: '#f08a2e' },
  // Summer — thirsty, rich, demanding.
  { id: 'sunberry',   name: 'Sunberry',   home: 1, seed: 6,  days: 3, value: 16, thirst: 13, appetite: 6, yield: 2, hue: '#4f9e57', fruit: '#e8452c' },
  { id: 'moonmelon',  name: 'Moonmelon',  home: 1, seed: 9,  days: 5, value: 27, thirst: 14, appetite: 9, yield: 1, hue: '#3e8e4f', fruit: '#cfe86b' },
  { id: 'pepperbell', name: 'Pepperbell', home: 1, seed: 7,  days: 4, value: 20, thirst: 11, appetite: 7, yield: 2, hue: '#5da24a', fruit: '#f2b234' },
  // Autumn — slow wealth, hungry for rich soil.
  { id: 'plumpkin',   name: 'Plumpkin',   home: 2, seed: 8,  days: 5, value: 26, thirst: 10, appetite: 10, yield: 1, hue: '#6d9e3f', fruit: '#e07b28' },
  { id: 'ambercorn',  name: 'Ambercorn',  home: 2, seed: 6,  days: 4, value: 19, thirst: 9,  appetite: 8, yield: 2, hue: '#8aa843', fruit: '#f5c93f' },
  { id: 'orchardplum', name: 'Orchard Plum', home: 2, seed: 11, days: 6, value: 34, thirst: 8, appetite: 11, yield: 1, hue: '#5c8a4a', fruit: '#7a4a9e' },
  // Winter — hardy, patient, frost-proof.
  { id: 'frostkale',  name: 'Frostkale',  home: 3, seed: 5,  days: 4, value: 17, thirst: 6,  appetite: 5, yield: 2, hue: '#4a7d6b', fruit: '#9fd8c9' },
  { id: 'snowpea',    name: 'Snowpea',    home: 3, seed: 4,  days: 3, value: 12, thirst: 6,  appetite: 4, yield: 2, hue: '#6fa287', fruit: '#dff2df' },
  { id: 'emberroot',  name: 'Emberroot',  home: 3, seed: 10, days: 6, value: 31, thirst: 7,  appetite: 9, yield: 1, hue: '#557d5a', fruit: '#d94f30' },
];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ripe'];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

// Growth stage 0..3 from progress 0..1: the last stage is only reached at full progress.
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.5) return 2;
  if (progress >= 0.2) return 1;
  return 0;
}

// Sell price of one fruit of `crop` on `day`: season bonus in its home season, festival lift on day 28.
export function priceOf(crop, day, seasonIdx) {
  let price = crop.value;
  if (crop.home === seasonIdx) price = Math.round(price * 1.3);
  if (day === 28) price = Math.round(price * 1.25);
  return price;
}

// Quality of a harvested fruit, from how the bed was kept: 2 gold, 1 standard, 0 pale.
export function qualityOf(bed) {
  const care = bed.caredDays / Math.max(1, bed.ageDays);
  if (care >= 0.8 && bed.pestDays === 0) return 2;
  if (care >= 0.45) return 1;
  return 0;
}

export const QUALITY_NAMES = ['Pale', 'Standard', 'Gold'];
export const QUALITY_MULT = [0.6, 1, 1.5];
