// FARMYARD DASH — main loop, physics, collisions, state machine.
// States: title → playing ⇄ paused → caught / escaped.
// The turkey auto-runs; the player only jumps and slides.
const Game = {
  canvas: null,
  ctx: null,
  state: 'title',
  time: 0,
  runIndex: 0,
  scrollX: 0,
  distanceM: 0,
  score: 0,
  hearts: CFG.HEARTS,
  cornCount: 0,
  goldCount: 0,
  cornPoints: 0,   // regular corn only (25 each)
  goldPoints: 0,   // golden corn only (100 each)
  farmerGap: 0.12,
  turkeyY: CFG.GROUND_Y,
  turkeyVY: 0,
  onGround: true,
  groundOb: null, // obstacle the turkey is currently standing on, if any
  slideT: 0,
  runPhase: 0,
  invulnT: 0,
  mudT: 0,
  lastHitT: -99,
  level: null,
  best: 0,
  shotMode: 0,

  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    try {
      this.best = parseFloat(localStorage.getItem('farmyard-dash-best') || '0') || 0;
    } catch (e) { this.best = 0; }
    this.level = World.build(CFG.SEED);
    Input.init();
    Input.on('jump', () => {
      AudioSys.ensure();
      if (this.state === 'title') this.startRun();
      else if (this.state === 'caught' || this.state === 'escaped') this.startRun();
    });
    Input.on('slide', () => { AudioSys.ensure(); });
    Input.on('pause', () => {
      if (this.state === 'playing') this.state = 'paused';
      else if (this.state === 'paused') this.state = 'playing';
    });
    Input.on('restart', () => { if (this.state !== 'title') this.startRun(); });
    Input.on('mute', () => { AudioSys.toggleMute(); });
    window.__game = this;

    const params = new URLSearchParams(location.search);
    const shot = parseInt(params.get('shot') || '0', 10);
    if (shot >= 1 && shot <= 4) {
      Shots.apply(this, shot);
    }
    requestAnimationFrame((ts) => this.loop(ts));
  },

  startRun() {
    this.runIndex++;
    this.level = World.build(CFG.SEED + this.runIndex);
    this.state = 'playing';
    this.scrollX = 0;
    this.distanceM = 0;
    this.score = 0;
    this.hearts = CFG.HEARTS;
    this.cornCount = 0;
    this.goldCount = 0;
    this.cornPoints = 0;
    this.goldPoints = 0;
    this.farmerGap = 0.12;
    this.turkeyY = CFG.GROUND_Y;
    this.turkeyVY = 0;
    this.onGround = true;
    this.groundOb = null;
    this.slideT = 0;
    this.invulnT = 0;
    this.mudT = 0;
    this.lastHitT = -99;
    AudioSys.ensure();
    AudioSys.gobble();
  },

  // Turkey hitbox: smaller while sliding.
  turkeyRect() {
    if (this.slideT > 0) {
      return { x: CFG.TURKEY_X - 36, y: this.turkeyY - 42, w: 76, h: 42 };
    }
    return { x: CFG.TURKEY_X - 30, y: this.turkeyY - 78, w: 62, h: 78 };
  },

  hitObstacle(ob) {
    if (this.invulnT > 0 || this.state !== 'playing') return;
    this.hearts--;
    this.invulnT = CFG.INVULN_TIME;
    this.farmerGap = Math.min(0.98, this.farmerGap + CFG.FARMER_HIT_GAIN);
    this.lastHitT = this.time;
    AudioSys.thud();
    AudioSys.tread();
    if (this.hearts <= 0) this.endRun('caught');
  },

  endRun(how) {
    this.state = how;
    this.score = Math.floor(this.distanceM) + this.cornPoints + this.goldPoints + this.hearts * 50;
    if (this.distanceM > this.best) {
      this.best = this.distanceM;
      try { localStorage.setItem('farmyard-dash-best', String(Math.floor(this.best))); } catch (e) {}
    }
    if (how === 'escaped') AudioSys.fanfare();
    else AudioSys.sting();
  },

  update(dt) {
    this.time += dt;
    if (this.state === 'title') {
      // Attract mode: slow drift behind the title card.
      this.scrollX += 40 * dt;
      this.runPhase += dt * 2;
      return;
    }
    if (this.state !== 'playing') return;

    const speed = speedAt(this.distanceM) * (this.mudT > 0 ? CFG.MUD_SLOW : 1);
    this.scrollX += speed * dt;
    this.distanceM = this.scrollX / CFG.PX_PER_M;
    this.runPhase += dt * (speed / 55);
    if (this.invulnT > 0) this.invulnT -= dt;
    if (this.mudT > 0) this.mudT -= dt;

    // Jump / slide.
    if (Input.consumeJump() && this.onGround) {
      this.turkeyVY = -CFG.JUMP_V;
      this.onGround = false;
      this.groundOb = null;
      this.slideT = 0;
      AudioSys.gobble();
    }
    if (Input.slideHeld && this.onGround) this.slideT = Math.max(this.slideT, 0.12);
    else if (Input.consumeSlide() && this.onGround) this.slideT = CFG.SLIDE_TIME;
    if (this.slideT > 0) this.slideT -= dt;

    // Vertical physics, with obstacle tops as platforms: falling onto
    // a fence / hay bale / oven lands the turkey on top of it, and it
    // runs off the far edge and drops back to the ground.
    if (!this.onGround) {
      const prevFeet = this.turkeyY;
      this.turkeyVY += CFG.GRAVITY * dt;
      this.turkeyY += this.turkeyVY * dt;
      if (this.turkeyVY > 0) {
        for (const ob of this.level.obstacles) {
          if (ob.type !== 'fence' && ob.type !== 'hay' && ob.type !== 'oven') continue;
          const sx = ob.x - this.scrollX;
          if (sx < -260 || sx > CFG.W + 260) continue;
          const top = CFG.GROUND_Y - ob.h;
          const overlaps = CFG.TURKEY_X + 24 > sx + 4 && CFG.TURKEY_X - 24 < sx + ob.w - 4;
          if (overlaps && prevFeet <= top + 1 && this.turkeyY >= top) {
            this.turkeyY = top;
            this.turkeyVY = 0;
            this.onGround = true;
            this.groundOb = ob;
            break;
          }
        }
      }
      if (this.turkeyY >= CFG.GROUND_Y) {
        this.turkeyY = CFG.GROUND_Y;
        this.turkeyVY = 0;
        this.onGround = true;
        this.groundOb = null;
      }
    } else if (this.groundOb) {
      // Walked off the edge of the platform: start falling.
      const sx = this.groundOb.x - this.scrollX;
      if (CFG.TURKEY_X + 24 < sx + 4 || CFG.TURKEY_X - 24 > sx + this.groundOb.w - 4) {
        this.onGround = false;
        this.groundOb = null;
        this.turkeyVY = 0;
      }
    }

    // Farmer: clean stretch pulls away again.
    if (this.time - this.lastHitT > 4) {
      this.farmerGap = Math.max(0.08, this.farmerGap - CFG.FARMER_RECOVER * dt);
    }
    if (this.farmerGap >= CFG.FARMER_CATCH) { this.endRun('caught'); return; }

    // Collisions.
    const tr = this.turkeyRect();
    const tcx = tr.x + tr.w / 2, tcy = tr.y + tr.h / 2;
    for (const ob of this.level.obstacles) {
      const sx = ob.x - this.scrollX;
      if (sx < -260 || sx > CFG.W + 260) continue;
      if (ob.type === 'puddle') {
        if (!ob.splashed && sx < tr.x + tr.w && sx + ob.w > tr.x && this.onGround) {
          ob.splashed = true;
          this.mudT = CFG.MUD_SLOW_TIME;
          this.farmerGap = Math.min(0.98, this.farmerGap + CFG.FARMER_MUD_GAIN);
          this.lastHitT = this.time;
          AudioSys.squelch();
        }
        continue;
      }
      if (ob.type === 'knife') {
        const tip = World.knifeTip(ob, this.time);
        const tipSx = tip.x - this.scrollX;
        const d = distToSegment(tcx, tcy, sx, 60, tipSx, tip.y);
        if (d < 44) this.hitObstacle(ob);
        continue;
      }
      // fence / hay / oven: fair "jump over" rule — a hit only counts
      // while the turkey's feet are still below the obstacle's top
      // (plus a small margin). Clearing the top, or landing on top
      // and running off the far side, is safe.
      const ox = sx, oy = CFG.GROUND_Y - ob.h, ow = ob.w, oh = ob.h;
      const feetBelowTop = this.turkeyY > oy + 14;
      if (feetBelowTop && tr.x < ox + ow - 6 && tr.x + tr.w > ox + 6 && tr.y < oy + oh && tr.y + tr.h > oy) {
        this.hitObstacle(ob);
      }
    }

    // Corn pickups.
    for (const c of this.level.corns) {
      if (c.taken) continue;
      const cx = c.x - this.scrollX;
      if (cx < -60 || cx > CFG.W + 60) continue;
      const dx = cx - tcx, dy = c.y - tcy;
      if (dx * dx + dy * dy < 55 * 55) {
        c.taken = true;
        if (c.golden) { this.goldCount++; this.goldPoints += CFG.GOLD_CORN_POINTS; }
        else { this.cornCount++; this.cornPoints += CFG.CORN_POINTS; }
        AudioSys.cluck(c.golden);
      }
    }

    this.score = Math.floor(this.distanceM) + this.cornPoints + this.goldPoints;
    if (this.distanceM >= CFG.GOAL_M) this.endRun('escaped');
  },

  renderFrame() {
    const ctx = this.ctx;
    const stage = stageAt(this.distanceM);
    Render.drawBackground(ctx, stage, this.scrollX, this.time, this.level.totalPx);

    // Corn (only near the viewport).
    for (const c of this.level.corns) {
      if (c.taken) continue;
      const cx = c.x - this.scrollX;
      if (cx < -60 || cx > CFG.W + 60) continue;
      drawCorn(ctx, cx, c.y, c.golden, this.time);
    }

    // Obstacles.
    for (const ob of this.level.obstacles) {
      const sx = ob.x - this.scrollX;
      if (sx < -320 || sx > CFG.W + 320) continue;
      if (ob.type === 'fence') drawFence(ctx, sx, CFG.GROUND_Y, ob.w, ob.h);
      else if (ob.type === 'hay') drawHay(ctx, sx, CFG.GROUND_Y, ob.w, ob.h, this.time);
      else if (ob.type === 'oven') drawOven(ctx, sx, CFG.GROUND_Y, ob.w, ob.h, this.time);
      else if (ob.type === 'puddle') drawPuddle(ctx, sx, CFG.GROUND_Y, ob.w, this.time);
      else if (ob.type === 'knife') {
        const tip = World.knifeTip(ob, this.time);
        drawKnife(ctx, { x: sx, y: 60 }, { x: tip.x - this.scrollX, y: tip.y }, this.time);
      }
    }

    // Farmer (behind the turkey), then the turkey.
    const farmerX = -130 + this.farmerGap * (CFG.TURKEY_X - 95 + 130);
    if (this.state !== 'title') {
      drawFarmer(ctx, farmerX, CFG.GROUND_Y, this.time, this.farmerGap);
    }
    const sliding = this.slideT > 0;
    if (this.state === 'title') {
      drawTurkey(ctx, 300, 470, 0.3, false, false, 1.2);
    } else {
      drawTurkey(ctx, CFG.TURKEY_X, this.turkeyY, this.runPhase, sliding, this.invulnT > 0, this.time);
    }

    // Overlays.
    if (this.state === 'title') Render.drawTitle(ctx, this.best);
    else {
      Render.drawHUD(ctx, this);
      if (this.state === 'paused') Render.drawPaused(ctx);
      if (this.state === 'caught' || this.state === 'escaped') Render.drawEnd(ctx, this);
    }
  },

  loop(ts) {
    requestAnimationFrame((t2) => this.loop(t2));
    const now = ts / 1000;
    if (!this._last) this._last = now;
    let dt = now - this._last;
    this._last = now;
    if (dt > 1 / 30) dt = 1 / 30;
    if (dt < 0) dt = 0;
    if (!this.shotMode) this.update(dt);
    this.renderFrame();
  },
};

// Distance from a point to a line segment.
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx, cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

window.addEventListener('DOMContentLoaded', () => Game.init());
