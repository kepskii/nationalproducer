import React from 'react';
import { Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { BroadcastStudioBackdrop } from './SceneArt';

interface GradeRevealScreenProps {
  bias: Trainee;
  message: string;
  onContinue: () => void;
}

export const GradeRevealScreen: React.FC<GradeRevealScreenProps> = ({
  bias,
  message,
  onContinue,
}) => {
  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center px-4 py-6">
      <BroadcastStudioBackdrop />
      <div className="game-panel relative z-10 w-full max-w-lg rounded-3xl p-6 text-center sm:p-8">
        <div className="game-plaque mx-auto inline-block rounded-full px-4 py-1 text-xs font-extrabold">
          Hasil Evaluasi Audisi Kelas
        </div>

        <div className="mt-5 flex flex-col items-center">
          <CharacterPortrait trainee={bias} size="xl" showCrown />
          <h1 className="mt-3 font-display text-3xl font-extrabold text-neutral-100">
            {bias.name}
          </h1>
          <div className="mt-0.5 text-xs font-extrabold uppercase tracking-wider text-pink-400">
            {bias.country} · {bias.pos}
          </div>
        </div>

        {/* Iconic Produce Diamond Grade Shield */}
        <div className="my-5 flex flex-col items-center justify-center gap-3">
          <div className="relative flex h-28 w-28 items-center justify-center">
            <div className="produce-diamond-bg absolute inset-0 m-auto h-20 w-20 rotate-45 rounded-2xl border-4 border-white shadow-xl" />
            <div className="relative z-10 flex flex-col items-center justify-center leading-none text-white drop-shadow">
              <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-90">
                Kelas
              </span>
              <span className="font-display text-4xl font-black">
                {bias.grade}
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-neutral-700 bg-neutral-800 px-4 py-1 text-sm font-extrabold text-pink-400 shadow-sm">
            Penempatan Awal: Kelas {bias.grade}
          </div>
        </div>

        <p className="mx-auto max-w-md text-sm font-bold text-neutral-100">
          {message}
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="game-btn-pink mt-6 w-full rounded-2xl px-6 py-3.5 text-sm font-extrabold"
        >
          Rekrut 4–5 Support Ep 1
        </button>
      </div>
    </div>
  );
};
