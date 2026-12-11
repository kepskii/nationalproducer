import React from 'react';
import { ArrowDown, ArrowUp, Crown } from 'lucide-react';
import { buildPyramidTiers, buildSparklineCoordinates } from '../game/ranking';
import { useLanguage } from '../i18n';
import { localizeCountry, localizeLastEvent, localizePos } from '../i18n/gameData';
import { Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';

interface Top11PyramidStageProps {
  trainees: Trainee[];
  biasId: string | null;
  title?: string;
}

export const Top11PyramidStage: React.FC<Top11PyramidStageProps> = ({
  trainees,
  biasId,
  title = 'TOP 11 DEBUT PYRAMID',
}) => {
  const { lang } = useLanguage();
  const { peak, row2, row3 } = buildPyramidTiers(trainees);

  const groupLabel = (cat: string, country: string) => {
    if (lang === 'ko') {
      if (cat === 'K') return 'K-그룹';
      if (cat === 'J') return 'J-그룹';
      if (cat === 'G') return 'G-그룹';
      return localizeCountry(country, lang);
    }
    if (cat === 'K') return 'K-GROUP';
    if (cat === 'J') return 'J-GROUP';
    if (cat === 'G') return 'G-GROUP';
    return localizeCountry(country, lang);
  };

  const renderPyramidCard = (
    entry: { trainee: Trainee; rank: number },
    tier: 1 | 2 | 3
  ) => {
    const isBias = entry.trainee.id === biasId;
    const isPeak = tier === 1;

    return (
      <div
        key={entry.trainee.id}
        className={`relative flex flex-col items-center rounded-xl border bg-gradient-to-b px-1 py-1.5 text-center shadow-md transition-transform hover:-translate-y-0.5 sm:rounded-2xl sm:px-2.5 sm:py-2 ${
          isPeak
            ? 'w-[126px] border-pink-400 from-white via-pink-50 to-fuchsia-100 ring-2 ring-amber-300/80 sm:w-[156px]'
            : tier === 2
              ? 'w-full border-pink-300/90 from-white to-pink-50/95'
              : 'w-full border-purple-200 from-white to-purple-50/90'
        } ${isBias ? 'ring-2 ring-[#9616c3] shadow-pink-500/25' : ''}`}
      >
        <div
          className={`flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono-num text-[9px] font-extrabold leading-none text-white shadow-sm sm:px-2 sm:text-[11px] ${
            isPeak
              ? 'bg-gradient-to-r from-amber-400 via-pink-500 to-fuchsia-600'
              : tier === 2
                ? 'bg-gradient-to-r from-pink-500 to-rose-500'
                : 'bg-gradient-to-r from-purple-500 to-pink-500'
          }`}
        >
          {isPeak && <Crown className="mr-0.5 h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />}
          <span>#{entry.rank}</span>
        </div>

        <div className="mt-1 sm:mt-1.5">
          <div className={tier === 3 ? 'scale-90 sm:scale-100' : ''}>
            <CharacterPortrait
              trainee={entry.trainee}
              size={isPeak ? 'md' : tier === 2 ? 'sm' : 'xs'}
              showCrown={isBias}
            />
          </div>
        </div>

        <div
          className={`mt-1 w-full truncate font-extrabold leading-tight text-[#24103A] ${
            isPeak
              ? 'text-xs sm:text-sm'
              : tier === 2
                ? 'text-[10px] sm:text-xs'
                : 'text-[9px] sm:text-[11px]'
          }`}
        >
          {entry.trainee.name}
        </div>
        <div className="hidden w-full truncate text-[9px] font-bold uppercase tracking-wider text-pink-700/80 sm:block">
          {groupLabel(entry.trainee.cat, entry.trainee.country)}
        </div>
      </div>
    );
  };

  return (
    <div className="pyramid-prism-bg relative overflow-hidden rounded-2xl border-2 border-pink-200 px-2 py-4 shadow-inner sm:rounded-3xl sm:px-6 sm:py-5">
      <svg
        viewBox="0 0 900 440"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pyrTriangleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a217d3" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#9127b7" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0.84" />
          </linearGradient>
          <pattern id="tinyPrisms" width="32" height="28" patternUnits="userSpaceOnUse">
            <polygon points="16,4 21,13 11,13" fill="#FFFFFF" opacity="0.22" />
          </pattern>
        </defs>
        <polygon points="450,4 894,434 6,434" fill="url(#pyrTriangleGrad)" />
        <polygon points="450,4 894,434 6,434" fill="url(#tinyPrisms)" />
        <polygon
          points="450,4 894,434 6,434"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="5"
          opacity="0.88"
        />
        <line x1="255" y1="190" x2="645" y2="190" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.35" />
        <line x1="128" y1="316" x2="772" y2="316" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.35" />
      </svg>

      <div className="relative z-10 mb-2.5 flex items-center justify-center">
        <span className="rounded-full border border-pink-300 bg-white/95 px-3 py-0.5 font-display text-[11px] font-extrabold tracking-widest text-pink-700 shadow-sm sm:text-xs">
          {title}
        </span>
      </div>

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-2 sm:gap-3">
        {peak && <div className="flex justify-center">{renderPyramidCard(peak, 1)}</div>}

        <div className="grid w-full max-w-[490px] grid-cols-4 gap-1.5 sm:gap-2.5">
          {row2.map((entry) => renderPyramidCard(entry, 2))}
        </div>

        <div className="grid w-full max-w-[740px] grid-cols-6 gap-1 sm:gap-2">
          {row3.map((entry) => renderPyramidCard(entry, 3))}
        </div>
      </div>
    </div>
  );
};

interface ProduceBroadcastCardProps {
  trainee: Trainee;
  rank: number;
  episode: number;
  isBias: boolean;
  isSupport: boolean;
  cutoff: number;
}

export const ProduceBroadcastCard: React.FC<ProduceBroadcastCardProps> = ({
  trainee,
  rank,
  episode,
  isBias,
  isSupport,
  cutoff,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const delta =
    episode >= 4 && trainee.prevRank && !trainee.eliminated
      ? trainee.prevRank - rank
      : 0;
  const sparkline = buildSparklineCoordinates(trainee, rank, episode);
  const isDebutZone = rank <= 11 && !trainee.eliminated;
  const isSafe = rank <= cutoff && !trainee.eliminated;

  const groupTag =
    lang === 'ko'
      ? trainee.cat === 'K'
        ? 'K-그룹'
        : trainee.cat === 'J'
          ? 'J-그룹'
          : trainee.cat === 'G'
            ? 'G-그룹'
            : localizeCountry(trainee.country, lang)
      : trainee.cat === 'K'
        ? 'K-GROUP'
        : trainee.cat === 'J'
          ? 'J-GROUP'
          : trainee.cat === 'G'
            ? 'G-GROUP'
            : localizeCountry(trainee.country, lang);

  return (
    <div
      className={`prism-card-bg relative overflow-hidden rounded-2xl border-2 shadow-sm transition-transform hover:-translate-y-0.5 ${
        isBias
          ? 'border-[#9616c3] ring-2 ring-pink-300'
          : isSupport
            ? 'border-purple-400'
            : trainee.eliminated
              ? 'border-slate-300 opacity-65 grayscale-[25%]'
              : 'border-pink-200'
      }`}
    >
      <div className="relative flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5 sm:px-4">
        <svg
          viewBox="0 0 320 90"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          aria-hidden="true"
        >
          <polygon points="0,0 130,0 75,90 0,90" fill="#e0b0f1" opacity="0.35" />
          <polygon points="210,0 320,0 320,90 250,90" fill="#DDD6FE" opacity="0.4" />
          <polygon points="155,14 162,22 155,30 148,22" fill="#FFFFFF" opacity="0.85" />
          <polygon points="245,26 250,32 245,38 240,32" fill="#FFFFFF" opacity="0.75" />
        </svg>

        <div className="relative z-10 flex shrink-0 flex-col items-center">
          <div className="relative flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14">
            <div
              className={`absolute inset-0 m-auto h-9 w-9 rotate-45 rounded-[7px] border-2 border-white shadow-md sm:h-10 sm:w-10 ${
                trainee.eliminated
                  ? 'bg-gradient-to-br from-slate-400 to-slate-600'
                  : 'produce-diamond-bg'
              }`}
            />
            <div className="relative z-10 flex flex-col items-center leading-none text-white drop-shadow-sm">
              {rank === 1 && (
                <Crown className="mb-0.5 h-2.5 w-2.5 fill-amber-200 text-amber-100" />
              )}
              <span className="font-display text-sm font-black tracking-tight sm:text-base">
                #{rank}
              </span>
            </div>
          </div>

          <div className="mt-1 rounded-full bg-white/95 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-pink-700 shadow-sm ring-1 ring-pink-200">
            {trainee.points.toLocaleString(numLocale)} pts
          </div>
        </div>

        {/* Detail Vote & Bonus Breakdown */}
        <div className="relative z-10 min-w-0 flex-1 px-1 text-[10px] font-bold text-purple-950/85">
          {(trainee.studioVotes !== undefined || trainee.onlineVotes !== undefined) && (
            <div className="flex flex-col gap-0.5 rounded-xl bg-white/80 px-2 py-1 font-mono-num">
              <div className="flex justify-between gap-1">
                <span>{tr('Studio:', 'Studio:', '현장:')}</span>
                <span>{(trainee.studioVotes ?? 0).toLocaleString(numLocale)}</span>
              </div>
              <div className="flex justify-between gap-1">
                <span>{tr('Online:', 'Online:', '온라인:')}</span>
                <span>{(trainee.onlineVotes ?? 0).toLocaleString(numLocale)}</span>
              </div>
              {(trainee.bonusPoints ?? 0) > 0 && (
                <div className="flex justify-between gap-1 text-pink-700">
                  <span>{tr('Bonus:', 'Bonus:', '보너스:')}</span>
                  <span>+{(trainee.bonusPoints ?? 0).toLocaleString(numLocale)}</span>
                </div>
              )}
              {(trainee.prevBonusPoints ?? 0) > 0 && (
                <div className="flex justify-between gap-1 text-purple-700">
                  <span>{tr('Bonus Sblm:', 'Prev Bonus:', '이전 보너스:')}</span>
                  <span>+{(trainee.prevBonusPoints ?? 0).toLocaleString(numLocale)}</span>
                </div>
              )}
            </div>
          )}
          {trainee.lastEvent && (
            <div className="mt-1 truncate rounded bg-pink-600/90 px-1.5 py-0.5 text-center text-[9px] font-extrabold text-white">
              {localizeLastEvent(trainee.lastEvent, lang)}
            </div>
          )}
        </div>

        <div className="relative z-10 flex shrink-0 items-end gap-1.5">
          {delta !== 0 && (
            <span
              className={`mb-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold ${
                delta > 0
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-700'
              }`}
            >
              {delta > 0 ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" />}
              {Math.abs(delta)}
            </span>
          )}
          <CharacterPortrait trainee={trainee} size="md" showCrown={isBias} />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-2 border-t-2 border-pink-200 bg-white/95 px-3 py-2 sm:px-4">
        <div className="flex shrink-0 items-center gap-2">
          <svg
            viewBox="0 0 58 18"
            className="h-5 w-14 rounded bg-pink-50/90 px-0.5 ring-1 ring-pink-200/80"
            aria-hidden="true"
          >
            <polyline
              fill="none"
              stroke={trainee.eliminated ? '#94A3B8' : '#9127b7'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={sparkline}
            />
          </svg>
          <span
            className={`rounded px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold ${
              isDebutZone
                ? 'bg-pink-600 text-white'
                : trainee.eliminated
                  ? 'bg-slate-200 text-slate-600'
                  : isSafe
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-rose-100 text-rose-700'
            }`}
          >
            {trainee.eliminated
              ? tr('GUGUR', 'ELIM', '탈락')
              : isDebutZone
                ? 'TOP 11'
                : tr(`KLS ${trainee.grade}`, `GRD ${trainee.grade}`, `${trainee.grade}반`)}
          </span>
        </div>

        <div className="min-w-0 text-right">
          <div className="truncate text-[10px] font-extrabold uppercase tracking-wider text-pink-600">
            {groupTag} · {localizePos(trainee.pos, lang)}
          </div>
          <div className="flex items-center justify-end gap-1">
            {isBias && (
              <span className="rounded bg-amber-100 px-1 text-[9px] font-extrabold text-amber-800">
                {tr('BIAS', 'BIAS', '최애')}
              </span>
            )}
            <span className="truncate font-display text-sm font-extrabold text-[#24103A] sm:text-base">
              {trainee.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
