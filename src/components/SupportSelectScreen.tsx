import React, { useMemo, useState } from 'react';
import { Check, Lock, Search } from 'lucide-react';
import { EP4_CONCEPTS, EP5_SONGS } from '../data/episodes';
import { getEp2QuotaStatus } from '../game/engine';
import { GameState, RegionCode, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { CozyCounterShell } from './CozyCounterShell';

interface SupportSelectScreenProps {
  trainees: Trainee[];
  state: GameState;
  onToggleSupport: (id: string) => { warn?: string };
  onConfirmSupport: () => void;
  onBack?: () => void;
}

export const SupportSelectScreen: React.FC<SupportSelectScreenProps> = ({
  trainees,
  state,
  onToggleSupport,
  onConfirmSupport,
  onBack,
}) => {
  const [filterCat, setFilterCat] = useState<'ALL' | RegionCode>('ALL');
  const [filterGrade, setFilterGrade] = useState<'ALL' | 'A' | 'BCD' | 'F'>('ALL');
  const [query, setQuery] = useState('');
  const [warn, setWarn] = useState('');

  const ep = state.episode;
  const qStat = getEp2QuotaStatus(
    trainees,
    state.biasId,
    state.ep1SupportIds,
    state.supportIds
  );

  const conceptObj =
    ep === 4 ? EP4_CONCEPTS.find((c) => c.id === state.ep4ConceptId) : undefined;
  const finalObj =
    ep === 5 ? EP5_SONGS.find((s) => s.id === state.ep5SongId) : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = trainees.filter((t) => {
      if ((ep === 4 || ep === 5) && t.eliminated) return false;
      const mCat = filterCat === 'ALL' || t.cat === filterCat;
      const mGrade =
        filterGrade === 'ALL' ||
        (filterGrade === 'A' && t.grade === 'A') ||
        (filterGrade === 'BCD' && ['B', 'C', 'D'].includes(t.grade)) ||
        (filterGrade === 'F' && t.grade === 'F');
      const mQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        t.grade.toLowerCase() === q;
      return mCat && mGrade && mQ;
    });

    if (ep === 2) {
      list = list.slice().sort((a, b) => {
        const lA = a.id === state.biasId || state.ep1SupportIds.includes(a.id) ? 1 : 0;
        const lB = b.id === state.biasId || state.ep1SupportIds.includes(b.id) ? 1 : 0;
        return lA - lB;
      });
    } else if (ep === 4 && conceptObj) {
      list = list.slice().sort((a, b) => {
        if (a.id === state.biasId) return 1;
        if (b.id === state.biasId) return -1;
        return (
          (conceptObj.fit.includes(a.arch) ? 0 : 1) -
          (conceptObj.fit.includes(b.arch) ? 0 : 1)
        );
      });
    } else if (ep === 5) {
      list = list.slice().sort((a, b) => {
        if (a.id === state.biasId) return 1;
        if (b.id === state.biasId) return -1;
        return 0;
      });
    }
    return list;
  }, [trainees, ep, filterCat, filterGrade, query, state.biasId, state.ep1SupportIds, conceptObj]);

  const maxCount =
    ep === 2 ? qStat.totalReq : ep === 4 ? 2 : ep === 5 ? 3 : 5;
  const count = state.supportIds.length;
  const isReady =
    ep === 1
      ? count >= 4
      : ep === 2
        ? qStat.ok
        : ep === 4
          ? count === 2
          : count === 3;

  const headerTitle =
    ep === 1
      ? 'Rekrut Tim Theme Song'
      : ep === 2
        ? 'Rekrut 5 Support (Kuota Kelas)'
        : ep === 4
          ? 'Pilih 2 Rekan Konsep'
          : 'Pilih 3 Rekan Final';

  const subtitle =
    ep === 1
      ? 'Pilih 4–5 Support pendamping Bias.'
      : ep === 2
        ? `Wajib: A (${qStat.aCount}/${qStat.reqA}) · BCD (${qStat.bcdCount}/${qStat.reqBCD}) · F (${qStat.fCount}/${qStat.reqF})`
        : ep === 4
          ? `Konsep "${conceptObj?.title}" · +3 rekan diacak sistem.`
          : `Lagu "${finalObj?.title}" · 7 finalis lain otomatis bergabung.`;

  const ctaLabel =
    ep === 1
      ? 'Masuk Theme Song'
      : ep === 2
        ? 'Pilih Lagu Duel'
        : ep === 4
          ? 'Lihat Tim Konsep'
          : 'Lihat Formasi 11 vs 11 Final';

  return (
    <CozyCounterShell
      title={headerTitle}
      subtitle={subtitle}
      coachQuote={
        warn
          ? warn
          : isReady
            ? 'Formasi tim mantap! Ayo lanjut!'
            : `Pilih ${maxCount - count} rekan lagi ya!`
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-neutral-100">
          <span className="font-mono-num">
            Terpilih: {count} / {maxCount}
          </span>
          {warn && <span className="text-pink-400">· {warn}</span>}
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={!isReady}
          onClick={onConfirmSupport}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {ctaLabel}
        </button>
      }
    >
      {/* Compact Filters */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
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
              onClick={() => {
                setFilterCat(code);
                setFilterGrade('ALL');
              }}
              className={`rounded-lg px-2 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                filterCat === code && filterGrade === 'ALL'
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-xl border-2 border-neutral-700 bg-neutral-800 p-1 overflow-x-auto no-scrollbar">
          {[...(ep >= 2 ? [['A', 'A'] as const] : []), ['BCD', 'B/C/D'] as const, ['F', 'F'] as const].map(
            ([gCode, gLabel]) => (
              <button
                key={gCode}
                type="button"
                onClick={() => {
                  setFilterGrade(filterGrade === gCode ? 'ALL' : gCode);
                  setFilterCat('ALL');
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                  filterGrade === gCode
                    ? 'bg-pink-600 text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                Kelas {gLabel}
              </button>
            )
          )}
        </div>

        <div className="relative min-w-[140px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-500" />
          <label htmlFor="support-search-input" className="sr-only">
            Cari peserta support
          </label>
          <input
            id="support-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama..."
            className="w-full rounded-xl border-2 border-neutral-700 bg-neutral-900 py-1.5 pl-9 pr-3 text-sm font-semibold text-neutral-100 placeholder-purple-400 focus:border-neutral-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Visual Card Grid */}
      <div className="grid max-h-[50dvh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
        {filtered.map((t) => {
          const isBias = t.id === state.biasId;
          const lockedEp1 = ep === 2 && state.ep1SupportIds.includes(t.id);
          const isSel = state.supportIds.includes(t.id);
          const disabled = isBias || lockedEp1;
          const fitMatch =
            (ep === 4 && conceptObj?.fit.includes(t.arch)) ||
            (ep === 5 && finalObj?.fit.includes(t.arch));

          return (
            <button
              key={t.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                const res = onToggleSupport(t.id);
                setWarn(res.warn ?? '');
              }}
              className={`relative flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition-transform active:scale-95 ${
                isBias
                  ? 'cursor-not-allowed border-amber-300 bg-amber-50/80 opacity-85'
                  : lockedEp1
                    ? 'cursor-not-allowed border-neutral-700 bg-neutral-800 opacity-55'
                    : isSel
                      ? 'border-neutral-700 bg-neutral-800 shadow-md ring-2 ring-neutral-700'
                      : 'border-neutral-700 bg-neutral-900 hover:border-neutral-700'
              }`}
            >
              <span className="absolute right-2 top-2 rounded-md border border-neutral-700 bg-neutral-800 px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-pink-400">
                {t.grade}
              </span>
              <CharacterPortrait trainee={t} size="md" showCrown={isBias} />
              <div className="mt-1.5 flex w-full items-center justify-center gap-1">
                <span className="truncate text-xs font-extrabold text-neutral-100 sm:text-sm">
                  {t.name}
                </span>
                {isSel && <Check className="h-3.5 w-3.5 shrink-0 text-pink-400" />}
                {lockedEp1 && <Lock className="h-3 w-3 shrink-0 text-purple-400" />}
              </div>
              <div className="w-full truncate text-[11px] font-semibold text-neutral-300">
                {t.country} · {t.pos}
              </div>
              {fitMatch && !disabled && (
                <div className="mt-0.5 text-[10px] font-extrabold text-pink-400">
                  Cocok Konsep
                </div>
              )}
              {isBias && (
                <div className="mt-0.5 text-[10px] font-extrabold text-amber-700">
                  Bias Utama
                </div>
              )}
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
