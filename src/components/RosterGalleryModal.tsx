import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { RegionCode, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { useLanguage } from '../i18n';
import { localizeBio, localizeCountry, localizePos } from '../i18n/gameData';

interface RosterGalleryModalProps {
  open: boolean;
  onClose: () => void;
  trainees: Trainee[];
  gradesRevealed: boolean;
  votesRevealed?: boolean;
  biasId: string | null;
}

export const RosterGalleryModal: React.FC<RosterGalleryModalProps> = ({
  open,
  onClose,
  trainees,
  gradesRevealed,
  votesRevealed = false,
  biasId,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const [region, setRegion] = useState<'ALL' | RegionCode>('ALL');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Trainee | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trainees.filter((t) => {
      const matchReg = region === 'ALL' || t.cat === region;
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        localizeCountry(t.country, lang).toLowerCase().includes(q) ||
        t.pos.toLowerCase().includes(q) ||
        localizePos(t.pos, lang).toLowerCase().includes(q);
      return matchReg && matchQ;
    });
  }, [trainees, region, query, lang]);

  if (!open) return null;

  const activeTrainee = selected ?? filtered[0] ?? trainees[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140826]/80 p-2 backdrop-blur-sm sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={tr('Galeri 96 Peserta', '96-Trainee Gallery', '96명 참가자 갤러리', '96名練習生ギャラリー')}
    >
      <div className="game-panel flex h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl sm:h-[90vh] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-extrabold text-[#24103A] sm:text-2xl">
              {tr('Galeri 96 Peserta', '96-Trainee Gallery', '96명 참가자 갤러리', '96名練習生ギャラリー')}
            </h2>
            <p className="truncate text-xs font-semibold text-pink-700">
              {tr('32 K-Group · 32 J-Group · 32 G-Group', '32 K-Group · 32 J-Group · 32 G-Group', '32 K-그룹 · 32 J-그룹 · 32 G-그룹', '32 K-Group · 32 J-Group · 32 G-Group')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup Galeri 96 Peserta', 'Close 96-Trainee Gallery', '참가자 갤러리 닫기', 'ギャラリーを閉じる')}
            className="game-btn-coral inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          <div
            className={`min-h-0 flex-col border-pink-100 p-3 sm:p-4 lg:col-span-8 lg:flex lg:border-r-2 ${
              mobileDetailOpen ? 'hidden' : 'flex flex-1'
            }`}
          >
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="grid grid-cols-2 gap-1 rounded-xl border-2 border-pink-200 bg-pink-50/70 p-1 sm:flex">
                {(
                  [
                    ['ALL', tr('Semua (96)', 'All (96)', '전체 (96)', 'すべて (96)')],
                    ['K', tr('K-Group (32)', 'K-Group (32)', 'K-그룹 (32)', 'K-Group (32)')],
                    ['J', tr('J-Group (32)', 'J-Group (32)', 'J-그룹 (32)', 'J-Group (32)')],
                    ['G', tr('G-Group (32)', 'G-Group (32)', 'G-그룹 (32)', 'G-Group (32)')],
                  ] as const
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setRegion(code)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                      region === code
                        ? 'bg-pink-600 text-white shadow-sm'
                        : 'text-purple-900 hover:bg-pink-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-500" />
                <label htmlFor="gallery-search" className="sr-only">
                  {tr('Cari peserta', 'Search trainee', '참가자 검색')}
                </label>
                <input
                  id="gallery-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tr('Cari nama / negara...', 'Search name / country...', '이름 / 국가 검색...')}
                  className="w-full rounded-xl border-2 border-pink-200 bg-white py-1.5 pl-9 pr-3 text-sm font-semibold text-[#24103A] placeholder-purple-400 focus:border-pink-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((t) => {
                const isSelected = activeTrainee?.id === t.id;
                const isBias = t.id === biasId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelected(t);
                      setMobileDetailOpen(true);
                    }}
                    className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition-transform active:scale-95 ${
                      isSelected
                        ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-300'
                        : 'border-purple-100 bg-white hover:border-pink-300'
                    } ${t.eliminated ? 'opacity-55' : ''}`}
                  >
                    <CharacterPortrait trainee={t} size="sm" showCrown={isBias} />
                    <div className="mt-1.5 w-full truncate text-xs font-extrabold text-[#24103A]">
                      {t.name}
                    </div>
                    <div className="w-full truncate text-[10px] font-semibold text-purple-800/75">
                      {localizeCountry(t.country, lang)} · {gradesRevealed ? t.grade : '?'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Dossier */}
          <div
            className={`prism-card-bg flex-col justify-between overflow-y-auto p-4 sm:p-5 lg:col-span-4 lg:flex ${
              mobileDetailOpen ? 'flex flex-1' : 'hidden'
            }`}
          >
            {activeTrainee && (
              <div>
                <div className="mb-3 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileDetailOpen(false)}
                    className="game-btn-pearl inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{tr('Daftar 96 Peserta', '96-Trainee List', '96명 목록')}</span>
                  </button>
                </div>

                <div className="flex flex-col items-center text-center">
                  <CharacterPortrait
                    trainee={activeTrainee}
                    size="xl"
                    showCrown={activeTrainee.id === biasId}
                  />
                  <h3 className="mt-3 font-display text-3xl font-extrabold text-[#24103A]">
                    {activeTrainee.name}
                  </h3>
                  <div className="text-xs font-bold text-pink-700">
                    {localizeCountry(activeTrainee.country, lang)} · {tr(`${activeTrainee.age} Thn`, `${activeTrainee.age} yrs`, `${activeTrainee.age}세`)} · {localizePos(activeTrainee.pos, lang)}
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs font-semibold leading-relaxed text-[#24103A]">
                  {localizeBio(activeTrainee, lang)}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border-2 border-pink-200 bg-white p-2.5 text-center">
                    <div className="text-[11px] font-bold text-purple-800/75">{tr('Kelas', 'Grade', '등급')}</div>
                    <div className="font-mono-num text-lg font-extrabold text-[#24103A]">
                      {gradesRevealed ? activeTrainee.grade : '?'}
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-pink-200 bg-white p-2.5 text-center">
                    <div className="text-[11px] font-bold text-purple-800/75">{tr('Vote', 'Votes', '투표수')}</div>
                    <div className="font-mono-num text-lg font-extrabold text-pink-600">
                      {votesRevealed
                        ? activeTrainee.points.toLocaleString(numLocale)
                        : tr('Belum Dibuka', 'Not Revealed', '미공개')}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
