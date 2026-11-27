// Rendering: stage backdrops, ground, HUD, title & end screens.
// Parallax: sky gradient, sun, far hills, near hills, ground.
// Kitchen/barn stages get a wall + hanging props; the forest gate
// stage gets trees and the gate itself at the finish line.
const Render = {
  drawBackground(ctx, stage, scrollX, t, goalPx) {
    const W = CFG.W, H = CFG.H, GY = CFG.GROUND_Y;
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GY);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(0.55, stage.skyMid);
    sky.addColorStop(1, stage.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GY);

    // Sun (low, golden-hour).
    const sunX = W - 220, sunY = 150;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 130);
    sunGlow.addColorStop(0, 'rgba(255,243,176,0.95)');
    sunGlow.addColorStop(1, 'rgba(255,243,176,0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(sunX - 130, sunY - 130, 260, 260);
    ctx.fillStyle = stage.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,235,200,0.75)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 397 - scrollX * 0.15) % (W + 300) + W + 300) % (W + 300) - 150;
      const cy = 70 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40, cy + 6, 44, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Interior wall for barn / kitchen stages.
    if (stage.wall) {
      ctx.fillStyle = stage.wall;
      ctx.fillRect(0, 0, W, GY);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 4, GY);
      // Hanging props: pots, garlic, picture frames.
      const off = scrollX * 0.3 % 360;
      for (let i = 0; i < 4; i++) {
        const px = i * 360 - off + 60;
        ctx.strokeStyle = '#2a1a10';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 70); ctx.stroke();
        ctx.fillStyle = i % 2 ? '#c9a35a' : '#8a8a8a';
        ctx.beginPath(); ctx.arc(px, 92, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath(); ctx.arc(px, 92, 22, 0.15, Math.PI - 0.4); ctx.fill();
      }
      // Warm window glow.
      ctx.fillStyle = 'rgba(255,210,120,0.85)';
      ctx.beginPath();
      ctx.roundRect(70, 150, 130, 170, 8);
      ctx.fill();
      ctx.strokeStyle = '#4a2a14';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(135, 150); ctx.lineTo(135, 320);
      ctx.moveTo(70, 235); ctx.lineTo(200, 235);
      ctx.stroke();
    } else {
      // Far hills.
      ctx.fillStyle = stage.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, GY);
      for (let x = 0; x <= W; x += 40) {
        ctx.lineTo(x, GY - 120 - Math.sin((x + scrollX * 0.3) * 0.004) * 46);
      }
      ctx.lineTo(W, GY);
      ctx.closePath();
      ctx.fill();
      // Near hills + trees / fence line.
      ctx.fillStyle = stage.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, GY);
      for (let x = 0; x <= W; x += 40) {
        ctx.lineTo(x, GY - 60 - Math.sin((x + scrollX * 0.6) * 0.006 + 2) * 26);
      }
      ctx.lineTo(W, GY);
      ctx.closePath();
      ctx.fill();

      // Silhouette trees (farmyard) or pines (forest gate).
      const treeGap = stage.name === 'FOREST GATE' ? 130 : 260;
      const treeOff = scrollX * 0.8 % treeGap;
      for (let tx = -treeOff; tx < W + treeGap; tx += treeGap) {
        this.drawTree(ctx, tx, GY - 58, stage);
      }
      // Fence line along the field.
      if (stage.name === 'FARMYARD') {
        ctx.strokeStyle = 'rgba(90,50,20,0.8)';
        ctx.lineWidth = 4;
        const fenceY = GY - 34;
        ctx.beginPath();
        ctx.moveTo(0, fenceY); ctx.lineTo(W, fenceY);
        ctx.moveTo(0, fenceY + 16); ctx.lineTo(W, fenceY + 16);
        ctx.stroke();
        const postOff = scrollX % 90;
        for (let px = -postOff; px < W; px += 90) {
          ctx.fillStyle = '#5a3214';
          ctx.fillRect(px, fenceY - 10, 7, 42);
        }
      }
    }

    // Forest gate at the finish line (drawn when it scrolls into view).
    const gateScreenX = goalPx - scrollX;
    if (gateScreenX > -200 && gateScreenX < W + 200) {
      ctx.save();
      ctx.translate(gateScreenX, GY);
      ctx.fillStyle = '#4a2f14';
      ctx.fillRect(-14, -260, 22, 260);
      ctx.fillRect(150, -260, 22, 260);
      ctx.fillStyle = '#6b4423';
      ctx.beginPath();
      ctx.roundRect(-24, -300, 210, 46, 12);
      ctx.fill();
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FOREST GATE', 80, -270);
      ctx.fillStyle = '#2a5a30';
      ctx.beginPath();
      ctx.arc(80, -330, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ground.
    const gnd = ctx.createLinearGradient(0, GY, 0, H);
    gnd.addColorStop(0, stage.groundTop);
    gnd.addColorStop(0.25, stage.ground);
    gnd.addColorStop(1, '#2a1a10');
    ctx.fillStyle = gnd;
    ctx.fillRect(0, GY, W, H - GY);
    // Grass tufts / floor tiles scrolling past.
    ctx.fillStyle = stage.grass;
    const tuftOff = scrollX % 70;
    for (let tx = -tuftOff; tx < W; tx += 70) {
      ctx.beginPath();
      ctx.moveTo(tx, GY + 12);
      ctx.lineTo(tx + 5, GY + 2);
      ctx.lineTo(tx + 10, GY + 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, GY, W, 4);
  },

  drawTree(ctx, x, baseY, stage) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.fillStyle = stage.name === 'FOREST GATE' ? '#1e4a26' : '#6b4a1e';
    ctx.fillRect(-4, -46, 8, 46);
    ctx.fillStyle = stage.name === 'FOREST GATE' ? '#2f7a3a' : '#c9862e';
    ctx.beginPath();
    ctx.moveTo(0, -110);
    ctx.lineTo(-30, -48);
    ctx.lineTo(30, -48);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -88);
    ctx.lineTo(-22, -36);
    ctx.lineTo(22, -36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  drawHUD(ctx, g) {
    const W = CFG.W;
    // Top bar.
    ctx.fillStyle = 'rgba(20,10,5,0.55)';
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + g.score, 20, 40);
    ctx.fillText(Math.floor(g.distanceM) + ' m', 260, 40);
    ctx.fillText('/ ' + CFG.GOAL_M + ' m', 400, 40);
    // Hearts.
    for (let i = 0; i < CFG.HEARTS; i++) {
      const hx = 620 + i * 42, hy = 30;
      ctx.fillStyle = i < g.hearts ? '#ff4d4d' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 10);
      ctx.bezierCurveTo(hx - 14, hy - 4, hx - 8, hy - 14, hx, hy - 5);
      ctx.bezierCurveTo(hx + 8, hy - 14, hx + 14, hy - 4, hx, hy + 10);
      ctx.fill();
    }
    // Stage name.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(stageAt(g.distanceM).name, W / 2 + 160, 40);
    // Farmer distance bar (right side): farmer closes from the left.
    const bx = 900, bw = 340, by = 22;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.roundRect(bx, by, bw, 18, 9); ctx.fill();
    const fillW = bw * (1 - g.farmerGap);
    ctx.fillStyle = g.farmerGap > 0.7 ? '#ff4d4d' : '#7ee081';
    ctx.beginPath(); ctx.roundRect(bx, by, Math.max(10, fillW), 18, 9); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', bx + 4, by + 14);
    ctx.textAlign = 'right';
    ctx.fillText('YOU', bx + bw - 4, by + 14);
    // Mute / pause hints.
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '14px sans-serif';
    ctx.fillText('P pause · R restart · M ' + (AudioSys.muted ? 'unmute' : 'mute'), W - 16, 58);
  },

  drawTitle(ctx, best) {
    const W = CFG.W, H = CFG.H;
    ctx.fillStyle = 'rgba(20,10,5,0.45)';
    ctx.fillRect(0, 0, W, H);
    // (The turkey mascot is drawn by renderFrame before this overlay.)
    // Title.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('FARMYARD', 430, 250);
    ctx.fillText('DASH', 430, 340);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('The turkey is running for its life.', 432, 392);
    ctx.fillText('Outrun the farmer. Dodge the oven.', 432, 426);
    ctx.fillText('Reach the forest gate at 1,500 m.', 432, 460);
    // Controls card.
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.roundRect(430, 490, 560, 110, 12); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '20px sans-serif';
    ctx.fillText('SPACE / CLICK — jump      ↓ / S — slide', 452, 528);
    ctx.fillText('P — pause      R — restart      M — mute', 452, 560);
    ctx.fillStyle = '#7ee081';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('PRESS SPACE TO RUN', 430, 650);
    if (best > 0) {
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('BEST DISTANCE: ' + Math.floor(best) + ' m', 430, 180);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '15px sans-serif';
    ctx.fillText('Corn +25 · Golden corn +100 · 3 hearts · Stumble and the farmer closes in', 430, 690);
  },

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', CFG.W / 2, CFG.H / 2 - 10);
    ctx.font = '24px sans-serif';
    ctx.fillText('P to resume · R to restart', CFG.W / 2, CFG.H / 2 + 40);
  },

  drawEnd(ctx, g) {
    const W = CFG.W, H = CFG.H;
    const escaped = g.state === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(10,60,20,0.62)' : 'rgba(60,5,5,0.62)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#7ee081' : '#ff6b5e';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', W / 2, 210);
    ctx.fillStyle = '#fff';
    ctx.font = '26px sans-serif';
    ctx.fillText(
      escaped
        ? 'The turkey made it through the forest gate. Thanksgiving is cancelled.'
        : 'The farmer caught up — dinner is served. The turkey almost made it.',
      W / 2, 268);
    // Score breakdown.
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.roundRect(W / 2 - 260, 300, 520, 190, 14); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'left';
    const rows = [
      ['Distance', Math.floor(g.distanceM) + ' m  (×1 pt)'],
      ['Corn eaten', g.cornCount + '  (+' + g.cornPoints + ' pts)'],
      ['Golden corn', g.goldCount + '  (+' + (g.goldCount * CFG.GOLD_CORN_POINTS) + ' pts)'],
      ['Hearts left', g.hearts + '  (+' + (g.hearts * 50) + ' pts)'],
    ];
    rows.forEach((r, i) => {
      ctx.fillText(r[0], W / 2 - 230, 340 + i * 38);
      ctx.textAlign = 'right';
      ctx.fillText(r[1], W / 2 + 230, 340 + i * 38);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FINAL SCORE  ' + g.score, W / 2, 540);
    ctx.fillStyle = '#fff';
    ctx.font = '22px sans-serif';
    ctx.fillText('Best distance: ' + Math.floor(g.best) + ' m   ·   Press R to run again', W / 2, 590);
  },
};
