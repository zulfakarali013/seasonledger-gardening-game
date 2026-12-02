// The four seasons of Tumbuh Vale: names, palettes, and the shape of a 28-day year.
// The calendar strip at the top of the screen is drawn from this table alone.

export const SEASONS = [
  {
    id: 'spring', name: 'SPRING', short: 'Semi', days: 7,
    sky: '#bfe3c0', skyLow: '#e8f3d8', soil: '#6d4c33', soilDry: '#8a6a48',
    grass: '#79b657', grassDark: '#639a45', path: '#cbb489', accent: '#e58bb1',
    banner: 'The Vale wakes. Sow quick greens before the rains turn.',
  },
  {
    id: 'summer', name: 'SUMMER', short: 'Panas', days: 7,
    sky: '#a8d8f0', skyLow: '#fdf3c4', soil: '#755233', soilDry: '#9a744e',
    grass: '#8fbf4d', grassDark: '#74a53c', path: '#d6bd8d', accent: '#f2b234',
    banner: 'Long light, thirsty beds. The can earns its keep now.',
  },
  {
    id: 'autumn', name: 'AUTUMN', short: 'Gugur', days: 7,
    sky: '#f0c9a0', skyLow: '#f7e3c0', soil: '#5f4128', soilDry: '#7d5a38',
    grass: '#b3a04e', grassDark: '#96853d', path: '#c9a26b', accent: '#d96f32',
    banner: 'The Ledger weighs every bed. Fill the basket before frost.',
  },
  {
    id: 'winter', name: 'WINTER', short: 'Dingin', days: 7,
    sky: '#c3d4e8', skyLow: '#eef3f8', soil: '#4e3a2a', soilDry: '#66503a',
    grass: '#9db8a4', grassDark: '#7f9c88', path: '#cfc4ae', accent: '#7fb2d9',
    banner: 'Frost keeps the books now. Only the hardy lines still grow.',
  },
];

export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;
export const FESTIVAL_DAY = 28;

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}

export function seasonIndex(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % 4;
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
