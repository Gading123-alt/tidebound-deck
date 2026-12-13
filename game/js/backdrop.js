// Painted vault backdrop on a canvas: stone arches, a ledger-moon, drifting
// embers and piles of coin. Procedural, so screenshots stay rich with no assets.

export function startBackdrop(canvas) {
  const g = canvas.getContext("2d");
  let w = 0, h = 0, t = 0;
  const embers = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(), s: 1 + Math.random() * 3.2,
    v: 0.0006 + Math.random() * 0.0016, sway: Math.random() * Math.PI * 2,
  }));
  const stars = Array.from({ length: 140 }, () => ({
    x: Math.random(), y: Math.random() * 0.55, s: Math.random() * 1.8 + 0.4,
    tw: Math.random() * Math.PI * 2,
  }));

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function arch(x, baseY, width, height, shade) {
    g.fillStyle = shade;
    g.beginPath();
    g.moveTo(x, baseY);
    g.lineTo(x, baseY - height + width / 2);
    g.arc(x + width / 2, baseY - height + width / 2, width / 2, Math.PI, 0);
    g.lineTo(x + width, baseY);
    g.closePath();
    g.fill();
  }

  function frame() {
    t += 0.016;
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1b0f1e");
    sky.addColorStop(0.45, "#33160f");
    sky.addColorStop(0.78, "#4a2108");
    sky.addColorStop(1, "#241105");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    // stars and the ledger moon
    for (const s of stars) {
      g.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 1.4 + s.tw));
      g.fillStyle = "#ffe9b0";
      g.fillRect(s.x * w, s.y * h, s.s, s.s);
    }
    g.globalAlpha = 1;
    const mx = w * 0.82, my = h * 0.17, mr = Math.min(w, h) * 0.085;
    const glow = g.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.4);
    glow.addColorStop(0, "rgba(255,214,120,.55)");
    glow.addColorStop(1, "rgba(255,214,120,0)");
    g.fillStyle = glow;
    g.fillRect(mx - mr * 3.4, my - mr * 3.4, mr * 6.8, mr * 6.8);
    g.fillStyle = "#f7d774";
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(180,120,30,.5)";
    for (const [dx, dy, r] of [[-0.3, -0.2, 0.18], [0.25, 0.3, 0.13], [0.4, -0.35, 0.1]]) {
      g.beginPath(); g.arc(mx + dx * mr, my + dy * mr, r * mr, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#7c4a03";
    g.font = `900 ${Math.round(mr * 0.9)}px Georgia, serif`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("§", mx, my + 2);

    // three receding rows of vault arches
    const floorY = h * 0.86;
    arch(w * 0.02, floorY, w * 0.16, h * 0.62, "rgba(24,12,20,.92)");
    arch(w * 0.24, floorY, w * 0.15, h * 0.7, "rgba(20,10,16,.94)");
    arch(w * 0.46, floorY, w * 0.16, h * 0.66, "rgba(24,12,20,.92)");
    arch(w * 0.68, floorY, w * 0.15, h * 0.72, "rgba(20,10,16,.94)");
    arch(w * 0.88, floorY, w * 0.14, h * 0.6, "rgba(24,12,20,.92)");
    // torch glows inside the arches
    for (const fx of [0.1, 0.315, 0.54, 0.755, 0.95]) {
      const flick = 0.75 + 0.25 * Math.sin(t * 9 + fx * 40);
      const tg = g.createRadialGradient(w * fx, h * 0.52, 4, w * fx, h * 0.52, 120 * flick);
      tg.addColorStop(0, "rgba(255,150,50,.5)");
      tg.addColorStop(1, "rgba(255,150,50,0)");
      g.fillStyle = tg;
      g.fillRect(w * fx - 130, h * 0.52 - 130, 260, 260);
      g.font = "30px serif";
      g.fillText("🔥", w * fx, h * 0.52);
    }

    // stone floor with perspective seams and coin piles
    const floor = g.createLinearGradient(0, floorY, 0, h);
    floor.addColorStop(0, "#3a2410");
    floor.addColorStop(1, "#180d04");
    g.fillStyle = floor;
    g.fillRect(0, floorY, w, h - floorY);
    g.strokeStyle = "rgba(240,180,41,.16)";
    g.lineWidth = 2;
    for (let i = -6; i <= 6; i++) {
      g.beginPath();
      g.moveTo(w / 2 + i * w * 0.045, floorY);
      g.lineTo(w / 2 + i * w * 0.16, h);
      g.stroke();
    }
    for (const [fx, s] of [[0.08, 1], [0.9, 1.25], [0.68, 0.7]]) {
      for (let i = 0; i < 26; i++) {
        const px = w * fx + Math.sin(i * 12.9898) * 46 * s;
        const py = floorY + 16 + (i % 5) * 7 * s + Math.abs(Math.cos(i * 7.3)) * 10;
        g.fillStyle = i % 3 ? "#f0b429" : "#f7d774";
        g.beginPath(); g.ellipse(px, py, 11 * s, 4.2 * s, 0, 0, Math.PI * 2); g.fill();
      }
    }

    // drifting embers, the vault's weather
    for (const e of embers) {
      e.y -= e.v;
      e.x += Math.sin(t * 2 + e.sway) * 0.00035;
      if (e.y < -0.02) { e.y = 1.02; e.x = Math.random(); }
      const a = 0.35 + 0.55 * Math.abs(Math.sin(t * 3 + e.sway));
      g.globalAlpha = a;
      g.fillStyle = e.s > 2.6 ? "#ffb347" : "#ff7a1a";
      g.beginPath(); g.arc(e.x * w, e.y * h, e.s, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  frame();
}
