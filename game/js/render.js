// Rendering: top bar, combat arena, hand of cards, title and deck views.
// All HTML strings; main.js binds clicks through data-action attributes.
import { cardOf, effectiveCost, intentText, isSoaked, soakThreshold } from './combat.js';
import { heroSvg, enemySvg } from './art.js';
import { relicById } from './data-relics.js';
import { NODE_NAMES } from './mapgen.js';

export function esc(text) {
  return String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function renderTop(run) {
  const stats = document.getElementById('runstats');
  const tide = run.combat ? run.combat.tide : 0;
  stats.innerHTML = `
    <div class="stat hp">❤️ <b>${run.hp}</b>/${run.maxHp}</div>
    <div class="stat">🪙 <b>${run.gold}</b></div>
    <div class="stat">🗼 Floor <b>${run.floor}</b>/15</div>
    <div class="stat tide">🌊 Tide <b>${tide}</b>/10</div>
    <div class="stat">🃏 Deck <b>${run.deck.length}</b></div>`;
  document.getElementById('relics').innerHTML = run.relics.map(id => {
    const r = relicById(id);
    return r ? `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>` : '';
  }).join('');
}

export function cardHtml(run, combat, entry, opts) {
  const o = opts || {};
  const card = cardOf(entry);
  const soaked = combat ? isSoaked(run, combat) : false;
  const cost = combat ? effectiveCost(run, combat, entry) : card.cost;
  const playable = !combat || cost <= combat.energy;
  const classes = ['card'];
  if (soaked) classes.push('soaked');
  if (!playable) classes.push('unplayable');
  if (o.selected) classes.push('selected');
  return `<div class="${classes.join(' ')}" ${o.attrs || ''} title="${esc(card.name)}">
    <div class="cost">${cost}</div>
    <h4>${esc(card.name)}</h4>
    <div class="kind">${card.kind}${soaked ? ' · SOAKED' : ''}</div>
    <div class="art">${card.icon}</div>
    <p>${esc(soaked ? card.soakText : card.text)}</p>
    ${soaked ? '' : `<p class="soakline">🌊 Soaked: ${esc(card.soakText)}</p>`}
    ${o.key ? `<div class="key">[${o.key}]</div>` : ''}
  </div>`;
}

function chipsFor(fighter, isPlayer, combat) {
  const chips = [];
  const block = isPlayer ? combat.playerBlock : fighter.block;
  const strength = isPlayer ? combat.playerStrength : fighter.strength;
  const weak = isPlayer ? combat.playerWeak : fighter.weak;
  const vuln = isPlayer ? combat.playerVuln : fighter.vuln;
  if (block > 0) chips.push(`<span class="chip block">🛡️ ${block} Block</span>`);
  if (strength > 0) chips.push(`<span class="chip good">💪 ${strength} Strength</span>`);
  if (weak > 0) chips.push(`<span class="chip bad">✦ ${weak} Weak</span>`);
  if (vuln > 0) chips.push(`<span class="chip bad">🎯 ${vuln} Vulnerable</span>`);
  if (!isPlayer && fighter.brine > 0) chips.push(`<span class="chip bad">🧂 ${fighter.brine} Brine</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.round(hp / maxHp * 100));
  return `<div class="hpbar"><i style="width:${pct}%"></i><span>${hp} / ${maxHp}</span></div>`;
}

export function renderCombat(run) {
  const combat = run.combat;
  const soaked = isSoaked(run, combat);
  const enemies = combat.enemies.map(enemy => {
    const intent = enemy.dead ? '' :
      `<div class="intent ${intentClass(enemy)}" title="Next move">${intentText(enemy)}</div>`;
    const size = enemy.boss ? 252 : combat.enemies.length > 2 ? 178 : 208;
    return `<div class="fighter ${enemy.dead ? 'dead' : ''} ${combat.selected !== null && !enemy.dead ? 'targetable' : ''}"
        data-action="target" data-uid="${enemy.uid}" id="fighter-${enemy.uid}">
      ${intent}
      <div class="art">${enemySvg(enemy, size)}</div>
      <div class="nameplate">${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${chipsFor(enemy, false, combat)}
    </div>`;
  }).join('');
  return `<div id="arena">
    <div id="tidewrap" class="panel">
      <h3>🌊 THE TIDE — ${combat.tide}/10</h3>
      <div id="tidemeter"><i style="width:${combat.tide * 10}%"></i></div>
      <p>At Tide ${soakThreshold(run)}+ your hand is <b class="teal">SOAKED</b>: stronger text, cost −1.
      At 10 the <b class="gold">Tide Crash</b> smashes every enemy. Turn ${combat.turn}.</p>
    </div>
    <div id="log" class="panel">${run.log.map(line => `<div>${esc(line)}</div>`).join('')}</div>
    <div id="hero-zone">
      <div class="fighter" id="fighter-hero">
        <div class="art">${heroSvg(216)}</div>
        <div class="nameplate">The Keeper ${soaked ? '<span class="teal">· SOAKED HAND</span>' : ''}</div>
        ${hpBar(run.hp, run.maxHp)}
        ${chipsFor(null, true, combat)}
      </div>
    </div>
    <div id="enemy-zone">${enemies}</div>
  </div>
  ${combat.selected !== null ? '<div id="hint">Choose a target — click an enemy (Esc to cancel)</div>' : ''}`;
}

function intentClass(enemy) {
  const text = intentText(enemy);
  if (text.startsWith('🛡️')) return 'defend';
  if (text.startsWith('💪') || text.startsWith('✦')) return 'buff';
  return '';
}

export function renderHand(run) {
  const combat = run.combat;
  if (!combat || run.screen !== 'combat') return '';
  const cards = combat.hand.map((entry, i) => cardHtml(run, combat, entry, {
    key: i + 1,
    selected: combat.selected === i,
    attrs: `data-action="card" data-index="${i}"`,
  })).join('');
  return `
    <div class="pile"><div class="stack">${combat.drawPile.length}</div><p>DRAW PILE</p></div>
    <div id="energy"><div class="orb">${combat.energy}/${combat.maxEnergy}</div><p>ENERGY</p></div>
    <div id="hand">${cards || '<p class="sub">Your hand is empty — end the turn.</p>'}</div>
    <button id="endturn" class="bigbtn" data-action="endturn">End Turn ⏭️<br><small>[E]</small></button>
    <div class="pile"><div class="stack">${combat.discard.length}</div><p>DISCARD</p></div>`;
}

export function renderTitle(run) {
  return `<div class="screenwrap">
    <h1 class="title">🌊 TIDEBOUND 🏮</h1>
    <p class="sub" style="max-width:760px;font-size:18px">
      You are the lighthouse keeper. The Drowned King is climbing your
      15 floors of flooded rooms, and your only weapon is a deck of cards
      that gets <b class="teal">stronger when it drowns</b>.<br>
      Raise the Tide, soak your hand, and let the crash do the killing.
    </p>
    <div class="choices">
      <div class="choice panel" data-action="start">
        <div class="big">⚔️</div><h3>Begin the Climb</h3>
        <p>15 floors · branching map · elites, shops, events, rest sites ·
        36 cards, 18 relics, one very wet king.</p>
      </div>
      <div class="choice panel" data-action="howto">
        <div class="big">🌊</div><h3>How the Tide Works</h3>
        <p>Tide +2 each turn. At 6+ cards are <b class="teal">SOAKED</b>:
        bigger numbers, cost −1. At 10: <b class="gold">TIDE CRASH</b>,
        8 damage to every enemy, tide ebbs to 2.</p>
      </div>
      <div class="choice panel" data-action="seed">
        <div class="big">🎲</div><h3>Seed: ${esc(run.seed)}</h3>
        <p>Same seed, same sea. Click to reroll the seed before you climb.
        Keys: <span class="kbd">1</span>–<span class="kbd">9</span> play card,
        <span class="kbd">E</span> end turn, <span class="kbd">M</span> map,
        <span class="kbd">D</span> deck.</p>
      </div>
    </div>
  </div>`;
}

export function renderDeck(run) {
  const cards = run.deck.map(entry => cardHtml(run, null, entry)).join('');
  return `<div class="screenwrap">
    <h2 class="screen">🃏 Your Deck — ${run.deck.length} cards</h2>
    <div class="deckgrid">${cards}</div>
    <button class="bigbtn" data-action="back">Back</button>
  </div>`;
}

export function floorLabel(run) {
  const node = run.at ? run.map.nodes[run.at] : null;
  return node ? `${NODE_NAMES[node.kind]} · Floor ${node.floor}` : 'The Lighthouse';
}
