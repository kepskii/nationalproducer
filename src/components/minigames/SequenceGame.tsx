import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n';
import { Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { ConcertArenaBackdrop, PerformingGroupStage } from '../ConcertStageBackdrop';
import type { Tier } from './RhythmGame';

interface SequenceGameProps {
  level?: Tier;
  performers?: Trainee[];
  biasId?: string | null;
  stageLabel?: string;
  onFinish: (seqScore: number, chemGain: number) => void;
}

const SEQ_RULES: Record<Tier, { extra: number; stepMs: number; litMs: number }> = {
  NORMAL: { extra: 0, stepMs: 500, litMs: 300 },
  HARD: { extra: 1, stepMs: 420, litMs: 250 },
  NIGHTMARE: { extra: 2, stepMs: 340, litMs: 200 },
};

const SEQ_FREQS = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880];

export const SequenceGame: React.FC<SequenceGameProps> = ({
  performers = [],
  biasId = null,
  stageLabel,
  level = 'NORMAL',
  onFinish,
}) => {
  const rules = SEQ_RULES[level];
  const { tr } = useLanguage();
  const resolvedStageLabel =
    stageLabel ?? tr('Position Battle Ep 4', 'Ep 4 Position Battle', '4화 포지션 배틀');

  const [round, setRound] = useState(1);
  const [pattern, setPattern] = useState<number[]>([]);
  const [input, setInput] = useState<number[]>([]);
  const [canTap, setCanTap] = useState(false);
  const [score, setScore] = useState(0);
  const [chemGain, setChemGain] = useState(0);
  const [litIdx, setLitIdx] = useState<number | null>(null);
  const [padFeedback, setPadFeedback] = useState<{
    idx: number;
    type: 'ok' | 'err';
  } | null>(null);
  const [msgKey, setMsgKey] = useState<'watch' | 'tap' | 'miss'>('watch');

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    let active = true;
    const nextPat = Array.from({ length: 2 + round + rules.extra }, () =>
      Math.floor(Math.random() * 9)
    );
    setPattern(nextPat);
    setInput([]);
    setCanTap(false);
    setMsgKey('watch');

    const timers: ReturnType<typeof setTimeout>[] = [];
    nextPat.forEach((pIdx, step) => {
      const t1 = setTimeout(() => {
        if (!active) return;
        setLitIdx(pIdx);
        soundEngine.playTone(SEQ_FREQS[pIdx], 0.16, 'sine', 0.15);
        const t2 = setTimeout(() => {
          if (active) setLitIdx(null);
        }, rules.litMs);
        timers.push(t2);

        if (step === nextPat.length - 1) {
          const t3 = setTimeout(() => {
            if (!active) return;
            setCanTap(true);
            setMsgKey('tap');
          }, 420);
          timers.push(t3);
        }
      }, 500 + step * rules.stepMs);
      timers.push(t1);
    });

    return () => {
      active = false;
      timers.forEach(clearTimeout);
    };
  }, [round, rules]);

  const handlePadTap = (idx: number) => {
    if (!canTap) return;
    if (idx === pattern[input.length]) {
      const nextInput = [...input, idx];
      setInput(nextInput);
      setPadFeedback({ idx, type: 'ok' });
      soundEngine.playTone(SEQ_FREQS[idx], 0.14, 'triangle', 0.15);
      setTimeout(() => setPadFeedback(null), 180);

      const nextScore = score + 80;
      setScore(nextScore);

      if (nextInput.length === pattern.length) {
        setCanTap(false);
        const roundTotal = nextScore + 150;
        const nextChem = chemGain + 7;
        setScore(roundTotal);
        setChemGain(nextChem);

        if (round < 3) {
          setTimeout(() => setRound((r) => r + 1), 600);
        } else {
          setTimeout(() => onFinishRef.current(roundTotal, nextChem), 600);
        }
      }
    } else {
      setCanTap(false);
      setPadFeedback({ idx, type: 'err' });
      soundEngine.playTone(150, 0.25, 'sawtooth', 0.14);
      setMsgKey('miss');
      setTimeout(() => setPadFeedback(null), 280);

      if (round < 3) {
        setTimeout(() => setRound((r) => r + 1), 850);
      } else {
        setTimeout(() => onFinishRef.current(score, chemGain), 850);
      }
    }
  };

  const msg =
    msgKey === 'tap'
      ? tr('Giliranmu! Tap urutan formasi tadi.', 'Your turn! Tap the formation sequence.', '차례입니다! 방금 빛난 순서대로 눌러주세요.')
      : msgKey === 'miss'
        ? tr('Formasi meleset! Lanjut ronde berikutnya...', 'Formation missed! Moving to next round...', '동선이 틀렸어요! 다음 라운드로 넘어갑니다...')
        : tr('Perhatikan urutan formasi yang menyala...', 'Watch the glowing formation sequence...', '빛나는 대형 순서를 잘 지켜보세요...');

  return (
    <div className="relative mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-3.5 px-3 py-4 sm:gap-4 sm:px-4 sm:py-5">
      <ConcertArenaBackdrop />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-pink-300 sm:text-xs">
            {tr('Minigame Episode 4', 'Episode 4 Minigame', '4화 미니게임')}
          </div>
          <h1 className="font-display text-2xl font-bold text-[#F6F2EB] sm:text-3xl">
            {tr('Latihan Formasi & Beat 3×3', '3×3 Formation & Beat Drill', '3×3 대형 & 비트 연습')}
          </h1>
        </div>
        <div className="font-mono-num shrink-0 text-xs font-bold text-[#E5C158] sm:text-sm">
          {tr(`RONDE ${round} / 3`, `ROUND ${round} / 3`, `라운드 ${round} / 3`)}
        </div>
      </div>

      {performers.length > 0 && (
        <div className="relative z-10">
          <PerformingGroupStage
            performers={performers}
            biasId={biasId}
            stageLabel={resolvedStageLabel}
            combo={round * 2}
          />
        </div>
      )}

      <div className="relative z-10 rounded-xl border border-white/15 bg-[#150F22]/90 p-3.5 text-center sm:p-4">
        <div className="text-sm font-bold text-[#F3D77A]">{msg}</div>
        <div className="mt-1 font-mono-num text-xs text-[#BEB5D4]">
          {tr(`Skor Formasi: ${score}`, `Formation Score: ${score}`, `대형 점수: ${score}`)}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-3">
        {Array.from({ length: 9 }, (_, idx) => {
          const isLit = litIdx === idx;
          const isOk = padFeedback?.idx === idx && padFeedback.type === 'ok';
          const isErr = padFeedback?.idx === idx && padFeedback.type === 'err';
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handlePadTap(idx)}
              className={`flex h-20 select-none flex-col items-center justify-center rounded-xl border text-xl font-bold transition-transform active:scale-95 sm:h-24 sm:text-2xl ${
                isLit
                  ? 'border-white bg-[#772394] text-white'
                  : isOk
                    ? 'border-emerald-300 bg-emerald-600 text-white'
                    : isErr
                      ? 'border-rose-300 bg-rose-600 text-white'
                      : 'border-white/15 bg-[#1B142C] text-[#F6F2EB] hover:border-white/30'
              }`}
            >
              <span className="font-mono-num">{idx + 1}</span>
              <span className="mt-1 text-[10px] font-semibold tracking-wider text-[#BEB5D4]">
                POS
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
