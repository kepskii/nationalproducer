import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic2 } from 'lucide-react';
import { Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { ConcertArenaBackdrop, PerformingGroupStage } from '../ConcertStageBackdrop';

interface StudioGameProps {
  songTitle: string;
  performers?: Trainee[];
  biasId?: string | null;
  onFinish: (studioScore: number, chemGain: number) => void;
}

export const StudioGame: React.FC<StudioGameProps> = ({
  songTitle,
  performers = [],
  biasId = null,
  onFinish,
}) => {
  const [take, setTake] = useState(1);
  const [score, setScore] = useState(0);
  const [chemGain, setChemGain] = useState(0);
  const [judge, setJudge] = useState('Tap atau tekan Space saat jarum masuk zona Emas!');
  const [judgeColor, setJudgeColor] = useState('#F6F2EB');
  const [canTap, setCanTap] = useState(true);
  const [zones, setZones] = useState({
    perfStart: 42,
    perfW: 16,
    goodStart: 31,
    goodW: 38,
  });

  const needleRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    pos: 10,
    dir: 1,
    canTap: true,
    take: 1,
    score: 0,
    chemGain: 0,
    zones: { perfStart: 42, perfW: 16, goodStart: 31, goodW: 38 },
  });
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const setupTake = useCallback((nextTake: number) => {
    const perfW = Math.max(8, 18 - nextTake * 2);
    const goodW = perfW + 22;
    const perfStart = 20 + Math.random() * (60 - perfW);
    const goodStart = Math.max(4, perfStart - 11);
    const z = { perfStart, perfW, goodStart, goodW };

    const startPos = Math.random() < 0.5 ? 5 : 95;
    stateRef.current.pos = startPos;
    stateRef.current.dir = startPos < 50 ? 1 : -1;
    stateRef.current.canTap = true;
    stateRef.current.take = nextTake;
    stateRef.current.zones = z;

    setZones(z);
    setTake(nextTake);
    setCanTap(true);
    setJudge('Tap atau tekan Space saat jarum masuk zona Emas!');
    setJudgeColor('#F6F2EB');
  }, []);

  useEffect(() => {
    setupTake(1);
  }, [setupTake]);

  useEffect(() => {
    let rafId = 0;
    let lastT = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastT);
      lastT = now;
      const st = stateRef.current;
      if (st.canTap) {
        const speed = 0.082 + st.take * 0.015;
        st.pos += st.dir * speed * dt;
        if (st.pos >= 98) {
          st.pos = 98;
          st.dir = -1;
        }
        if (st.pos <= 2) {
          st.pos = 2;
          st.dir = 1;
        }
        if (needleRef.current) {
          needleRef.current.style.left = `${st.pos}%`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleTap = useCallback(() => {
    const st = stateRef.current;
    if (!st.canTap) return;
    st.canTap = false;
    setCanTap(false);

    const { pos, zones: z } = st;
    if (pos >= z.perfStart && pos <= z.perfStart + z.perfW) {
      st.score += 280;
      st.chemGain += 4;
      setJudge('PERFECT TAKE! (+280)');
      setJudgeColor('#E5C158');
      soundEngine.playTone(880, 0.16, 'triangle', 0.16);
    } else if (pos >= z.goodStart && pos <= z.goodStart + z.goodW) {
      st.score += 150;
      setJudge('GOOD TAKE! (+150)');
      setJudgeColor('#38BDF8');
      soundEngine.playTone(659.25, 0.14, 'triangle', 0.14);
    } else {
      st.score += 40;
      setJudge('OFF-PITCH! (+40)');
      setJudgeColor('#FB7185');
      soundEngine.playTone(196, 0.18, 'sawtooth', 0.12);
    }

    setScore(st.score);
    setChemGain(st.chemGain);

    setTimeout(() => {
      if (st.take < 5) {
        setupTake(st.take + 1);
      } else {
        onFinishRef.current(st.score, st.chemGain);
      }
    }, 550);
  }, [setupTake]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleTap]);

  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-3.5 px-3 py-4 sm:gap-5 sm:px-4 sm:py-5">
      <ConcertArenaBackdrop />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-pink-300 sm:text-xs">
            Minigame Episode 4 · Studio Recording
          </div>
          <h1 className="truncate font-display text-2xl font-bold text-[#F6F2EB] sm:text-3xl">
            Rekaman Vokal "{songTitle}"
          </h1>
        </div>
        <div className="font-mono-num shrink-0 text-xs font-bold text-[#E5C158] sm:text-sm">
          TAKE {take} / 5
        </div>
      </div>

      {performers.length > 0 && (
        <div className="relative z-10">
          <PerformingGroupStage
            performers={performers}
            biasId={biasId}
            stageLabel={`Studio: ${songTitle}`}
            combo={take}
          />
        </div>
      )}

      <div className="relative z-10 rounded-2xl border border-pink-400/40 bg-[#161024]/90 p-5 text-center sm:p-7">
        <div className="font-mono-num text-xl font-bold text-[#F3D77A] sm:text-2xl">
          Skor Studio: {score}
        </div>
        <div className="mt-1 text-xs text-[#BEB5D4]">
          Bonus Chemistry Terkumpul: +{chemGain}%
        </div>

        {/* Timing Meter */}
        <div className="relative my-6 h-12 w-full overflow-hidden rounded-full border-2 border-white/20 bg-[#0E0918] sm:my-8">
          <div
            className="absolute bottom-0 top-0 border-x border-sky-400 bg-sky-400/25"
            style={{
              left: `${zones.goodStart}%`,
              width: `${Math.min(96 - zones.goodStart, zones.goodW)}%`,
            }}
          />
          <div
            className="absolute bottom-0 top-0 border-x-2 border-[#E5C158] bg-[#E5C158]/45"
            style={{
              left: `${zones.perfStart}%`,
              width: `${zones.perfW}%`,
            }}
          />
          <div
            ref={needleRef}
            className="absolute bottom-0 top-0 w-2 -translate-x-1/2 rounded-full bg-white shadow-md"
            style={{ left: '10%' }}
          />
        </div>

        <div className="min-h-7 text-sm font-bold sm:text-base" style={{ color: judgeColor }}>
          {judge}
        </div>

        <button
          type="button"
          disabled={!canTap}
          onPointerDown={handleTap}
          onClick={handleTap}
          className="mt-5 inline-flex w-full select-none items-center justify-center gap-2 rounded-xl bg-[#E11D74] px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-[#C91666] disabled:opacity-50 sm:mt-6"
        >
          <Mic2 className="h-5 w-5" />
          <span>Rekam Sekarang (Space / Tap)</span>
        </button>
      </div>
    </div>
  );
};
