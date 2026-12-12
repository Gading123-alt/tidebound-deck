// data.js — the biting deck: cards, creatures, relics, floor map.
'use strict';
const CARDS = {
  strike:   { name: 'Strike', cost: 1, kind: 'attack', art: '⚔️', dmg: 8, text: 'Deal 8 damage.', bite: 1 },
  heavy:    { name: 'Mawbreaker', cost: 2, kind: 'attack', art: '🪓', dmg: 16, text: 'Deal 16 damage.', bite: 2 },
  twin:     { name: 'Twin Fangs', cost: 1, kind: 'attack', art: '🦷', dmg: 4, hits: 2, text: 'Deal 4 damage twice.', bite: 1 },
  guard:    { name: 'Guard', cost: 1, kind: 'skill', art: '🛡', block: 10, text: 'Gain 10 Block.', bite: 1 },
  wall:     { name: 'Bone Wall', cost: 2, kind: 'skill', art: '🧱', block: 16, text: 'Gain 16 Block.', bite: 2 },
  draw:     { name: 'Second Mouth', cost: 0, kind: 'skill', art: '👄', draw: 2, text: 'Draw 2 cards. They bite too.', bite: 0 },
  ignite:   { name: 'Ignite', cost: 1, kind: 'attack', art: '🔥', dmg: 5, ash: 2, text: 'Deal 5. Gain 2 ash.', bite: 1 },
  ashfall:  { name: 'Ashfall', cost: 2, kind: 'attack', art: '🌋', dmgPerAsh: 3, text: 'Deal 3 damage per ash. Spend all ash.', bite: 3 },
  feast:    { name: 'Feast', cost: 1, kind: 'skill', art: '🍖', heal: 6, text: 'Heal 6 HP.', bite: 1 },
  venom:    { name: 'Venom Kiss', cost: 1, kind: 'attack', art: '🐍', dmg: 3, poison: 4, text: 'Deal 3. Apply 4 poison.', bite: 1 },
  rage:     { name: 'Kept Rage', cost: 1, kind: 'power', art: '😤', strength: 2, text: 'Gain 2 Strength. Kept cards bite +0.', bite: 0 },
  mirror:   { name: 'Mirror Teeth', cost: 1, kind: 'skill', art: '🪞', block: 5, dmg: 5, text: 'Gain 5 Block. Deal 5.', bite: 1 },
  gamble:   { name: 'Loaded Die', cost: 0, kind: 'skill', art: '🎲', energy: 1, draw: 1, text: 'Gain 1 Energy. Draw 1.', bite: 2 },
  execution:{ name: 'Execution', cost: 3, kind: 'attack', art: '☠️', dmg: 30, text: 'Deal 30 damage.', bite: 4 },
};
const CREATURES = [
  { face: '👹', name: 'The First Biter', hp: 42, atk: 9 },
  { face: '🦇', name: 'Choir of Bats', hp: 48, atk: 10 },
  { face: '🕷️', name: 'Widow of the Stair', hp: 56, atk: 11 },
  { face: '🐺', name: 'The Landlord Wolf', hp: 64, atk: 12 },
  { face: '🦉', name: 'Owl of Late Fees', hp: 70, atk: 13 },
  { face: '🐗', name: 'Sir Charges-A-Lot', hp: 82, atk: 14 },
  { face: '🦂', name: 'The Polite Scorpion', hp: 88, atk: 15 },
  { face: '🐙', name: 'Eight-Handed Auditor', hp: 96, atk: 16 },
  { face: '🦖', name: 'Grandma Rex', hp: 110, atk: 17 },
  { face: '👺', name: 'The Mask Collector', hp: 118, atk: 18 },
  { face: '🐲', name: 'Dragon of Compound Interest', hp: 132, atk: 19 },
  { face: '🦑', name: 'The Deep Accountant', hp: 140, atk: 20 },
  { face: '👾', name: 'Glitch in the Maw', hp: 152, atk: 21 },
  { face: '💀', name: 'The Previous Climber', hp: 164, atk: 22 },
  { face: '👁️', name: 'THE MAW ITSELF', hp: 210, atk: 24 },
];
const RELICS = [
  { art: '🧦', name: 'Thick Socks', text: 'Bites deal 1 less (min 0).' },
  { art: '🕯️', name: 'Stubborn Candle', text: '+1 Energy on turn 1.' },
  { art: '🍯', name: 'Honey Jar', text: 'Heal 4 after each fight.' },
  { art: '🪙', name: 'Lucky Molar', text: '+25 gold after elites.' },
  { art: '🧲', name: 'Ash Magnet', text: 'Burning a card gives +1 ash.' },
  { art: '📿', name: 'Beads of Patience', text: '+8 max HP.' },
];
const FLOOR_KINDS = ['fight','fight','event','fight','elite','rest','fight','shop','fight','elite','event','fight','rest','elite','boss'];
const KIND_ICON = { fight: '⚔️', elite: '👑', event: '❓', rest: '🔥', shop: '🛒', boss: '👁️' };
function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
