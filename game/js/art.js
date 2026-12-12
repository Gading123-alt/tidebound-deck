// Procedural art: a living sea behind everything, and big readable
// SVG figures for the keeper and each creature. No image files —
// the whole game is text, so it loads instantly and offline.
import { Rng } from './rng.js';

export function paintSea(canvas, tide, seedText) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const rng = new Rng(seedText || 'tidebound-sea');
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0b3d5c');
  sky.addColorStop(0.42, '#0a5a7d');
  sky.addColorStop(0.72, '#073a56');
  sky.addColorStop(1, '#04263b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Moon and its glitter path.
  const moonX = W * 0.78, moonY = H * 0.16;
  const glow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 190);
  glow.addColorStop(0, 'rgba(254,249,195,0.95)');
  glow.addColorStop(0.18, 'rgba(253,224,71,0.35)');
  glow.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(moonX - 200, moonY - 200, 400, 400);
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath(); ctx.arc(moonX, moonY, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(202,180,90,0.5)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(moonX + rng.int(-30, 30), moonY + rng.int(-30, 30), rng.int(3, 9), 0, Math.PI * 2);
    ctx.fill();
  }
  // Stars.
  for (let i = 0; i < 260; i++) {
    const x = rng.next() * W, y = rng.next() * H * 0.45;
    ctx.fillStyle = `rgba(255,255,255,${0.25 + rng.next() * 0.75})`;
    const r = rng.next() < 0.08 ? 2.2 : 1.1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Distant lighthouse silhouette on the left rocks.
  ctx.fillStyle = 'rgba(3,20,32,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.78); ctx.lineTo(150, H * 0.62); ctx.lineTo(300, H * 0.78);
  ctx.lineTo(340, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillRect(118, H * 0.30, 34, H * 0.36);
  ctx.fillStyle = 'rgba(255,209,102,0.95)';
  ctx.fillRect(124, H * 0.27, 22, 20);
  const beam = ctx.createLinearGradient(146, H * 0.28, W * 0.72, H * 0.10);
  beam.addColorStop(0, 'rgba(255,230,150,0.34)');
  beam.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(146, H * 0.27); ctx.lineTo(W * 0.74, H * 0.02);
  ctx.lineTo(W * 0.76, H * 0.22); ctx.lineTo(146, H * 0.31);
  ctx.closePath(); ctx.fill();
  // Layered waves; higher tide = higher, brighter water.
  const lift = (tide || 0) * 7;
  for (let layer = 0; layer < 7; layer++) {
    const baseY = H * (0.60 + layer * 0.058) - lift;
    const alpha = 0.16 + layer * 0.11;
    ctx.fillStyle = `rgba(${10 + layer * 8},${90 + layer * 14},${130 + layer * 12},${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) {
      const y = baseY
        + Math.sin(x * 0.011 + layer * 1.7) * 13
        + Math.sin(x * 0.031 + layer * 4.1) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath(); ctx.fill();
    // Foam crest sparkles.
    ctx.strokeStyle = `rgba(224,242,254,${0.20 + layer * 0.09})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = baseY + Math.sin(x * 0.011 + layer * 1.7) * 13
        + Math.sin(x * 0.031 + layer * 4.1) * 6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Moon glitter on the water.
  for (let i = 0; i < 340; i++) {
    const y = H * 0.58 + rng.next() * H * 0.40;
    const spread = 30 + (y / H) * 190;
    const x = moonX + (rng.next() - 0.5) * spread * 2;
    ctx.fillStyle = `rgba(254,240,180,${0.12 + rng.next() * 0.55})`;
    ctx.fillRect(x, y, rng.int(4, 22), 2);
  }
  // Plankton sparkle + film grain for texture.
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(94,234,212,${rng.next() * 0.5})`;
    ctx.fillRect(rng.next() * W, H * 0.55 + rng.next() * H * 0.45, 2, 2);
  }
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = rng.chance(0.5) ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(rng.next() * W, rng.next() * H, 1.6, 1.6);
  }
}

export function heroSvg(size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="The Keeper">
    <ellipse cx="100" cy="182" rx="62" ry="12" fill="rgba(0,0,0,.45)"/>
    <path d="M62 182 L74 92 Q100 76 126 92 L138 182 Z" fill="#b45309"/>
    <path d="M74 92 Q100 76 126 92 L131 140 Q100 126 69 140 Z" fill="#d97706"/>
    <circle cx="100" cy="62" r="27" fill="#f2c79b"/>
    <path d="M70 58 Q100 22 130 58 L138 50 Q100 8 62 50 Z" fill="#78350f"/>
    <rect x="58" y="52" width="84" height="9" rx="4" fill="#92400e"/>
    <circle cx="90" cy="62" r="3.4" fill="#1f2937"/><circle cx="111" cy="62" r="3.4" fill="#1f2937"/>
    <path d="M90 76 Q100 82 111 76" stroke="#92400e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M128 104 Q158 96 164 122" stroke="#f2c79b" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="166" cy="132" r="21" fill="rgba(255,209,102,.30)"/>
    <rect x="156" y="118" width="20" height="28" rx="4" fill="#78350f"/>
    <circle cx="166" cy="132" r="8" fill="#ffd166"/>
    <path d="M72 108 Q48 122 44 146" stroke="#f2c79b" stroke-width="11" fill="none" stroke-linecap="round"/>
    <rect x="86" y="104" width="28" height="10" rx="5" fill="#451a03"/>
    <path d="M62 182 Q82 168 100 182 Q118 168 138 182 L138 190 L62 190 Z" fill="#0ea5e9" opacity=".75"/>
  </svg>`;
}

export function enemySvg(enemy, size) {
  const h = enemy.hue;
  const body = `hsl(${h} 62% 46%)`;
  const dark = `hsl(${h} 66% 30%)`;
  const light = `hsl(${h} 78% 68%)`;
  const spikes = Array.from({ length: 7 }, (_, i) => {
    const x = 42 + i * 19;
    return `<path d="M${x} 66 L${x + 10} ${34 - (i % 3) * 7} L${x + 19} 66 Z" fill="${dark}"/>`;
  }).join('');
  const tentacles = Array.from({ length: 6 }, (_, i) => {
    const x = 48 + i * 20;
    return `<path d="M${x} 150 Q${x - 12} 176 ${x + 4} 190" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="${enemy.name}">
    <ellipse cx="100" cy="186" rx="66" ry="11" fill="rgba(0,0,0,.5)"/>
    ${tentacles}
    ${spikes}
    <ellipse cx="100" cy="112" rx="66" ry="58" fill="${body}"/>
    <ellipse cx="100" cy="128" rx="44" ry="36" fill="${light}" opacity=".55"/>
    <path d="M38 104 Q10 92 14 66 Q36 66 44 90 Z" fill="${dark}"/>
    <path d="M162 104 Q190 92 186 66 Q164 66 156 90 Z" fill="${dark}"/>
    <circle cx="76" cy="98" r="13" fill="#fff"/><circle cx="124" cy="98" r="13" fill="#fff"/>
    <circle cx="79" cy="101" r="6.5" fill="#111827"/><circle cx="121" cy="101" r="6.5" fill="#111827"/>
    <path d="M60 80 L90 90 M140 80 L110 90" stroke="#111827" stroke-width="6" stroke-linecap="round"/>
    <path d="M66 140 Q100 122 134 140 Q126 162 100 162 Q74 162 66 140Z" fill="#1f1026"/>
    <path d="M76 138 L84 152 L92 137 L100 152 L108 137 L116 152 L124 138" fill="#fff"/>
    <text x="100" y="58" text-anchor="middle" font-size="34">${enemy.icon}</text>
    ${enemy.boss ? '<text x="100" y="26" text-anchor="middle" font-size="30">👑</text>' : ''}
  </svg>`;
}
