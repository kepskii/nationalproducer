import React, { useMemo, useState } from 'react';
import { Check, Lock, Search } from 'lucide-react';
import { EP4_CONCEPTS, EP5_SONGS } from '../data/episodes';
import { getEp2QuotaStatus } from '../game/engine';
import { useLanguage } from '../i18n';
import { localizeCountry, localizeEp4Concept, localizeEp5Song, localizePos } from '../i18n/gameData';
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
  const { lang, tr } = useLanguage();
  const [filterCat, setFilterCat] = useState<'ALL' | RegionCode>('ALL');
  const [filterGrade, setFilterGrade] = useState<'ALL' | 'A' | 'BCD' | 'F'>('ALL');
  const [query, setQuery] = useState('');
  const [warn, setWarn] = useState('');

  const ep = state.episode;
  const qStat = getEp2QuotaStatus(
    trainees,
    state.biasId,
    state.ep1AuditionIds,
    state.supportIds
  );

  const rawConceptObj =
    ep === 5 ? EP4_CONCEPTS.find((c) => c.id === state.ep4ConceptId) : undefined;
  const conceptObj = rawConceptObj ? localizeEp4Concept(rawConceptObj, lang) : undefined;
  const rawFinalObj =
    ep === 7 ? EP5_SONGS.find((s) => s.id === state.ep5SongId) : undefined;
  const finalObj = rawFinalObj ? localizeEp5Song(rawFinalObj, lang) : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = trainees.filter((t) => {
      if ((ep === 5 || ep === 7) && t.eliminated) return false;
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
        localizeCountry(t.country, lang).toLowerCase().includes(q) ||
        t.grade.toLowerCase() === q;
      return mCat && mGrade && mQ;
    });

    if (ep === 3) {
      list = list.slice().sort((a, b) => {
        const lA = a.id === state.biasId || state.ep1AuditionIds.includes(a.id) ? 1 : 0;
        const lB = b.id === state.biasId || state.ep1AuditionIds.includes(b.id) ? 1 : 0;
        return lA - lB;
      });
    } else if (ep === 5 && conceptObj) {
      list = list.slice().sort((a, b) => {
        if (a.id === state.biasId) return 1;
        if (b.id === state.biasId) return -1;
        return (
          (conceptObj.fit.includes(a.arch) ? 0 : 1) -
          (conceptObj.fit.includes(b.arch) ? 0 : 1)
        );
      });
    } else if (ep === 7) {
      list = list.slice().sort((a, b) => {
        if (a.id === state.biasId) return 1;
        if (b.id === state.biasId) return -1;
        return 0;
      });
    }
    return list;
  }, [trainees, ep, filterCat, filterGrade, query, state.biasId, state.ep1AuditionIds, conceptObj, lang]);

  const maxCount = ep === 3 ? qStat.totalReq : ep === 5 ? 2 : 3;
  const count = state.supportIds.length;
  const isReady =
    ep === 3 ? qStat.ok : ep === 5 ? count === 2 : count === 3;

  const headerTitle =
    ep === 3
      ? tr('Episode 3 · Rekrut 5 Support Group Battle', 'Episode 3 · Recruit 5 Battle Teammates', '3화 · 그룹 배틀 서포트 5명 영입')
      : ep === 5
        ? tr('Episode 5 · Pilih 2 Rekan Konsep', 'Episode 5 · Pick 2 Concept Teammates', '5화 · 콘셉트 팀원 2명 선택')
        : tr('Episode 7 · Pilih 3 Rekan Final', 'Episode 7 · Pick 3 Final Teammates', '7화 · 파이널 팀원 3명 선택');

  const lowNote = qStat.lowBias
    ? tr(
        ' · Biasmu kelas C–F: pilih rekan C–F saja. Rekan kelas A & B diundi sistem.',
        ' · Your bias is Class C–F: pick C–F teammates only. Class A & B teammates are drawn by the system.',
        ' · 최애가 C–F 클래스: C–F 팀원만 선택 가능. A·B 클래스 팀원은 시스템이 추첨합니다.'
      )
    : '';
  const subtitle =
    (ep === 3 && qStat.lowBias
      ? tr(
          `Pilih 3 rekan kelas C–F (${qStat.bcdCount}/${qStat.reqBCD}) · +1 rekan A & +1 rekan B diundi sistem`,
          `Pick 3 Class C–F teammates (${qStat.bcdCount}/${qStat.reqBCD}) · +1 Class A & +1 Class B drawn by the system`,
          `C–F 클래스 팀원 3명 선택 (${qStat.bcdCount}/${qStat.reqBCD}) · A·B 클래스 각 1명은 시스템 추첨`
        )
      : '') ||
    (ep === 3
      ? tr(
          `Wajib kuota kelas: A (${qStat.aCount}/${qStat.reqA}) · BCD (${qStat.bcdCount}/${qStat.reqBCD}) · F (${qStat.fCount}/${qStat.reqF})`,
          `Required class quota: A (${qStat.aCount}/${qStat.reqA}) · BCD (${qStat.bcdCount}/${qStat.reqBCD}) · F (${qStat.fCount}/${qStat.reqF})`,
          `필수 등급 정원: A (${qStat.aCount}/${qStat.reqA}) · BCD (${qStat.bcdCount}/${qStat.reqBCD}) · F (${qStat.fCount}/${qStat.reqF})`
        )
      : ep === 5
        ? tr(
            `Konsep "${conceptObj?.title}" · +2 rekan diacak sistem (Tim 5 orang).`,
            `Concept "${conceptObj?.title}" · +2 teammates auto-drawn (5-member team).`,
            `콘셉트 "${conceptObj?.title}" · +2명은 시스템 랜덤 배정 (5인조 팀).`
          )
        : tr(
            `Lagu "${finalObj?.title}" · 4 finalis lain otomatis bergabung.`,
            `Song "${finalObj?.title}" · 4 other finalists will join automatically.`,
            `곡 "${finalObj?.title}" · 나머지 파이널리스트 4명은 자동 합류합니다.`
          )) + (ep !== 3 ? lowNote : '');

  const ctaLabel =
    ep === 3
      ? tr('Pilih Lagu Duel', 'Choose Battle Song', '배틀 곡 선택')
      : ep === 5
        ? tr('Lihat Tim Konsep', 'View Concept Team', '콘셉트 팀 확인')
        : tr('Lihat Formasi 3 Tim Final', 'View 3 Final Teams', '파이널 3팀 편성 보기');

  return (
    <CozyCounterShell
      title={headerTitle}
      subtitle={subtitle}
      coachQuote={
        warn
          ? warn
          : isReady
            ? tr('Formasi tim mantap! Ayo lanjut!', 'Great team lineup! Let’s keep going!', '완벽한 팀 조합이에요! 다음으로 가죠!')
            : tr(
                `Pilih ${maxCount - count} rekan lagi ya!`,
                `Pick ${maxCount - count} more teammates!`,
                `팀원을 ${maxCount - count}명 더 선택해 주세요!`
              )
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#24103A]">
          <span className="font-mono-num">
            {tr(`Terpilih: ${count} / ${maxCount}`, `Selected: ${count} / ${maxCount}`, `선택됨: ${count} / ${maxCount}`)}
          </span>
          {warn && <span className="text-rose-600">· {warn}</span>}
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
        <div className="grid grid-cols-4 gap-1 rounded-xl border-2 border-pink-200 bg-pink-50/70 p-1 sm:flex">
          {(
            [
              ['ALL', tr('Semua', 'All', '전체')],
              ['K', tr('K-Group', 'K-Group', 'K-그룹')],
              ['J', tr('J-Group', 'J-Group', 'J-그룹')],
              ['G', tr('G-Group', 'G-Group', 'G-그룹')],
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
                  : 'text-purple-900 hover:bg-pink-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-xl border-2 border-purple-200 bg-purple-50/70 p-1 overflow-x-auto no-scrollbar">
          {([['A', 'A'] as const, ['BCD', 'B/C/D'] as const, ['F', 'F'] as const]).map(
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
                    : 'text-purple-900 hover:bg-purple-100'
                }`}
              >
                {tr(`Kelas ${gLabel}`, `Class ${gLabel}`, `${gLabel}클래스`)}
              </button>
            )
          )}
        </div>

        <div className="relative min-w-[140px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-500" />
          <label htmlFor="support-search-input" className="sr-only">
            {tr('Cari peserta support', 'Search support teammates', '서포트 연습생 검색')}
          </label>
          <input
            id="support-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('Cari nama...', 'Search name...', '이름 검색...')}
            className="w-full rounded-xl border-2 border-pink-200 bg-white py-1.5 pl-9 pr-3 text-sm font-semibold text-[#24103A] placeholder-purple-400 focus:border-pink-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Visual Card Grid */}
      <div className="grid max-h-[50dvh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
        {filtered.map((t) => {
          const isBias = t.id === state.biasId;
          const lockedEp1 = ep === 3 && state.ep1AuditionIds.includes(t.id);
          const isSel = state.supportIds.includes(t.id);
          const disabled = isBias || lockedEp1;
          const fitMatch =
            (ep === 5 && conceptObj?.fit.includes(t.arch)) ||
            (ep === 7 && finalObj?.fit.includes(t.arch));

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
                    ? 'cursor-not-allowed border-purple-100 bg-purple-50/50 opacity-55'
                    : isSel
                      ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                      : 'border-purple-100 bg-white hover:border-pink-300'
              }`}
            >
              <span className="absolute right-2 top-2 rounded-md border border-pink-200 bg-pink-50 px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-pink-700">
                {t.grade}
              </span>
              <CharacterPortrait trainee={t} size="md" showCrown={isBias} />
              <div className="mt-1.5 flex w-full items-center justify-center gap-1">
                <span className="truncate text-xs font-extrabold text-[#24103A] sm:text-sm">
                  {t.name}
                </span>
                {isSel && <Check className="h-3.5 w-3.5 shrink-0 text-pink-600" />}
                {lockedEp1 && <Lock className="h-3 w-3 shrink-0 text-purple-400" />}
              </div>
              <div className="w-full truncate text-[11px] font-semibold text-purple-800/75">
                {localizeCountry(t.country, lang)} · {localizePos(t.pos, lang)}
              </div>
              {fitMatch && !disabled && (
                <div className="mt-0.5 text-[10px] font-extrabold text-pink-600">
                  {tr('Cocok Konsep', 'Concept Match', '콘셉트 찰떡')}
                </div>
              )}
              {isBias && (
                <div className="mt-0.5 text-[10px] font-extrabold text-amber-700">
                  {tr('Bias Utama', 'Main Bias', '내 최애')}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
