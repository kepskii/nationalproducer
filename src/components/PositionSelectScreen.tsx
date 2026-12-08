import React from 'react';
import { Mic2, Music2, Sparkles } from 'lucide-react';
import { EP3_SONGS } from '../data/episodes';
import { PositionCategory } from '../types/game';
import { CozyCounterShell } from './CozyCounterShell';

interface PositionSelectScreenProps {
  pos: PositionCategory;
  songId: number | null;
  groupName: string;
  onSelectPos: (pos: PositionCategory) => void;
  onSelectSong: (id: number) => void;
  onChangeGroupName: (name: string) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const PositionSelectScreen: React.FC<PositionSelectScreenProps> = ({
  pos,
  songId,
  groupName,
  onSelectPos,
  onSelectSong,
  onChangeGroupName,
  onConfirm,
  onBack,
}) => {
  const songs = EP3_SONGS[pos];
  const selectedSong = songs.find((s) => s.id === songId) ?? null;

  return (
    <CozyCounterShell
      title="Pilih Posisi & Lagu Ep 3"
      subtitle="Rekan acak otomatis: 1 Kelas A + 1 B + 3 C/D/F."
      coachQuote={
        selectedSong
          ? `Unit ${pos} "${selectedSong.title}" siap diacak!`
          : 'Pilih posisi Vocal, Dance, atau Rap!'
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep3-unit-name"
            className="text-xs font-extrabold text-neutral-300 whitespace-nowrap"
          >
            Nama Unit:
          </label>
          <input
            id="ep3-unit-name"
            type="text"
            maxLength={22}
            value={groupName}
            onChange={(e) => onChangeGroupName(e.target.value)}
            placeholder="Nama unit..."
            className="w-full rounded-xl border-2 border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm font-bold text-neutral-100 focus:border-neutral-700 focus:outline-none sm:w-52"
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
          Acak Tim & Lihat Unit
        </button>
      }
    >
      <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-xl border-2 border-neutral-700 bg-neutral-800 p-1 sm:inline-flex">
        {(
          [
            ['Vocal', 'Vocal (4)'],
            ['Dance', 'Dance (4)'],
            ['Rap', 'Rap (3)'],
          ] as const
        ).map(([code, label]) => (
          <button
            key={code}
            type="button"
            onClick={() => onSelectPos(code)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
              pos === code
                ? 'bg-pink-600 text-white shadow-sm'
                : 'text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {songs.map((s) => {
          const isSel = songId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSong(s.id)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-neutral-700 bg-neutral-800 shadow-md ring-2 ring-neutral-700'
                  : 'border-neutral-700 bg-neutral-900 hover:border-neutral-700'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900   text-pink-400">
                {pos === 'Vocal' ? (
                  <Mic2 className="h-5 w-5" />
                ) : pos === 'Dance' ? (
                  <Sparkles className="h-5 w-5" />
                ) : (
                  <Music2 className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold text-neutral-100">
                  {s.title}
                </div>
                <div className="truncate text-xs font-semibold text-neutral-300">
                  {s.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
