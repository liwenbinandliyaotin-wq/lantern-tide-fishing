// The lake's residents: rarity, size, fight and what the market pays per kilo.
export const SPECIES = [
  { id: 'minnow',   name: 'Dawn Minnow',     rarity: 1, weight: 46, kg: [0.08, 0.35], coinsPerKg: 26,  fight: 0.55, body: '#b8d4e8', fin: '#7fa8c9', belly: '#eef6fb' },
  { id: 'perch',    name: 'Copper Perch',    rarity: 1, weight: 30, kg: [0.3, 1.1],   coinsPerKg: 34,  fight: 0.8,  body: '#d98a4b', fin: '#a85a2a', belly: '#f6d9b8' },
  { id: 'trout',    name: 'Mist Trout',      rarity: 2, weight: 18, kg: [0.6, 2.4],   coinsPerKg: 48,  fight: 1.05, body: '#8fb8a8', fin: '#4f7d6b', belly: '#e8f2e4' },
  { id: 'carp',     name: 'Lantern Carp',    rarity: 2, weight: 12, kg: [1.2, 4.2],   coinsPerKg: 44,  fight: 1.0,  body: '#e0b84f', fin: '#b07f24', belly: '#fbeec4' },
  { id: 'pike',     name: 'Jade Pike',       rarity: 3, weight: 8,  kg: [1.8, 5.5],   coinsPerKg: 66,  fight: 1.35, body: '#4f9e6e', fin: '#2c6b45', belly: '#d9efc9' },
  { id: 'catfish',  name: 'Moon Catfish',    rarity: 3, weight: 5,  kg: [2.5, 7.5],   coinsPerKg: 72,  fight: 1.25, body: '#5b6fa6', fin: '#39497a', belly: '#cfd9f2' },
  { id: 'koi',      name: 'Ember Koi',       rarity: 4, weight: 2.4, kg: [1.0, 3.4],  coinsPerKg: 150, fight: 1.5,  body: '#e4572e', fin: '#a83a1c', belly: '#fff3e2' },
  { id: 'sturgeon', name: 'Gilded Sturgeon', rarity: 5, weight: 1.1, kg: [6.0, 14.0], coinsPerKg: 130, fight: 1.8,  body: '#c9a227', fin: '#8a6d14', belly: '#f7ead0' },
];

export const RARITY_LABEL = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

// Three upgrade tracks sold between casts; each level lists its price in coins.
export const SHOP = [
  { id: 'rod',  name: 'Willow Rod',   blurb: 'Wider bite window, steadier reel', prices: [40, 90, 170] },
  { id: 'line', name: 'Silk Line',    blurb: 'Tension climbs slower, snaps less', prices: [35, 80, 150] },
  { id: 'bait', name: 'Glow Bait',    blurb: 'Fish bite sooner and rarer',       prices: [30, 70, 140] },
];

export function rankForDay(coinsEarned, caught) {
  if (coinsEarned >= 650) return { grade: 'S', title: 'Lantern Keeper of the Lake' };
  if (coinsEarned >= 420) return { grade: 'A', title: 'Dawn Market Favorite' };
  if (coinsEarned >= 260) return { grade: 'B', title: 'Steady Hand on the Dock' };
  if (coinsEarned >= 120 || caught >= 5) return { grade: 'C', title: 'A Fair Morning Out' };
  return { grade: 'D', title: 'The Fish Send Their Regards' };
}
