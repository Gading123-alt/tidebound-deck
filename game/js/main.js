// TIDEBOUND boot + input + screen flow.
// Click cards, click a target when asked, climb the map, drown the King.
import { newRun, rngOf, commitRng, saveRun, loadRun, clearSave, addLog, gainGold, heal } from './state.js';
import { startCombat, playCard, endTurn, needsTarget, effectiveCost } from './combat.js';
import { encounterFor } from './data-enemies.js';
import { CARDS } from './data-cards.js';
import { RELICS, relicById } from './data-relics.js';
import { EVENTS } from './data-events.js';
import { openNodes } from './mapgen.js';
import { paintSea } from './art.js';
import { renderTop, renderCombat, renderHand, renderTitle, renderDeck } from './render.js';
import { renderMap } from './render-map.js';
import { renderReward, renderRest, renderShop, renderEvent, renderEnd } from './render-screens.js';
import { sfx, setSound } from './audio.js';

let run = loadRun() || newRun();
let returnScreen = 'map';

function rng() { return rngOf(run); }
function save(r) { if (r) commitRng(run, r); saveRun(run); }

function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2400);
}

function floater(x, y, text, color) {
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.color = color || '#ffd166';
  document.getElementById('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1050);
}

function render() {
  renderTop(run);
  const stage = document.getElementById('stage');
  const handbar = document.getElementById('handbar');
  const tide = run.combat ? run.combat.tide : 3;
  paintSea(document.getElementById('sea'), tide, run.seed + run.floor);
  if (run.screen === 'title') stage.innerHTML = renderTitle(run);
  else if (run.screen === 'map') stage.innerHTML = renderMap(run);
  else if (run.screen === 'combat') stage.innerHTML = renderCombat(run);
  else if (run.screen === 'reward') stage.innerHTML = renderReward(run);
  else if (run.screen === 'rest') stage.innerHTML = renderRest(run);
  else if (run.screen === 'shop') stage.innerHTML = renderShop(run);
  else if (run.screen === 'event') stage.innerHTML = renderEvent(run);
  else if (run.screen === 'deck') stage.innerHTML = renderDeck(run);
  else stage.innerHTML = renderEnd(run);
  handbar.innerHTML = renderHand(run);
  handbar.style.display = run.screen === 'combat' ? 'flex' : 'none';
  document.getElementById('stage').style.bottom = run.screen === 'combat' ? '218px' : '0';
}

function randomCardId(r, excludeStarter) {
  const pool = CARDS.filter(c => !excludeStarter || !['strike', 'guard'].includes(c.id));
  return r.pick(pool).id;
}

function randomRelicId(r) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter(relic => !owned.has(relic.id));
  return pool.length ? r.pick(pool).id : null;
}

function grantRelic(id) {
  if (!id) return null;
  run.relics.push(id);
  const relic = relicById(id);
  if (relic.flag === 'maxHp') { run.maxHp += relic.value; heal(run, relic.value); }
  if (relic.flag === 'instantGold') run.gold += relic.value;
  toast(`Relic gained: ${relic.icon} ${relic.name}`);
  sfx.bell();
  return relic;
}

function enterNode(nodeId) {
  const node = run.map.nodes[nodeId];
  if (!openNodes(run).includes(nodeId)) return;
  run.at = nodeId;
  run.floor = node.floor;
  run.visited.push(nodeId);
  const r = rng();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    const enemies = node.kind === 'boss' ? ['drownedking'] : encounterFor(r, node.floor, node.kind);
    run.combat = startCombat(run, r, enemies, node.kind);
    run.screen = 'combat';
    sfx.bell();
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'shop') {
    run.shop = {
      cards: [0, 1, 2].map(() => ({ id: randomCardId(r, true), price: r.int(45, 85), sold: false })),
      relics: [0, 1].map(() => ({ id: randomRelicId(r), price: r.int(130, 180), sold: false }))
        .filter(item => item.id),
    };
    run.screen = 'shop';
  } else if (node.kind === 'event') {
    run.event = r.pick(EVENTS);
    run.screen = 'event';
  }
  save(r);
  render();
}

function combatFinished() {
  const combat = run.combat;
  if (!combat.over) return false;
  if (!combat.won) {
    run.screen = 'over';
    clearSave();
    sfx.lose();
    render();
    return true;
  }
  const r = rng();
  const kind = combat.kind;
  run.combat = null;
  if (run.relics.includes('sirencomb')) heal(run, 4);
  if (kind === 'boss') {
    run.screen = 'win';
    clearSave();
    sfx.win();
    render();
    return true;
  }
  const gold = gainGold(run, kind === 'elite' ? r.int(45, 70) : r.int(18, 38));
  run.reward = {
    gold,
    cards: [randomCardId(r, true), randomCardId(r, true), randomCardId(r, true)],
    relic: kind === 'elite' ? randomRelicId(r) : null,
  };
  if (run.reward.relic) grantRelic(run.reward.relic);
  run.screen = 'reward';
  sfx.coin();
  save(r);
  render();
  return true;
}

function showEvents(events) {
  for (const event of events) {
    if (event.type === 'crash') { sfx.crash(); toast(`🌊 TIDE CRASH — ${event.amount} to every enemy!`); }
    if (event.type === 'hit') {
      const el = document.getElementById('fighter-' + event.uid);
      if (el) {
        el.classList.add('hit');
        const rect = el.getBoundingClientRect();
        floater(rect.left + rect.width / 2 - 20, rect.top + 30, '-' + event.amount, event.brine ? '#a3e635' : '#ff6b6b');
      }
      sfx.hit();
    }
    if (event.type === 'playerHit' && event.amount > 0) {
      const el = document.getElementById('fighter-hero');
      if (el) {
        el.classList.add('hit');
        const rect = el.getBoundingClientRect();
        floater(rect.left + rect.width / 2 - 20, rect.top + 20, '-' + event.amount, '#fda4af');
      }
      sfx.hurt();
    }
  }
}

function clickCard(index) {
  const combat = run.combat;
  if (!combat || run.screen !== 'combat') return;
  const entry = combat.hand[index];
  if (!entry) return;
  if (effectiveCost(run, combat, entry) > combat.energy) {
    toast('Not enough Energy — soak it cheaper or end the turn.');
    return;
  }
  const alive = combat.enemies.filter(e => !e.dead);
  if (needsTarget(entry) && alive.length > 1) {
    combat.selected = combat.selected === index ? null : index;
    render();
    return;
  }
  const target = alive[0] ? alive[0].uid : null;
  const r = rng();
  const events = playCard(run, combat, r, index, target);
  combat.selected = null;
  sfx.play();
  save(r);
  render();
  showEvents(events);
  setTimeout(combatFinished, 450);
}

function clickTarget(uid) {
  const combat = run.combat;
  if (!combat || combat.selected === null) return;
  const r = rng();
  const events = playCard(run, combat, r, combat.selected, uid);
  combat.selected = null;
  sfx.play();
  save(r);
  render();
  showEvents(events);
  setTimeout(combatFinished, 450);
}

function applyOutcome(outcome) {
  const r = rng();
  const hurtBy = n => { run.hp -= n; };
  switch (outcome) {
    case 'relic-hurt': grantRelic(randomRelicId(r)); hurtBy(8); break;
    case 'relic-pay':
      if (run.gold < 50) { toast('Not enough gold.'); return; }
      run.gold -= 50; grantRelic(randomRelicId(r)); break;
    case 'gold': gainGold(run, 65); sfx.coin(); break;
    case 'gold-big': gainGold(run, 90); sfx.coin(); break;
    case 'heal': heal(run, 12); sfx.heal(); break;
    case 'heal-pay':
      if (run.gold < 60) { toast('Not enough gold.'); return; }
      run.gold -= 60; heal(run, 18); sfx.heal(); break;
    case 'heal-card': heal(run, 8); run.deck.push({ id: 'brine', upgraded: false }); break;
    case 'heal-relic': heal(run, 20); grantRelic('rumflask'); break;
    case 'upgrade': upgradeRandom(r); break;
    case 'upgrade-hurt': hurtBy(10); upgradeRandom(r); break;
    case 'card-hurt': hurtBy(8); run.deck.push({ id: randomCardId(r, true), upgraded: false }); break;
    case 'card-maxhp':
      run.maxHp -= 6; run.hp = Math.min(run.hp, run.maxHp);
      run.deck.push({ id: randomCardId(r, true), upgraded: false }); break;
    case 'cards': run.deck.push({ id: randomCardId(r, true), upgraded: false }, { id: randomCardId(r, true), upgraded: false }); break;
    case 'cards-pay':
      if (run.gold < 75) { toast('Not enough gold.'); return; }
      run.gold -= 75;
      run.deck.push({ id: randomCardId(r, true), upgraded: false }, { id: randomCardId(r, true), upgraded: false });
      break;
    case 'gamble':
      if (r.chance(0.5)) { gainGold(run, 130); toast('You win the hand! +130 gold'); sfx.coin(); }
      else { run.gold = Math.max(0, run.gold - 40); toast('The gambler wins. -40 gold'); }
      break;
    default: break;
  }
  if (run.hp <= 0) { run.screen = 'over'; clearSave(); render(); return; }
  run.event = null;
  run.screen = 'map';
  save(r);
  render();
}

function upgradeRandom(r) {
  const candidates = run.deck.filter(entry => !entry.upgraded);
  if (!candidates.length) { toast('Every card is already upgraded.'); return; }
  const entry = r.pick(candidates);
  entry.upgraded = true;
  toast(`Upgraded: ${entry.id}+`);
  sfx.bell();
}

const actions = {
  start() { run.screen = 'map'; save(); render(); sfx.bell(); },
  howto() { toast('Tide 6+ = SOAKED cards. Tide 10 = CRASH. Drown your hand on purpose.'); },
  seed() {
    const seed = 'tide-' + Math.floor(Math.random() * 99999);
    run = newRun(seed);
    save(); render();
  },
  newrun() { clearSave(); run = newRun(); save(); render(); },
  node(el) { enterNode(el.dataset.id); },
  card(el) { clickCard(Number(el.dataset.index)); },
  target(el) { clickTarget(el.dataset.uid); },
  endturn() {
    if (!run.combat) return;
    const r = rng();
    const events = endTurn(run, run.combat, r);
    run.combat.selected = null;
    save(r);
    render();
    showEvents(events);
    setTimeout(combatFinished, 500);
  },
  draft(el) {
    const id = run.reward.cards[Number(el.dataset.index)];
    run.deck.push({ id, upgraded: false });
    toast(`Added to deck: ${id}`);
    run.reward = null;
    run.screen = 'map';
    save(); render();
  },
  skipdraft() { run.reward = null; run.screen = 'map'; save(); render(); },
  'rest-heal': function () { heal(run, Math.floor(run.maxHp * 0.3)); sfx.heal(); run.screen = 'map'; save(); render(); },
  'rest-upgrade': function () { const r = rng(); upgradeRandom(r); run.screen = 'map'; save(r); render(); },
  'rest-tide': function () { const r = rng(); grantRelic(randomRelicId(r)); run.screen = 'map'; save(r); render(); },
  'buy-card': function (el) {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) { toast(item.sold ? 'Sold already.' : 'Not enough gold.'); return; }
    run.gold -= item.price; item.sold = true;
    run.deck.push({ id: item.id, upgraded: false });
    sfx.coin(); save(); render();
  },
  'buy-relic': function (el) {
    const item = run.shop.relics[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) { toast(item.sold ? 'Sold already.' : 'Not enough gold.'); return; }
    run.gold -= item.price; item.sold = true;
    grantRelic(item.id); save(); render();
  },
  'buy-heal': function () {
    if (run.gold < 45) { toast('Not enough gold.'); return; }
    run.gold -= 45; heal(run, 18); sfx.heal(); save(); render();
  },
  leave() { run.shop = null; run.screen = 'map'; save(); render(); },
  'event-choice': function (el) { applyOutcome(run.event.choices[Number(el.dataset.index)].outcome); },
  back() { run.screen = returnScreen; render(); },
};

document.addEventListener('click', event => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = actions[el.dataset.action];
  if (action) action(el);
});

document.getElementById('btn-map').addEventListener('click', () => {
  if (run.screen !== 'combat') { run.screen = 'map'; render(); }
  else toast('Finish the fight first, keeper.');
});
document.getElementById('btn-deck').addEventListener('click', () => {
  returnScreen = run.screen === 'deck' ? 'map' : run.screen;
  run.screen = 'deck';
  render();
});
document.getElementById('btn-sound').addEventListener('click', () => {
  run.sound = !run.sound;
  setSound(run.sound);
  toast(run.sound ? 'Sound on' : 'Sound off');
  save();
});
document.getElementById('btn-new').addEventListener('click', () => actions.newrun());

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && run.combat) { run.combat.selected = null; render(); }
  else if (/^[1-9]$/.test(event.key)) clickCard(Number(event.key) - 1);
  else if (event.key === 'e' || event.key === 'E') actions.endturn();
  else if (event.key === 'm' || event.key === 'M') document.getElementById('btn-map').click();
  else if (event.key === 'd' || event.key === 'D') document.getElementById('btn-deck').click();
});

// Screenshot / demo presets: real engine state, posed mid-run so the
// game's own screens can be captured exactly as players see them.
function preset(scene) {
  run = newRun('tidebound-demo');
  run.floor = scene === 'boss' ? 15 : 8;
  run.hp = 54; run.maxHp = 86; run.gold = 214;
  run.relics = ['brasskey', 'lantern', 'coralcrown', 'pearlstring', 'saltpouch'];
  run.deck = ['strike', 'guard', 'splash', 'harpoon', 'wave', 'kraken', 'compass',
    'brine', 'anchor', 'gull', 'storm', 'pearl', 'shark', 'reef', 'siren', 'drown']
    .map((id, i) => ({ id, upgraded: i % 5 === 0 }));
  run.kills = 17; run.cardsPlayed = 63;
  const r = rng();
  // Walk a plausible path so the map shows visited + open rooms.
  let node = run.map.floors[0][0];
  run.at = node; run.visited = [node];
  for (let floor = 1; floor <= 8; floor++) {
    node = r.pick(openNodes(run));
    run.at = node; run.visited.push(node);
  }
  run.floor = 8;
  if (scene === 'map') {
    run.screen = 'map';
  } else if (scene === 'reward') {
    run.reward = { gold: 58, cards: ['kraken', 'lighthouse', 'drown'], relic: 'moonpearl' };
    run.relics.push('moonpearl');
    run.screen = 'reward';
  } else if (scene === 'boss') {
    run.floor = 15;
    run.combat = startCombat(run, r, ['drownedking'], 'boss');
    poseCombat(['kraken', 'wave', 'storm', 'pearl', 'harpoon'], 8);
    run.screen = 'combat';
  } else {
    run.combat = startCombat(run, r, ['squid', 'turtle', 'siren'], 'elite');
    poseCombat(['harpoon', 'wave', 'brine', 'compass', 'anchor'], 7);
    run.screen = 'combat';
  }
  commitRng(run, r);
}

function poseCombat(handIds, tide) {
  const combat = run.combat;
  combat.tide = tide;
  combat.turn = 4;
  combat.energy = 4; combat.maxEnergy = 4;
  combat.playerBlock = 11;
  combat.playerStrength = 2;
  combat.hand = handIds.map((id, i) => ({ id, upgraded: i === 0, uid: 'pose' + i }));
  combat.enemies.forEach((enemy, i) => {
    enemy.hp = Math.round(enemy.maxHp * [0.62, 0.81, 0.47][i % 3]);
    enemy.brine = [6, 0, 4][i % 3];
    enemy.vuln = i === 0 ? 2 : 0;
    enemy.weak = i === 2 ? 1 : 0;
    enemy.block = i === 1 ? 14 : 0;
  });
  run.log = [
    'Turn 4. The tide is at ' + tide + ' — your hand is SOAKED!',
    'Played Bucket Splash (SOAKED).',
    'Ink Squid hexes you.',
    'Tide Crash is two points away…',
  ];
}

const params = new URLSearchParams(location.search);
if (params.get('scene')) preset(params.get('scene'));
setSound(run.sound !== false);
render();
