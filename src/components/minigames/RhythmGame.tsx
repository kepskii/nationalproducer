import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { EpisodePhase, Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { ConcertArenaBackdrop, PerformingGroupStage } from '../ConcertStageBackdrop';

interface RhythmGameProps {
  phase: EpisodePhase;
  title: string;
  banner?: string;
  performers?: Trainee[];
  biasId?: string | null;
  onFinish: (score: number, accuracy: number) => void;
}

interface NoteItem {
  lane: number;
  targetTime: number;
  hit: boolean;
  missed: boolean;
  freq: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 880.0, 783.99];
const LANE_COLORS = ['#772394', '#A855F7', '#E5C158', '#38BDF8'];
const LANE_KEYS = ['D', 'F', 'J', 'K'];
const LANE_SYMBOLS = ['♪', '♫', '★', 'XI'];

export const RhythmGame: React.FC<RhythmGameProps> = ({
  phase,
  title,
  banner,
  performers = [],
  biasId = null,
  onFinish,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const SONG_DURATION = phase === 'EP5_FINAL' ? 32000 : 14000;

  const [hud, setHud] = useState({
    score: 0,
    combo: 0,
    acc: 100,
    secsLeft: Math.ceil(SONG_DURATION / 1000),
    judgeText: '',
    judgeColor: '#E5C158',
    paused: false,
  });

  const simRef = useRef({
    notes: [] as NoteItem[],
    particles: Array.from({ length: 48 }, (): Particle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      color: '#E5C158',
    })),
    laneFlash: [0, 0, 0, 0],
    score: 0,
    combo: 0,
    hits: 0,
    misses: 0,
    total: 0,
    elapsed: 0,
    nextBeatIdx: 0,
    lastSec: Math.ceil(SONG_DURATION / 1000),
    paused: false,
    finished: false,
  });

  const spawnBurst = (x: number, y: number, color: string) => {
    const pool = simRef.current.particles;
    let spawned = 0;
    for (let i = 0; i < pool.length && spawned < 10; i++) {
      if (!pool[i].active) {
        const ang = (Math.PI * 2 * spawned) / 10 + Math.random() * 0.4;
        const spd = 80 + Math.random() * 140;
        pool[i].active = true;
        pool[i].x = x;
        pool[i].y = y;
        pool[i].vx = Math.cos(ang) * spd;
        pool[i].vy = Math.sin(ang) * spd - 40;
        pool[i].life = 0.36;
        pool[i].color = color;
        spawned++;
      }
    }
  };

  const hitLane = useCallback((lane: number) => {
    const s = simRef.current;
    if (s.paused || s.finished) return;
    s.laneFlash[lane] = 1;

    const cand = s.notes.find(
      (n) =>
        !n.hit &&
        !n.missed &&
        n.lane === lane &&
        Math.abs(n.targetTime - s.elapsed) < 235
    );

    if (cand) {
      const err = Math.abs(cand.targetTime - s.elapsed);
      cand.hit = true;
      s.hits++;
      s.combo++;
      let jTxt = 'GOOD';
      let jCol = '#38BDF8';
      if (err < 115) {
        s.score += 120 + s.combo * 5;
        jTxt = 'PERFECT';
        jCol = '#E5C158';
      } else {
        s.score += 75 + s.combo * 2;
      }
      soundEngine.playTone(cand.freq, 0.14, 'triangle', 0.15);

      const canvas = canvasRef.current;
      if (canvas) {
        const lW = canvas.width / 4;
        spawnBurst(lane * lW + lW / 2, canvas.height - 38, LANE_COLORS[lane]);
      }

      const judged = s.hits + s.misses;
      setHud((prev) => ({
        ...prev,
        score: s.score,
        combo: s.combo,
        acc: judged ? Math.round((s.hits / judged) * 100) : 100,
        judgeText: jTxt,
        judgeColor: jCol,
      }));
    } else {
      soundEngine.playTone(175, 0.05, 'sawtooth', 0.04);
    }
  }, []);

  const togglePause = useCallback(() => {
    const s = simRef.current;
    if (s.finished) return;
    s.paused = !s.paused;
    document.body.dataset.state = s.paused ? 'paused' : 'playing';
    setHud((prev) => ({ ...prev, paused: s.paused }));
  }, []);

  useEffect(() => {
    const s = simRef.current;
    const iv =
      phase === 'AUDITION'
        ? 540
        : phase === 'THEME'
          ? 450
          : phase === 'EP2_BATTLE'
            ? 410
            : phase === 'EP3_POSITION'
              ? 380
              : phase === 'EP4_CONCEPT'
                ? 360
                : 335;

    const generated: NoteItem[] = [];
    const count = Math.floor((SONG_DURATION - 2000) / iv);
    for (let i = 0; i < count; i++) {
      generated.push({
        lane: Math.floor(Math.random() * 4),
        targetTime: 1400 + i * iv,
        hit: false,
        missed: false,
        freq: MELODY[i % MELODY.length],
      });
    }
    s.notes = generated;
    s.total = generated.length;
    s.score = 0;
    s.combo = 0;
    s.hits = 0;
    s.misses = 0;
    s.elapsed = 0;
    s.nextBeatIdx = 0;
    s.paused = false;
    s.finished = false;
    document.body.dataset.state = 'playing';

    let rafId = 0;
    let lastTime = performance.now();

    const spd =
      phase === 'AUDITION'
        ? 0.25
        : phase === 'EP5_FINAL'
          ? 0.35
          : phase === 'EP4_CONCEPT'
            ? 0.33
            : phase === 'EP3_POSITION'
              ? 0.31
              : 0.29;

    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      if (!s.paused && !s.finished) {
        s.elapsed += dt * 1000;

        if (
          s.elapsed > s.nextBeatIdx * 440 &&
          s.elapsed < SONG_DURATION - 900
        ) {
          soundEngine.playTone(
            s.nextBeatIdx % 2 === 0 ? 130.8 : 196.0,
            0.09,
            'sine',
            0.06
          );
          s.nextBeatIdx++;
        }

        const secs = Math.max(0, Math.ceil((SONG_DURATION - s.elapsed) / 1000));
        if (secs !== s.lastSec) {
          s.lastSec = secs;
          setHud((prev) => ({ ...prev, secsLeft: secs }));
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          const lW = W / 4;
          const hitY = H - 36;

          ctx.clearRect(0, 0, W, H);

          // Stage lanes
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle =
              i % 2 === 0
                ? 'rgba(255,255,255,0.02)'
                : 'rgba(255,255,255,0.04)';
            ctx.fillRect(i * lW, 0, lW, H);

            if (s.laneFlash[i] > 0) {
              ctx.fillStyle = LANE_COLORS[i];
              ctx.globalAlpha = s.laneFlash[i] * 0.22;
              ctx.fillRect(i * lW, 0, lW, H);
              ctx.globalAlpha = 1;
              s.laneFlash[i] = Math.max(0, s.laneFlash[i] - dt * 5);
            }

            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(i * lW, 0);
            ctx.lineTo(i * lW, H);
            ctx.stroke();
          }

          // Hit receptor zone
          ctx.fillStyle = 'rgba(229, 193, 88, 0.14)';
          ctx.fillRect(0, hitY - 14, W, 28);
          ctx.strokeStyle = '#E5C158';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, hitY);
          ctx.lineTo(W, hitY);
          ctx.stroke();

          // Notes
          let missTriggered = false;
          for (let i = 0; i < s.notes.length; i++) {
            const n = s.notes[i];
            if (n.hit || n.missed) continue;
            const y = hitY - (n.targetTime - s.elapsed) * spd;
            if (y > H + 24) {
              n.missed = true;
              s.misses++;
              s.combo = 0;
              missTriggered = true;
              continue;
            }
            if (y > -30) {
              ctx.fillStyle = LANE_COLORS[n.lane];
              ctx.beginPath();
              ctx.roundRect(n.lane * lW + 14, y - 12, lW - 28, 24, 7);
              ctx.fill();
              ctx.strokeStyle = '#FFF8DC';
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
          }

          if (missTriggered) {
            const judged = s.hits + s.misses;
            setHud((prev) => ({
              ...prev,
              combo: 0,
              acc: judged ? Math.round((s.hits / judged) * 100) : 100,
              judgeText: 'MISS',
              judgeColor: '#FB7185',
            }));
          }

          // Pooled particles
          for (let i = 0; i < s.particles.length; i++) {
            const p = s.particles[i];
            if (!p.active) continue;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) {
              p.active = false;
              continue;
            }
            ctx.globalAlpha = Math.max(0, p.life / 0.36);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      if (s.elapsed >= SONG_DURATION && !s.finished) {
        s.finished = true;
        const finalAcc = s.total ? s.hits / s.total : 0;
        onFinishRef.current(s.score, finalAcc);
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toUpperCase();
      if (k === 'D' || k === '1') hitLane(0);
      else if (k === 'F' || k === '2') hitLane(1);
      else if (k === 'J' || k === '3') hitLane(2);
      else if (k === 'K' || k === '4') hitLane(3);
      else if (k === 'P' || e.key === 'Escape') togglePause();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [phase, hitLane, togglePause]);

  const pointerStampRef = useRef<number[]>([0, 0, 0, 0]);

  return (
    <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col gap-2.5 px-3 py-3 sm:gap-3 sm:px-4 sm:py-4">
      <ConcertArenaBackdrop />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/15 pb-2.5 sm:pb-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-pink-300 sm:text-xs">
            Panggung Evaluasi Live
          </div>
          <h1 className="truncate font-display text-xl font-bold text-[#F6F2EB] sm:text-2xl">
            {title}
          </h1>
          {banner && <p className="truncate text-[11px] text-[#BEB5D4] sm:text-xs">{banner}</p>}
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="font-mono-num text-right">
            <div className="text-[10px] text-[#BEB5D4] sm:text-[11px]">SISA WAKTU</div>
            <div className="text-lg font-bold text-[#E5C158] sm:text-xl">
              {hud.secsLeft}s
            </div>
          </div>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              togglePause();
            }}
            aria-label={hud.paused ? 'Lanjutkan' : 'Jeda'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-[#1B142C]/90 text-[#F6F2EB] hover:border-pink-400"
          >
            {hud.paused ? (
              <Play className="h-4 w-4" />
            ) : (
              <Pause className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Animated Idol Group Performing on Concert Stage */}
      {performers.length > 0 && (
        <div className="relative z-10">
          <PerformingGroupStage
            performers={performers}
            biasId={biasId}
            stageLabel={banner || title}
            combo={hud.combo}
            active={!hud.paused}
          />
        </div>
      )}

      {/* Live HUD Metrics */}
      <div className="relative z-10 grid grid-cols-3 gap-2 rounded-xl border border-white/15 bg-[#150F22]/90 px-3 py-2 text-center font-mono-num sm:px-4 sm:py-2.5">
        <div>
          <div className="text-[10px] uppercase text-[#9E94B8]">SKOR</div>
          <div className="text-base font-bold text-[#E5C158] sm:text-lg" data-testid="rhythm-score">
            {hud.score}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[#9E94B8]">COMBO</div>
          <div className="text-base font-bold text-[#aa2bd7] sm:text-lg">{hud.combo}x</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[#9E94B8]">AKURASI</div>
          <div className="text-base font-bold text-[#F6F2EB] sm:text-lg">{hud.acc}%</div>
        </div>
      </div>

      {/* Arena Canvas + Controls */}
      <div className="relative z-10 flex flex-1 flex-col overflow-hidden rounded-2xl border border-pink-400/35 bg-[#090610]/90">
        <canvas
          ref={canvasRef}
          width={640}
          height={320}
          data-testid="rhythm-canvas"
          className="h-[220px] w-full flex-1 object-fill sm:h-[260px] md:h-[280px]"
        />

        {hud.judgeText && (
          <div
            className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 font-display text-2xl font-bold tracking-wider sm:text-3xl"
            style={{ color: hud.judgeColor }}
          >
            {hud.judgeText}
          </div>
        )}

        {hud.paused && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0812]/85 p-6 text-center">
            <h2 className="font-display text-3xl font-bold text-[#F6F2EB]">
              Panggung Dijeda
            </h2>
            <p className="mt-1 text-xs text-[#BEB5D4]">
              Tekan Esc atau P untuk melanjutkan lagu.
            </p>
            <button
              type="button"
              onClick={togglePause}
              className="mt-4 rounded-xl bg-[#772394] px-6 py-2.5 text-sm font-bold text-white"
            >
              Lanjutkan
            </button>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 border-t border-white/10 bg-[#140E22] p-2.5 sm:p-3">
          {LANE_SYMBOLS.map((sym, laneIdx) => (
            <button
              key={sym}
              type="button"
              onPointerDown={() => {
                pointerStampRef.current[laneIdx] = performance.now();
                hitLane(laneIdx);
              }}
              onClick={() => {
                if (performance.now() - pointerStampRef.current[laneIdx] < 450) return;
                hitLane(laneIdx);
              }}
              aria-label={`Jalur ${laneIdx + 1} (${LANE_KEYS[laneIdx]})`}
              className="flex h-16 select-none flex-col items-center justify-center rounded-xl border border-white/15 bg-[#22173A] text-white transition-transform active:scale-95 active:bg-[#772394]"
            >
              <span className="text-lg font-bold">{sym}</span>
              <span className="font-mono-num text-[10px] text-[#B5ACCD]">
                [{LANE_KEYS[laneIdx]}]
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
