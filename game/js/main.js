// Ember Ledger — boot, input and room flow. Rules in engine.js, paint in render.js.
import { Game } from "./engine.js";
import { CARDS } from "./cards.js";
import { RELICS, EVENTS } from "./enemies.js";
import {
  showScreen, toast, floatText, renderTopBar, renderCombat, renderMap, renderChoice,
  optionCard, cardElement, openOverlay, closeOverlay, deckOverlay, HELP_HTML,
  enemyCenter, heroCenter, shakeEnemy, shakeHero,
} from "./render.js";
import { sfx, startMusic, toggleMute, isMuted } from "./audio.js";
import { startBackdrop } from "./backdrop.js";

const $ = (id) => document.getElementById(id);
let game = null;
let ui = { selected: null, targeting: false, burnMode: false, log: "" };
let inCombat = false;
let mapReturn = null; // where the map's close button goes back to

function log(html) { ui.log = html; }

function describeEvents() {
  for (const e of game.drainEvents()) {
    if (e.kind === "enemyHurt" && e.n > 0) {
      const p = enemyCenter(e.slot);
      floatText(`-${e.n}`, p.x, p.y);
      shakeEnemy(e.slot);
      sfx.hit();
    } else if (e.kind === "enemyDie") {
      log(`💀 <b>${e.name}</b> is collected. The ledger balances a little more.`);
      sfx.die();
    } else if (e.kind === "heroHurt") {
      const p = heroCenter();
      floatText(`-${e.n}`, p.x, p.y);
      shakeHero();
      sfx.hurt();
      log(`🩸 <b>${e.source}</b> hits you for <b>${e.n}</b>.`);
    } else if (e.kind === "blocked") {
      const p = heroCenter();
      floatText(`🛡️ ${e.n}`, p.x, p.y, "good");
      sfx.block();
    } else if (e.kind === "burn") {
      const p = heroCenter();
      floatText("🔥 +1 ember", p.x - 30, p.y - 30, "ember");
      sfx.burn();
      log(`🔥 You burn <b>${e.name}</b>. It will return from the ash <b>upgraded</b> — interest, collected.`);
    } else if (e.kind === "ashReturn") {
      toast(`🌋 ${e.count} burned card${e.count > 1 ? "s" : ""} return${e.count > 1 ? "" : "s"} from the ash — UPGRADED!`);
      sfx.ember();
    } else if (e.kind === "ember") {
      sfx.ember();
    } else if (e.kind === "heal") {
      const p = heroCenter();
      floatText(`+${e.n} ❤️`, p.x, p.y, "good");
      sfx.heal();
    } else if (e.kind === "steal") {
      log(e.n > 0
        ? `🔥 <b>${e.name}</b> steals <b>${e.n} ember${e.n > 1 ? "s" : ""}</b> from your purse!`
        : `🔥 <b>${e.name}</b> reaches for your embers — but your purse is empty.`);
    } else if (e.kind === "debuff") {
      log(`🌀 <b>${e.name}</b> curses you${e.weak ? ` with <b>${e.weak} Weak</b>` : ""}${e.vuln ? ` with <b>${e.vuln} Vulnerable</b>` : ""}.`);
    } else if (e.kind === "enemyBuff") {
      log(`💪 An enemy grows stronger (+${e.n} Strength). Kill it faster.`);
    } else if (e.kind === "power") {
      sfx.power();
      log(`✨ <b>${e.name}</b> takes hold for the rest of this fight.`);
    } else if (e.kind === "play") {
      sfx.play();
    }
  }
}

function refreshCombat() {
  describeEvents();
  renderCombat(game, { ...ui, onCardClick, onEnemyClick });
}

function onCardClick(i) {
  if (!inCombat || game.combat.over) return;
  sfx.click();
  if (ui.burnMode) {
    ui.burnMode = false;
    ui.selected = null; ui.targeting = false;
    game.burnCard(i);
    refreshCombat();
    afterAction();
    return;
  }
  if (!game.canAfford(i)) {
    toast("⚡ Not enough Energy for that card — burn something, or end the turn.");
    return;
  }
  if (game.needsTarget(i)) {
    ui.selected = i; ui.targeting = true;
    refreshCombat();
    return;
  }
  ui.selected = null; ui.targeting = false;
  game.playCard(i);
  refreshCombat();
  afterAction();
}

function onEnemyClick(slot) {
  if (!inCombat || !ui.targeting || ui.selected === null) return;
  const i = ui.selected;
  ui.selected = null; ui.targeting = false;
  game.playCard(i, slot);
  refreshCombat();
  afterAction();
}

function afterAction() {
  if (game.over === "lose") return showDefeat();
  if (game.combat && game.combat.over && game.combat.won) {
    inCombat = false;
    sfx.victory();
    setTimeout(showReward, 650);
  }
}

function endTurn() {
  if (!inCombat || game.combat.over) return;
  ui.selected = null; ui.targeting = false; ui.burnMode = false;
  sfx.click();
  game.endTurn();
  if (!game.over && game.combat && !game.combat.over) {
    log(`— Turn <b>${game.combat.turn}</b>. Read the intents, then spend your energy. —`);
  }
  refreshCombat();
  afterAction();
}

// ---- room flow ----
function toMap() {
  inCombat = false;
  mapReturn = null;
  showScreen("map");
  renderMap(game, enterRoom, false);
  $("map-sub").textContent = game.position === null
    ? "Twelve floors. One boss who collects. Enter the glowing room to begin."
    : `Floor ${game.floor} cleared. The vault only goes down — pick the next glowing room.`;
}

function enterRoom(node) {
  const kind = game.enterNode(node);
  sfx.click();
  if (kind === "fight" || kind === "elite" || kind === "boss") {
    inCombat = true;
    ui = { selected: null, targeting: false, burnMode: false, log: "" };
    game.startCombat(kind);
    showScreen("combat");
    log(kind === "boss"
      ? "👹 <b>MAMMON, THE COLLECTOR</b> rises from a throne of unpaid invoices. Burn bright, Auditor."
      : kind === "elite"
        ? "💀 An <b>elite</b> debtor guards a relic. Its intent is honest. Its intentions are not."
        : "⚔️ Debtors ahead. Their intents show exactly what they will do — plan, then play.");
    refreshCombat();
  } else if (kind === "shop") showShop();
  else if (kind === "rest") showRest();
  else if (kind === "treasure") showTreasure();
  else if (kind === "event") showEvent();
}

function showReward() {
  const kind = game.combat.kind;
  const gold = game.combatGold(kind);
  sfx.coin();
  if (kind === "boss") return showVictory(gold);
  const relicId = kind === "elite" ? game.randomRelic() : null;
  const rewards = game.cardRewards(3);
  renderTopBar(game);
  renderChoice(
    kind === "elite" ? "💀 Elite Collected!" : "🏆 Victory!",
    `You collect <b style="color:#f0b429">🪙 ${gold} gold</b>${relicId ? ` and the relic <b style="color:#f0b429">${RELICS[relicId].art} ${RELICS[relicId].name}</b> (${RELICS[relicId].text})` : ""}.<br>Choose a card to add to your deck — or skip and keep the deck lean.`,
    (body) => {
      for (const card of rewards) {
        body.appendChild(cardElement(card, {
          onClick: () => {
            game.addCard(card);
            toast(`🂠 ${CARDS[card.id].name} added to your deck.`);
            sfx.draw();
            toMap();
          },
        }));
      }
    },
    [{ label: "Skip card →", onClick: toMap }],
  );
}

function showShop() {
  const stock = game.shopStock();
  const render = () => {
    renderTopBar(game);
    renderChoice(
      "🛒 The Pawnbroker of Ashes",
      `“Everything here was burned once, Auditor. It came back better.” &nbsp;·&nbsp; You hold <b style="color:#f0b429">🪙 ${game.gold}</b>`,
      (body) => {
        for (const item of stock.cards) {
          if (item.sold) continue;
          const col = document.createElement("div");
          col.className = "choice-col";
          col.appendChild(cardElement(item.card, {
            unaffordable: game.gold < item.price,
            onClick: () => {
              if (game.gold < item.price) return toast("🪙 Not enough gold.");
              game.gold -= item.price; item.sold = true;
              game.addCard(item.card); sfx.coin();
              toast(`🂠 ${CARDS[item.card.id].name} added to your deck.`);
              render();
            },
          }));
          const tag = document.createElement("div");
          tag.className = "price-tag";
          tag.textContent = `🪙 ${item.price}`;
          col.appendChild(tag);
          body.appendChild(col);
        }
        if (stock.relic && !stock.relic.sold) {
          body.appendChild(optionCard(RELICS[stock.relic.id].art, RELICS[stock.relic.id].name,
            `${RELICS[stock.relic.id].text}<br><br><b style="color:#f0b429">🪙 ${stock.relic.price}</b>`,
            () => {
              if (game.gold < stock.relic.price) return toast("🪙 Not enough gold.");
              game.gold -= stock.relic.price; stock.relic.sold = true;
              game.relics.push(stock.relic.id);
              if (stock.relic.id === "vaultHeart") { game.maxHp += 14; game.heal(14); }
              sfx.coin(); render();
            }, game.gold < stock.relic.price));
        }
        body.appendChild(optionCard("🩹", "Patch Up", `Heal <b>18 HP</b>.<br><br><b style="color:#f0b429">🪙 ${stock.healPrice}</b>`,
          () => {
            if (game.gold < stock.healPrice) return toast("🪙 Not enough gold.");
            game.gold -= stock.healPrice; game.heal(18); game.drainEvents(); sfx.heal(); render();
          }, game.gold < stock.healPrice || game.hp >= game.maxHp));
        body.appendChild(optionCard("🗑️", "Shred a Card", `Remove a random starter card from your deck.<br><br><b style="color:#f0b429">🪙 ${stock.removePrice}</b>`,
          () => {
            if (game.gold < stock.removePrice) return toast("🪙 Not enough gold.");
            const removed = game.removeRandomStarter();
            if (!removed) return toast("No starter cards left to shred.");
            game.gold -= stock.removePrice; sfx.burn();
            toast(`🗑️ ${CARDS[removed.id].name} shredded. Leaner deck, sharper draws.`);
            render();
          }, game.gold < stock.removePrice));
      },
      [{ label: "Leave the shop →", onClick: toMap }],
    );
  };
  render();
}

function showRest() {
  renderTopBar(game);
  renderChoice(
    "🔥 A Quiet Brazier",
    "For one floor, nobody owes anybody anything. Rest, or sharpen the ledger.",
    (body) => {
      body.appendChild(optionCard("🛌", "Rest", `Heal <b>${Math.round(game.maxHp * 0.3)} HP</b> (30% of max).`,
        () => { game.heal(Math.round(game.maxHp * 0.3)); game.drainEvents(); sfx.heal(); toMap(); },
        game.hp >= game.maxHp));
      body.appendChild(optionCard("⬆️", "Upgrade", "Upgrade a random card in your deck — permanently, no burning required.",
        () => {
          const card = game.upgradeRandomCard();
          if (card) toast(`⬆️ ${CARDS[card.id].name} upgraded!`);
          sfx.power(); toMap();
        }));
      body.appendChild(optionCard("🔥", "Stoke the Fire", "Gain <b>3 Embers</b> for the floors ahead.",
        () => { game.embers += 3; sfx.burn(); toMap(); }));
    },
    [],
  );
}

function showTreasure() {
  const gold = 70 + game.rand(50);
  const relicId = game.randomRelic();
  game.gold += gold;
  game.stats.goldEarned += gold;
  sfx.coin();
  renderTopBar(game);
  renderChoice(
    "💎 The Treasure Vault",
    `No guard. No trap. Just <b style="color:#f0b429">🪙 ${gold} gold</b>${relicId ? ` and <b style="color:#f0b429">${RELICS[relicId].art} ${RELICS[relicId].name}</b> (${RELICS[relicId].text})` : ""}, waiting to be collected.`,
    (body) => {
      body.appendChild(optionCard("💎", "Collected", "Halfway down. The interest is compounding in your favour.", () => {}));
    },
    [{ label: "Descend →", onClick: toMap }],
  );
}

function showEvent() {
  const event = game.pick(EVENTS);
  renderTopBar(game);
  renderChoice(`${event.art} ${event.title}`, event.text, (body) => {
    for (const option of event.options) {
      body.appendChild(optionCard(option.label.split(" ")[0], option.label.slice(option.label.indexOf(" ") + 1),
        option.detail, () => resolveEvent(option), option.cost && game.gold < option.cost));
    }
  }, []);
}

function resolveEvent(option) {
  if (option.cost) game.gold -= option.cost;
  let message = "";
  switch (option.effect) {
    case "shrineRelic": {
      game.hp = Math.max(1, game.hp - 6);
      const id = game.randomRelic();
      message = id ? `🔥 The brazier takes 6 HP and returns ${RELICS[id].art} ${RELICS[id].name}.` : "🔥 The brazier takes 6 HP and gives only warmth.";
      break;
    }
    case "shrineHeal": game.heal(14); message = "🪙 The shrine accepts your gold. You feel lighter."; break;
    case "gamble":
      if (game.rng() < 0.5) { game.gold += 130; message = "🎲 Double! The gambler pays 130 gold, grinning."; sfx.coin(); }
      else message = "🎲 Nothing. The gambler was never going to lose, was he?";
      break;
    case "rareCard": {
      const rares = game.cardRewards(9).filter((c) => CARDS[c.id].rarity === "rare");
      const card = rares[0] || { id: "meteor", up: false };
      game.addCard(card);
      message = `🃏 ${CARDS[card.id].name} slides into your deck.`;
      break;
    }
    case "vaultGold": game.gold += 90; game.hp = Math.max(1, game.hp - 8); message = "🔓 90 gold, and the door bites 8 HP on the way out."; sfx.coin(); break;
    case "vaultBurn": {
      game.embers += 3;
      const card = game.upgradeRandomCard();
      message = `🔥 +3 Embers${card ? ` and ${CARDS[card.id].name} is upgraded` : ""}. The warning was the treasure.`;
      sfx.burn();
      break;
    }
    case "removeStarter": {
      const removed = game.removeRandomStarter();
      message = removed ? `📚 The ghost shreds your ${CARDS[removed.id].name}. Balanced.` : "📚 'Nothing to fix,' she whispers.";
      break;
    }
    case "ghostHeal": game.heal(game.maxHp); message = "✨ Fully healed. She accepts 30 gold in spectral coin."; sfx.heal(); break;
    default: message = "🚶 You walk away. The vault keeps its secrets.";
  }
  game.drainEvents();
  renderTopBar(game);
  renderChoice("📜 The Ledger Notes…", message, () => {}, [{ label: "Descend →", onClick: toMap }]);
}

function runSummary() {
  return `Floors cleared: <b>${game.floor}/12</b> · Cards burned: <b>${game.stats.burned}</b> ·
    Fights: <b>${game.stats.fights}</b> · Gold collected: <b>🪙 ${game.stats.goldEarned}</b> ·
    Deck: <b>${game.deck.length} cards</b> · Relics: <b>${game.relics.length}</b>`;
}

function showVictory(gold) {
  game.winRun();
  game.drainEvents();
  sfx.victory();
  renderTopBar(game);
  renderChoice(
    "👑 MAMMON IS COLLECTED!",
    `The Collector pays <b style="color:#f0b429">🪙 ${gold} gold</b> and every debt in the vault at once.
     You burned <b>${game.stats.burned} cards</b> and collected the interest on every one.<br><br>${runSummary()}`,
    (body) => {
      body.appendChild(optionCard("🔥", "Burn a Card.", "Collect the interest. It worked.", () => {}));
    },
    [{ label: "▶ New run", onClick: () => newRun() }],
  );
}

function showDefeat() {
  inCombat = false;
  sfx.defeat();
  renderTopBar(game);
  renderChoice(
    "💀 The Ledger Closes",
    `The vault keeps what it is owed — this time. You reached <b>floor ${game.floor}</b>.<br><br>${runSummary()}`,
    (body) => {
      body.appendChild(optionCard("🧾", "Unpaid, Not Forgotten", "Burn earlier. Block the big intents. Come back sharper.", () => {}));
    },
    [{ label: "▶ Try again", onClick: () => newRun() }],
  );
}

// ---- demo states: deterministic scenes for screenshots and a quick look ----
// Reached via #demo-combat / #demo-map / #demo-reward / #demo-boss. They build
// a real mid-run state through the same engine calls a player would make.
function demoGame() {
  const g = new Game(20261213);
  g.hp = 54; g.gold = 187; g.embers = 4;
  g.relics = ["emberBell", "ashCrown", "luckyCoin"];
  for (const id of ["flurry", "arson", "wall", "rally", "meteor", "phoenix"]) g.addCard({ id, up: id === "arson" });
  for (const node of g.map.nodes) if (node.floor < 7) node.done = true;
  const here = g.map.floors[6][0];
  here.done = true;
  g.position = here.id;
  g.floor = 7;
  return g;
}

function demoCombat(boss = false) {
  game = demoGame();
  if (boss) {
    game.floor = 12;
    for (const node of game.map.nodes) if (node.floor < 12) node.done = true;
    game.position = game.map.floors[11][0].id;
    game.map.floors[11][0].done = true;
  }
  inCombat = true;
  ui = { selected: null, targeting: false, burnMode: false, log: "" };
  game.startCombat(boss ? "boss" : "fight");
  if (!boss && game.combat.enemies.length === 1) {
    // show a two-debtor room: restart the same fight one floor deeper
    game.floor = 9;
    game.startCombat("fight");
  }
  // a hand worth photographing: burn fodder, a power, a finisher
  game.combat.hand = [
    { id: "twin", up: true }, { id: "arson", up: true }, { id: "wall", up: false },
    { id: "furnace", up: false }, { id: "meteor", up: false },
  ];
  game.combat.block = 8;
  game.combat.str = 2;
  game.embers = 6; // 4 saved + 2 from the Ember Bell, however the demo room was reached
  game.combat.ash = [{ id: "strike", up: false }, { id: "guard", up: false }];
  game.combat.discard = [{ id: "poke", up: false }, { id: "drain", up: false }, { id: "guard", up: true }];
  if (game.combat.enemies[0]) game.combat.enemies[0].vuln = 2;
  showScreen("combat");
  log(boss
    ? "👹 <b>MAMMON, THE COLLECTOR</b> — floor 12. Every card you burned is coming back upgraded. Spend them."
    : "🔥 Two cards already burned this fight — they return <b>upgraded</b> when the deck reshuffles. That is the interest.");
  refreshCombat();
}

function newRun(seed = (Date.now() % 1000000000)) {
  game = new Game(seed);
  inCombat = false;
  ui = { selected: null, targeting: false, burnMode: false, log: "" };
  renderTopBar(game);
  toMap();
  toast("🗺️ The Vault of Unpaid Debts. Enter floor 1, Auditor.");
}

// ---- wiring ----
function boot() {
  startBackdrop($("backdrop"));
  const hash = location.hash;
  if (hash === "#demo-combat") demoCombat(false);
  else if (hash === "#demo-boss") demoCombat(true);
  else if (hash === "#demo-map") { game = demoGame(); showScreen("map"); renderMap(game, enterRoom, false); }
  else if (hash === "#demo-reward") {
    game = demoGame();
    game.startCombat("elite");
    game.combatGold = game.combatGold.bind(game);
    showReward();
  } else {
    game = new Game(20261213);
    renderTopBar(game);
    $("title-seed").textContent = "A complete roguelike deckbuilder · 12 floors · 36 cards · 8 relics · one boss who collects";
    showScreen("title");
  }

  $("btn-start").addEventListener("click", () => { startMusic(); sfx.victory(); newRun(); });
  $("btn-end").addEventListener("click", endTurn);
  $("btn-burn").addEventListener("click", () => {
    if (!inCombat) return;
    ui.burnMode = !ui.burnMode;
    ui.selected = null; ui.targeting = false;
    if (ui.burnMode) toast("🔥 BURN mode: click a card to exhaust it for +1 Ember. It returns upgraded.");
    sfx.click();
    refreshCombat();
  });
  $("btn-map").addEventListener("click", () => {
    mapReturn = inCombat ? "combat" : null;
    showScreen("map");
    renderMap(game, (node) => { if (!inCombat) enterRoom(node); }, inCombat);
    if (inCombat) $("map-sub").textContent = "You are mid-fight — the map is for planning. Finish the room first.";
  });
  $("btn-map-close").addEventListener("click", () => { if (mapReturn === "combat") { showScreen("combat"); refreshCombat(); } });
  $("btn-deck").addEventListener("click", () => deckOverlay(game, `🂠 Your Deck (${game.deck.length} cards)`, game.deck));
  $("btn-help").addEventListener("click", () => openOverlay("📖 How to Play Ember Ledger", (body) => { body.innerHTML = HELP_HTML; }));
  $("btn-sound").addEventListener("click", (e) => {
    const muted = toggleMute();
    e.currentTarget.textContent = muted ? "🔇" : "🔊";
    if (!muted) { startMusic(); sfx.click(); }
  });
  $("overlay-close").addEventListener("click", closeOverlay);
  $("overlay").addEventListener("click", (e) => { if (e.target.id === "overlay") closeOverlay(); });
  $("pile-draw").addEventListener("click", () => { if (game.combat) deckOverlay(game, "🂠 Draw Pile", game.combat.drawPile); });
  $("pile-discard").addEventListener("click", () => { if (game.combat) deckOverlay(game, "♻️ Discard Pile", game.combat.discard); });
  $("pile-ash").addEventListener("click", () => { if (game.combat) deckOverlay(game, "🌋 Ash Pile — these return UPGRADED", game.combat.ash); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeOverlay();
      ui.selected = null; ui.targeting = false; ui.burnMode = false;
      if (inCombat) refreshCombat();
      return;
    }
    const k = e.key.toLowerCase();
    if (k === "h") $("btn-help").click();
    else if (k === "d") $("btn-deck").click();
    else if (k === "m") $("btn-map").click();
    else if (!inCombat) return;
    else if (k === "e") endTurn();
    else if (k === "b") $("btn-burn").click();
    else if (/^[1-9]$/.test(k)) {
      const i = Number(k) - 1;
      if (i < game.combat.hand.length) onCardClick(i);
    }
  });
  document.addEventListener("pointerdown", () => startMusic(), { once: true });
}

boot();
