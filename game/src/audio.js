// WebAudio synth sounds only — no audio files.
// Every effect is built from oscillators + noise, created lazily on the
// first user gesture so browsers allow playback.
const AudioSys = {
  ctx: null,
  muted: false,
  master: null,

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  },

  tone(freq, dur, type, vol, slideTo, delay) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },

  noise(dur, vol, freq, delay) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = freq || 800;
    const g = this.ctx.createGain();
    g.gain.value = vol || 0.25;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0);
  },

  // Turkey gobble: two quick descending blips.
  gobble() {
    this.tone(320, 0.09, 'square', 0.14, 180);
    this.tone(260, 0.09, 'square', 0.12, 150, 0.09);
    this.tone(210, 0.12, 'square', 0.10, 120, 0.18);
  },

  // Corn pickup: bright cluck chirp.
  cluck(golden) {
    this.tone(golden ? 880 : 660, 0.09, 'triangle', 0.2, golden ? 1320 : 990);
    if (golden) this.tone(1320, 0.14, 'triangle', 0.16, 1760, 0.08);
  },

  // Hitting an obstacle: dull thud + low buzz.
  thud() {
    this.noise(0.18, 0.35, 300);
    this.tone(110, 0.22, 'sawtooth', 0.2, 55);
  },

  // Mud squelch.
  squelch() {
    this.noise(0.25, 0.2, 500);
    this.tone(180, 0.2, 'sine', 0.12, 90);
  },

  // Farmer getting closer: ominous two-note tread.
  tread() {
    this.tone(98, 0.16, 'triangle', 0.16, 82);
    this.tone(82, 0.16, 'triangle', 0.16, 65, 0.18);
  },

  // Escape fanfare: little rising arpeggio.
  fanfare() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((n, i) => this.tone(n, 0.28, 'triangle', 0.2, null, i * 0.11));
    this.tone(1568, 0.5, 'triangle', 0.16, null, 0.55);
  },

  // Caught sting: falling minor notes.
  sting() {
    const notes = [392, 370, 349, 311];
    notes.forEach((n, i) => this.tone(n, 0.3, 'sawtooth', 0.12, null, i * 0.13));
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
