// The card pool. Every card you play becomes a room of the dungeon behind
// you — and every card you discard may come back wearing teeth.
export const CARDS = {
  strike:    { name: 'Ember Strike', cost: 1, type: 'attack', icon: '🗡️', color: '#ef4444', dmg: 7, text: 'Deal 7 damage.' },
  guard:     { name: 'Stone Guard', cost: 1, type: 'skill', icon: '🛡️', color: '#38bdf8', block: 7, text: 'Gain 7 block.' },
  twin:      { name: 'Twin Fangs', cost: 1, type: 'attack', icon: '🐺', color: '#f97316', dmg: 4, hits: 2, text: 'Deal 4 damage twice.' },
  venom:     { name: 'Venom Ink', cost: 1, type: 'skill', icon: '🧪', color: '#84cc16', poison: 5, text: 'Apply 5 poison. It ticks every turn.' },
  shatter:   { name: 'Shatter', cost: 2, type: 'attack', icon: '💥', color: '#dc2626', dmg: 13, vuln: 2, text: 'Deal 13. Apply 2 vulnerable (+50% damage taken).' },
  wall:      { name: 'Iron Wall', cost: 2, type: 'skill', icon: '🧱', color: '#64748b', block: 15, text: 'Gain 15 block.' },
  surge:     { name: 'Adrenal Surge', cost: 0, type: 'skill', icon: '⚡', color: '#facc15', energy: 1, draw: 1, exhaust: true, text: 'Gain 1 energy. Draw 1. Exhaust.' },
  focus:     { name: 'Battle Focus', cost: 1, type: 'power', icon: '🔥', color: '#fb923c', strength: 2, text: 'Gain 2 strength for this fight.' },
  drain:     { name: 'Soul Drain', cost: 1, type: 'attack', icon: '🩸', color: '#a855f7', dmg: 6, heal: 4, text: 'Deal 6. Heal 4.' },
  cyclone:   { name: 'Cyclone', cost: 2, type: 'attack', icon: '🌪️', color: '#22d3ee', dmg: 9, draw: 2, text: 'Deal 9. Draw 2 cards.' },
  aegis:     { name: 'Aegis Bloom', cost: 1, type: 'skill', icon: '🌸', color: '#f472b6', block: 5, heal: 3, text: 'Gain 5 block. Heal 3.' },
  execute:   { name: 'Execute', cost: 2, type: 'attack', icon: '⚔️', color: '#991b1b', dmg: 10, execute: 2, text: 'Deal 10. Double against a wounded enemy (<50% HP).' },
  mirror:    { name: 'Mirror Ward', cost: 1, type: 'skill', icon: '🪞', color: '#e2e8f0', block: 4, reflect: 6, text: 'Gain 4 block. Reflect 6 next hit.' },
  avalanche: { name: 'Avalanche', cost: 3, type: 'attack', icon: '🏔️', color: '#93c5fd', dmg: 26, text: 'Deal 26 damage. The mountain agrees.' },
  phoenix:   { name: 'Phoenix Heart', cost: 2, type: 'power', icon: '🦅', color: '#f59e0b', strength: 1, heal: 8, text: 'Gain 1 strength. Heal 8.' },
  trap:      { name: 'Thorn Trap', cost: 1, type: 'skill', icon: '🌵', color: '#16a34a', poison: 3, block: 5, text: 'Apply 3 poison. Gain 5 block.' },
  gamble:    { name: 'Loaded Dice', cost: 0, type: 'skill', icon: '🎲', color: '#c084fc', draw: 2, exhaust: true, text: 'Draw 2. Exhaust. Luck is a resource.' },
  nova:      { name: 'Star Nova', cost: 3, type: 'attack', icon: '🌟', color: '#fde047', dmg: 18, vuln: 1, draw: 1, text: 'Deal 18. Apply 1 vulnerable. Draw 1.' },
};
export const REWARD_POOL = Object.keys(CARDS).filter((id) => !['strike', 'guard'].includes(id));
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'twin', 'venom', 'surge'];

export const ENEMIES = [
  { name: 'Discard Wraith', icon: '👻', hp: 34, moves: [['attack', 7], ['attack', 9], ['block', 8]] },
  { name: 'Shuffled Slime', icon: '🟢', hp: 42, moves: [['attack', 6], ['buff', 2], ['attack', 10]] },
  { name: 'Ink Golem', icon: '🗿', hp: 55, moves: [['block', 10], ['attack', 11], ['attack', 8]] },
  { name: 'Cardsharp Imp', icon: '😈', hp: 38, moves: [['attack', 8], ['attack', 8], ['debuff', 1]] },
  { name: 'Foil Knight', icon: '♞', hp: 64, moves: [['attack', 12], ['block', 12], ['attack', 9]] },
  { name: 'The Mulligan', icon: '🃏', hp: 48, moves: [['attack', 9], ['buff', 3], ['attack', 13]] },
  { name: 'Exhaust Dragon', icon: '🐉', hp: 78, moves: [['attack', 13], ['attack', 10], ['block', 14]] },
  { name: 'THE HOUSE', icon: '🏰', hp: 118, moves: [['attack', 14], ['buff', 2], ['attack', 17], ['block', 16]] },
];
export const RELICS = [
  { id: 'ember', name: 'Ember Idol', icon: '🗿', text: '+1 strength every fight' },
  { id: 'vial', name: 'Venom Vial', icon: '⚗️', text: 'Enemies start with 3 poison' },
  { id: 'coin', name: 'Loaded Coin', icon: '🪙', text: '+25% gold from battles' },
  { id: 'heart', name: 'Paper Heart', icon: '💗', text: 'Heal 4 after every battle' },
];
