import React, { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { RegionCode, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { CozyCounterShell } from './CozyCounterShell';

interface BiasSelectScreenProps {
  trainees: Trainee[];
  biasId: string | null;
  testJumpEp: 1 | 2 | 3 | 4 | 5;
  onSelectBias: (id: string) => void;
  onConfirmBias: () => void;
  onBack?: () => void;
}

export const BiasSelectScreen: React.FC<BiasSelectScreenProps> = ({
  trainees,
  biasId,
  testJumpEp,
  onSelectBias,
  onConfirmBias,
  onBack,
}) => {
  const [region, setRegion] = useState<'ALL' | RegionCode>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trainees.filter((t) => {
      const mCat = region === 'ALL' || t.cat === region;
      const mQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        t.pos.toLowerCase().includes(q);
      return mCat && mQ;
    });
  }, [trainees, region, query]);

  const selectedBias = trainees.find((t) => t.id === biasId) ?? null;

  return (
    <CozyCounterShell
      title="Pilih 1 Bias Utamamu (1-Pick)"
      subtitle={
        testJumpEp === 1
          ? '96 Kontestan K-J-G · Kelas awal masih rahasia!'
          : `Mode Cepat Ep ${testJumpEp} · Pilih Bias Utama`
      }
      coachQuote={
        selectedBias
          ? `${selectedBias.name} siap debut! Kunci pilihanmu!`
          : 'Pilih 1 bintang K-J-G untuk puncak piramida!'
      }
      onBack={onBack}
      bottomLeft={
        selectedBias ? (
          <div className="flex items-center gap-2.5">
            <CharacterPortrait trainee={selectedBias} size="xs" showCrown />
            <div>
              <div className="text-sm font-extrabold text-neutral-100">
                {selectedBias.name} ({selectedBias.country})
              </div>
              <div className="text-xs font-semibold text-pink-400">
                {selectedBias.pos} · {selectedBias.arch}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs font-bold text-neutral-300">
            Belum ada Bias dipilih (0/1)
          </div>
        )
      }
      bottomRight={
        <button
          type="button"
          disabled={!selectedBias}
          onClick={onConfirmBias}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {selectedBias
            ? testJumpEp === 1
              ? 'Kunci Bias & Mulai!'
              : `Kunci Bias (Ep ${testJumpEp})`
            : 'Pilih 1 Bias'}
        </button>
      }
    >
      {/* Filter Row */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="grid grid-cols-4 gap-1 rounded-xl border-2 border-neutral-700 bg-neutral-800 p-1 sm:flex">
          {(
            [
              ['ALL', 'Semua'],
              ['K', 'K-Group'],
              ['J', 'J-Group'],
              ['G', 'G-Group'],
            ] as const
          ).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => setRegion(code)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                region === code
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-500" />
          <label htmlFor="bias-search-input" className="sr-only">
            Cari peserta
          </label>
          <input
            id="bias-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama / negara..."
            className="w-full rounded-xl border-2 border-neutral-700 bg-neutral-900 py-1.5 pl-9 pr-3 text-sm font-semibold text-neutral-100 placeholder-purple-400 focus:border-neutral-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Visual Portrait Card Grid */}
      <div className="grid max-h-[54dvh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
        {filtered.map((t) => {
          const isSel = t.id === biasId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectBias(t.id)}
              className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-transform active:scale-95 ${
                isSel
                  ? 'border-neutral-700 bg-neutral-800 shadow-md ring-2 ring-neutral-700'
                  : 'border-neutral-700 bg-neutral-900 hover:border-neutral-700 hover:bg-neutral-800'
              }`}
            >
              <CharacterPortrait trainee={t} size="md" showCrown={isSel} />
              <div className="mt-2 flex w-full items-center justify-center gap-1">
                <span className="truncate text-xs font-extrabold text-neutral-100 sm:text-sm">
                  {t.name}
                </span>
                {isSel && <Check className="h-3.5 w-3.5 shrink-0 text-pink-400" />}
              </div>
              <div className="mt-0.5 w-full truncate text-[11px] font-semibold text-neutral-300">
                {t.country} · {t.pos}
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
