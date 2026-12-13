// DOM rendering for Ember Ledger: hand fan, enemy intents, map, choice screens.
// Pure presentation — every rule lives in engine.js.

import { CARDS, cardText, effectiveCost } from "./cards.js";
import { RELICS, intentLabel, intentClass } from "./enemies.js";

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const screen of ["combat", "map", "choice", "title"]) {
    $(`screen-${screen}`).classList.toggle("hidden", screen !== name);
  }
}

export function toast(text, ms = 2400) {
  const el = $("toast");
  el.textContent = text;
  el.classList.remove("hidden");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.add("hidden"), ms);
}

export function floatText(text, x, y, cls = "") {
  const el = document.createElement("div");
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $("float-layer").appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function renderTopBar(game) {
  $("stat-hp").innerHTML = `❤️ <b>${game.hp}/${game.maxHp}</b>`;
  $("stat-gold").innerHTML = `🪙 <b>${game.gold}</b>`;
  $("stat-ember").innerHTML = `🔥 <b>${game.embers}</b> embers`;
  $("stat-floor").innerHTML = `🏛️ Floor <b>${Math.max(1, game.floor)}/12</b>`;
  $("stat-deck").innerHTML = `🂠 Deck <b>${game.deck.length}</b>`;
  $("relic-bar").innerHTML = game.relics
    .map((id) => `<div class="relic" title="${RELICS[id].name} — ${RELICS[id].text}">${RELICS[id].art}</div>`)
    .join("");
}

export function cardElement(card, opts = {}) {
  const def = CARDS[card.id];
  const el = document.createElement("div");
  el.className = `card type-${def.type} rarity-${def.rarity}${card.up ? " upgraded" : ""}`;
  if (opts.unaffordable) el.classList.add("unaffordable");
  if (opts.selected) el.classList.add("selected");
  if (opts.burnable) el.classList.add("burnable");
  if (opts.fanAngle !== undefined) {
    el.style.transform = `rotate(${opts.fanAngle}deg) translateY(${Math.abs(opts.fanAngle) * 1.6}px)`;
  }
  el.innerHTML = `
    <div class="card-cost">${effectiveCost(def, card.up)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ""}
    <div class="card-name">${def.name}</div>
    <div class="card-art">${def.art}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${cardText(def, card.up)}</div>
    <div class="card-flavor">“${def.flavor}”</div>`;
  if (opts.onClick) el.addEventListener("click", opts.onClick);
  return el;
}

function statusChips(owner, isHero, game) {
  const chips = [];
  if (owner.str > 0) chips.push(`<span class="chip str">💪 ${owner.str} Strength</span>`);
  if (owner.vuln > 0) chips.push(`<span class="chip vuln">🎯 ${owner.vuln} Vulnerable</span>`);
  if (owner.weak > 0) chips.push(`<span class="chip weak">🌀 ${owner.weak} Weak</span>`);
  if (isHero && game.combat.powers.length) {
    const names = { furnace: "♨️ Furnace", law: "⚖️ Ledger Law", heart: "❤️‍🔥 Ember Heart", stone: "🗿 Stone Ledger" };
    for (const p of game.combat.powers) chips.push(`<span class="chip ember">${names[p]}</span>`);
  }
  return chips.join("");
}

export function renderCombat(game, ui) {
  const c = game.combat;
  renderTopBar(game);
  const kindLabel = c.kind === "boss" ? "👹 THE COLLECTOR AWAITS" : c.kind === "elite" ? "💀 ELITE — a relic guards this room" : "⚔️ Debtors ahead";
  $("combat-banner").innerHTML = `Floor <b>${game.floor}</b> · ${kindLabel} · Turn <b>${c.turn}</b>`;

  $("hero-hp-fill").style.width = `${(100 * game.hp) / game.maxHp}%`;
  $("hero-hp-text").textContent = `${game.hp}/${game.maxHp}`;
  const blockBadge = $("hero-block");
  blockBadge.classList.toggle("hidden", c.block <= 0);
  blockBadge.textContent = `🛡️ ${c.block} Block`;
  $("hero-status").innerHTML = statusChips(c, true, game);

  const zone = $("enemy-zone");
  zone.innerHTML = "";
  for (const enemy of c.enemies) {
    const el = document.createElement("div");
    el.className = `enemy${enemy.boss ? " boss" : ""}${enemy.hp <= 0 ? " dead" : ""}`;
    el.dataset.slot = enemy.slot;
    if (ui.targeting && enemy.hp > 0) el.classList.add("targetable");
    const move = game.currentMove(enemy);
    el.innerHTML = `
      <div class="intent ${intentClass(move)}" title="Intent: what this enemy will do at the end of your turn">${enemy.hp > 0 ? intentLabel(move, enemy.str) : "💀 Collected"}</div>
      <div class="enemy-sprite">${enemy.art}</div>
      <div class="enemy-name">${enemy.name}</div>
      <div class="status-row">${statusChips(enemy, false, game)}${enemy.block > 0 ? `<span class="chip" style="color:#a5f3fc;border-color:#2dd4bf">🛡️ ${enemy.block}</span>` : ""}</div>
      <div class="hpbar"><div style="width:${(100 * enemy.hp) / enemy.maxHp}%"></div><span>${enemy.hp}/${enemy.maxHp}</span></div>`;
    el.addEventListener("click", () => ui.onEnemyClick(enemy.slot));
    zone.appendChild(el);
  }

  const hand = $("hand");
  hand.innerHTML = "";
  const n = c.hand.length;
  c.hand.forEach((card, i) => {
    const angle = n > 1 ? (i - (n - 1) / 2) * Math.min(7, 34 / n) : 0;
    hand.appendChild(cardElement(card, {
      key: i + 1,
      fanAngle: angle,
      unaffordable: !ui.burnMode && !game.canAfford(i),
      selected: ui.selected === i,
      burnable: ui.burnMode,
      onClick: () => ui.onCardClick(i),
    }));
  });

  $("draw-count").textContent = c.drawPile.length;
  $("discard-count").textContent = c.discard.length;
  $("ash-count").textContent = c.ash.length;
  $("energy-num").textContent = c.energy;
  $("energy-max").textContent = `/${c.maxEnergy}`;
  $("energy-orb").classList.toggle("spent", c.energy === 0);
  $("btn-burn").classList.toggle("active", ui.burnMode);
  $("target-hint").classList.toggle("hidden", !ui.targeting);
  if (ui.log) $("combat-log").innerHTML = ui.log;
}

export function enemyCenter(slot) {
  const el = document.querySelector(`.enemy[data-slot="${slot}"] .enemy-sprite`);
  if (!el) return { x: window.innerWidth * 0.7, y: window.innerHeight * 0.35 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2 - 20, y: r.top + 10 };
}
export function heroCenter() {
  const r = $("hero-sprite").getBoundingClientRect();
  return { x: r.left + r.width / 2 - 20, y: r.top + 10 };
}
export function shakeEnemy(slot) {
  const el = document.querySelector(`.enemy[data-slot="${slot}"]`);
  if (el) { el.classList.remove("hurt"); void el.offsetWidth; el.classList.add("hurt"); }
}
export function shakeHero() {
  const el = $("hero-sprite");
  el.classList.remove("hurt"); void el.offsetWidth; el.classList.add("hurt");
}

const NODE_ART = { fight: "⚔️", elite: "💀", event: "❓", shop: "🛒", rest: "🔥", treasure: "💎", boss: "👹" };
const NODE_NAME = { fight: "Fight", elite: "Elite — win a relic", event: "Event", shop: "Shop", rest: "Rest: heal or upgrade", treasure: "Treasure", boss: "MAMMON, THE COLLECTOR" };

export function renderMap(game, onEnter, canClose) {
  renderTopBar(game);
  const board = $("map-board");
  const nodesEl = $("map-nodes");
  const svg = $("map-edges");
  nodesEl.innerHTML = "";
  const W = board.clientWidth || 980;
  const H = board.clientHeight || 560;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const reachable = new Set(game.reachableNodes().map((n) => n.id));
  let edges = "";
  for (const node of game.map.nodes) {
    for (const nextId of node.next) {
      const to = game.map.nodes[nextId];
      const hot = node.id === game.position && reachable.has(nextId);
      edges += `<line x1="${node.x * W}" y1="${node.y * H}" x2="${to.x * W}" y2="${to.y * H}"
        stroke="${hot ? "#ffb347" : "rgba(240,180,41,.34)"}" stroke-width="${hot ? 4 : 2.5}"
        stroke-dasharray="${hot ? "0" : "7 6"}" stroke-linecap="round"/>`;
    }
  }
  svg.innerHTML = edges;
  for (let f = 1; f <= 12; f++) {
    const label = document.createElement("div");
    label.className = "map-floor-label";
    label.style.top = `${(1 - (f - 0.5) / 12) * 100}%`;
    label.textContent = f === 12 ? "BOSS" : `FLOOR ${f}`;
    nodesEl.appendChild(label);
  }
  for (const node of game.map.nodes) {
    const el = document.createElement("button");
    el.className = "map-node";
    if (node.kind === "boss") el.classList.add("boss");
    if (node.done) el.classList.add("done");
    if (node.id === game.position) el.classList.add("current");
    if (reachable.has(node.id)) el.classList.add("reachable");
    el.style.left = `${node.x * 100}%`;
    el.style.top = `${node.y * 100}%`;
    el.textContent = node.id === game.position ? "🧾" : NODE_ART[node.kind];
    el.title = `Floor ${node.floor}: ${NODE_NAME[node.kind]}`;
    if (reachable.has(node.id)) el.addEventListener("click", () => onEnter(node));
    nodesEl.appendChild(el);
  }
  $("btn-map-close").classList.toggle("hidden", !canClose);
}

export function renderChoice(title, sub, bodyBuilder, actions) {
  $("choice-title").innerHTML = title;
  $("choice-sub").innerHTML = sub;
  const body = $("choice-body");
  body.innerHTML = "";
  bodyBuilder(body);
  const bar = $("choice-actions");
  bar.innerHTML = "";
  for (const action of actions) {
    const btn = document.createElement("button");
    btn.className = "big-btn";
    btn.innerHTML = action.label;
    btn.disabled = !!action.disabled;
    btn.addEventListener("click", action.onClick);
    bar.appendChild(btn);
  }
  showScreen("choice");
}

export function optionCard(icon, title, detail, onClick, disabled = false) {
  const el = document.createElement("button");
  el.className = "option-card";
  el.disabled = disabled;
  el.innerHTML = `<span class="opt-icon">${icon}</span><h4>${title}</h4><div>${detail}</div>`;
  el.addEventListener("click", onClick);
  return el;
}

export function openOverlay(title, bodyBuilder) {
  $("overlay-title").innerHTML = title;
  const body = $("overlay-body");
  body.innerHTML = "";
  bodyBuilder(body);
  $("overlay").classList.remove("hidden");
}
export function closeOverlay() { $("overlay").classList.add("hidden"); }

export function deckOverlay(game, title, cards) {
  openOverlay(title, (body) => {
    const sorted = cards.slice().sort((a, b) =>
      CARDS[a.id].name.localeCompare(CARDS[b.id].name) || (a.up ? 1 : -1));
    for (const card of sorted) body.appendChild(cardElement(card));
    if (!sorted.length) body.innerHTML = "<p>Empty.</p>";
  });
}

export const HELP_HTML = `<div class="help-text">
  <p><b>Goal:</b> climb 12 floors of the Vault of Unpaid Debts and collect from
  <b>MAMMON, THE COLLECTOR</b> on floor 12. If your HP hits zero, the ledger closes on you.</p><br>
  <p><b>Combat:</b> you have <b>3 Energy</b> and draw <b>5 cards</b> each turn. Click a card to play it;
  attacks ask for a target when several enemies stand. <b>Block</b> absorbs damage and fades at the
  start of your turn. The badge above each enemy is its <b>intent</b> — exactly what it will do when
  you press <b>END TURN</b>. Plan around it.</p><br>
  <p><b>🔥 Burning (the Ember Ledger way):</b> press <b>BURN</b>, then click a card in your hand.
  It is exhausted to the <b>ash pile</b>, you gain <b>+1 Ember</b> immediately, and when your draw pile
  reshuffles the burned card returns <b>upgraded (+)</b>. Burn your weakest card early; collect the
  interest all run long. Some cards and relics make burning even stronger.</p><br>
  <p><b>Status:</b> 🎯 Vulnerable = takes 50% more damage. 🌀 Weak = deals 25% less.
  💪 Strength = +damage on every hit. Embers power Ember Heart and get stolen by greedy debtors.</p><br>
  <p><b>Rooms:</b> ⚔️ fight for gold and a card, 💀 elites guard relics, 🛒 shops sell cards and healing,
  🔥 rest to heal or upgrade, ❓ events gamble, 💎 treasure is free. Choose your path on the map —
  the road you skip is gone.</p><br>
  <p><b>Keys:</b> 1–9 select a card · E end turn · B burn mode · M map · D deck · H help · Esc cancel.</p>
</div>`;
