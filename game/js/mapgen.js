// Branching map: 15 floors of rooms, edges only to the next floor.
// Floor 15 is the boss. Guaranteed rest before the boss, elites from
// floor 6, shops and events sprinkled so routes are real choices.
export const NODE_ICONS = {
  battle: '⚔️', elite: '💀', rest: '🔥', shop: '🛒', event: '❓', boss: '👑', start: '🏮',
};

export const NODE_NAMES = {
  battle: 'Battle', elite: 'Elite', rest: 'Rest Site',
  shop: 'Tide Shop', event: 'Event', boss: 'THE DROWNED KING', start: 'The Lighthouse',
};

export function generateMap(rng) {
  const floors = [];
  const nodes = {};
  let serial = 0;
  const makeNode = (floor, lane, kind) => {
    const node = { id: 'n' + (serial++), floor, lane, kind, next: [], x: 0, y: 0 };
    nodes[node.id] = node;
    return node;
  };
  // Floor 0: the lighthouse shore, a single start.
  floors.push([makeNode(0, 2, 'start')]);
  for (let floor = 1; floor <= 14; floor++) {
    const width = floor === 14 ? 3 : rng.int(3, 5);
    const row = [];
    const lanes = rng.shuffle([0, 1, 2, 3, 4]).slice(0, width).sort((a, b) => a - b);
    for (const lane of lanes) row.push(makeNode(floor, lane, rollKind(rng, floor)));
    floors.push(row);
  }
  floors.push([makeNode(15, 2, 'boss')]);
  // Edges: each node links to 1-2 nearest nodes on the next floor.
  for (let floor = 0; floor < 15; floor++) {
    for (const node of floors[floor]) {
      const above = floors[floor + 1].slice()
        .sort((a, b) => Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane));
      node.next.push(above[0].id);
      if (above[1] && rng.chance(0.55)) node.next.push(above[1].id);
    }
    // No orphan rooms: every node above needs an incoming edge.
    for (const target of floors[floor + 1]) {
      const hasIn = floors[floor].some(n => n.next.includes(target.id));
      if (!hasIn) {
        const nearest = floors[floor].slice()
          .sort((a, b) => Math.abs(a.lane - target.lane) - Math.abs(b.lane - target.lane))[0];
        nearest.next.push(target.id);
      }
    }
  }
  // Layout coordinates in percent for the map board.
  for (const row of floors) {
    for (const node of row) {
      node.x = 13 + node.lane * 18.5 + (node.floor % 2 ? 2.5 : -2.5);
      node.y = 95.5 - node.floor * 6.05;
    }
  }
  return { floors: floors.map(row => row.map(n => n.id)), nodes };
}

function rollKind(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === 14) return 'rest';
  const roll = rng.next();
  if (floor >= 6 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.40) return 'shop';
  if (roll < 0.52) return 'rest';
  return 'battle';
}

export function openNodes(run) {
  if (!run.at) return run.map.floors[1].slice();
  return run.map.nodes[run.at].next.slice();
}
