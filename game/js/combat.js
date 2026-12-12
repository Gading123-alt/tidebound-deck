// Combat engine: pure state transitions, rendering lives elsewhere.
// The Tide is the core clock: +2 at each turn end, cards soak at 6+
// (stronger text, cost -1), and at 10 the Tide Crashes into every
// enemy before ebbing back to 2. Drowning your hand is the plan.
import { cardById, upgraded } from './data-cards.js';
import { enemyById } from './data-enemies.js';
import { relicValue } from './data-relics.js';
import { addLog } from './state.js';

export const SOAK_AT = 6;
export const CRASH_AT = 10;

export function soakThreshold(run) {
  return relicValue(run, 'soakAt5') ? 5 : SOAK_AT;
}

export function isSoaked(run, combat) {
  return combat.tide >= soakThreshold(run);
}

export function startCombat(run, rng, enemyIds, kind) {
  const scale = 1 + Math.max(0, run.floor - 5) * 0.07;
  const floorStrength = run.floor >= 11 ? 3 : run.floor >= 6 ? 1 : 0;
  const enemies = enemyIds.map((id, i) => {
    const base = enemyById(id);
    const hp = Math.round(base.hp * scale * rng.int(92, 108) / 100);
    return {
      uid: 'e' + i, id, name: base.name, icon: base.icon, hue: base.hue,
      hp, maxHp: hp, block: 0, strength: floorStrength, weak: 0, vuln: 0, brine: 0,
      moveIdx: rng.int(0, base.moves.length - 1), boss: !!base.boss, dead: false,
    };
  });
  const combat = {
    kind,
    turn: 1,
    energy: 3 + relicValue(run, 'energy'),
    maxEnergy: 3 + relicValue(run, 'energy'),
    tide: relicValue(run, 'startTide'),
    playerBlock: relicValue(run, 'startBlock'),
    playerStrength: relicValue(run, 'startStrength'),
    playerWeak: 0,
    playerVuln: 0,
    enemies,
    drawPile: rng.shuffle(run.deck.map((entry, i) => ({ ...entry, uid: 'c' + i }))),
    hand: [],
    discard: [],
    exhausted: [],
    playedThisCombat: 0,
    selected: null,
    over: false,
    won: false,
  };
  const brine = relicValue(run, 'startBrine');
  if (brine) for (const e of enemies) e.brine += brine;
  const smite = relicValue(run, 'eliteSmite');
  if (smite && (kind === 'elite' || kind === 'boss')) {
    for (const e of enemies) damageEnemy(run, combat, e, smite, true);
  }
  drawCards(run, combat, rng, 5 + relicValue(run, 'firstDraw'));
  addLog(run, enemies.length > 1
    ? `${enemies.map(e => e.name).join(' and ')} rise from the surf!`
    : `${enemies[0].name} rises from the surf!`);
  return combat;
}

export function cardOf(entry) {
  const base = cardById(entry.id);
  return entry.upgraded ? upgraded(base) : base;
}

export function effectiveCost(run, combat, entry) {
  const card = cardOf(entry);
  let cost = card.cost;
  if (isSoaked(run, combat)) cost = Math.max(0, cost - 1);
  if (relicValue(run, 'freeFirst') && combat.playedThisCombat === 0) cost = 0;
  return cost;
}

export function needsTarget(entry) {
  const card = cardOf(entry);
  const fx = card.fx;
  return !fx.all && (fx.dmg || fx.brine || fx.weak || fx.vuln);
}

export function drawCards(run, combat, rng, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) break;
      combat.drawPile = rng.shuffle(combat.discard);
      combat.discard = [];
      addLog(run, 'The discard pile is shuffled back in.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function damageEnemy(run, combat, enemy, raw, piercing) {
  if (enemy.dead) return 0;
  let amount = raw;
  if (!piercing && enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  let dealt = amount;
  if (!piercing && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, amount);
    enemy.block -= absorbed;
    dealt = amount - absorbed;
  }
  enemy.hp -= dealt;
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.dead = true;
    run.kills++;
    addLog(run, `${enemy.name} sinks beneath the waves.`);
  }
  return dealt;
}

export function damagePlayer(run, combat, raw) {
  let amount = raw;
  if (combat.playerVuln > 0) amount = Math.floor(amount * 1.5);
  const absorbed = Math.min(combat.playerBlock, amount);
  combat.playerBlock -= absorbed;
  const dealt = amount - absorbed;
  run.hp -= dealt;
  return dealt;
}

export function raiseTide(run, combat, amount, events) {
  combat.tide += amount;
  if (combat.tide >= CRASH_AT) {
    const crash = 8 + relicValue(run, 'crashBonus');
    combat.tide = 2;
    addLog(run, `TIDE CRASH! The sea itself hits every enemy for ${crash}.`);
    events.push({ type: 'crash', amount: crash });
    for (const e of combat.enemies) if (!e.dead) damageEnemy(run, combat, e, crash, false);
  }
}

export function playCard(run, combat, rng, handIndex, targetUid) {
  const entry = combat.hand[handIndex];
  if (!entry || combat.over) return [];
  const card = cardOf(entry);
  const soaked = isSoaked(run, combat);
  const fx = soaked ? card.soakFx : card.fx;
  const cost = effectiveCost(run, combat, entry);
  if (cost > combat.energy) return [];
  combat.energy -= cost;
  combat.hand.splice(handIndex, 1);
  combat.playedThisCombat++;
  run.cardsPlayed++;
  const events = [{ type: 'play', card: card.name, soaked }];
  const targets = fx.all
    ? combat.enemies.filter(e => !e.dead)
    : combat.enemies.filter(e => e.uid === targetUid && !e.dead);
  if (fx.dmg) {
    const hits = fx.hits || 1;
    const bonus = combat.playerStrength + (soaked ? relicValue(run, 'soakDamage') : 0);
    for (const target of targets) {
      for (let h = 0; h < hits; h++) {
        const dealt = damageEnemy(run, combat, target, fx.dmg + bonus, false);
        events.push({ type: 'hit', uid: target.uid, amount: dealt });
      }
    }
  }
  for (const target of targets) {
    if (fx.brine) target.brine += fx.brine;
    if (fx.weak) target.weak += fx.weak;
    if (fx.vuln) target.vuln += fx.vuln;
  }
  if (fx.block) combat.playerBlock += fx.block;
  if (fx.strength) combat.playerStrength += fx.strength;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.gold) run.gold += fx.gold;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.draw) drawCards(run, combat, rng, fx.draw);
  if (fx.tide) raiseTide(run, combat, fx.tide, events);
  addLog(run, `Played ${card.name}${soaked ? ' (SOAKED)' : ''}.`);
  if (fx.exhaust) combat.exhausted.push(entry);
  else combat.discard.push(entry);
  checkEnd(run, combat);
  return events;
}

export function intentOf(enemy) {
  const base = enemyById(enemy.id);
  return base.moves[enemy.moveIdx % base.moves.length];
}

export function intentText(enemy) {
  const move = intentOf(enemy);
  if (move.type === 'attack') {
    const dmg = move.dmg + enemy.strength;
    return move.hits > 1 ? `⚔️ ${dmg}×${move.hits}` : `⚔️ ${dmg}`;
  }
  if (move.type === 'defend') return `🛡️ ${move.block}`;
  if (move.type === 'buff') return `💪 +${move.strength} STR`;
  return '✦ Hex';
}

export function endTurn(run, combat, rng) {
  const events = [];
  // Hand: retain cards stay, the rest discard.
  const kept = [];
  for (const entry of combat.hand) {
    if (cardOf(entry).fx.retain) kept.push(entry);
    else combat.discard.push(entry);
  }
  combat.hand = kept;
  // Brine ticks, then enemies act on their shown intent.
  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    if (enemy.brine > 0) {
      const dealt = damageEnemy(run, combat, enemy, enemy.brine, true);
      events.push({ type: 'hit', uid: enemy.uid, amount: dealt, brine: true });
      enemy.brine = Math.max(0, enemy.brine - 1);
    }
  }
  checkEnd(run, combat);
  if (combat.over) return events;
  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    enemy.block = 0;
    const move = intentOf(enemy);
    enemy.moveIdx++;
    if (move.type === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = move.dmg + enemy.strength;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        const dealt = damagePlayer(run, combat, dmg);
        events.push({ type: 'playerHit', amount: dealt, by: enemy.name });
      }
      addLog(run, `${enemy.name} attacks!`);
    } else if (move.type === 'defend') {
      enemy.block += move.block;
      addLog(run, `${enemy.name} braces behind the reef.`);
    } else if (move.type === 'buff') {
      enemy.strength += move.strength;
      addLog(run, `${enemy.name} grows stronger.`);
    } else {
      if (move.weak) combat.playerWeak += move.weak;
      if (move.vuln) combat.playerVuln += move.vuln;
      addLog(run, `${enemy.name} hexes you.`);
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    if (run.hp <= 0) break;
  }
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
    return events;
  }
  // New turn: block mostly expires, energy refills, tide rises.
  combat.turn++;
  combat.playerBlock = relicValue(run, 'keepBlock') ? Math.floor(combat.playerBlock / 2) : 0;
  combat.energy = combat.maxEnergy;
  if (combat.playerWeak > 0) combat.playerWeak--;
  if (combat.playerVuln > 0) combat.playerVuln--;
  raiseTide(run, combat, 2 + relicValue(run, 'tideRise'), events);
  drawCards(run, combat, rng, 5 + relicValue(run, 'drawPerTurn'));
  addLog(run, `Turn ${combat.turn}. The tide is at ${combat.tide}${isSoaked(run, combat) ? ' — your hand is SOAKED!' : '.'}`);
  checkEnd(run, combat);
  return events;
}

export function checkEnd(run, combat) {
  if (combat.enemies.every(e => e.dead)) {
    combat.over = true;
    combat.won = true;
  }
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
  }
}
