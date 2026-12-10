// Procedural Web Audio synthesizer for crisp 16-bit dungeon feedback

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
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

  private tone(freq: number, endFreq: number, duration: number, type: OscillatorType, gainVal = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(520, 320, 0.045, 'square', 0.04);
  }

  playSlash() {
    this.tone(420, 140, 0.08, 'sawtooth', 0.06);
  }

  playCrit() {
    this.tone(680, 240, 0.11, 'square', 0.09);
    this.tone(960, 480, 0.09, 'triangle', 0.07, 0.03);
  }

  playHurt() {
    this.tone(170, 75, 0.11, 'sawtooth', 0.07);
  }

  playMagic() {
    this.tone(360, 820, 0.14, 'triangle', 0.07);
  }

  playHeal() {
    this.tone(440, 660, 0.09, 'sine', 0.06);
    this.tone(660, 880, 0.11, 'sine', 0.06, 0.07);
  }

  playCoin() {
    this.tone(980, 1320, 0.06, 'square', 0.05);
    this.tone(1320, 1580, 0.08, 'square', 0.05, 0.05);
  }

  playBoon() {
    this.tone(523, 659, 0.1, 'triangle', 0.08);
    this.tone(659, 784, 0.1, 'triangle', 0.08, 0.08);
    this.tone(784, 1046, 0.16, 'triangle', 0.08, 0.16);
  }

  playExtract() {
    this.tone(440, 554, 0.1, 'square', 0.07);
    this.tone(554, 659, 0.1, 'square', 0.07, 0.09);
    this.tone(659, 880, 0.22, 'square', 0.08, 0.18);
  }

  playDefeat() {
    this.tone(280, 190, 0.16, 'sawtooth', 0.08);
    this.tone(190, 95, 0.32, 'sawtooth', 0.09, 0.15);
  }
}

export const soundEngine = new SoundEngine();
