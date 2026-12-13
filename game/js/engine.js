// Run state and combat rules for Ember Ledger. Rendering lives in render.js;
// this file only mutates state and reports what happened through `events`,
// so the whole game can be play-tested headlessly (cold-play gate).

import { CARDS, STARTER_DECK, rewardPool, effectiveCost } from "./cards.js";
import { ENEMIES, RELICS } from "./enemies.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Game {
  constructor(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.hp = 80; this.maxHp = 80;
    this.gold = 99; this.embers = 0;
    this.floor = 0;               // 0 = not yet entered, 1..12 rooms
    this.deck = STARTER_DECK.map((id) => ({ id, up: false }));
    this.relics = [];
    this.map = this.buildMap();
    this.position = null;         // node id the player stands on
    this.combat = null;
    this.events = [];
    this.over = null;             // "win" | "lose"
    this.stats = { burned: 0, fights: 0, goldEarned: 0, cardsPlayed: 0 };
  }

  rand(n) { return Math.floor(this.rng() * n); }
  pick(arr) { return arr[this.rand(arr.length)]; }
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.rand(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  hasRelic(id) { return this.relics.includes(id); }
  emit(kind, data = {}) { this.events.push({ kind, ...data }); }
  drainEvents() { const e = this.events; this.events = []; return e; }

  // ---- map: 12 floors, branching rooms, boss on floor 12 ----
  buildMap() {
    const nodes = [];
    const kindsByFloor = (f) => {
      if (f === 1) return ["fight"];
      if (f === 12) return ["boss"];
      if (f === 6) return ["treasure"];
      if (f === 11) return ["rest"];
      const pool = ["fight", "fight", "fight", "event", "shop", "rest"];
      if (f >= 4) pool.push("elite", "fight");
      if (f >= 8) pool.push("elite");
      return pool;
    };
    let id = 0;
    const floors = [];
    for (let f = 1; f <= 12; f++) {
      const count = f === 1 || f === 12 || f === 6 ? 1 : 2 + this.rand(2);
      const row = [];
      for (let i = 0; i < count; i++) {
        const node = {
          id: id++, floor: f,
          kind: f === 1 ? "fight" : f === 12 ? "boss" : f === 6 ? "treasure" : this.pick(kindsByFloor(f)),
          x: count === 1 ? 0.5 : 0.18 + (0.64 * i) / (count - 1),
          y: 1 - (f - 0.5) / 12,
          next: [], done: false,
        };
        nodes.push(node); row.push(node);
      }
      floors.push(row);
    }
    for (let f = 0; f < 11; f++) {
      for (const node of floors[f]) {
        const targets = floors[f + 1]
          .slice()
          .sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))
          .slice(0, floors[f + 1].length === 1 ? 1 : 1 + this.rand(2));
        node.next = [...new Set(targets.map((n) => n.id))];
      }
      // every room above must be reachable from somewhere below
      for (const above of floors[f + 1]) {
        if (!floors[f].some((n) => n.next.includes(above.id))) {
          const nearest = floors[f].slice().sort((a, b) => Math.abs(a.x - above.x) - Math.abs(b.x - above.x))[0];
          nearest.next.push(above.id);
        }
      }
    }
    return { nodes, floors };
  }

  reachableNodes() {
    if (this.position === null) return this.map.floors[0];
    const here = this.map.nodes[this.position];
    return here.next.map((id) => this.map.nodes[id]).filter((n) => !n.done);
  }

  enterNode(node) {
    this.position = node.id;
    this.floor = node.floor;
    node.done = true;
    return node.kind;
  }

  // ---- combat setup ----
  enemyGroupFor(kind) {
    const f = this.floor;
    if (kind === "boss") return ["boss"];
    if (kind === "elite") return [this.pick(["eliteOgre", "eliteMimic", "eliteWraith"])];
    const tier1 = ["goblin", "slime", "bat", "rat"];
    const tier2 = ["skeleton", "imp", "golem", "witch"];
    const tier3 = ["knight", "dragon", "reaper"];
    if (f <= 2) return [this.pick(tier1)];
    if (f <= 4) return this.rng() < 0.55 ? [this.pick(tier1), this.pick(tier1)] : [this.pick(tier2)];
    if (f <= 7) return this.rng() < 0.6 ? [this.pick(tier2), this.pick(tier1)] : [this.pick(tier2)];
    if (f <= 10) return this.rng() < 0.35 ? [this.pick(tier3), this.pick(tier1)] : [this.pick(tier3)];
    return [this.pick(tier3), this.pick(tier1)];
  }

  startCombat(kind) {
    const scale = 1 + Math.max(0, this.floor - 3) * 0.03;
    const enemies = this.enemyGroupFor(kind).map((key, i) => {
      const def = ENEMIES[key];
      const hp = Math.round((def.hp[0] + this.rand(def.hp[1] - def.hp[0] + 1)) * (def.boss || def.elite ? 1 : scale));
      return {
        key, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
        str: 0, vuln: 0, weak: 0, moveIdx: this.rand(def.moves.length),
        elite: !!def.elite, boss: !!def.boss, slot: i,
      };
    });
    this.combat = {
      kind, enemies, turn: 0,
      drawPile: this.shuffle(this.deck.map((c) => ({ ...c }))),
      hand: [], discard: [], ash: [], powers: [],
      energy: 3, maxEnergy: 3, block: 0, str: 0, vuln: 0, weak: 0, regen: 0,
      over: false, won: false,
    };
    if (this.hasRelic("emberBell")) this.embers += 2;
    if (this.hasRelic("luckyCoin")) this.combat.block += 6;
    if (this.hasRelic("quill")) this.combat.str += 1;
    this.stats.fights++;
    this.beginPlayerTurn(true);
    return this.combat;
  }

  currentMove(enemy) {
    const moves = ENEMIES[enemy.key].moves;
    return moves[enemy.moveIdx % moves.length];
  }

  drawCards(n) {
    const c = this.combat;
    for (let i = 0; i < n; i++) {
      if (c.drawPile.length === 0) {
        if (c.discard.length === 0 && c.ash.length === 0) break;
        // The interest comes due: burned cards return from the ash UPGRADED.
        const returned = c.ash.map((card) => ({ id: card.id, up: true }));
        if (returned.length) this.emit("ashReturn", { count: returned.length });
        c.drawPile = this.shuffle([...c.discard, ...returned]);
        c.discard = []; c.ash = [];
        if (this.hasRelic("emberJar")) { this.embers += 1; this.emit("ember", { n: 1 }); }
        this.emit("shuffle");
      }
      if (c.hand.length >= 10) break;
      c.hand.push(c.drawPile.pop());
      this.emit("draw");
    }
  }

  beginPlayerTurn(first = false) {
    const c = this.combat;
    c.turn++;
    c.energy = c.maxEnergy;
    if (!first) c.block = 0;
    if (c.powers.includes("stone")) c.block += 4;
    if (c.powers.includes("law")) { this.embers += 1; this.emit("ember", { n: 1 }); }
    if (c.regen > 0) this.heal(c.regen);
    let draw = 5;
    if (first && this.hasRelic("brassKey")) draw += 1;
    if (c.powers.includes("law")) draw += 1;
    this.drawCards(draw);
    this.emit("turn", { turn: c.turn });
  }

  heal(n) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + n);
    if (this.hp > before) this.emit("heal", { n: this.hp - before });
  }

  damageHero(amount, source) {
    const c = this.combat;
    let left = amount;
    if (c && c.block > 0) {
      const absorbed = Math.min(c.block, left);
      c.block -= absorbed; left -= absorbed;
      if (absorbed) this.emit("blocked", { n: absorbed });
    }
    if (left > 0) {
      this.hp -= left;
      this.emit("heroHurt", { n: left, source });
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.over = "lose";
      if (c) { c.over = true; c.won = false; }
      this.emit("defeat");
    }
    return left;
  }

  damageEnemy(enemy, amount) {
    let dmg = amount;
    if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
    let left = dmg;
    if (enemy.block > 0) {
      const absorbed = Math.min(enemy.block, left);
      enemy.block -= absorbed; left -= absorbed;
    }
    enemy.hp -= left;
    this.emit("enemyHurt", { slot: enemy.slot, n: left, blocked: dmg - left });
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      this.emit("enemyDie", { slot: enemy.slot, name: enemy.name });
    }
    this.checkCombatEnd();
    return left;
  }

  aliveEnemies() { return this.combat.enemies.filter((e) => e.hp > 0); }

  checkCombatEnd() {
    const c = this.combat;
    if (!c || c.over) return;
    if (this.aliveEnemies().length === 0) {
      c.over = true; c.won = true;
      this.heal(4);
      this.emit("victory", { kind: c.kind });
    }
  }

  // ---- playing and burning cards ----
  canAfford(handIndex) {
    const card = this.combat.hand[handIndex];
    if (!card) return false;
    return effectiveCost(CARDS[card.id], card.up) <= this.combat.energy;
  }

  needsTarget(handIndex) {
    const card = this.combat.hand[handIndex];
    if (!card) return false;
    const def = CARDS[card.id];
    return !!(def.dmg || def.vuln || def.weak) && !def.all && this.aliveEnemies().length > 1;
  }

  playCard(handIndex, targetSlot = null) {
    const c = this.combat;
    const card = c.hand[handIndex];
    if (!card || c.over) return false;
    const def = CARDS[card.id];
    const cost = effectiveCost(def, card.up);
    if (cost > c.energy) return false;
    const up = (field) => (def[field] || 0) + (card.up && def.up ? def.up[field] || 0 : 0);

    c.energy -= cost;
    c.hand.splice(handIndex, 1);
    this.stats.cardsPlayed++;
    this.emit("play", { id: card.id, name: def.name });

    const targets = def.all
      ? this.aliveEnemies()
      : [c.enemies.find((e) => e.slot === targetSlot && e.hp > 0) || this.aliveEnemies()[0]].filter(Boolean);

    if (def.power) {
      c.powers.push(def.power);
      this.emit("power", { power: def.power, name: def.name });
    }
    if (def.block) { c.block += up("block"); this.emit("gainBlock", { n: up("block") }); }
    if (def.str) { c.str += up("str"); this.emit("gainStr", { n: up("str") }); }
    if (def.heal) this.heal(up("heal"));
    if (def.ember) { this.embers += up("ember"); this.emit("ember", { n: up("ember") }); }
    if (def.energy) c.energy += def.energy;
    if (def.selfDmg) this.damageHero(def.selfDmg, def.name);

    for (const enemy of targets) {
      if (def.vuln) enemy.vuln += up("vuln");
      if (def.weak) enemy.weak += up("weak");
      if (def.dmg) {
        let per = up("dmg") + c.str;
        if (c.weak > 0) per = Math.floor(per * 0.75);
        if (c.powers.includes("heart")) per += Math.min(10, this.embers * 2);
        if (def.bonusLow && enemy.hp <= enemy.maxHp / 2) per += def.bonusLow;
        const hits = def.hits || 1;
        for (let i = 0; i < hits && enemy.hp > 0; i++) this.damageEnemy(enemy, per);
      }
    }
    if (def.draw) this.drawCards(up("draw"));

    if (!def.power) c.discard.push(card);
    this.checkCombatEnd();
    return true;
  }

  // THE signature move: burn a card from hand. It pays 1 Ember now, and when
  // the deck reshuffles it returns from the ash upgraded. Interest, collected.
  burnCard(handIndex) {
    const c = this.combat;
    const card = c.hand[handIndex];
    if (!card || c.over) return false;
    c.hand.splice(handIndex, 1);
    c.ash.push(card);
    this.embers += 1;
    this.stats.burned++;
    this.emit("burn", { id: card.id, name: CARDS[card.id].name });
    if (c.powers.includes("furnace")) { c.str += 1; this.emit("gainStr", { n: 1 }); }
    if (this.hasRelic("ashCrown")) {
      const targets = this.aliveEnemies();
      if (targets.length) this.damageEnemy(this.pick(targets), 4);
    }
    this.checkCombatEnd();
    return true;
  }

  endTurn() {
    const c = this.combat;
    if (!c || c.over) return;
    c.discard.push(...c.hand);
    c.hand = [];
    // enemies act on their shown intents
    for (const enemy of this.aliveEnemies()) {
      if (this.over) break;
      const move = this.currentMove(enemy);
      enemy.moveIdx++;
      enemy.block = 0;
      if (move.k === "atk") {
        let per = move.v + enemy.str;
        if (enemy.weak > 0) per = Math.floor(per * 0.75);
        if (c.vuln > 0) per = Math.floor(per * 1.5);
        const hits = move.hits || 1;
        for (let i = 0; i < hits && !this.over; i++) {
          this.emit("enemyAttack", { slot: enemy.slot, name: enemy.name, n: per });
          this.damageHero(per, enemy.name);
        }
      } else if (move.k === "def") {
        enemy.block += move.v;
        this.emit("enemyBlock", { slot: enemy.slot, n: move.v });
      } else if (move.k === "buff") {
        enemy.str += move.v;
        this.emit("enemyBuff", { slot: enemy.slot, n: move.v });
      } else if (move.k === "steal") {
        const taken = Math.min(this.embers, move.v);
        this.embers -= taken;
        this.emit("steal", { slot: enemy.slot, n: taken, name: enemy.name });
      } else if (move.k === "debuff") {
        if (move.weak) c.weak += move.weak;
        if (move.vuln) c.vuln += move.vuln;
        this.emit("debuff", { slot: enemy.slot, weak: move.weak || 0, vuln: move.vuln || 0, name: enemy.name });
      }
      if (enemy.vuln > 0) enemy.vuln--;
      if (enemy.weak > 0) enemy.weak--;
    }
    if (c.vuln > 0) c.vuln--;
    if (c.weak > 0) c.weak--;
    if (!c.over && !this.over) this.beginPlayerTurn();
  }

  // ---- rewards, shop, rest, events ----
  combatGold(kind) {
    let gold = kind === "boss" ? 150 : kind === "elite" ? 55 + this.rand(30) : 16 + this.rand(16) + this.floor * 2;
    if (this.hasRelic("ironPurse")) gold = Math.round(gold * 1.25);
    this.gold += gold;
    this.stats.goldEarned += gold;
    return gold;
  }

  cardRewards(count = 3) {
    const pool = rewardPool();
    const weighted = [];
    for (const id of pool) {
      const r = CARDS[id].rarity;
      const weight = r === "rare" ? 1 : r === "uncommon" ? 3 : 6;
      for (let i = 0; i < weight; i++) weighted.push(id);
    }
    const out = new Set();
    while (out.size < count) out.add(this.pick(weighted));
    return [...out].map((id) => ({ id, up: false }));
  }

  addCard(card) { this.deck.push({ id: card.id, up: !!card.up }); }

  randomRelic() {
    const left = Object.keys(RELICS).filter((id) => !this.hasRelic(id));
    if (!left.length) return null;
    const id = this.pick(left);
    this.relics.push(id);
    if (id === "vaultHeart") { this.maxHp += 14; this.heal(14); }
    return id;
  }

  shopStock() {
    const cards = this.cardRewards(4).map((card) => ({
      card, price: CARDS[card.id].rarity === "rare" ? 150 : CARDS[card.id].rarity === "uncommon" ? 85 : 50,
    }));
    const relicIds = Object.keys(RELICS).filter((id) => !this.hasRelic(id));
    return {
      cards,
      relic: relicIds.length ? { id: this.pick(relicIds), price: 160 } : null,
      healPrice: 45,
      removePrice: 75,
    };
  }

  upgradeRandomCard() {
    const candidates = this.deck.filter((c) => !c.up);
    if (!candidates.length) return null;
    const card = this.pick(candidates);
    card.up = true;
    return card;
  }

  removeRandomStarter() {
    const idx = this.deck.findIndex((c) => CARDS[c.id].rarity === "starter");
    if (idx < 0) return null;
    return this.deck.splice(idx, 1)[0];
  }

  winRun() {
    this.over = "win";
    this.emit("runWin");
  }
}
