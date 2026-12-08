import React from 'react';
import { Music } from 'lucide-react';
import { EP2_SONGS } from '../data/episodes';
import { CozyCounterShell } from './CozyCounterShell';

interface SongSelectScreenProps {
  selectedIdx: number | null;
  groupName: string;
  onChangeGroupName: (name: string) => void;
  onSelectSong: (idx: number) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const SongSelectScreen: React.FC<SongSelectScreenProps> = ({
  selectedIdx,
  groupName,
  onChangeGroupName,
  onSelectSong,
  onConfirm,
  onBack,
}) => {
  const chosenSong = selectedIdx !== null ? EP2_SONGS[selectedIdx] : null;

  return (
    <CozyCounterShell
      title="Pilih Lagu Duel Ep 2"
      subtitle="9 lagu duel · Pemenang dapat +750 poin Benefit!"
      coachQuote={
        chosenSong
          ? `"${chosenSong.title}" cocok banget! Ayo duel!`
          : 'Pilih lagu duel & beri nama grupmu!'
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep2-group-name"
            className="text-xs font-extrabold text-neutral-300 whitespace-nowrap"
          >
            Nama Grup:
          </label>
          <input
            id="ep2-group-name"
            type="text"
            maxLength={22}
            value={groupName}
            onChange={(e) => onChangeGroupName(e.target.value)}
            placeholder="Nama grup..."
            className="w-full rounded-xl border-2 border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm font-bold text-neutral-100 focus:border-neutral-700 focus:outline-none sm:w-52"
          />
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={selectedIdx === null}
          onClick={onConfirm}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          Lihat Bracket Duel
        </button>
      }
    >
      <div className="grid max-h-[54dvh] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
        {EP2_SONGS.map((song, idx) => {
          const isSel = selectedIdx === idx;
          return (
            <button
              key={song.id}
              type="button"
              onClick={() => onSelectSong(idx)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-neutral-700 bg-neutral-800 shadow-md ring-2 ring-neutral-700'
                  : 'border-neutral-700 bg-neutral-900 hover:border-neutral-700'
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900   text-pink-400">
                <Music className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold text-neutral-100">
                  {song.title}
                </div>
                <div className="truncate text-xs font-semibold text-neutral-300">
                  {song.genre}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
