// Turkey + farmer drawing — all art is code, no images.
// The turkey faces right; `run` is the leg-cycle phase (0..1),
// `sliding` lowers the pose, `hurt` flashes the body.
function drawTurkey(ctx, x, y, run, sliding, hurt, t) {
  // y = ground line (feet). Body centre sits above it.
  ctx.save();
  ctx.translate(x, y);
  if (hurt && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.45;

  const legSwing = Math.sin(run * Math.PI * 2) * 14;
  const bodyY = sliding ? -26 : -46 - Math.abs(Math.sin(run * Math.PI * 2)) * 4;
  const bodyR = sliding ? 26 : 34;

  // Tail feathers: fanned brown/orange plumes behind (left side).
  ctx.save();
  ctx.translate(-26, bodyY - 6);
  for (let i = -2; i <= 2; i++) {
    const a = (-Math.PI / 2) + i * 0.42 + (sliding ? 0.5 : 0);
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 === 0 ? '#8a4a1e' : '#b06a2a';
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.ellipse(0, -44, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs (two, animated).
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, bodyY + bodyR - 6);
  ctx.lineTo(-6 + legSwing, -2);
  ctx.moveTo(8, bodyY + bodyR - 6);
  ctx.lineTo(8 - legSwing, -2);
  ctx.stroke();
  // Feet.
  ctx.fillStyle = '#e8a13c';
  ctx.fillRect(-10 + legSwing, -6, 12, 4);
  ctx.fillRect(4 - legSwing, -6, 12, 4);

  // Body: plump brown ellipse.
  const bodyGrad = ctx.createLinearGradient(0, bodyY - bodyR, 0, bodyY + bodyR);
  bodyGrad.addColorStop(0, '#a86a32');
  bodyGrad.addColorStop(1, '#6b3a14');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, bodyY, sliding ? 40 : 34, bodyR, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#7a451a';
  ctx.beginPath();
  ctx.ellipse(-4, bodyY + 2, 18, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a3d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, bodyY + 2, 14, 0.3, 2.4);
  ctx.stroke();

  // Neck + head (front, right side).
  const headX = sliding ? 34 : 30;
  const headY = bodyY - (sliding ? 14 : 30);
  ctx.strokeStyle = '#8a4a1e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(16, bodyY - 12);
  ctx.quadraticCurveTo(28, headY + 12, headX - 2, headY + 6);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#c94f2e';
  ctx.beginPath();
  ctx.arc(headX, headY, 12, 0, Math.PI * 2);
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#e23c22';
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY + 12, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2b13c';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 2);
  ctx.lineTo(headX + 24, headY + 3);
  ctx.lineTo(headX + 8, headY + 7);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + 4, headY - 4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 4, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// The farmer chases from the left. `gap` 0..1 maps his x from far
// off-screen left to right on the turkey's tail. He runs with a
// pitchfork, hat bobbing, arm reaching forward.
function drawFarmer(ctx, x, y, t, gap) {
  ctx.save();
  ctx.translate(x, y);
  const run = t * 11;
  const bob = Math.abs(Math.sin(run)) * 5;
  const legSwing = Math.sin(run) * 16;
  const reach = 6 + gap * 14; // arm stretches further as he closes in

  // Legs: blue overalls.
  ctx.strokeStyle = '#2a4a7a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52 + bob * 0.3);
  ctx.lineTo(-4 + legSwing, -2);
  ctx.moveTo(6, -52 + bob * 0.3);
  ctx.lineTo(6 - legSwing, -2);
  ctx.stroke();

  // Body: plaid shirt (red) + overalls bib.
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.roundRect(-16, -96 + bob * 0.3, 36, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#7a241c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -80); ctx.lineTo(20, -80);
  ctx.moveTo(-16, -64); ctx.lineTo(20, -64);
  ctx.moveTo(2, -96); ctx.lineTo(2, -48);
  ctx.stroke();
  ctx.fillStyle = '#2a4a7a';
  ctx.fillRect(-12, -96 + bob * 0.3, 28, 22);

  // Reaching arm (right) + pitchfork.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -88 + bob * 0.3);
  ctx.lineTo(14 + reach + 16, -82 + bob * 0.3);
  ctx.stroke();
  // Pitchfork in hand.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14 + reach + 14, -96 + bob * 0.3);
  ctx.lineTo(14 + reach + 26, -46);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(14 + reach + 26 + i * 6, -46);
    ctx.lineTo(14 + reach + 30 + i * 7, -30);
    ctx.stroke();
  }

  // Head + straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(4, -110 + bob * 0.3, 13, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-4, -104 + bob * 0.3, 16, 4);
  // Straw hat: wide brim + dome.
  ctx.fillStyle = '#e8c93c';
  ctx.beginPath();
  ctx.ellipse(4, -120 + bob * 0.3, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -126 + bob * 0.3, 13, 9, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-9, -126 + bob * 0.3, 26, 4);

  // "!" urgency bubble when very close.
  if (gap > 0.75) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(34, -150 + bob * 0.3, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 34, -143 + bob * 0.3);
  }
  ctx.restore();
}
