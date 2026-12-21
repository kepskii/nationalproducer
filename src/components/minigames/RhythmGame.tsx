import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLanguage } from '../../i18n';
import { EpisodePhase, Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { BeatMap } from '../../utils/beatMap';
import { getLiveStageComment } from '../../game/netizen';
import { chatLine } from '../../game/live';
import { ConcertArenaBackdrop, PerformingGroupStage } from '../ConcertStageBackdrop';
import { buildBeatSyncedNotes, NoteItem, Tier, TIER_RULES } from '../../game/rhythmChart';
import { loadSettings } from '../../utils/gameSettings';

export type { Tier };

interface RhythmGameProps {
  phase: EpisodePhase;
  title: string;
  banner?: string;
  performers?: Trainee[];
  biasId?: string | null;
  customTrackUrl?: string;
  /** daftar lagu berurutan (dipakai Final Debut Night per lagu) */
  trackCandidates?: string[];
  difficulty?: 'NORMAL' | 'HARD';
  /** Tingkat kesulitan permainan (Normal/Sulit/Neraka). Sulit & Neraka: note panjang, dua tombol sekaligus, jendela tekan lebih ketat. */
  level?: Tier;
  /** Mode latihan: pengali kecepatan jatuh note (0.5-1). Jarak waktu tetap, hanya lebih lambat dilihat & dibaca. */
  practiceSpeed?: number;
  onFinish: (score: number, accuracy: number, maxCombo: number) => void;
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

const LANE_COLORS = ['#772394', '#A855F7', '#E5C158', '#38BDF8'];
const LANE_KEYS = ['D', 'F', 'J', 'K'];
const LANE_SYMBOLS = ['♪', '♫', '★', 'XI'];

const PHASE_CANDIDATES: Record<EpisodePhase, string[]> = {
  AUDITION: ['/music/rhythm-audisi.mp3', '/music/rhythm.mp3'],
  THEME: ['/music/rhythm-themesong.mp3', '/music/rhythm.mp3'],
  BATTLE: ['/music/rhythm-battle.mp3', '/music/rhythm.mp3'],
  POSITION: ['/music/rhythm-position.mp3', '/music/rhythm.mp3'],
  CONCEPT: ['/music/rhythm-concept.mp3', '/music/rhythm.mp3'],
  FINAL: ['/music/rhythm-final.mp3', '/music/rhythm.mp3'],
  COMEBACK: ['/music/comeback.mp3', '/music/rhythm.mp3'],
};

export const RhythmGame: React.FC<RhythmGameProps> = ({
  phase,
  title,
  banner,
  performers = [],
  biasId = null,
  customTrackUrl,
  trackCandidates,
  difficulty = 'NORMAL',
  level,
  practiceSpeed,
  onFinish,
}) => {
  const tier: Tier = level && level !== 'NORMAL' ? level : difficulty === 'HARD' ? 'HARD' : 'NORMAL';
  const rules = TIER_RULES[tier];
  const { tr } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onFinishRef = useRef(onFinish);
  // Durasi rhythm game disamakan 1 menit (60 detik) untuk seluruh episode
  const baseDuration = 60000;

  const [hud, setHud] = useState({
    score: 0,
    combo: 0,
    acc: 100,
    secsLeft: Math.ceil(baseDuration / 1000),
    judgeText: '',
    judgeColor: '#E5C158',
    paused: false,
    bpm: 0,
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
    lanesDown: [false, false, false, false],
    score: 0,
    combo: 0,
    maxCombo: 0,
    hits: 0,
    misses: 0,
    total: 0,
    elapsed: 0,
    songDuration: baseDuration,
    beatIntervalMs: 440,
    offsetMs: 0,
    hasAudioTrack: false,
    nextBeatIdx: 0,
    lastSec: Math.ceil(baseDuration / 1000),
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
    s.lanesDown[lane] = true;

    const cand = s.notes.find(
      (n) =>
        !n.hit &&
        !n.missed &&
        n.lane === lane &&
        Math.abs(n.targetTime - s.elapsed) < rules.hitWindow
    );

    if (cand) {
      const err = Math.abs(cand.targetTime - s.elapsed);
      cand.hit = true;
      if (cand.holdMs) cand.holding = true;
      s.hits++;
      s.combo++;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      if (s.combo > 0 && s.combo % 10 === 0) {
        soundEngine.playCrowdCheer(0.38);
      }
      let jTxt = 'GOOD';
      let jCol = '#38BDF8';
      if (err < rules.perfectWindow) {
        s.score += 120 + s.combo * 5;
        jTxt = 'PERFECT';
        jCol = '#E5C158';
      } else {
        s.score += 75 + s.combo * 2;
      }
      soundEngine.playTone(cand.freq, 0.12, 'triangle', s.hasAudioTrack ? 0.08 : 0.15);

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
  }, [rules]);

  const finishHold = useCallback((n: NoteItem, ok: boolean) => {
    const s = simRef.current;
    n.holding = false;
    n.holdDone = true;
    if (ok) {
      s.score += 90 + Math.min(s.combo, 50) * 2;
      s.combo++;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      const canvas = canvasRef.current;
      if (canvas) {
        const lW = canvas.width / 4;
        spawnBurst(n.lane * lW + lW / 2, canvas.height - 38, '#FFF8DC');
      }
      setHud((prev) => ({ ...prev, score: s.score, combo: s.combo, judgeText: 'PERFECT', judgeColor: '#E5C158' }));
    } else {
      // lepas terlalu cepat: head yang tadi dihitung berubah jadi miss
      s.hits = Math.max(0, s.hits - 1);
      s.misses++;
      s.combo = 0;
      const judged = s.hits + s.misses;
      setHud((prev) => ({
        ...prev,
        combo: 0,
        acc: judged ? Math.round((s.hits / judged) * 100) : 100,
        judgeText: 'MISS',
        judgeColor: '#FB7185',
      }));
    }
  }, []);

  const releaseLane = useCallback((lane: number) => {
    const s = simRef.current;
    s.lanesDown[lane] = false;
    if (s.paused || s.finished) return;
    const n = s.notes.find((x) => x.lane === lane && x.holding && !x.holdDone);
    if (!n) return;
    const end = n.targetTime + (n.holdMs ?? 0);
    finishHold(n, s.elapsed >= end - 140);
  }, [finishHold]);

  const togglePause = useCallback(() => {
    const s = simRef.current;
    if (s.finished) return;
    s.paused = !s.paused;
    soundEngine.setMinigamePaused(s.paused);
    document.body.dataset.state = s.paused ? 'paused' : 'playing';
    setHud((prev) => ({ ...prev, paused: s.paused }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    const s = simRef.current;

    const baseSpd =
      phase === 'AUDITION'
        ? 0.26
        : phase === 'FINAL'
          ? 0.35
          : phase === 'CONCEPT'
            ? 0.33
            : phase === 'POSITION'
              ? 0.31
              : 0.29;
    // Preferensi pemain: kecepatan jatuh note + kalibrasi delay audio (mis. Bluetooth)
    const prefs = loadSettings();
    const calib = prefs.audioOffsetMs;
    const spd =
      (baseSpd +
        (rules.speedAdd < 0 ? rules.speedAdd : Math.max(difficulty === 'HARD' ? 0.03 : 0, rules.speedAdd))) *
      prefs.noteSpeed *
      (practiceSpeed ? Math.min(1, Math.max(0.5, practiceSpeed)) : 1);

    const startStage = async () => {
      const candidates = trackCandidates?.length
        ? trackCandidates
        : customTrackUrl
        ? [customTrackUrl, '/music/rhythm.mp3']
        : PHASE_CANDIDATES[phase] ?? ['/music/rhythm.mp3'];
      const timeout = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 800)
      );
      const beatMap = await Promise.race([
        soundEngine.getMinigameBeatMap(candidates),
        timeout,
      ]);
      if (cancelled) return;

      const pbInit = soundEngine.getMinigamePlaybackState();
      const startElapsed = pbInit.active ? pbInit.currentMs : 0;
      // Durasi game disamakan 60 detik (1 menit) untuk semua episode
      const dur = 60000;

      const chart = buildBeatSyncedNotes(phase, beatMap, startElapsed, dur, difficulty, tier);
      s.notes = chart.notes;
      s.total = chart.notes.length;
      s.songDuration = dur;
      s.beatIntervalMs = chart.beatIntervalMs;
      s.offsetMs = chart.offsetMs;
      s.hasAudioTrack = Boolean(beatMap);
      s.score = 0;
      s.combo = 0;
      s.maxCombo = 0;
      s.hits = 0;
      s.misses = 0;
      // jam game tertinggal sebesar delay audio supaya visual selaras dengan suara yang terdengar
      s.elapsed = startElapsed - calib;
      s.nextBeatIdx = 0;
      s.lastSec = Math.ceil((dur - startElapsed) / 1000);
      s.paused = false;
      s.finished = false;
      document.body.dataset.state = 'playing';

      setHud((prev) => ({
        ...prev,
        secsLeft: s.lastSec,
        bpm: beatMap ? Math.round(beatMap.bpm) : 0,
      }));

      let lastTime = performance.now();
      let prevAudioMs = pbInit.active ? pbInit.currentMs : 0;
      let audioLoopOffset = 0;

      const loop = (now: number) => {
        if (cancelled) return;
        const rawDt = (now - lastTime) / 1000;
        lastTime = now;
        const dt = Math.min(rawDt, 0.05);

        if (!s.paused && !s.finished) {
          const pb = soundEngine.getMinigamePlaybackState();
          s.elapsed += dt * 1000;
          if (s.hasAudioTrack && pb.active && pb.currentMs > 0) {
            if (pb.durationMs > 0 && pb.currentMs < prevAudioMs - 1000) {
              audioLoopOffset += pb.durationMs;
            }
            prevAudioMs = pb.currentMs;
            const targetElapsed = audioLoopOffset + pb.currentMs - calib;
            if (Math.abs(targetElapsed - s.elapsed) > 600) {
              s.elapsed = targetElapsed;
            }
          }

          if (
            !s.hasAudioTrack &&
            s.elapsed > s.nextBeatIdx * s.beatIntervalMs &&
            s.elapsed < s.songDuration - 900
          ) {
            soundEngine.playTone(
              s.nextBeatIdx % 2 === 0 ? 130.8 : 196.0,
              0.09,
              'sine',
              0.06
            );
            s.nextBeatIdx++;
          }

          const secs = Math.max(0, Math.ceil((s.songDuration - s.elapsed) / 1000));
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

            // Beat phase pulse on receptor line
            const beatPhase =
              ((Math.max(0, s.elapsed - s.offsetMs) % s.beatIntervalMs) /
                s.beatIntervalMs);
            const pulseAlpha = Math.max(0, 1 - beatPhase * 2.2);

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

            // Hit receptor zone with subtle beat pulse
            ctx.fillStyle = `rgba(229, 193, 88, ${(0.12 + pulseAlpha * 0.18).toFixed(2)})`;
            ctx.fillRect(0, hitY - 14, W, 28);
            ctx.strokeStyle = '#E5C158';
            ctx.lineWidth = 2 + pulseAlpha * 1.5;
            ctx.beginPath();
            ctx.moveTo(0, hitY);
            ctx.lineTo(W, hitY);
            ctx.stroke();

            // Notes
            let missTriggered = false;
            for (let i = 0; i < s.notes.length; i++) {
              const n = s.notes[i];
              if (n.hit && n.holdMs && n.holding && !n.holdDone) {
                // note panjang yang sedang ditahan
                const endT = n.targetTime + n.holdMs;
                if (s.elapsed >= endT) {
                  finishHold(n, true);
                  continue;
                }
                const yTail = hitY - (endT - s.elapsed) * spd;
                ctx.fillStyle = LANE_COLORS[n.lane];
                ctx.globalAlpha = 0.85;
                ctx.fillRect(n.lane * lW + lW / 2 - 10, Math.max(-30, yTail), 20, hitY - Math.max(-30, yTail));
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#FFF8DC';
                ctx.beginPath();
                ctx.roundRect(n.lane * lW + 14, hitY - 12, lW - 28, 24, 7);
                ctx.fill();
                continue;
              }
              if (n.hit || n.missed) continue;
              const y = hitY - (n.targetTime - s.elapsed) * spd;
              if (y > H + 24) {
                n.missed = true;
                s.misses++;
                s.combo = 0;
                missTriggered = true;
                continue;
              }
              if (y > -30 || (n.holdMs && y - n.holdMs * spd < H)) {
                if (n.holdMs) {
                  const yTail = y - n.holdMs * spd;
                  ctx.fillStyle = LANE_COLORS[n.lane];
                  ctx.globalAlpha = 0.45;
                  ctx.fillRect(n.lane * lW + lW / 2 - 10, yTail, 20, y - yTail);
                  ctx.globalAlpha = 1;
                  ctx.strokeStyle = '#FFF8DC';
                  ctx.lineWidth = 1;
                  ctx.strokeRect(n.lane * lW + lW / 2 - 10, yTail, 20, y - yTail);
                }
                ctx.fillStyle = LANE_COLORS[n.lane];
                ctx.beginPath();
                ctx.roundRect(n.lane * lW + 14, y - 12, lW - 28, 24, 7);
                ctx.fill();
                ctx.strokeStyle = n.holdMs ? '#FFD76A' : '#FFF8DC';
                ctx.lineWidth = n.holdMs ? 2.5 : 1.5;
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

        if (s.elapsed >= s.songDuration && !s.finished) {
          s.finished = true;
          const finalAcc = s.total ? s.hits / s.total : 0;
          soundEngine.playCrowdCheer(0.65);
          onFinishRef.current(s.score, finalAcc, s.maxCombo);
          return;
        }

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
    };

    void startStage();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toUpperCase();
      if (k === 'D' || k === '1') hitLane(0);
      else if (k === 'F' || k === '2') hitLane(1);
      else if (k === 'J' || k === '3') hitLane(2);
      else if (k === 'K' || k === '4') hitLane(3);
      else if (k === 'P' || e.key === 'Escape') togglePause();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (k === 'D' || k === '1') releaseLane(0);
      else if (k === 'F' || k === '2') releaseLane(1);
      else if (k === 'J' || k === '3') releaseLane(2);
      else if (k === 'K' || k === '4') releaseLane(3);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase, customTrackUrl, trackCandidates?.join('|'), difficulty, tier, practiceSpeed, hitLane, releaseLane, finishHold, togglePause]);

  const pointerStampRef = useRef<number[]>([0, 0, 0, 0]);
  const featuredName =
    performers.find((p) => p.id === biasId)?.name ??
    performers[0]?.name ??
    tr('Biasmu', 'Your Bias', '내 최애', '推し');
  const liveReaction = getLiveStageComment(featuredName, hud.combo, hud.acc, hud.judgeText);

  const performerNames = useMemo(
    () => performers.map((p) => p.name).filter(Boolean),
    [performers]
  );
  const [chatComment, setChatComment] = useState<{ handle: string; text: string } | null>(null);

  useEffect(() => {
    const pool = performerNames.length > 0 ? performerNames : [featuredName];
    const update = () => {
      const line = chatLine(pool);
      setChatComment({ handle: line.handle, text: line.text });
    };
    update();
    const interval = setInterval(update, 2600);
    return () => clearInterval(interval);
  }, [performerNames, featuredName]);

  const activeComment =
    (hud.judgeText === 'MISS' && hud.combo === 0) || hud.combo >= 10
      ? liveReaction
      : chatComment ?? liveReaction;

  const judgeDisplay =
    hud.judgeText === 'PERFECT'
      ? tr('PERFECT', 'PERFECT', '퍼펙트', 'パーフェクト')
      : hud.judgeText === 'GOOD'
        ? tr('GOOD', 'GOOD', '굿', 'グッド')
        : hud.judgeText === 'MISS'
          ? tr('MISS', 'MISS', '미스', 'ミス')
          : '';

  return (
    <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col gap-2.5 px-3 py-3 sm:gap-3 sm:px-4 sm:py-4">
      <ConcertArenaBackdrop />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/15 pb-2.5 sm:pb-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-pink-300 sm:text-xs">
            {tr('Panggung Evaluasi Live', 'Live Evaluation Stage', '라이브 평가 무대', 'ライブ評価ステージ')}{' '}
            {hud.bpm > 0 ? `· ${hud.bpm} BPM Sync` : ''}
          </div>
          <h1 className="truncate font-display text-xl font-bold text-[#F6F2EB] sm:text-2xl">
            {title}
          </h1>
          {banner && <p className="truncate text-[11px] text-[#BEB5D4] sm:text-xs">{banner}</p>}
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="font-mono-num text-right">
            <div className="text-[10px] text-[#BEB5D4] sm:text-[11px]">
              {tr('SISA WAKTU', 'TIME LEFT', '남은 시간', '残り時間')}
            </div>
            <div className="text-lg font-bold text-[#E5C158] sm:text-xl">
              {hud.secsLeft >= 60
                ? `${Math.floor(hud.secsLeft / 60)}:${String(hud.secsLeft % 60).padStart(2, '0')}`
                : `${hud.secsLeft}s`}
            </div>
          </div>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              togglePause();
            }}
            aria-label={hud.paused ? tr('Lanjutkan', 'Resume', '계속하기', '再開') : tr('Jeda', 'Pause', '일시정지', '一時停止')}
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
          <div className="text-[10px] uppercase text-[#9E94B8]">{tr('SKOR', 'SCORE', '점수', 'スコア')}</div>
          <div className="text-base font-bold text-[#E5C158] sm:text-lg" data-testid="rhythm-score">
            {hud.score}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[#9E94B8]">{tr('COMBO', 'COMBO', '콤보', 'コンボ')}</div>
          <div className="text-base font-bold text-[#aa2bd7] sm:text-lg">{hud.combo}x</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[#9E94B8]">{tr('AKURASI', 'ACCURACY', '정확도', '正確度')}</div>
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

        {judgeDisplay && (
          <div
            className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 font-display text-2xl font-bold tracking-wider sm:text-3xl"
            style={{ color: hud.judgeColor }}
          >
            {judgeDisplay}
          </div>
        )}

        {hud.paused && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0812]/85 p-6 text-center">
            <h2 className="font-display text-3xl font-bold text-[#F6F2EB]">
              {tr('Panggung Dijeda', 'Stage Paused', '무대 일시정지', 'ステージ一時停止')}
            </h2>
            <p className="mt-1 text-xs text-[#BEB5D4]">
              {tr(
                'Tekan Esc atau P untuk melanjutkan lagu.',
                'Press Esc or P to resume the track.',
                'Esc 또는 P 키를 눌러 계속하세요.',
                'EscまたはPキーを押して再開してください。'
              )}
            </p>
            <button
              type="button"
              onClick={togglePause}
              className="mt-4 rounded-xl bg-[#772394] px-6 py-2.5 text-sm font-bold text-white"
            >
              {tr('Lanjutkan', 'Resume', '계속하기', '再開')}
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
              onPointerUp={() => {
                pointerStampRef.current[laneIdx] = performance.now();
                releaseLane(laneIdx);
              }}
              onPointerCancel={() => releaseLane(laneIdx)}
              onPointerLeave={() => releaseLane(laneIdx)}
              // Layar sentuh: cegah gestur browser (zoom/scroll/menu tekan-lama) mencuri jari,
              // yang membuat note panjang terlepas sendiri dan ketukan beruntun terasa meleset.
              onContextMenu={(e) => e.preventDefault()}
              style={{ touchAction: 'none', WebkitTouchCallout: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}
              onClick={() => {
                if (performance.now() - pointerStampRef.current[laneIdx] < 450) return;
                hitLane(laneIdx);
              }}
              aria-label={tr(
                `Jalur ${laneIdx + 1} (${LANE_KEYS[laneIdx]})`,
                `Lane ${laneIdx + 1} (${LANE_KEYS[laneIdx]})`,
                `레인 ${laneIdx + 1} (${LANE_KEYS[laneIdx]})`,
                `レーン ${laneIdx + 1} (${LANE_KEYS[laneIdx]})`
              )}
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

      {/* Kolom Chat Komentar Penonton di Bagian Bawah */}
      <div className="relative z-10 flex items-center gap-2 truncate rounded-xl border border-white/15 bg-[#140E22]/95 px-3 py-2 text-xs text-[#E6DCF8] shadow-sm">
        <span className="shrink-0 rounded bg-pink-600/80 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
          {tr('LIVE CHAT', 'LIVE CHAT', '실시간 채팅', 'ライブチャット')}
        </span>
        <span className="shrink-0 font-bold text-pink-300">{activeComment.handle}</span>
        <span className="truncate text-white/90">{activeComment.text}</span>
      </div>
    </div>
  );
};
