import React from 'react';
import { Crown } from 'lucide-react';
import { EP5_SONGS } from '../data/episodes';
import { Trainee } from '../types/game';
import { CozyCounterShell } from './CozyCounterShell';

interface FinalSelectScreenProps {
  bias: Trainee;
  songId: number | null;
  debutName: string;
  onSelectSong: (id: number) => void;
  onChangeDebutName: (name: string) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const FinalSelectScreen: React.FC<FinalSelectScreenProps> = ({
  bias,
  songId,
  debutName,
  onSelectSong,
  onChangeDebutName,
  onConfirm,
  onBack,
}) => {
  const chosen = EP5_SONGS.find((s) => s.id === songId) ?? null;

  return (
    <CozyCounterShell
      title="Final Debut · Lagu & Nama Grup"
      subtitle="22 Finalis bersaing untuk Piramida Top 11 Debut!"
      coachQuote={
        chosen
          ? `Nama "${debutName || 'XI'}" bakal legendaris!`
          : 'Pilih 1 lagu final & nama grup debut!'
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep5-debut-name"
            className="text-xs font-extrabold text-neutral-300 whitespace-nowrap"
          >
            Nama Grup XI:
          </label>
          <input
            id="ep5-debut-name"
            type="text"
            maxLength={22}
            value={debutName}
            onChange={(e) => onChangeDebutName(e.target.value)}
            placeholder="Nama grup debut..."
            className="w-full rounded-xl border-2 border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm font-extrabold uppercase text-neutral-100 focus:border-neutral-700 focus:outline-none sm:w-56"
          />
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={songId === null}
          onClick={onConfirm}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          Pilih 3 Rekan Final
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {EP5_SONGS.map((s) => {
          const isSel = songId === s.id;
          const fits = s.fit.includes(bias.arch);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSong(s.id)}
              className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-neutral-700 bg-neutral-800 shadow-md ring-2 ring-neutral-700'
                  : 'border-neutral-700 bg-neutral-900 hover:border-neutral-700'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900   text-pink-400">
                <Crown className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-extrabold text-neutral-100 sm:text-xl">
                    {s.title}
                  </span>
                  {fits && (
                    <span className="shrink-0 rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] font-extrabold text-pink-400">
                      Cocok Bias
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs font-bold text-neutral-300">
                  {s.concept} · 11 vs 11
                </div>
                <div className="mt-1 text-xs text-neutral-300">{s.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
