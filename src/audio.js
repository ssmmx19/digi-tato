// 8-Bit Chiptune / V-Pet Beep Web Audio Synthesizer (Zero External Assets)

class ChiptuneAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastPlayed = new Map();
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.unlock();
      this.play('ui');
    }
    return this.enabled;
  }

  canPlay(tag, minGapMs = 35) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return false;
    const now = performance.now();
    const prev = this.lastPlayed.get(tag) || 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayed.set(tag, now);
    return true;
  }

  tone(freq, dur, type = 'square', gainVal = 0.06, slideTo = null, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    }
    gain.gain.setValueAtTime(gainVal, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  }

  play(name) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;

    switch (name) {
      case 'shoot':
        if (!this.canPlay('shoot', 55)) return;
        this.tone(620, 0.06, 'square', 0.035, 220);
        break;
      case 'slash':
        if (!this.canPlay('slash', 60)) return;
        this.tone(360, 0.07, 'sawtooth', 0.04, 110);
        break;
      case 'zap':
        if (!this.canPlay('zap', 60)) return;
        this.tone(980, 0.06, 'square', 0.035, 420);
        this.tone(1320, 0.04, 'triangle', 0.03, 660, 0.02);
        break;
      case 'laser':
        if (!this.canPlay('laser', 75)) return;
        this.tone(1100, 0.11, 'sawtooth', 0.04, 340);
        break;
      case 'hit':
        if (!this.canPlay('hit', 40)) return;
        this.tone(240, 0.04, 'triangle', 0.04, 120);
        break;
      case 'crit':
        if (!this.canPlay('crit', 50)) return;
        this.tone(880, 0.06, 'square', 0.045, 1240);
        break;
      case 'kill':
        if (!this.canPlay('kill', 45)) return;
        this.tone(300, 0.06, 'square', 0.04, 90);
        break;
      case 'hurt':
        if (!this.canPlay('hurt', 140)) return;
        this.tone(170, 0.16, 'sawtooth', 0.07, 65);
        break;
      case 'bit':
        if (!this.canPlay('bit', 35)) return;
        this.tone(740, 0.045, 'square', 0.028, 1040);
        break;
      case 'heal':
        this.tone(523, 0.07, 'square', 0.045, null, 0);
        this.tone(659, 0.07, 'square', 0.045, null, 0.06);
        this.tone(784, 0.11, 'square', 0.045, null, 0.12);
        break;
      case 'levelup':
        [523, 659, 784, 1046].forEach((f, i) => {
          this.tone(f, 0.09, 'square', 0.05, null, i * 0.07);
        });
        break;
      case 'waveclear':
        [440, 554, 659, 880].forEach((f, i) => {
          this.tone(f, 0.11, 'square', 0.05, null, i * 0.08);
        });
        break;
      case 'buy':
        this.tone(660, 0.06, 'square', 0.045, null, 0);
        this.tone(990, 0.09, 'square', 0.045, null, 0.055);
        break;
      case 'merge':
        [523, 659, 784, 1046, 1318].forEach((f, i) => {
          this.tone(f, 0.08, 'square', 0.05, null, i * 0.055);
        });
        break;
      case 'sell':
        this.tone(540, 0.06, 'triangle', 0.045, 360);
        break;
      case 'ui':
        this.tone(680, 0.04, 'square', 0.03);
        break;
      case 'boss':
        [220, 185, 220, 165].forEach((f, i) => {
          this.tone(f, 0.14, 'sawtooth', 0.06, null, i * 0.16);
        });
        break;
      case 'gameover':
        [392, 349, 311, 261].forEach((f, i) => {
          this.tone(f, 0.16, 'square', 0.055, null, i * 0.15);
        });
        break;
    }
  }
}

export const audio = new ChiptuneAudio();
