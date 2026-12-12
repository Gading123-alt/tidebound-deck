// Enemy roster. Intents cycle through each enemy's move list so a fight
// is readable: the icon above a foe is exactly what it will do next.
// Moves: {type:'attack', dmg, hits} {type:'defend', block}
//        {type:'buff', strength} {type:'debuff', weak/vuln on player}
export const ENEMIES = [
  { id: 'crab', name: 'Lantern Crab', icon: '🦀', hp: 34, tier: 1, hue: 12,
    moves: [{ type: 'attack', dmg: 7 }, { type: 'defend', block: 8 }, { type: 'attack', dmg: 9 }] },
  { id: 'jelly', name: 'Jelly Drifter', icon: '🪼', hp: 28, tier: 1, hue: 285,
    moves: [{ type: 'debuff', weak: 1 }, { type: 'attack', dmg: 6, hits: 2 }, { type: 'attack', dmg: 8 }] },
  { id: 'gullpack', name: 'Gull Pack', icon: '🕊️', hp: 26, tier: 1, hue: 200,
    moves: [{ type: 'attack', dmg: 4, hits: 3 }, { type: 'attack', dmg: 8 }, { type: 'buff', strength: 2 }] },
  { id: 'urchin', name: 'Spike Urchin', icon: '🦔', hp: 40, tier: 1, hue: 330,
    moves: [{ type: 'defend', block: 10 }, { type: 'attack', dmg: 11 }, { type: 'attack', dmg: 7 }] },
  { id: 'squid', name: 'Ink Squid', icon: '🦑', hp: 44, tier: 2, hue: 260,
    moves: [{ type: 'attack', dmg: 10 }, { type: 'debuff', vuln: 2 }, { type: 'attack', dmg: 6, hits: 2 }] },
  { id: 'eel', name: 'Storm Eel', icon: '🐍', hp: 48, tier: 2, hue: 55,
    moves: [{ type: 'attack', dmg: 12 }, { type: 'buff', strength: 3 }, { type: 'attack', dmg: 8, hits: 2 }] },
  { id: 'turtle', name: 'Reefback Turtle', icon: '🐢', hp: 72, tier: 2, hue: 140,
    moves: [{ type: 'defend', block: 16 }, { type: 'attack', dmg: 13 }, { type: 'defend', block: 10 }] },
  { id: 'siren', name: 'Siren of the Shallows', icon: '🧜', hp: 58, tier: 2, hue: 190,
    moves: [{ type: 'debuff', weak: 2 }, { type: 'attack', dmg: 14 }, { type: 'buff', strength: 2 }] },
  { id: 'shark', name: 'Reef Shark', icon: '🦈', hp: 66, tier: 3, hue: 210,
    moves: [{ type: 'attack', dmg: 16 }, { type: 'attack', dmg: 9, hits: 2 }, { type: 'buff', strength: 3 }] },
  { id: 'octopus', name: 'Vault Octopus', icon: '🐙', hp: 78, tier: 3, hue: 300,
    moves: [{ type: 'attack', dmg: 7, hits: 3 }, { type: 'defend', block: 14 }, { type: 'attack', dmg: 18 }] },
  { id: 'ghostship', name: 'Ghost Schooner', icon: '⛵', hp: 88, tier: 3, hue: 230,
    moves: [{ type: 'attack', dmg: 15 }, { type: 'debuff', vuln: 2 }, { type: 'attack', dmg: 20 }] },
  { id: 'angler', name: 'Abyss Angler', icon: '🐡', hp: 70, tier: 3, hue: 35,
    moves: [{ type: 'buff', strength: 4 }, { type: 'attack', dmg: 17 }, { type: 'attack', dmg: 10, hits: 2 }] },
  { id: 'leviathan', name: 'Young Leviathan', icon: '🐋', hp: 110, tier: 4, hue: 205,
    moves: [{ type: 'attack', dmg: 19 }, { type: 'defend', block: 18 }, { type: 'attack', dmg: 11, hits: 3 }] },
  { id: 'drownedking', name: 'The Drowned King', icon: '👑', hp: 175, tier: 5, hue: 45, boss: true,
    moves: [
      { type: 'attack', dmg: 13, hits: 2 }, { type: 'buff', strength: 3 },
      { type: 'attack', dmg: 26 }, { type: 'debuff', weak: 2, vuln: 1 },
      { type: 'defend', block: 24 },
    ] },
];

export function enemyById(id) {
  return ENEMIES.find(e => e.id === id);
}

export function encounterFor(rng, floor, kind) {
  // Floors 1-5 tier 1, 6-10 tier 2, 11-14 tier 3; elites punch up a tier.
  const baseTier = floor <= 5 ? 1 : floor <= 10 ? 2 : 3;
  const tier = kind === 'elite' ? Math.min(4, baseTier + 1) : baseTier;
  const pool = ENEMIES.filter(e => e.tier === tier && !e.boss);
  const count = kind === 'elite' ? rng.int(1, 2) : rng.int(1, floor > 3 ? 3 : 2);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool).id);
  if (kind === 'elite' && count === 1) group.push(rng.pick(pool).id);
  return group;
}
