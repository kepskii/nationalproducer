import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Globe2, Search, Sparkles } from 'lucide-react';
import { RegionCode, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { CozyCounterShell } from './CozyCounterShell';

interface BiasSelectScreenProps {
  trainees: Trainee[];
  selectedRegion: RegionCode | null;
  biasId: string | null;
  onSelectRegion: (region: RegionCode | null) => void;
  onSelectBias: (id: string) => void;
  onConfirmBias: () => void;
  onBack?: () => void;
}

const REGION_META: {
  code: RegionCode;
  title: string;
  badge: string;
  desc: string;
  accent: string;
  samples: string[];
}[] = [
  {
    code: 'K',
    title: 'Korea (K-Group)',
    badge: '32 KONTESTAN',
    desc: 'Vokal solid, rap tajam, & sinkronisasi dance standar K-Pop.',
    accent: 'from-blue-600 to-indigo-700',
    samples: ['K01', 'K02', 'K03', 'K04'],
  },
  {
    code: 'J',
    title: 'Jepang (J-Group)',
    badge: '32 KONTESTAN',
    desc: 'Pesona panggung ikonik, ekspresi menawan, & mental idol klasik.',
    accent: 'from-pink-600 to-rose-600',
    samples: ['J01', 'J02', 'J03', 'J04'],
  },
  {
    code: 'G',
    title: 'Global (G-Group)',
    badge: '32 KONTESTAN',
    desc: 'Talenta multinasional (Indonesia, Thailand, Filipina, USA, Eropa).',
    accent: 'from-emerald-600 to-teal-700',
    samples: ['G01', 'G02', 'G03', 'G09'],
  },
];

export const BiasSelectScreen: React.FC<BiasSelectScreenProps> = ({
  trainees,
  selectedRegion,
  biasId,
  onSelectRegion,
  onSelectBias,
  onConfirmBias,
  onBack,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!selectedRegion) return [];
    const q = query.trim().toLowerCase();
    return trainees.filter((t) => {
      if (t.cat !== selectedRegion) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        t.pos.toLowerCase().includes(q)
      );
    });
  }, [trainees, selectedRegion, query]);

  const selectedBias = trainees.find((t) => t.id === biasId && t.cat === selectedRegion) ?? null;
  const activeRegionMeta = REGION_META.find((r) => r.code === selectedRegion) ?? null;

  if (!selectedRegion || !activeRegionMeta) {
    return (
      <CozyCounterShell
      actionsAt="bottom"
        title="Episode 1 · Pilih Grup Dukungan"
        subtitle="Pilih grup yang ingin kamu dukung: Korea (K), Jepang (J), atau Global (G)."
        coachQuote="Belum ada voting maupun peringkat! Tentukan grup pilihanmu dulu sebelum audisi."
        onBack={onBack}
        bottomLeft={
          <div className="flex items-center gap-2 text-xs font-extrabold text-purple-900/80">
            <Globe2 className="h-4 w-4 text-pink-600" />
            <span>Tahap 1/2 · Pilih Grup Audisi</span>
          </div>
        }
        bottomRight={
          <div className="text-xs font-extrabold text-pink-700">
            Ketuk salah satu kartu grup di atas
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {REGION_META.map((grp) => {
            const sampleTrainees = grp.samples
              .map((id) => trainees.find((t) => t.id === id))
              .filter((t): t is Trainee => Boolean(t));

            return (
              <button
                key={grp.code}
                type="button"
                onClick={() => {
                  setQuery('');
                  onSelectRegion(grp.code);
                }}
                className="group flex flex-col justify-between rounded-2xl border-2 border-purple-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-pink-500 hover:shadow-lg active:scale-95"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-lg bg-gradient-to-r ${grp.accent} px-2.5 py-1 font-mono-num text-[11px] font-extrabold text-white shadow-sm`}
                    >
                      {grp.code}-GROUP
                    </span>
                    <span className="font-mono-num text-[11px] font-extrabold text-purple-700">
                      {grp.badge}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-extrabold text-[#24103A] group-hover:text-pink-700">
                    {grp.title}
                  </h2>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-purple-900/75">
                    {grp.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-purple-100 pt-3">
                  <div className="flex -space-x-2">
                    {sampleTrainees.map((st) => (
                      <div key={st.id} className="rounded-full ring-2 ring-white">
                        <CharacterPortrait trainee={st} size="xs" />
                      </div>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-pink-600">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Pilih Grup →</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </CozyCounterShell>
    );
  }

  return (
    <CozyCounterShell
      title={`Pilih 1 Bias · ${activeRegionMeta.title}`}
      subtitle="Tahap Audisi Awal · Belum ada rank & vote. Bias akan mendapat 3–4 anggota random."
      coachQuote={
        selectedBias
          ? `${selectedBias.name} siap audisi! Kunci pilihanmu untuk mengacak anggota tim audisi.`
          : `Pilih 1 Bias andalanmu dari ${activeRegionMeta.title}!`
      }
      onBack={() => onSelectRegion(null)}
      bottomLeft={
        selectedBias ? (
          <div className="flex items-center gap-2.5">
            <CharacterPortrait trainee={selectedBias} size="xs" showCrown />
            <div>
              <div className="text-sm font-extrabold text-[#24103A]">
                {selectedBias.name} ({selectedBias.country})
              </div>
              <div className="text-xs font-semibold text-pink-700">
                {selectedBias.pos} · {selectedBias.arch}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs font-bold text-purple-900/70">
            Belum ada Bias dipilih di {activeRegionMeta.code}-Group (0/1)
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
          {selectedBias ? 'Kunci Bias & Mulai Audisi!' : 'Pilih 1 Bias'}
        </button>
      }
    >
      {/* Switch Group + Search Row */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onSelectRegion(null)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-extrabold text-purple-900 hover:bg-purple-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Ganti Grup ({activeRegionMeta.code})</span>
        </button>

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
            placeholder={`Cari nama / posisi di ${activeRegionMeta.title}...`}
            className="w-full rounded-xl border-2 border-pink-200 bg-white py-1.5 pl-9 pr-3 text-sm font-semibold text-[#24103A] placeholder-purple-400 focus:border-pink-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Visual Portrait Card Grid (Selected Group Only, No Rank / No Vote / No Class Yet) */}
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
                  ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                  : 'border-purple-100 bg-white hover:border-pink-300 hover:bg-pink-50/40'
              }`}
            >
              <CharacterPortrait trainee={t} size="md" showCrown={isSel} />
              <div className="mt-2 flex w-full items-center justify-center gap-1">
                <span className="truncate text-xs font-extrabold text-[#24103A] sm:text-sm">
                  {t.name}
                </span>
                {isSel && <Check className="h-3.5 w-3.5 shrink-0 text-pink-600" />}
              </div>
              <div className="mt-0.5 w-full truncate text-[11px] font-semibold text-purple-800/75">
                {t.country} · {t.pos}
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
