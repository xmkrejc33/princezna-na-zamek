'use strict';
const Zvuk = {
  on: true, ac: null,
  ton(f, t = 0, d = .16, type = 'triangle', v = .12) {
    if (!this.on) return;
    try {
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ac.state === 'suspended') this.ac.resume();
      const o = this.ac.createOscillator(), g = this.ac.createGain(), s = this.ac.currentTime + t;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d);
      o.connect(g).connect(this.ac.destination); o.start(s); o.stop(s + d);
    } catch (e) { /* bez zvuku se dá hrát také */ }
  },
  klik() { this.ton(520, 0, .08); },
  dobre() { this.ton(660); this.ton(880, .1); },
  spatne() { this.ton(220, 0, .2, 'sine'); this.ton(175, .14, .26, 'sine'); },
  vyhra() { [523, 659, 784, 1047].forEach((f, i) => this.ton(f, i * .13, .3)); },
};
