// Relics: passive run-changers. combat.js / state.js read these flags.
export const RELICS = [
  { id: 'brasskey', name: 'Brass Tide-Key', icon: '🗝️', text: 'Start each combat with Tide +3.', flag: 'startTide', value: 3 },
  { id: 'oilskin', name: 'Waxed Oilskin', icon: '🧥', text: 'Start each combat with 8 Block.', flag: 'startBlock', value: 8 },
  { id: 'sextant', name: 'Silver Sextant', icon: '📐', text: 'Draw +1 card on turn 1.', flag: 'firstDraw', value: 1 },
  { id: 'lantern', name: 'Everlit Lantern', icon: '🏮', text: '+1 Energy every turn.', flag: 'energy', value: 1 },
  { id: 'anchorheart', name: 'Anchor Heart', icon: '⚓', text: '+14 Max HP. Heal 14 now.', flag: 'maxHp', value: 14 },
  { id: 'pearlstring', name: 'Pearl String', icon: '📿', text: 'Tide Crash deals +6 damage.', flag: 'crashBonus', value: 6 },
  { id: 'gullfeather', name: 'Gull Feather', icon: '🪶', text: 'First card each combat costs 0.', flag: 'freeFirst', value: 1 },
  { id: 'rumflask', name: 'Captain Rum Flask', icon: '🍶', text: 'Start each combat with 1 Strength.', flag: 'startStrength', value: 1 },
  { id: 'coralcrown', name: 'Coral Crown', icon: '👑', text: 'Soaked cards deal +2 damage.', flag: 'soakDamage', value: 2 },
  { id: 'tidechart', name: 'Tide Chart', icon: '🗺️', text: 'Tide rises +1 extra each turn.', flag: 'tideRise', value: 1 },
  { id: 'saltpouch', name: 'Salt Pouch', icon: '🧂', text: 'Enemies start with 4 Brine.', flag: 'startBrine', value: 4 },
  { id: 'goldtooth', name: 'Gold Tooth', icon: '🦷', text: 'Gain 25% more gold.', flag: 'goldBonus', value: 1 },
  { id: 'barnacleboots', name: 'Barnacle Boots', icon: '🥾', text: 'Block does not expire at turn start (half kept).', flag: 'keepBlock', value: 1 },
  { id: 'stormglass', name: 'Storm Glass', icon: '🔮', text: 'Draw +1 card each turn.', flag: 'drawPerTurn', value: 1 },
  { id: 'krakeneye', name: 'Kraken Eye', icon: '👁️', text: 'Elites and the boss take 10 damage at combat start.', flag: 'eliteSmite', value: 10 },
  { id: 'sirencomb', name: 'Siren Comb', icon: '🪮', text: 'Heal 4 HP after every combat.', flag: 'postHeal', value: 4 },
  { id: 'deepcoin', name: 'Deep Coin', icon: '🪙', text: 'Gain 120 gold now.', flag: 'instantGold', value: 120 },
  { id: 'moonpearl', name: 'Moon Pearl', icon: '🌕', text: 'Soaked threshold is Tide 5 instead of 6.', flag: 'soakAt5', value: 1 },
];

export function relicById(id) {
  return RELICS.find(r => r.id === id);
}

export function relicValue(run, flag) {
  let total = 0;
  for (const id of run.relics) {
    const relic = relicById(id);
    if (relic && relic.flag === flag) total += relic.value;
  }
  return total;
}
