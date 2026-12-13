import React, { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { useLanguage } from '../../i18n';
import { Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { ConcertArenaBackdrop, PerformingGroupStage } from '../ConcertStageBackdrop';
import type { Tier } from './RhythmGame';

interface OsuEndingFairyProps {
  level?: Tier;
  long?: boolean;
  performers?: Trainee[];
  biasId?: string | null;
  stageLabel?: string;
  onFinish: (osuScore: number) => void;
}

interface TargetBubble {
  id: number;
  x: number;
  y: number;
  hit: boolean;
}

export const OsuEndingFairy: React.FC<OsuEndingFairyProps> = ({
  performers = [],
  biasId = null,
  stageLabel,
  long = false,
  level = 'NORMAL',
  onFinish,
}) => {
  const hard = level === 'NIGHTMARE' ? 2 : level === 'HARD' ? 1 : 0;
  const { tr } = useLanguage();
  const resolvedStageLabel =
    stageLabel ?? tr('Ending Fairy Close-Up', 'Ending Fairy Close-Up', '엔딩 요정 클로즈업');

  const [timeLeft, setTimeLeft] = useState(long ? 18 : 7);
  const [score, setScore] = useState(0);
  const [targets, setTargets] = useState<TargetBubble[]>([]);
  const [flash, setFlash] = useState(false);
  const [viralStamp, setViralStamp] = useState(false);

  const scoreRef = useRef(0);
  const countRef = useRef(0);
  const hitIdsRef = useRef<Set<number>>(new Set());
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    let active = true;
    const spawnTimers: ReturnType<typeof setTimeout>[] = [];

    const spawnNext = () => {
      if (!active || countRef.current >= (long ? [17, 20, 24][hard] : [6, 7, 9][hard])) return;
      countRef.current += 1;
      const id = countRef.current;
      const bubble: TargetBubble = {
        id,
        x: 18 + Math.random() * 64,
        y: 22 + Math.random() * 56,
        hit: false,
      };
      setTargets((prev) => [...prev, bubble]);

      const expire = setTimeout(() => {
        if (!active) return;
        setTargets((prev) => prev.filter((b) => b.id !== id));
      }, [1150, 950, 780][hard]);
      spawnTimers.push(expire);

      const next = setTimeout(spawnNext, [950, 800, 650][hard]);
      spawnTimers.push(next);
    };

    spawnNext();

    const cd = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(cd);
          active = false;
          setTimeout(() => onFinishRef.current(scoreRef.current), 350);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      active = false;
      clearInterval(cd);
      spawnTimers.forEach(clearTimeout);
    };
  }, [long]);

  const hitTarget = (id: number) => {
    if (hitIdsRef.current.has(id)) return;
    hitIdsRef.current.add(id);

    setTargets((prev) =>
      prev.map((b) => (b.id === id && !b.hit ? { ...b, hit: true } : b))
    );
    scoreRef.current += 220;
    setScore(scoreRef.current);

    soundEngine.playCameraShutter();
    setFlash(true);
    setTimeout(() => setFlash(false), 90);

    if (scoreRef.current >= 440) {
      setViralStamp(true);
    }

    setTimeout(() => {
      setTargets((prev) => prev.filter((b) => b.id !== id));
    }, 180);
  };

  return (
    <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-3 py-4 sm:gap-4 sm:px-4 sm:py-5">
      <ConcertArenaBackdrop />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-pink-300 sm:text-xs">
            {tr('Kamera Close-Up Panggung', 'Stage Close-Up Camera', '무대 클로즈업 카메라')}
          </div>
          <h1 className="font-display text-2xl font-bold text-[#F6F2EB] sm:text-3xl">
            {tr('Ending Fairy Spotlight', 'Ending Fairy Spotlight', '엔딩 요정 스포트라이트')}
          </h1>
        </div>
        <div className="font-mono-num text-xl font-bold text-[#E5C158]">
          {timeLeft}s
        </div>
      </div>

      {performers.length > 0 && (
        <div className="relative z-10">
          <PerformingGroupStage
            performers={performers}
            biasId={biasId}
            stageLabel={resolvedStageLabel}
            combo={Math.floor(score / 220)}
          />
        </div>
      )}

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#150F22]/90 px-3.5 py-2.5 text-xs sm:px-4 sm:py-3 sm:text-sm">
        <span className="inline-flex items-center gap-2 text-[#BEB5D4]">
          <Camera className="h-4 w-4 shrink-0 text-[#E5C158]" />
          {tr(
            'Tap target kamera sebelum cincin emasnya menutup!',
            'Tap the camera target before the golden ring closes!',
            '황금 링이 닫히기 전에 카메라 타겟을 탭하세요!'
          )}
        </span>
        <span className="font-mono-num font-bold text-[#F3D77A]">
          {tr(`Bonus Viral: +${score}`, `Viral Bonus: +${score}`, `화제성 보너스: +${score}`)}
        </span>
      </div>

      <div
        className="relative z-10 min-h-[260px] flex-1 select-none overflow-hidden rounded-2xl border border-pink-400/45 bg-[#0D0816]/85 sm:min-h-[300px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(119, 35, 148,0.22), rgba(11,8,18,0.88) 75%)',
        }}
      >
        {/* Blitz camera flash overlay */}
        {flash && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-white/70 transition-opacity duration-75" />
        )}

        {/* Trending Viral Stamp */}
        {viralStamp && (
          <div className="pointer-events-none absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-pink-300 bg-pink-600/90 px-3 py-1 font-display text-[11px] font-extrabold text-white shadow-lg backdrop-blur-sm sm:text-xs">
            <span>🔥</span>
            <span>{tr('TRENDING #1 X / TIKTOK', 'TRENDING #1 X / TIKTOK', '실시간 트렌딩 1위')}</span>
          </div>
        )}

        {targets.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={t.hit}
            onPointerDown={() => hitTarget(t.id)}
            onClick={() => hitTarget(t.id)}
            aria-label={tr(`Target Kamera #${t.id}`, `Camera Target #${t.id}`, `카메라 타겟 #${t.id}`)}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            className={`absolute flex h-18 w-18 -translate-x-1/2 -translate-y-1/2 select-none items-center justify-center rounded-full border-2 border-white font-mono-num text-sm font-bold text-white shadow-lg transition-transform ${
              t.hit ? 'scale-110 bg-emerald-500' : 'bg-[#772394] hover:scale-105'
            }`}
          >
            {t.hit ? 'SNAP!' : `#${t.id}`}
            {!t.hit && (
              <span className="pointer-events-none absolute -inset-4 rounded-full border-2 border-[#E5C158] animate-shrink-ring" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
