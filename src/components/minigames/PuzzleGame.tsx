import React, { useEffect, useState } from 'react';
import { Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { ConcertArenaBackdrop, PerformingGroupStage } from '../ConcertStageBackdrop';

interface PuzzleGameProps {
  performers?: Trainee[];
  biasId?: string | null;
  stageLabel?: string;
  onFinish: (puzzleScore: number, chemGain: number) => void;
}

const PUZ_ICONS = [
  { icon: '🎤', label: 'Vocal' },
  { icon: '💃', label: 'Dance' },
  { icon: '👑', label: 'Center' },
  { icon: '🇰🇷', label: 'Korea' },
  { icon: '🇯🇵', label: 'Jepang' },
  { icon: '🌏', label: 'Global' },
];

interface CardSlot {
  icon: string;
  label: string;
  idx: number;
  done: boolean;
}

export const PuzzleGame: React.FC<PuzzleGameProps> = ({
  performers = [],
  biasId = null,
  stageLabel = 'Latihan Duel Grup Ep 2',
  onFinish,
}) => {
  const [cards, setCards] = useState<CardSlot[]>(() =>
    [...PUZ_ICONS, ...PUZ_ICONS]
      .sort(() => Math.random() - 0.5)
      .map((item, idx) => ({ ...item, idx, done: false }))
  );
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setFinished(true);
          onFinish(matched * 60, matched * 3);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [finished, matched, onFinish]);

  const handleTap = (idx: number) => {
    if (finished || flipped.length >= 2 || cards[idx].done || flipped.includes(idx))
      return;
    soundEngine.playTone(587.33, 0.08);
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [a, b] = nextFlipped;
      if (cards[a].label === cards[b].label) {
        const nextCards = cards.map((c, i) =>
          i === a || i === b ? { ...c, done: true } : c
        );
        const nextMatched = matched + 1;
        setCards(nextCards);
        setMatched(nextMatched);
        setFlipped([]);
        soundEngine.playTone(880, 0.14);

        if (nextMatched === 6) {
          setFinished(true);
          setTimeout(() => {
            onFinish(400 + timeLeft * 30, 10 + timeLeft);
          }, 350);
        }
      } else {
        setTimeout(() => {
          setFlipped([]);
        }, 450);
      }
    }
  };

  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-3.5 px-3 py-4 sm:gap-4 sm:px-4 sm:py-5">
      <ConcertArenaBackdrop />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-pink-300 sm:text-xs">
            Minigame Episode 2
          </div>
          <h1 className="font-display text-2xl font-bold text-[#F6F2EB] sm:text-3xl">
            Latihan Koreo & Bahasa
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
            stageLabel={stageLabel}
            combo={matched * 2}
          />
        </div>
      )}

      <div className="relative z-10 rounded-xl border border-white/15 bg-[#150F22]/90 p-3 text-center text-xs text-[#BEB5D4] sm:p-4 sm:text-sm">
        Cocokkan <strong>6 pasang kartu</strong> secepat mungkin untuk menyatukan
        Chemistry tim.{' '}
        <span className="font-mono-num font-bold text-[#E5C158]">
          Pasangan: {matched} / 6
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {cards.map((c, idx) => {
          const isOpen = c.done || flipped.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              disabled={c.done}
              onClick={() => handleTap(idx)}
              className={`flex h-20 select-none flex-col items-center justify-center rounded-xl border text-xl transition-transform active:scale-95 sm:h-24 sm:text-2xl ${
                c.done
                  ? 'border-emerald-400/50 bg-emerald-950/30'
                  : isOpen
                    ? 'border-[#E5C158] bg-[#261B3D]'
                    : 'border-white/12 bg-[#1A132B] hover:border-white/30'
              }`}
            >
              {isOpen ? (
                <>
                  <span>{c.icon}</span>
                  <span className="mt-1 text-xs font-semibold text-[#BEB5D4]">
                    {c.label}
                  </span>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1">
                  <img
                    src="/logo-np.png?v=2"
                    alt="NP:XI"
                    className="h-9 w-9 object-contain drop-shadow sm:h-11 sm:w-11"
                  />
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#F9A8D4]">
                    NP : XI
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
