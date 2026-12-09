import { analyzeRhythmEnvelope, BeatMap } from './beatMap';

const THEME_BGM_SRC = '/music/rhythm-themesong.mp3';

/** Detik mulai khusus per track mini game (misal langsung drop chorus). */
export const MINIGAME_TRACK_START_SEC: Record<string, number> = {
  '/music/rhythm-themesong.mp3': 47,
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private themeAudio: HTMLAudioElement | null = null;
  private minigameAudio: HTMLAudioElement | null = null;
  private themeWanted = false;
  private minigameWanted = false;
  private minigameReqId = 0;
  private minigameStartMs = 0;
  private availabilityCache = new Map<string, boolean>();
  private beatMapCache = new Map<string, Promise<BeatMap | null>>();
  public muted = false;

  private ensureThemeAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.themeAudio) {
      const a = new Audio(THEME_BGM_SRC);
      a.loop = true;
      a.volume = 0.42;
      a.preload = 'auto';
      a.muted = this.muted;
      this.themeAudio = a;
    }
    return this.themeAudio;
  }

  private async hasAudioTrack(url: string): Promise<boolean> {
    const cached = this.availabilityCache.get(url);
    if (cached !== undefined) return cached;
    try {
      const res = await fetch(url, { method: 'HEAD' });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      const ok =
        res.ok &&
        (ct.startsWith('audio/') || ct.startsWith('video/') || ct === 'application/octet-stream');
      this.availabilityCache.set(url, ok);
      return ok;
    } catch {
      this.availabilityCache.set(url, false);
      return false;
    }
  }

  private async resolveFirstAvailableTrack(candidates: string[]): Promise<string | null> {
    for (const url of candidates) {
      if (await this.hasAudioTrack(url)) return url;
    }
    return null;
  }

  public markTrackAvailable(url: string, available = true) {
    this.availabilityCache.set(url, available);
  }

  private decodeBeatMap(url: string, startMs = 0): Promise<BeatMap | null> {
    const cacheKey = `${url}@${startMs}`;
    const cached = this.beatMapCache.get(cacheKey);
    if (cached) return cached;

    const promise = (async () => {
      try {
        this.init();
        if (!this.ctx) return null;
        let res: Response | undefined;
        if (typeof caches !== 'undefined') {
          try {
            const cache = await caches.open('npxi-media-v1');
            res = await cache.match(url);
          } catch {
            // ignore Cache API errors
          }
        }
        if (!res) {
          res = await fetch(url);
        }
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const audioBuffer = await this.ctx.decodeAudioData(arr);
        const mono = audioBuffer.getChannelData(0);
        return analyzeRhythmEnvelope(mono, audioBuffer.sampleRate, startMs);
      } catch {
        return null;
      }
    })();

    this.beatMapCache.set(cacheKey, promise);
    return promise;
  }

  public init() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // AudioContext unavailable in headless/restricted contexts
    }
  }

  public playThemeBgm() {
    this.pauseMinigameBgm();
    this.themeWanted = true;
    const a = this.ensureThemeAudio();
    if (!a) return;
    a.muted = this.muted;
    if (!this.muted && a.paused) {
      a.play().catch(() => {
        if (typeof window === 'undefined') return;
        const resumeOnce = () => {
          window.removeEventListener('pointerdown', resumeOnce);
          window.removeEventListener('keydown', resumeOnce);
          if (this.themeWanted && !this.muted) {
            this.themeAudio?.play().catch(() => {});
          }
        };
        window.addEventListener('pointerdown', resumeOnce, { once: true });
        window.addEventListener('keydown', resumeOnce, { once: true });
      });
    }
  }

  public pauseThemeBgm() {
    this.themeWanted = false;
    if (this.themeAudio && !this.themeAudio.paused) {
      this.themeAudio.pause();
    }
  }

  public async playMinigameBgm(candidates: string[]) {
    this.pauseThemeBgm();
    this.minigameWanted = true;
    const reqId = ++this.minigameReqId;
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

    const chosen = await this.resolveFirstAvailableTrack(candidates);
    if (!chosen || reqId !== this.minigameReqId || !this.minigameWanted) return;

    const startSec = MINIGAME_TRACK_START_SEC[chosen] ?? 0;
    const startMs = startSec * 1000;
    this.minigameStartMs = startMs;

    // Warm up beat map cache in parallel aligned to startSec
    void this.decodeBeatMap(chosen, startMs);

    if (!this.minigameAudio || this.minigameAudio.dataset.src !== chosen) {
      if (this.minigameAudio) {
        this.minigameAudio.pause();
      }
      const audio = new Audio(chosen);
      audio.dataset.src = chosen;
      audio.loop = startSec === 0;
      audio.volume = 0.48;
      audio.preload = 'auto';
      audio.addEventListener('ended', () => {
        if (!this.minigameWanted || this.minigameAudio !== audio) return;
        const sec = this.minigameStartMs / 1000;
        try {
          audio.currentTime = sec;
        } catch {
          // ignore seek error
        }
        if (!this.muted) {
          audio.play().catch(() => {});
        }
      });
      this.minigameAudio = audio;
    }

    const activeAudio = this.minigameAudio;
    activeAudio.loop = startSec === 0;
    activeAudio.muted = this.muted;

    const seekAndPlay = () => {
      if (reqId !== this.minigameReqId || !this.minigameWanted) return;
      try {
        activeAudio.currentTime = startSec;
      } catch {
        // ignore seek error prior to metadata
      }
      if (!this.muted) {
        activeAudio.play().catch(() => {});
      }
    };

    if (activeAudio.readyState >= 1 || startSec === 0) {
      seekAndPlay();
    } else {
      activeAudio.addEventListener('loadedmetadata', seekAndPlay, { once: true });
    }
  }

  public async getMinigameBeatMap(candidates: string[]): Promise<BeatMap | null> {
    const chosen = await this.resolveFirstAvailableTrack(candidates);
    if (!chosen) return null;
    const startMs = (MINIGAME_TRACK_START_SEC[chosen] ?? 0) * 1000;
    return this.decodeBeatMap(chosen, startMs);
  }

  public getMinigamePlaybackState(): { active: boolean; currentMs: number; durationMs: number } {
    const a = this.minigameAudio;
    if (!a || !this.minigameWanted || a.paused || !Number.isFinite(a.currentTime)) {
      return { active: false, currentMs: 0, durationMs: 0 };
    }
    const rawMs = a.currentTime * 1000;
    const startMs = this.minigameStartMs;
    if (rawMs < startMs - 300) {
      return { active: false, currentMs: 0, durationMs: 0 };
    }
    const rawDur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration * 1000 : 0;
    const currentMs = Math.max(0, rawMs - startMs);
    const durationMs = rawDur > startMs ? rawDur - startMs : rawDur;
    return { active: true, currentMs, durationMs };
  }

  public setMinigamePaused(paused: boolean) {
    const a = this.minigameAudio;
    if (!a || !this.minigameWanted) return;
    if (paused) {
      if (!a.paused) a.pause();
    } else if (!this.muted) {
      a.play().catch(() => {});
    }
  }

  public pauseMinigameBgm() {
    this.minigameWanted = false;
    this.minigameReqId++;
    this.minigameStartMs = 0;
    if (this.minigameAudio) {
      if (!this.minigameAudio.paused) {
        this.minigameAudio.pause();
      }
      this.minigameAudio.currentTime = 0;
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.themeAudio) {
      this.themeAudio.muted = this.muted;
      if (!this.muted && this.themeWanted && this.themeAudio.paused) {
        this.themeAudio.play().catch(() => {});
      }
    }
    if (this.minigameAudio) {
      this.minigameAudio.muted = this.muted;
      if (!this.muted && this.minigameWanted && this.minigameAudio.paused) {
        this.minigameAudio.play().catch(() => {});
      }
    }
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

  /** Synthesize warm stadium applause / crowd cheer without external audio files. */
  public playCrowdCheer(intensity = 0.6) {
    if (this.muted || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const dur = 0.7 + intensity * 0.55;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        // Subtle rhythmic clap modulation mixed with crowd roar
        const env = Math.sin((i / sampleCount) * Math.PI);
        const clap = 0.65 + 0.35 * Math.sin((i / ctx.sampleRate) * 48);
        data[i] = (Math.random() * 2 - 1) * env * clap;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, ctx.currentTime);
      filter.Q.setValueAtTime(0.9, ctx.currentTime);

      const gain = ctx.createGain();
      const peak = Math.min(0.18, 0.06 + intensity * 0.11);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore audio failures
    }
  }

  /** Synthesize tense heartbeat thump (lub-dub) for elimination announcements. */
  public playHeartbeat(vol = 0.22) {
    if (this.muted || !this.ctx) return;
    try {
      this.playTone(62, 0.11, 'sine', vol);
      setTimeout(() => this.playTone(52, 0.14, 'sine', vol * 0.85), 140);
    } catch {
      // ignore audio failures
    }
  }

  /** Synthesize dramatic survival snare drumroll that builds tension towards rank reveal. */
  public playDrumroll(dur = 2.0) {
    if (this.muted || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const progress = i / sampleCount;
        // Frequency of snare hits accelerates and volume ramps up
        const hitFreq = 26 + progress * 16;
        const hitMod = Math.abs(Math.sin((i / ctx.sampleRate) * Math.PI * hitFreq));
        const noise = (Math.random() * 2 - 1) * Math.pow(hitMod, 3);
        data[i] = noise * (0.15 + progress * 0.85);
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, ctx.currentTime);
      filter.Q.setValueAtTime(1.4, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + dur - 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      // Final punch hit at the end of drumroll
      setTimeout(() => {
        this.playTone(95, 0.22, 'sine', 0.25);
        this.playTone(190, 0.18, 'triangle', 0.18);
      }, (dur - 0.08) * 1000);
    } catch {
      // ignore audio failures
    }
  }

  /** Synthesize camera shutter click for Ending Fairy snap. */
  public playCameraShutter() {
    if (this.muted || !this.ctx) return;
    try {
      const ctx = this.ctx;
      const dur = 0.09;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.015));
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2400, ctx.currentTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      // Second mechanical shutter click release
      setTimeout(() => {
        if (!this.ctx) return;
        this.playTone(1800, 0.03, 'sine', 0.08);
      }, 45);
    } catch {
      // ignore audio failures
    }
  }
}

export const soundEngine = new SoundEngine();
