import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../i18n';
import { Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { ConcertArenaBackdrop, PerformingGroupStage } from '../ConcertStageBackdrop';
import type { Tier } from './RhythmGame';

interface PuzzleGameProps {
  level?: Tier;
  performers?: Trainee[];
  biasId?: string | null;
  stageLabel?: string;
  onFinish: (puzzleScore: number, chemGain: number) => void;
}

const PUZ_ICONS: { key: string; icon: string; id: string; en: string; ko: string }[] = [
  { key: 'vocal', icon: '🎤', id: 'Vocal', en: 'Vocal', ko: '보컬' },
  { key: 'dance', icon: '💃', id: 'Dance', en: 'Dance', ko: '댄스' },
  { key: 'center', icon: '👑', id: 'Center', en: 'Center', ko: '센터' },
  { key: 'korea', icon: '🇰🇷', id: 'Korea', en: 'Korea', ko: '한국' },
  { key: 'japan', icon: '🇯🇵', id: 'Jepang', en: 'Japan', ko: '일본' },
  { key: 'global', icon: '🌏', id: 'Global', en: 'Global', ko: '글로벌' },
];

interface CardSlot {
  key: string;
  icon: string;
  id: string;
  en: string;
  ko: string;
  idx: number;
  done: boolean;
}

export const PuzzleGame: React.FC<PuzzleGameProps> = ({
  performers = [],
  biasId = null,
  stageLabel,
  level = 'NORMAL',
  onFinish,
}) => {
  const { tr } = useLanguage();
  const resolvedStageLabel =
    stageLabel ?? tr('Latihan Duel Grup Ep 3', 'Ep 3 Group Battle Practice', '3화 그룹 배틀 연습');

  const [cards, setCards] = useState<CardSlot[]>(() =>
    [...PUZ_ICONS, ...PUZ_ICONS]
      .sort(() => Math.random() - 0.5)
      .map((item, idx) => ({ ...item, idx, done: false }))
  );
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState(0);
  const [timeLeft, setTimeLeft] = useState(level === 'NIGHTMARE' ? 16 : level === 'HARD' ? 20 : 25);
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
      if (cards[a].key === cards[b].key) {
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
            {tr('Minigame Episode 3', 'Episode 3 Minigame', '3화 미니게임')}
          </div>
          <h1 className="font-display text-2xl font-bold text-[#F6F2EB] sm:text-3xl">
            {tr('Latihan Koreo & Bahasa', 'Choreo & Language Match', '안무 & 언어 매칭 연습')}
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
            combo={matched * 2}
          />
        </div>
      )}

      <div className="relative z-10 rounded-xl border border-white/15 bg-[#150F22]/90 p-3 text-center text-xs text-[#BEB5D4] sm:p-4 sm:text-sm">
        {tr(
          'Cocokkan 6 pasang kartu secepat mungkin untuk menyatukan Chemistry tim.',
          'Match all 6 card pairs as fast as you can to boost Team Chemistry.',
          '팀 케미를 높이기 위해 6쌍의 카드를 최대한 빠르게 맞춰보세요.'
        )}{' '}
        <span className="font-mono-num font-bold text-[#E5C158]">
          {tr(`Pasangan: ${matched} / 6`, `Pairs: ${matched} / 6`, `매칭: ${matched} / 6`)}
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
                    {tr(c.id, c.en, c.ko)}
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
