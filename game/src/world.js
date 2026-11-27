// World / level generation — seeded, deterministic.
// Obstacles and corn are laid out in world-x (px from the start line).
// The turkey runs right; the world scrolls left past it.
const World = {
  // One obstacle: {x, type, w, h, ...} — x is world px, w/h in px.
  // Types: fence (jump), hay (jump, tall), oven (jump, wide, glows),
  //        knife (hanging, swings — slide under or time it),
  //        puddle (no damage, slows + farmer gains).
  build(seed) {
    const rng = makeRng(seed);
    const obstacles = [];
    const corns = [];
    const totalPx = CFG.GOAL_M * CFG.PX_PER_M;
    let x = 900; // first hazard well after the start
    let knifeCount = 0;

    while (x < totalPx - 700) {
      const m = x / CFG.PX_PER_M;
      const stage = stageAt(m);
      // Difficulty ramps: gaps shrink, ovens/knives appear later.
      const gap = range(rng, 540, 820) - Math.min(160, m * 0.10);
      let type;
      const roll = rng();
      if (stage.name === 'THE BARN') {
        type = roll < 0.3 ? 'knife' : roll < 0.55 ? 'hay' : roll < 0.8 ? 'fence' : 'puddle';
      } else if (stage.name === 'THE KITCHEN') {
        type = roll < 0.34 ? 'oven' : roll < 0.62 ? 'knife' : roll < 0.82 ? 'hay' : 'puddle';
      } else if (stage.name === 'FOREST GATE') {
        type = roll < 0.5 ? 'fence' : roll < 0.8 ? 'hay' : 'puddle';
      } else {
        type = roll < 0.4 ? 'fence' : roll < 0.7 ? 'hay' : roll < 0.9 ? 'puddle' : 'oven';
      }
      if (type === 'knife') knifeCount++;
      const ob = { x: Math.round(x), type, seed: rng() * Math.PI * 2 };
      if (type === 'fence') { ob.w = 46; ob.h = 78; }
      if (type === 'hay') { ob.w = 92; ob.h = 96; }
      if (type === 'oven') { ob.w = 150; ob.h = 110; }
      // Knife: long blade on a rope from the ceiling (pivot y=60). It
      // swings like a pendulum; at the bottom of the swing the tip
      // sweeps through head height, so the player must time the pass
      // for when the blade is swung away to either side.
      if (type === 'knife') { ob.w = 26; ob.h = 0; ob.len = range(rng, 430, 490); ob.period = range(rng, 1.5, 2.3); }
      if (type === 'puddle') { ob.w = 150; ob.h = 14; }
      obstacles.push(ob);

      // Corn trail: a low arc of 3-5 cobs before most hazards, plus
      // occasional golden corn high in a jump arc.
      const n = 3 + Math.floor(rng() * 3);
      for (let i = 0; i < n; i++) {
        const cx = x - 260 + i * 62;
        const cy = CFG.GROUND_Y - 42 - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 90;
        if (cx > 500) corns.push({ x: Math.round(cx), y: Math.round(cy), golden: false, taken: false });
      }
      if (rng() < 0.22) {
        corns.push({ x: Math.round(x - 120), y: CFG.GROUND_Y - 210, golden: true, taken: false });
      }
      x += gap + ob.w;
    }

    // A golden corn fanfare just before the forest gate.
    for (let i = 0; i < 5; i++) {
      corns.push({
        x: Math.round(totalPx - 420 + i * 70),
        y: CFG.GROUND_Y - 60 - Math.sin((i / 4) * Math.PI) * 110,
        golden: i === 2, taken: false,
      });
    }
    return { obstacles, corns, totalPx, knifeCount };
  },

  // Knife blade tip position (world coords) at time t.
  // Pivot hangs from the ceiling at y=60.
  knifeTip(ob, t) {
    const ang = Math.sin(t * (Math.PI * 2 / ob.period) + ob.seed) * 0.62;
    return {
      x: ob.x + Math.sin(ang) * ob.len,
      y: 60 + Math.cos(ang) * ob.len,
      ang,
    };
  },
};
