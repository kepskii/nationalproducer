import React from 'react';
import { Disc3 } from 'lucide-react';
import { EP4_CONCEPTS } from '../data/episodes';
import { Trainee } from '../types/game';
import { CozyCounterShell } from './CozyCounterShell';

interface ConceptSelectScreenProps {
  bias: Trainee;
  conceptId: number | null;
  groupName: string;
  onSelectConcept: (id: number) => void;
  onChangeGroupName: (name: string) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const ConceptSelectScreen: React.FC<ConceptSelectScreenProps> = ({
  bias,
  conceptId,
  groupName,
  onSelectConcept,
  onChangeGroupName,
  onConfirm,
  onBack,
}) => {
  const chosen = EP4_CONCEPTS.find((c) => c.id === conceptId) ?? null;

  return (
    <CozyCounterShell
      title="Episode 5 · Pilih Konsep Orisinal"
      subtitle="33 Besar · Tim #1 dapat total 130.000 poin (50.000 #1 + 20.000 lainnya)!"
      coachQuote={
        chosen
          ? `"${chosen.title}" kece! Ayo pilih 2 rekan!`
          : `Cari konsep yang pas dengan ${bias.name}!`
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep4-group-name"
            className="text-xs font-extrabold text-purple-900 whitespace-nowrap"
          >
            Nama Tim:
          </label>
          <input
            id="ep4-group-name"
            type="text"
            maxLength={22}
            value={groupName}
            onChange={(e) => onChangeGroupName(e.target.value)}
            placeholder="Nama tim konsep..."
            className="w-full rounded-xl border-2 border-pink-200 bg-white px-3 py-1.5 text-sm font-bold text-[#24103A] focus:border-pink-500 focus:outline-none sm:w-52"
          />
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={conceptId === null}
          onClick={onConfirm}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          Pilih 2 Rekan Tim
        </button>
      }
    >
      <div className="grid max-h-[54dvh] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
        {EP4_CONCEPTS.map((c) => {
          const isSel = conceptId === c.id;
          const biasFits = c.fit.includes(bias.arch);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectConcept(c.id)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                  : 'border-purple-100 bg-white hover:border-pink-300'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-pink-200 bg-gradient-to-br from-pink-100 to-purple-100 text-pink-600">
                <Disc3 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-extrabold text-[#24103A]">
                    {c.title}
                  </span>
                  {biasFits && (
                    <span className="shrink-0 rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-extrabold text-pink-700">
                      Cocok Bias
                    </span>
                  )}
                </div>
                <div className="truncate text-xs font-semibold text-purple-800/75">
                  {c.concept}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
