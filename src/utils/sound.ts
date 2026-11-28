class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.05,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  click() {
    this.playTone(520, 0.05, 'square', 0.035);
  }

  hit(superEffective = false) {
    if (superEffective) {
      this.playTone(680, 0.06, 'square', 0.045);
      this.playTone(940, 0.09, 'square', 0.045, 0.04);
    } else {
      this.playTone(300, 0.05, 'triangle', 0.035);
    }
  }

  levelUp() {
    this.playTone(523, 0.08, 'square', 0.05, 0);
    this.playTone(659, 0.08, 'square', 0.05, 0.08);
    this.playTone(784, 0.14, 'square', 0.05, 0.16);
  }

  evolve() {
    const notes = [440, 554, 659, 880, 1046];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.12, 'square', 0.055, idx * 0.09);
    });
  }

  megaEvolve() {
    const notes = [392, 494, 587, 784, 988, 1175];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.14, 'sawtooth', 0.05, idx * 0.07);
    });
  }

  skill() {
    this.playTone(780, 0.08, 'sawtooth', 0.045, 0);
    this.playTone(1040, 0.12, 'square', 0.045, 0.05);
  }

  gachaReveal(isLegendary = false) {
    if (isLegendary) {
      [523, 659, 784, 1046, 1318].forEach((n, i) => {
        this.playTone(n, 0.15, 'square', 0.06, i * 0.08);
      });
    } else {
      this.playTone(587, 0.09, 'triangle', 0.05, 0);
      this.playTone(880, 0.15, 'triangle', 0.05, 0.09);
    }
  }

  victory() {
    [523, 523, 523, 659, 587, 659, 784].forEach((n, i) => {
      this.playTone(n, 0.13, 'square', 0.05, i * 0.11);
    });
  }

  defeat() {
    [392, 349, 311, 261].forEach((n, i) => {
      this.playTone(n, 0.18, 'sawtooth', 0.05, i * 0.15);
    });
  }
}

export const soundFX = new SoundManager();
