// Obstacle + pickup drawing. Each draw takes screen coords
// (world x already converted) and the ground line y.

// Wooden fence: two rails + posts. Jump it.
function drawFence(ctx, x, groundY, w, h) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(0, -h, 8, h);
  ctx.fillRect(w - 8, -h, 8, h);
  ctx.fillStyle = '#9a5f2c';
  ctx.fillRect(-4, -h + 6, w + 8, 10);
  ctx.fillRect(-4, -h + 34, w + 8, 10);
  ctx.fillStyle = '#c98a4d';
  ctx.fillRect(-4, -h + 6, w + 8, 3);
  ctx.restore();
}

// Hay bale: golden cylinder with banding. Jump it.
function drawHay(ctx, x, groundY, w, h, t) {
  ctx.save();
  ctx.translate(x + w / 2, groundY - h / 2);
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, '#e8b93c');
  g.addColorStop(0.5, '#d9a52a');
  g.addColorStop(1, '#b8860b');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a10';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, w / 2 - 6, (h / 2 - 6) * Math.abs(i) / 2.6 + 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // A few straw spikes.
  ctx.strokeStyle = '#f2d06a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 8, -h / 2 + 4); ctx.lineTo(-w / 2 - 6, -h / 2 - 8);
  ctx.moveTo(w / 2 - 10, -h / 2 + 6); ctx.lineTo(w / 2 + 4, -h / 2 - 10);
  ctx.stroke();
  ctx.restore();
}

// Hot oven: black iron box, glowing orange door, fire flicker.
// Touching it burns a life — jump clean over it.
function drawOven(ctx, x, groundY, w, h, t) {
  ctx.save();
  ctx.translate(x, groundY);
  // Heat glow halo (pulsing).
  const pulse = 0.55 + Math.sin(t * 6) * 0.15;
  const glow = ctx.createRadialGradient(w / 2, -h / 2, 10, w / 2, -h / 2, w * 0.9);
  glow.addColorStop(0, 'rgba(255,110,20,' + pulse + ')');
  glow.addColorStop(1, 'rgba(255,110,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-w * 0.5, -h - 90, w * 2, h + 110);

  // Body.
  ctx.fillStyle = '#2b2b30';
  ctx.beginPath();
  ctx.roundRect(0, -h, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#3d3d44';
  ctx.fillRect(0, -h, w, 12);
  // Chimney.
  ctx.fillStyle = '#1e1e22';
  ctx.fillRect(w / 2 - 12, -h - 26, 24, 28);
  // Glowing door with fire.
  const fire = ctx.createLinearGradient(0, -h + 22, 0, -14);
  fire.addColorStop(0, '#ffd23c');
  fire.addColorStop(0.5, '#ff7a1a');
  fire.addColorStop(1, '#e23c00');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.roundRect(14, -h + 22, w - 28, h - 36, 6);
  ctx.fill();
  // Flame tongues.
  ctx.fillStyle = 'rgba(255,230,120,0.9)';
  for (let i = 0; i < 3; i++) {
    const fx = 30 + i * 42 + Math.sin(t * 9 + i * 2) * 4;
    const fh = 26 + Math.sin(t * 11 + i * 3) * 8;
    ctx.beginPath();
    ctx.moveTo(fx, -18);
    ctx.quadraticCurveTo(fx - 8, -18 - fh, fx + 4, -18 - fh - 8);
    ctx.quadraticCurveTo(fx + 12, -18 - fh, fx + 14, -18);
    ctx.closePath();
    ctx.fill();
  }
  // Door handle + "HOT" sign.
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(w - 26, -h + 30, 8, 26);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', w / 2, -h - 34);
  ctx.restore();
}

// Hanging carving knife: rope from ceiling, steel blade swinging.
// pivot = {x, y} screen coords, tip = blade tip screen coords.
function drawKnife(ctx, pivot, tip, t) {
  ctx.save();
  // Rope.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivot.x, 0);
  ctx.lineTo(pivot.x, pivot.y);
  ctx.stroke();
  // Blade: line from pivot to tip, thick steel with edge highlight.
  const dx = tip.x - pivot.x;
  const dy = tip.y - pivot.y;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  ctx.translate(pivot.x, pivot.y);
  ctx.rotate(ang);
  const steel = ctx.createLinearGradient(0, -11, 0, 11);
  steel.addColorStop(0, '#f2f2f2');
  steel.addColorStop(0.5, '#b9c0c9');
  steel.addColorStop(1, '#7a828c');
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(len - 34, -9);
  ctx.lineTo(len, 0);
  ctx.lineTo(len - 34, 9);
  ctx.lineTo(0, 11);
  ctx.closePath();
  ctx.fill();
  // Handle at the pivot end.
  ctx.fillStyle = '#3a2415';
  ctx.beginPath();
  ctx.roundRect(-34, -9, 38, 18, 6);
  ctx.fill();
  // Glint travelling along the blade.
  const glint = (t * 0.7) % 1;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(30 + glint * (len - 90), -8, 26, 4);
  ctx.restore();
}

// Mud puddle: brown ellipse with shine. Slows the turkey.
function drawPuddle(ctx, x, groundY, w, t) {
  ctx.save();
  ctx.translate(x + w / 2, groundY - 4);
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5228';
  ctx.beginPath();
  ctx.ellipse(-w / 6, -2, w / 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bubble.
  const bx = Math.sin(t * 2 + x) * w / 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(bx, -3, 4 + Math.sin(t * 3) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Corn cob pickup: yellow cob with green husk. Golden variant glows.
function drawCorn(ctx, x, y, golden, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3 + x * 0.05) * 3);
  if (golden) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    glow.addColorStop(0, 'rgba(255,210,60,0.9)');
    glow.addColorStop(1, 'rgba(255,210,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.rotate(-0.5);
  const cob = ctx.createLinearGradient(-8, 0, 8, 0);
  cob.addColorStop(0, golden ? '#ffe066' : '#e8b93c');
  cob.addColorStop(1, golden ? '#f2a91a' : '#c98a1a');
  ctx.fillStyle = cob;
  ctx.beginPath();
  ctx.roundRect(-8, -18, 16, 36, 8);
  ctx.fill();
  // Kernels.
  ctx.fillStyle = golden ? '#fff3b0' : '#f2d06a';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      ctx.beginPath();
      ctx.arc(-4 + c * 8, -13 + r * 9, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Husk leaves.
  ctx.fillStyle = '#4a9a3a';
  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.quadraticCurveTo(-20, 26, -12, 34);
  ctx.quadraticCurveTo(-4, 26, -2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.quadraticCurveTo(20, 26, 12, 34);
  ctx.quadraticCurveTo(4, 26, 2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
