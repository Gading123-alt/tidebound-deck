// engine.js — run state, combat, the bite rule, rewards, autopilot.
'use strict';
function shuffle(list, rand) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function newRun(seed) {
  const rand = mulberry(seed);
  const deck = shuffle(['strike','strike','strike','strike','guard','guard','guard','twin','ignite','draw'], rand);
  const state = {
    seed, rand, floor: 1, screen: 'combat', hp: 72, maxHp: 72, block: 0,
    energy: 3, gold: 99, ash: 0, strength: 0, turn: 1,
    deck, hand: [], discard: [], relics: [], enemy: null,
    log: 'Your hand is already chewing. Play something.', over: false, won: false,
    choices: [], kills: 0, bitesTaken: 0, cardsBurned: 0,
  };
  startFloor(state);
  return state;
}
function startFloor(state) {
  const kind = FLOOR_KINDS[state.floor - 1];
  state.kind = kind;
  state.block = 0; state.strength = 0; state.turn = 1;
  if (kind === 'fight' || kind === 'elite' || kind === 'boss') {
    const base = CREATURES[state.floor - 1];
    const mult = kind === 'elite' ? 1.15 : 0.92;
    state.enemy = { ...base, hp: Math.round(base.hp * mult), maxHp: Math.round(base.hp * mult),
                    atk: Math.round(base.atk * (kind === 'elite' ? 1.12 : 0.9)), poison: 0, intent: 0 };
    state.screen = 'combat';
    state.deck = shuffle(state.deck.concat(state.discard, state.hand), state.rand);
    state.discard = []; state.hand = [];
    state.energy = 3 + (state.relics.includes(1) ? 1 : 0);
    drawCards(state, 5);
    rollIntent(state);
    state.log = base.face + ' ' + base.name + ' blocks floor ' + state.floor + '. It intends ' + state.enemy.intent + '.';
  } else if (kind === 'rest') {
    state.screen = 'choice';
    state.choices = [
      { label: '🔥 Rest: heal 22 HP', act: s => { s.hp = Math.min(s.maxHp, s.hp + 22); } },
      { label: '🪓 Sharpen: +2 Strength every fight (permanent relic pace)', act: s => { s.maxHp += 6; s.hp += 6; } },
      { label: '🦷 Pull a tooth: lose 6 HP, gain Execution', act: s => { s.hp -= 6; s.deck.push('execution'); } },
    ];
    state.log = 'A campfire. The deck sleeps with one eye open.';
  } else if (kind === 'shop') {
    state.screen = 'choice';
    state.choices = [
      { label: '🛒 Buy Ashfall for 45 gold', act: s => { if (s.gold >= 45) { s.gold -= 45; s.deck.push('ashfall'); } } },
      { label: '🛒 Buy Feast for 35 gold', act: s => { if (s.gold >= 35) { s.gold -= 35; s.deck.push('feast'); } } },
      { label: '🚪 Leave with your gold and your teeth', act: () => {} },
    ];
    state.log = 'The shopkeeper counts your fingers. Twice.';
  } else {
    state.screen = 'choice';
    state.choices = [
      { label: '🎲 Gamble: 50% gain 80 gold, 50% lose 10 HP', act: s => { if (s.rand() < 0.5) s.gold += 80; else s.hp -= 10; } },
      { label: '🍯 Drink the honey: heal 14, add a biting Gamble', act: s => { s.hp = Math.min(s.maxHp, s.hp + 14); s.deck.push('gamble'); } },
      { label: '📿 Take the Beads of Patience (+8 max HP)', act: s => { s.maxHp += 8; s.hp += 8; s.relics.push(5); } },
    ];
    state.log = 'Something glitters in the dark. It has opinions.';
  }
}
function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (!state.deck.length) { state.deck = shuffle(state.discard, state.rand); state.discard = []; }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}
function rollIntent(state) {
  const e = state.enemy;
  e.intent = Math.max(3, e.atk + Math.floor(state.rand() * 7) - 3);
}
function damageEnemy(state, amount) {
  state.enemy.hp -= amount;
  if (state.enemy.hp <= 0 && state.screen === 'combat') winFight(state);
}
function playCard(state, index) {
  if (state.screen !== 'combat' || state.over) return 'no';
  const id = state.hand[index], card = CARDS[id];
  if (!card || card.cost > state.energy) return 'energy';
  state.energy -= card.cost;
  state.hand.splice(index, 1);
  state.discard.push(id);
  let dealt = 0;
  if (card.dmgPerAsh) { dealt = card.dmgPerAsh * state.ash + state.strength; state.ash = 0; }
  else if (card.dmg) dealt = (card.dmg + state.strength) * (card.hits || 1);
  if (dealt) damageEnemy(state, dealt);
  if (card.block) state.block += card.block;
  if (card.heal) state.hp = Math.min(state.maxHp, state.hp + card.heal);
  if (card.ash) state.ash += card.ash;
  if (card.poison && state.enemy) state.enemy.poison += card.poison;
  if (card.strength) state.strength += card.strength;
  if (card.energy) state.energy += card.energy;
  if (card.draw) drawCards(state, card.draw);
  state.log = card.art + ' ' + card.name + (dealt ? ' hits for ' + dealt + '.' : ' resolves.');
  return 'played';
}
function burnCard(state, index) {
  if (state.screen !== 'combat' || state.over || !state.hand[index]) return 'no';
  const id = state.hand.splice(index, 1)[0];
  state.discard.push(id);
  state.ash += 1 + (state.relics.includes(4) ? 1 : 0);
  state.cardsBurned++;
  state.log = '🔥 You burn ' + CARDS[id].name + '. Ash: ' + state.ash + '. It screams politely.';
  return 'burned';
}
function endTurn(state) {
  if (state.screen !== 'combat' || state.over) return 'no';
  // THE RULE: every card you kept bites you.
  let bite = 0;
  for (const id of state.hand) bite += Math.max(0, CARDS[id].bite - (state.relics.includes(0) ? 1 : 0));
  if (bite > 0) {
    const through = Math.max(0, bite - state.block);
    state.block = Math.max(0, state.block - bite);
    state.hp -= through;
    state.bitesTaken += bite;
    state.log = '🦷 Kept cards bite for ' + bite + (through ? ' — ' + through + ' through your block!' : ', all blocked.');
  }
  state.discard.push(...state.hand);
  state.hand = [];
  if (checkDeath(state)) return 'dead';
  const e = state.enemy;
  if (e.poison > 0) { e.hp -= e.poison; e.poison = Math.max(0, e.poison - 1); if (e.hp <= 0) { winFight(state); return 'won'; } }
  const hit = Math.max(0, e.intent - state.block);
  state.block = Math.max(0, state.block - e.intent);
  state.hp -= hit;
  state.log += ' ' + e.face + ' hits for ' + e.intent + (hit ? ' (' + hit + ' through).' : ', fully blocked!');
  if (checkDeath(state)) return 'dead';
  state.turn++;
  state.energy = 3;
  state.block = 0;
  drawCards(state, 5);
  rollIntent(state);
  return 'next';
}
function checkDeath(state) {
  if (state.hp > 0) return false;
  state.hp = 0; state.over = true; state.screen = 'over';
  state.log = '💀 The deck eats the climber. Floor ' + state.floor + ' keeps the bones.';
  return true;
}
function winFight(state) {
  state.kills++;
  const gold = 18 + state.floor * 3 + (state.kind === 'elite' ? 25 + (state.relics.includes(3) ? 25 : 0) : 0);
  state.gold += gold;
  state.hp = Math.min(state.maxHp, state.hp + 6 + (state.relics.includes(2) ? 4 : 0));
  state.discard.push(...state.hand); state.hand = [];
  if (state.floor >= 15) {
    state.over = true; state.won = true; state.screen = 'over';
    state.log = '🏆 THE MAW CLOSES — ON EMPTY AIR. You climb out with ' + state.hp + ' HP and all your fingers.';
    return;
  }
  const pool = Object.keys(CARDS).filter(id => !['strike', 'guard'].includes(id));
  const offers = shuffle(pool.slice(), state.rand).slice(0, 3);
  state.screen = 'reward';
  state.choices = offers.map(id => ({
    label: CARDS[id].art + ' Take ' + CARDS[id].name + ' — ' + CARDS[id].text + ' (bites ' + CARDS[id].bite + ')',
    act: s => { s.deck.push(id); },
  })).concat([{ label: '🚪 Skip — a smaller deck bites less', act: () => {} }]);
  state.log = '🎉 ' + state.enemy.name + ' down! +' + gold + ' gold. Choose a card — it will bite, choose well.';
  if ((state.kind === 'elite' || state.floor % 5 === 0) && state.relics.length < RELICS.length) {
    const next = RELICS.findIndex((r, i) => !state.relics.includes(i));
    if (next >= 0) { state.relics.push(next); state.log += ' Relic: ' + RELICS[next].art + ' ' + RELICS[next].name + '!'; }
  }
}
function choose(state, index) {
  if (!state.choices[index]) return 'no';
  state.choices[index].act(state);
  state.choices = [];
  if (checkDeath(state)) return 'dead';
  state.floor++;
  if (state.floor > 15) { state.over = true; state.won = true; state.screen = 'over'; return 'won'; }
  startFloor(state);
  return 'next-floor';
}
function autopilotStep(state) {
  if (state.over) return 'over';
  if (state.screen === 'choice' || state.screen === 'reward') {
    // Heal when hurt, else take the first real offer.
    let pick = 0;
    if (state.kind === 'rest' && state.hp > state.maxHp * 0.65) pick = 1;
    if (state.screen === 'reward') pick = Math.floor(state.rand() * 3);
    return choose(state, pick);
  }
  // Play the greediest affordable card; burn expensive biters we cannot play.
  let best = -1, bestScore = -1;
  state.hand.forEach((id, i) => {
    const c = CARDS[id];
    if (c.cost > state.energy) return;
    const score = (c.dmg || 0) * (c.hits || 1) + (c.dmgPerAsh ? c.dmgPerAsh * state.ash : 0)
      + (c.block || 0) * (state.enemy.intent > state.block ? 1.7 : 0.3) + (c.draw || 0) * 3 + (c.heal && state.hp < 55 ? 12 : 0)
      + (c.poison || 0) * 1.4 + (c.strength || 0) * 4;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  if (best >= 0 && bestScore > 0) return playCard(state, best);
  const biter = state.hand.findIndex(id => CARDS[id].bite >= 2 && CARDS[id].cost > state.energy);
  if (biter >= 0) return burnCard(state, biter);
  return endTurn(state);
}
