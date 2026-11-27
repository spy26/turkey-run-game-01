// Input: keyboard + mouse. Jump on Space / ArrowUp / W / click,
// slide on ArrowDown / S, P pause, R restart, M mute.
// Jump presses are queued so a press just before landing still fires.
const Input = {
  jumpQueued: false,
  slideHeld: false,
  slideQueued: false,
  handlers: {},

  init() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.code;
      if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') {
        e.preventDefault();
        this.jumpQueued = true;
        this.emit('jump');
      } else if (k === 'ArrowDown' || k === 'KeyS') {
        e.preventDefault();
        this.slideHeld = true;
        this.slideQueued = true;
        this.emit('slide');
      } else if (k === 'KeyP') {
        this.emit('pause');
      } else if (k === 'KeyR') {
        this.emit('restart');
      } else if (k === 'KeyM') {
        this.emit('mute');
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slideHeld = false;
    });
    window.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      this.jumpQueued = true;
      this.emit('jump');
    });
    // Touch: tap = jump, swipe down = slide.
    let touchY = null;
    window.addEventListener('touchstart', (e) => {
      touchY = e.touches[0].clientY;
    }, { passive: true });
    window.addEventListener('touchend', (e) => {
      if (touchY === null) return;
      const dy = e.changedTouches[0].clientY - touchY;
      if (dy > 40) { this.slideHeld = true; this.slideQueued = true; this.emit('slide'); }
      else { this.jumpQueued = true; this.emit('jump'); }
      touchY = null;
    }, { passive: true });
  },

  on(event, fn) {
    (this.handlers[event] = this.handlers[event] || []).push(fn);
  },

  emit(event) {
    (this.handlers[event] || []).forEach((fn) => fn());
  },

  consumeJump() {
    const j = this.jumpQueued;
    this.jumpQueued = false;
    return j;
  },

  consumeSlide() {
    const s = this.slideQueued;
    this.slideQueued = false;
    return s;
  },
};
