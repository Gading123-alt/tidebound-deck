// Card pool. Every card has a dry face and a soaked face: when the Tide
// reaches 6, cards in hand flip to their soaked text and cost 1 less.
// Effects are data, interpreted by combat.js:
//   dmg, hits, block, draw, energy, tide, brine (poison), vuln, weak,
//   strength, heal, gold, all (hits every enemy), exhaust, retain.
export const CARDS = [
  { id: 'strike', name: 'Lantern Strike', kind: 'Attack', cost: 1, icon: '🏮',
    text: 'Deal 6 damage.', fx: { dmg: 6 },
    soakText: 'Deal 10 damage.', soakFx: { dmg: 10 } },
  { id: 'guard', name: 'Oilskin Guard', kind: 'Skill', cost: 1, icon: '🧥',
    text: 'Gain 7 Block.', fx: { block: 7 },
    soakText: 'Gain 12 Block.', soakFx: { block: 12 } },
  { id: 'splash', name: 'Bucket Splash', kind: 'Attack', cost: 1, icon: '🪣',
    text: 'Deal 4 damage. Raise Tide +1.', fx: { dmg: 4, tide: 1 },
    soakText: 'Deal 7 damage. Raise Tide +2.', soakFx: { dmg: 7, tide: 2 } },
  { id: 'net', name: 'Fishing Net', kind: 'Skill', cost: 1, icon: '🕸️',
    text: 'Apply 2 Weak.', fx: { weak: 2 },
    soakText: 'Apply 3 Weak and 2 Vulnerable.', soakFx: { weak: 3, vuln: 2 } },
  { id: 'harpoon', name: 'Harpoon', kind: 'Attack', cost: 2, icon: '🔱',
    text: 'Deal 14 damage.', fx: { dmg: 14 },
    soakText: 'Deal 20 damage. Draw 1.', soakFx: { dmg: 20, draw: 1 } },
  { id: 'brine', name: 'Brine Jar', kind: 'Skill', cost: 1, icon: '🧂',
    text: 'Apply 5 Brine (poison).', fx: { brine: 5 },
    soakText: 'Apply 9 Brine.', soakFx: { brine: 9 } },
  { id: 'wave', name: 'Breakwater Wave', kind: 'Attack', cost: 2, icon: '🌊',
    text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8, all: 1 },
    soakText: 'Deal 13 to ALL. Raise Tide +1.', soakFx: { dmg: 13, all: 1, tide: 1 } },
  { id: 'anchor', name: 'Drop Anchor', kind: 'Attack', cost: 2, icon: '⚓',
    text: 'Deal 11 damage. Gain 6 Block.', fx: { dmg: 11, block: 6 },
    soakText: 'Deal 16 damage. Gain 10 Block.', soakFx: { dmg: 16, block: 10 } },
  { id: 'gull', name: 'Angry Gull', kind: 'Attack', cost: 0, icon: '🕊️',
    text: 'Deal 3 damage twice.', fx: { dmg: 3, hits: 2 },
    soakText: 'Deal 4 damage three times.', soakFx: { dmg: 4, hits: 3 } },
  { id: 'compass', name: 'True Compass', kind: 'Skill', cost: 0, icon: '🧭',
    text: 'Draw 2 cards.', fx: { draw: 2 },
    soakText: 'Draw 3 cards. Gain 1 Energy.', soakFx: { draw: 3, energy: 1 } },
  { id: 'rum', name: 'Sailor Rum', kind: 'Skill', cost: 1, icon: '🍶',
    text: 'Gain 2 Strength. Exhaust.', fx: { strength: 2, exhaust: 1 },
    soakText: 'Gain 3 Strength. Heal 4. Exhaust.', soakFx: { strength: 3, heal: 4, exhaust: 1 } },
  { id: 'bell', name: 'Fog Bell', kind: 'Skill', cost: 1, icon: '🔔',
    text: 'ALL enemies gain 2 Weak.', fx: { weak: 2, all: 1 },
    soakText: 'ALL gain 3 Weak, 2 Vulnerable.', soakFx: { weak: 3, vuln: 2, all: 1 } },
  { id: 'kraken', name: 'Kraken Grasp', kind: 'Attack', cost: 3, icon: '🐙',
    text: 'Deal 9 damage three times.', fx: { dmg: 9, hits: 3 },
    soakText: 'Deal 11 damage four times.', soakFx: { dmg: 11, hits: 4 } },
  { id: 'reef', name: 'Coral Reef', kind: 'Skill', cost: 2, icon: '🪸',
    text: 'Gain 14 Block. Retain.', fx: { block: 14, retain: 1 },
    soakText: 'Gain 20 Block. Draw 1.', soakFx: { block: 20, draw: 1 } },
  { id: 'storm', name: 'Call the Storm', kind: 'Power', cost: 2, icon: '⛈️',
    text: 'Raise Tide +4. Draw 1.', fx: { tide: 4, draw: 1 },
    soakText: 'Raise Tide +5. Gain 2 Energy.', soakFx: { tide: 5, energy: 2 } },
  { id: 'pearl', name: 'Black Pearl', kind: 'Skill', cost: 0, icon: '🦪',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: 1 },
    soakText: 'Gain 2 Energy. Draw 1. Exhaust.', soakFx: { energy: 2, draw: 1, exhaust: 1 } },
  { id: 'shark', name: 'Shark Bite', kind: 'Attack', cost: 1, icon: '🦈',
    text: 'Deal 8 damage. Apply 1 Vulnerable.', fx: { dmg: 8, vuln: 1 },
    soakText: 'Deal 12 damage. Apply 2 Vulnerable.', soakFx: { dmg: 12, vuln: 2 } },
  { id: 'lighthouse', name: 'Lighthouse Beam', kind: 'Attack', cost: 2, icon: '🗼',
    text: 'Deal 12 to ALL. Apply 1 Weak to ALL.', fx: { dmg: 12, weak: 1, all: 1 },
    soakText: 'Deal 17 to ALL. Apply 2 Weak to ALL.', soakFx: { dmg: 17, weak: 2, all: 1 } },
  { id: 'tidepool', name: 'Tide Pool', kind: 'Skill', cost: 1, icon: '🐚',
    text: 'Heal 5. Draw 1.', fx: { heal: 5, draw: 1 },
    soakText: 'Heal 9. Draw 2.', soakFx: { heal: 9, draw: 2 } },
  { id: 'cannon', name: 'Deck Cannon', kind: 'Attack', cost: 3, icon: '💣',
    text: 'Deal 26 damage.', fx: { dmg: 26 },
    soakText: 'Deal 36 damage. Raise Tide +2.', soakFx: { dmg: 36, tide: 2 } },
  { id: 'sail', name: 'Full Sail', kind: 'Skill', cost: 1, icon: '⛵',
    text: 'Draw 2. Raise Tide +1.', fx: { draw: 2, tide: 1 },
    soakText: 'Draw 3. Raise Tide +2.', soakFx: { draw: 3, tide: 2 } },
  { id: 'eel', name: 'Electric Eel', kind: 'Attack', cost: 1, icon: '⚡',
    text: 'Deal 5 damage. Gain 1 Energy.', fx: { dmg: 5, energy: 1 },
    soakText: 'Deal 9 damage. Gain 2 Energy.', soakFx: { dmg: 9, energy: 2 } },
  { id: 'barnacle', name: 'Barnacle Skin', kind: 'Power', cost: 1, icon: '🐌',
    text: 'Gain 9 Block. Gain 1 Strength.', fx: { block: 9, strength: 1 },
    soakText: 'Gain 13 Block. Gain 2 Strength.', soakFx: { block: 13, strength: 2 } },
  { id: 'whirlpool', name: 'Whirlpool', kind: 'Attack', cost: 2, icon: '🌀',
    text: 'Deal 6 to ALL twice.', fx: { dmg: 6, hits: 2, all: 1 },
    soakText: 'Deal 8 to ALL three times.', soakFx: { dmg: 8, hits: 3, all: 1 } },
  { id: 'treasure', name: 'Sunken Treasure', kind: 'Skill', cost: 1, icon: '💰',
    text: 'Gain 35 gold. Draw 1.', fx: { gold: 35, draw: 1 },
    soakText: 'Gain 60 gold. Draw 2.', soakFx: { gold: 60, draw: 2 } },
  { id: 'siren', name: 'Siren Song', kind: 'Skill', cost: 2, icon: '🧜',
    text: 'ALL enemies: 3 Weak, 3 Vulnerable.', fx: { weak: 3, vuln: 3, all: 1 },
    soakText: 'ALL: 4 Weak, 4 Vulnerable, 6 Brine.', soakFx: { weak: 4, vuln: 4, brine: 6, all: 1 } },
  { id: 'iceberg', name: 'Iceberg', kind: 'Attack', cost: 2, icon: '🧊',
    text: 'Deal 16 damage. Gain 8 Block.', fx: { dmg: 16, block: 8 },
    soakText: 'Deal 22 damage. Gain 12 Block.', soakFx: { dmg: 22, block: 12 } },
  { id: 'plankton', name: 'Glow Plankton', kind: 'Skill', cost: 0, icon: '✨',
    text: 'Raise Tide +2.', fx: { tide: 2 },
    soakText: 'Raise Tide +3. Draw 1.', soakFx: { tide: 3, draw: 1 } },
  { id: 'mutiny', name: 'Mutiny!', kind: 'Attack', cost: 1, icon: '🏴‍☠️',
    text: 'Deal 7 damage. Draw 1.', fx: { dmg: 7, draw: 1 },
    soakText: 'Deal 11 damage. Draw 2.', soakFx: { dmg: 11, draw: 2 } },
  { id: 'deep', name: 'The Deep Answers', kind: 'Power', cost: 3, icon: '🌑',
    text: 'Deal 18 to ALL. Heal 6.', fx: { dmg: 18, all: 1, heal: 6 },
    soakText: 'Deal 26 to ALL. Heal 10.', soakFx: { dmg: 26, all: 1, heal: 10 } },
  { id: 'oar', name: 'Broken Oar', kind: 'Attack', cost: 0, icon: '🛶',
    text: 'Deal 4 damage.', fx: { dmg: 4 },
    soakText: 'Deal 7 damage.', soakFx: { dmg: 7 } },
  { id: 'mist', name: 'Sea Mist', kind: 'Skill', cost: 1, icon: '🌫️',
    text: 'Gain 6 Block. ALL gain 1 Weak.', fx: { block: 6, weak: 1, all: 1 },
    soakText: 'Gain 10 Block. ALL gain 2 Weak.', soakFx: { block: 10, weak: 2, all: 1 } },
  { id: 'leviathan', name: 'Leviathan Tail', kind: 'Attack', cost: 3, icon: '🐋',
    text: 'Deal 15 to ALL. Raise Tide +3.', fx: { dmg: 15, all: 1, tide: 3 },
    soakText: 'Deal 21 to ALL. Raise Tide +4.', soakFx: { dmg: 21, all: 1, tide: 4 } },
  { id: 'drown', name: 'Drown the Deck', kind: 'Skill', cost: 1, icon: '🃏',
    text: 'Raise Tide +3. Draw 2. Exhaust.', fx: { tide: 3, draw: 2, exhaust: 1 },
    soakText: 'Raise Tide +4. Draw 3. Exhaust.', soakFx: { tide: 4, draw: 3, exhaust: 1 } },
  { id: 'keeper', name: "Keeper's Oath", kind: 'Power', cost: 2, icon: '🕯️',
    text: 'Gain 3 Strength. Heal 5.', fx: { strength: 3, heal: 5 },
    soakText: 'Gain 4 Strength. Heal 9. Draw 1.', soakFx: { strength: 4, heal: 9, draw: 1 } },
  { id: 'undertow', name: 'Undertow', kind: 'Attack', cost: 1, icon: '🌊',
    text: 'Deal 6 damage. Apply 4 Brine.', fx: { dmg: 6, brine: 4 },
    soakText: 'Deal 9 damage. Apply 8 Brine.', soakFx: { dmg: 9, brine: 8 } },
];

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard',
  'splash', 'splash', 'net',
];

export function cardById(id) {
  return CARDS.find(c => c.id === id);
}

export function upgraded(card) {
  // Rest-site upgrade: +3 damage / +3 block baked into a copy.
  const copy = JSON.parse(JSON.stringify(card));
  copy.name = card.name + '+';
  copy.upgraded = true;
  for (const fx of [copy.fx, copy.soakFx]) {
    if (fx.dmg) fx.dmg += 3;
    if (fx.block) fx.block += 3;
  }
  copy.text = card.text.replace(/\d+/, n => String(Number(n) + 3));
  copy.soakText = card.soakText.replace(/\d+/, n => String(Number(n) + 3));
  return copy;
}
