import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import { GameState, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { BroadcastStudioBackdrop } from './SceneArt';

interface ReEvalScreenProps {
  trainees: Trainee[];
  state: GameState;
  onProceed: () => void;
}

export const ReEvalScreen: React.FC<ReEvalScreenProps> = ({
  trainees,
  state,
  onProceed,
}) => {
  const [tab, setTab] = useState<'SHIFT' | 'UP' | 'DN' | 'ALL'>('SHIFT');

  const bias = trainees.find((t) => t.id === state.biasId)!;
  const survivors = useMemo(
    () => trainees.filter((t) => !t.eliminated),
    [trainees]
  );

  const displayed = useMemo(() => {
    if (tab === 'SHIFT') {
      return survivors
        .filter((t) => t.gradeShift !== 0)
        .sort((a, b) => Math.abs(b.gradeShift) - Math.abs(a.gradeShift));
    }
    if (tab === 'UP') {
      return survivors
        .filter((t) => t.gradeShift > 0)
        .sort((a, b) => b.gradeShift - a.gradeShift);
    }
    if (tab === 'DN') {
      return survivors
        .filter((t) => t.gradeShift < 0)
        .sort((a, b) => a.gradeShift - b.gradeShift);
    }
    return survivors;
  }, [survivors, tab]);

  return (
    <div className="relative flex min-h-dvh w-full flex-col px-3 py-4 sm:px-6 sm:py-6">
      <BroadcastStudioBackdrop />
      <div className="game-panel relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col gap-4 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-neutral-700 pb-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-pink-400">
              Episode 3 · Re-Evaluasi 66 Besar
            </div>
            <h1 className="font-display text-2xl font-extrabold text-neutral-100 sm:text-3xl">
              Perubahan Kelas A – F
            </h1>
          </div>
          <button
            type="button"
            onClick={onProceed}
            className="game-btn-pink w-full rounded-2xl px-6 py-3 text-sm font-extrabold sm:w-auto"
          >
            Lanjut Position Battle
          </button>
        </div>

        {/* Bias Grade Shift Hero */}
        <div className="prism-card-bg flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-neutral-700 p-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <CharacterPortrait trainee={bias} size="lg" showCrown />
            <div>
              <div className="font-display text-2xl font-extrabold text-neutral-100">
                {bias.name}
              </div>
              <div className="text-xs font-bold text-pink-400">
                {bias.country} · {bias.pos}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono-num">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-neutral-700 bg-neutral-900 text-xl font-extrabold text-neutral-300">
              {bias.oldGrade}
            </div>
            <ArrowRight className="h-5 w-5 text-pink-400" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-neutral-700 bg-neutral-800 text-xl font-extrabold text-pink-400">
              {bias.grade}
            </div>
            <div className="text-xs font-extrabold">
              {bias.gradeShift > 0 ? (
                <span className="text-emerald-700">Naik {bias.gradeShift}</span>
              ) : bias.gradeShift < 0 ? (
                <span className="text-pink-400">Turun {Math.abs(bias.gradeShift)}</span>
              ) : (
                <span className="text-neutral-300">Tetap</span>
              )}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border-2 border-neutral-700 bg-neutral-800 p-1 sm:w-auto sm:self-start">
          {(
            [
              ['SHIFT', 'Berubah'],
              ['UP', 'Naik'],
              ['DN', 'Turun'],
              ['ALL', 'Semua (66)'],
            ] as const
          ).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => setTab(code)}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                tab === code
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Survivors Grid */}
        <div className="grid max-h-[44dvh] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-2.5 rounded-xl border-2 border-neutral-700 bg-neutral-900 p-2.5"
            >
              <CharacterPortrait trainee={t} size="sm" showCrown={t.id === state.biasId} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-extrabold text-neutral-100 sm:text-sm">
                  {t.name}
                </div>
                <div className="truncate text-[11px] font-semibold text-neutral-300">
                  {t.country} · {t.pos}
                </div>
              </div>
              <div className="flex items-center gap-1 font-mono-num text-xs font-extrabold text-neutral-100">
                <span>{t.oldGrade}→{t.grade}</span>
                {t.gradeShift > 0 && <ArrowUp className="h-3.5 w-3.5 text-emerald-600" />}
                {t.gradeShift < 0 && <ArrowDown className="h-3.5 w-3.5 text-pink-400" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
