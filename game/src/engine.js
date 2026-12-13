// Pure run engine: map of rooms, turn combat with intents, rewards, autopilot.
// No DOM here, so the whole run can be cold-played and verified headlessly.
import { CARDS, REWARD_POOL, STARTER_DECK, ENEMIES, RELICS } from './cards.js';
import { makeRng, shuffle, pick } from './rng.js';

export function createRun(seed = 20261213) {
  const rng = makeRng(seed);
  const floors = [];
  for (let f = 0; f < 8; f++) {
    const nodes = [];
    for (let c = 0; c < 3; c++) {
      let type = 'battle';
      if (f === 7) type = c === 1 ? 'boss' : 'battle';
      else if (f === 3 && c === 1) type = 'rest';
      else if (f === 5 && c === 2) type = 'shop';
      else if (f >= 4 && rng() < 0.22) type = 'elite';
      else if (rng() < 0.14) type = 'rest';
      nodes.push({ floor: f, col: c, type, done: false });
    }
    floors.push(nodes);
  }
  return {
    seed, rng, floors, floor: -1, phase: 'map', // map|combat|reward|rest|shop|won|lost
    hp: 72, maxHp: 72, gold: 60, deck: [...STARTER_DECK], relics: [],
    combat: null, reward: null, log: ['Your deck is the dungeon. Every card played becomes a room behind you.'],
    roomsBuilt: 0, turns: 0, kills: 0,
  };
}
const has = (s, id) => s.relics.includes(id);
function say(s, line) { s.log.unshift(line); s.log = s.log.slice(0, 7); }

export function chooseNode(s, col) {
  if (s.phase !== 'map') return s;
  const node = s.floors[s.floor + 1][col];
  s.floor++;
  node.done = true;
  if (node.type === 'rest') { s.phase = 'rest'; say(s, 'A quiet room. The discarded cards sleep here.'); }
  else if (node.type === 'shop') {
    s.phase = 'shop';
    s.reward = { cards: shuffle(s.rng, REWARD_POOL).slice(0, 3), relic: pick(s.rng, RELICS.filter((r) => !has(s, r.id))) || null };
    say(s, 'A merchant made of sleeves. Everything costs gold, nothing costs trust.');
  } else startCombat(s, node);
  return s;
}
function startCombat(s, node) {
  const idx = node.type === 'boss' ? 7
    : Math.min(6, Math.floor(s.floor * 0.9) + (node.type === 'elite' ? 2 : 0) + Math.floor(s.rng() * 2));
  const base = ENEMIES[idx];
  const hp = Math.round(base.hp * (node.type === 'elite' ? 1.25 : 1));
  s.combat = {
    enemy: { ...base, hp, maxHp: hp, block: 0, poison: has(s, 'vial') ? 3 : 0, vuln: 0, strength: 0, moveIdx: 0 },
    draw: shuffle(s.rng, s.deck), hand: [], discard: [], exhaust: [],
    energy: 3, block: 0, strength: has(s, 'ember') ? 1 : 0, reflect: 0, turn: 1,
    elite: node.type === 'elite', boss: node.type === 'boss',
  };
  s.phase = 'combat';
  drawCards(s, 5);
  say(s, `${base.icon} ${base.name} blocks the room (${hp} HP). Intent: ${intentText(s)}. Your hand is your hallway.`);
}
export function intent(s) {
  const e = s.combat.enemy;
  return e.moves[e.moveIdx % e.moves.length];
}
export function intentText(s) {
  const [kind, v] = intent(s);
  const e = s.combat.enemy;
  if (kind === 'attack') return `⚔️ attacks for ${v + e.strength}`;
  if (kind === 'block') return `🛡️ gains ${v} block`;
  if (kind === 'buff') return `💪 gains ${v} strength`;
  return '🌀 weakens you (lose 1 energy next turn)';
}
function drawCards(s, n) {
  const c = s.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { c.draw = shuffle(s.rng, c.discard); c.discard = []; }
    if (c.draw.length) c.hand.push(c.draw.pop());
  }
}
function damageEnemy(s, amount) {
  const e = s.combat.enemy;
  let dmg = amount;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; e.hp -= dmg - blocked;
  return dmg - blocked;
}
export function playCard(s, handIdx) {
  if (s.phase !== 'combat') return s;
  const c = s.combat, id = c.hand[handIdx], card = CARDS[id];
  if (!card || card.cost > c.energy) return s;
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  s.roomsBuilt++;
  const hits = card.hits || 1;
  let dealt = 0;
  if (card.dmg) {
    let per = card.dmg + c.strength;
    if (card.execute && c.enemy.hp < c.enemy.maxHp / 2) per *= card.execute;
    for (let i = 0; i < hits; i++) dealt += damageEnemy(s, per);
  }
  if (card.block) c.block += card.block;
  if (card.poison) c.enemy.poison += card.poison;
  if (card.vuln) c.enemy.vuln += card.vuln;
  if (card.strength) c.strength += card.strength;
  if (card.energy) c.energy += card.energy;
  if (card.heal) s.hp = Math.min(s.maxHp, s.hp + card.heal);
  if (card.reflect) c.reflect += card.reflect;
  if (card.draw) drawCards(s, card.draw);
  (card.exhaust ? c.exhaust : c.discard).push(id);
  say(s, `${card.icon} ${card.name}${dealt ? ` hits for ${dealt}` : ''}. A new room stands behind you (${s.roomsBuilt}).`);
  if (c.enemy.hp <= 0) winCombat(s);
  return s;
}
function winCombat(s) {
  const c = s.combat;
  s.kills++;
  let gold = c.boss ? 200 : c.elite ? 55 : 24 + Math.floor(s.rng() * 16);
  if (has(s, 'coin')) gold = Math.round(gold * 1.25);
  s.gold += gold;
  if (has(s, 'heart')) s.hp = Math.min(s.maxHp, s.hp + 4);
  say(s, `💀 ${c.enemy.name} folds. +${gold} gold.`);
  s.combat = null;
  if (c.boss) { s.phase = 'won'; say(s, '🏆 THE HOUSE FOLDS. The dungeon is yours — you built it card by card.'); return; }
  s.phase = 'reward';
  s.reward = { cards: shuffle(s.rng, REWARD_POOL).slice(0, 3), gold };
}
export function chooseReward(s, idx) {
  if (s.phase === 'reward') {
    if (idx >= 0) { s.deck.push(s.reward.cards[idx]); say(s, `Added ${CARDS[s.reward.cards[idx]].name} to your deck (${s.deck.length} cards).`); }
    s.reward = null; s.phase = s.floor >= 7 ? 'won' : 'map';
  } else if (s.phase === 'rest') {
    if (idx === 0) { s.hp = Math.min(s.maxHp, s.hp + 22); say(s, 'You rest among sleeping discards. +22 HP.'); }
    else { s.maxHp += 8; s.hp += 8; say(s, 'You forge a bigger heart. +8 max HP.'); }
    s.phase = 'map';
  } else if (s.phase === 'shop') {
    if (idx >= 0 && idx < 3 && s.gold >= 45) {
      s.gold -= 45; s.deck.push(s.reward.cards[idx]);
      say(s, `Bought ${CARDS[s.reward.cards[idx]].name} for 45 gold.`);
    } else if (idx === 3 && s.reward.relic && s.gold >= 90) {
      s.gold -= 90; s.relics.push(s.reward.relic.id);
      say(s, `Relic claimed: ${s.reward.relic.icon} ${s.reward.relic.name}.`);
    }
    s.reward = null; s.phase = 'map';
  }
  return s;
}
export function endTurn(s) {
  if (s.phase !== 'combat') return s;
  const c = s.combat, e = c.enemy;
  c.discard.push(...c.hand); c.hand = [];
  if (e.poison > 0) {
    e.hp -= e.poison;
    say(s, `🧪 Poison ticks for ${e.poison}.`);
    e.poison = Math.max(0, e.poison - 1);
    if (e.hp <= 0) { winCombat(s); return s; }
  }
  const [kind, v] = intent(s);
  let energyPenalty = 0;
  if (kind === 'attack') {
    let dmg = v + e.strength;
    const blocked = Math.min(c.block, dmg);
    c.block -= blocked; dmg -= blocked;
    s.hp -= dmg;
    say(s, `${e.icon} ${e.name} hits you for ${dmg}${blocked ? ` (${blocked} blocked)` : ''}.`);
    if (c.reflect > 0 && dmg > 0) { damageEnemy(s, c.reflect); say(s, `🪞 Mirror Ward reflects ${c.reflect}.`); }
  } else if (kind === 'block') { e.block += v; say(s, `${e.icon} ${e.name} gains ${v} block.`); }
  else if (kind === 'buff') { e.strength += v; say(s, `${e.icon} ${e.name} gains ${v} strength.`); }
  else { energyPenalty = 1; say(s, `${e.icon} ${e.name} shuffles your plans. -1 energy.`); }
  e.moveIdx++;
  if (e.vuln > 0) e.vuln--;
  if (s.hp <= 0) { s.hp = 0; s.phase = 'lost'; say(s, '🃏 You are discarded. The dungeon keeps your deck.'); return s; }
  if (e.hp <= 0) { winCombat(s); return s; }
  c.turn++; s.turns++;
  c.energy = 3 - energyPenalty; c.block = 0; c.reflect = 0;
  drawCards(s, 5);
  return s;
}

// Greedy autopilot: proves the run cold-plays to a finish with no input.
export function autoStep(s) {
  if (s.phase === 'map') {
    const nodes = s.floors[s.floor + 1];
    let col = nodes.findIndex((n) => n.type === 'boss');
    if (col < 0 && s.hp < 30) col = nodes.findIndex((n) => n.type === 'rest');
    if (col < 0) col = nodes.findIndex((n) => n.type === 'shop' && s.gold >= 90);
    if (col < 0) col = 1;
    return chooseNode(s, col);
  }
  if (s.phase === 'combat') {
    const c = s.combat;
    const incoming = intent(s)[0] === 'attack' ? intent(s)[1] + c.enemy.strength : 0;
    let best = -1, bestScore = -1;
    c.hand.forEach((id, i) => {
      const card = CARDS[id];
      if (card.cost > c.energy) return;
      let score = (card.dmg || 0) * (card.hits || 1) + (card.poison || 0) * 2.4 +
        (card.strength || 0) * 7 + (card.draw || 0) * 3 + (card.energy || 0) * 5 +
        (card.heal || 0) * (s.hp < 40 ? 1.4 : 0.5) + (card.vuln || 0) * 4;
      if (incoming > c.block) score += (card.block || 0) * 1.5 + (card.reflect || 0);
      if (card.cost === 0) score += 2;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    if (best >= 0 && bestScore > 0) return playCard(s, best);
    return endTurn(s);
  }
  if (s.phase === 'reward') {
    let best = 0, bestScore = -1;
    s.reward.cards.forEach((id, i) => {
      const c = CARDS[id];
      const score = (c.dmg || 0) * (c.hits || 1) / (c.cost + 0.6) + (c.poison || 0) * 2 + (c.block || 0) * 0.7 + (c.strength || 0) * 6;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    return chooseReward(s, best);
  }
  if (s.phase === 'rest') return chooseReward(s, s.hp < s.maxHp - 14 ? 0 : 1);
  if (s.phase === 'shop') return chooseReward(s, s.reward.relic && s.gold >= 90 ? 3 : 0);
  return s;
}
export function autoRun(seed = 20261213, maxSteps = 600) {
  const s = createRun(seed);
  let steps = 0;
  while (!['won', 'lost'].includes(s.phase) && steps < maxSteps) { autoStep(s); steps++; }
  return { state: s, steps };
}
