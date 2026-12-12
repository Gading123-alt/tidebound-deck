// The drowned map: 15 floors of branching rooms over the sea.
import { NODE_ICONS, NODE_NAMES, openNodes } from './mapgen.js';
import { esc } from './render.js';

export function renderMap(run) {
  const open = new Set(openNodes(run));
  const visited = new Set(run.visited);
  const nodes = Object.values(run.map.nodes);
  const lines = [];
  for (const node of nodes) {
    for (const nextId of node.next) {
      const target = run.map.nodes[nextId];
      const walked = visited.has(node.id) && visited.has(nextId);
      const live = run.at === node.id && open.has(nextId);
      lines.push(`<line x1="${node.x}%" y1="${node.y}%" x2="${target.x}%" y2="${target.y}%"
        stroke="${live ? '#2ee6c8' : walked ? '#ffd166' : 'rgba(159,195,216,.38)'}"
        stroke-width="${live ? 4 : 2.5}" stroke-dasharray="${walked || live ? '0' : '6 7'}"/>`);
    }
  }
  const dots = nodes.map(node => {
    const classes = ['node'];
    if (node.kind === 'boss') classes.push('boss');
    if (visited.has(node.id)) classes.push('done');
    if (run.at === node.id) classes.push('here');
    if (open.has(node.id)) classes.push('open');
    const action = open.has(node.id) ? `data-action="node" data-id="${node.id}"` : '';
    return `<div class="${classes.join(' ')}" ${action}
      style="left:${node.x}%;top:${node.y}%"
      title="Floor ${node.floor} — ${NODE_NAMES[node.kind]}">${NODE_ICONS[node.kind]}</div>`;
  }).join('');
  const nextKinds = [...open].map(id => NODE_NAMES[run.map.nodes[id].kind]).join(' · ');
  return `<div id="mapwrap">
    <div id="mapboard" class="panel">
      <svg width="100%" height="100%" style="position:absolute;inset:0">${lines.join('')}</svg>
      ${dots}
    </div>
    <aside id="mapside" class="panel">
      <h2>🗺️ The Drowned Map</h2>
      <p>You stand at <b class="gold">${run.at ? NODE_NAMES[run.map.nodes[run.at].kind] : 'The Lighthouse'}</b>,
      floor <b>${run.floor}</b> of 15. The King waits at the top, dry as bone.</p>
      <p>Next rooms: <b class="teal">${esc(nextKinds || '—')}</b><br>
      Click a glowing room to climb. Elites guard relics; rest sites
      heal or upgrade; the shop sells cards and relics for gold.</p>
      <div class="legend">
        <span>⚔️ Battle</span><span>💀 Elite</span>
        <span>🔥 Rest</span><span>🛒 Shop</span>
        <span>❓ Event</span><span>👑 Boss</span>
      </div>
      <p style="margin-top:12px">❤️ ${run.hp}/${run.maxHp} · 🪙 ${run.gold} ·
      🃏 ${run.deck.length} cards · 🏆 ${run.kills} sunk</p>
    </aside>
  </div>`;
}
