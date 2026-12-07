class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  public init() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // AudioContext unavailable in headless/restricted contexts
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public playTone(
    freq: number,
    dur = 0.12,
    type: OscillatorType = 'triangle',
    vol = 0.12
  ) {
    if (this.muted || !this.ctx) return;
    try {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, this.ctx.currentTime);
      g.gain.setValueAtTime(vol, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start();
      o.stop(this.ctx.currentTime + dur);
    } catch {
      // ignore audio failures
    }
  }

  public playFanfare() {
    this.playTone(523.25, 0.22, 'triangle', 0.13);
    setTimeout(() => this.playTone(659.25, 0.24, 'triangle', 0.13), 130);
    setTimeout(() => this.playTone(783.99, 0.3, 'triangle', 0.14), 260);
    setTimeout(() => this.playTone(1046.5, 0.45, 'triangle', 0.15), 400);
  }
}

export const soundEngine = new SoundEngine();
