// Staged screenshot scenes (?shot=1..4).
// Each scene presets the game state, renders one frame, then sets
// window.__shotReady so the capture harness knows the scene is staged.
// Shot 1: title screen. Shot 2: mid-run in the farmyard with corn.
// Shot 3: kitchen — glowing oven + swinging knife, farmer close.
// Shot 4: ESCAPED end screen with the score breakdown.
const Shots = {
  apply(game, n) {
    const G = game;
    // The help bar sits below the 1280x720 canvas, so in a 1280x720
    // viewport capture its top sliver clips at the bottom edge. Hide it
    // for staged shots only — normal play (?shot= absent) is untouched.
    const hint = document.getElementById('hint');
    if (hint) hint.style.display = 'none';
    if (n === 1) {
      G.state = 'title';
      G.best = Math.max(G.best, 842);
      G.scrollX = 0;
      G.time = 1.2;
    } else if (n === 2) {
      G.state = 'playing';
      G.distanceM = 320;
      G.scrollX = 320 * CFG.PX_PER_M;
      G.score = 320 + 25 * 6;
      G.cornCount = 6;
      G.cornPoints = 150;
      G.hearts = 3;
      G.farmerGap = 0.55; // farmer clearly in frame at the left edge
      G.time = 6.4;
      G.runPhase = 0.35;
      G.turkeyY = CFG.GROUND_Y - 110; // mid-jump, clearing the hay bale
      G.turkeyVY = -260;
      G.slideT = 0;
      // Stage a hay bale right ahead of the turkey (the generated
      // fence at this distance sits at the far right edge, off-frame).
      G.level.obstacles.push({
        x: Math.round(G.scrollX + 640), type: 'hay', w: 92, h: 96,
      });
    } else if (n === 3) {
      G.state = 'playing';
      G.distanceM = 1180;
      G.scrollX = 1180 * CFG.PX_PER_M;
      G.score = 1180 + 275 + 100;
      G.cornCount = 11;
      G.goldCount = 1;
      G.cornPoints = 275;
      G.goldPoints = 100;
      G.hearts = 2;
      G.farmerGap = 0.82; // farmer right on the turkey's tail
      G.time = 11.7;
      G.runPhase = 0.6;
      G.turkeyY = CFG.GROUND_Y;
      G.turkeyVY = 0;
      G.slideT = 0.3; // sliding under the swinging knife
      // Stage a knife right ahead of the turkey, blade swung down
      // toward it (seed chosen so the swing is near the turkey).
      G.level.obstacles.push({
        x: Math.round(G.scrollX + 560), type: 'knife',
        seed: 2.64, len: 460, period: 1.9,
      });
    } else if (n === 4) {
      G.state = 'escaped';
      G.distanceM = 1500;
      G.scrollX = 1470 * CFG.PX_PER_M; // gate sits right of the score card
      G.score = 1500 + 450 + 200 + 100;
      G.cornCount = 18;
      G.goldCount = 2;
      G.cornPoints = 450;
      G.goldPoints = 200;
      G.hearts = 2;
      G.farmerGap = 0.3;
      G.best = 1500;
      G.time = 3.0;
    }
    G.shotMode = n;
    // Render once immediately, then flag ready on the next frame
    // so the canvas definitely holds the staged scene.
    requestAnimationFrame(() => {
      G.renderFrame();
      window.__shotReady = true;
    });
  },
};
