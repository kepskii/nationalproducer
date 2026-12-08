import React from 'react';
import { ArrowDown, ArrowUp, Crown } from 'lucide-react';
import { buildPyramidTiers, buildSparklineCoordinates } from '../game/ranking';
import { Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';

const GROUP_LABEL: Record<string, string> = {
  K: 'K-GROUP',
  J: 'J-GROUP',
  G: 'G-GROUP',
};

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
  const { peak, row2, row3 } = buildPyramidTiers(trainees);

  const renderPyramidCard = (
    entry: { trainee: Trainee; rank: number },
    tier: 1 | 2 | 3
  ) => {
    const isBias = entry.trainee.id === biasId;
    const isPeak = tier === 1;

    return (
      <div
        key={entry.trainee.id}
        className={`relative flex flex-col items-center rounded-xl border bg-neutral-900 px-1 py-1.5 text-center shadow-md transition-transform hover:-translate-y-0.5 sm:rounded-2xl sm:px-2.5 sm:py-2 ${
          isPeak
            ? 'w-[126px] border-neutral-700 from-white via-pink-50 to-fuchsia-100 ring-2 ring-amber-300/80 sm:w-[156px]'
            : tier === 2
              ? 'w-full border-neutral-700 from-white to-pink-50/95'
              : 'w-full border-neutral-700 from-white to-purple-50/90'
        } ${isBias ? 'ring-2 ring-[#FF2E8B] shadow-black/0' : ''}`}
      >
        {/* Rank Diamond / Number Tag */}
        <div
          className={`flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono-num text-[9px] font-extrabold leading-none text-white shadow-sm sm:px-2 sm:text-[11px] ${
            isPeak
              ? 'bg-pink-600   '
              : tier === 2
                ? 'bg-pink-600  '
                : 'bg-neutral-900  '
          }`}
        >
          {isPeak && <Crown className="mr-0.5 h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />}
          <span>#{entry.rank}</span>
        </div>

        {/* Portrait */}
        <div className="mt-1 sm:mt-1.5">
          <div className={tier === 3 ? 'scale-90 sm:scale-100' : ''}>
            <CharacterPortrait
              trainee={entry.trainee}
              size={isPeak ? 'md' : tier === 2 ? 'sm' : 'xs'}
              showCrown={isBias}
            />
          </div>
        </div>

        {/* Name & Group */}
        <div
          className={`mt-1 w-full line-clamp-2 break-words font-extrabold leading-tight text-neutral-100 ${
            isPeak
              ? 'text-xs sm:text-sm'
              : tier === 2
                ? 'text-[10px] sm:text-xs'
                : 'text-[9px] sm:text-[11px]'
          }`}
        >
          {entry.trainee.name}
        </div>
        <div className="hidden w-full truncate text-[9px] font-bold uppercase tracking-wider text-pink-400 sm:block">
          {GROUP_LABEL[entry.trainee.cat] ?? entry.trainee.country}
        </div>
      </div>
    );
  };

  return (
    <div className="pyramid-prism-bg relative overflow-hidden rounded-2xl border-2 border-neutral-700 px-2 py-4 shadow-inner sm:rounded-3xl sm:px-6 sm:py-5">

      {/* Header Label */}
      <div className="relative z-10 mb-2.5 flex items-center justify-center">
        <span className="rounded-full border border-neutral-700 bg-neutral-900 px-3 py-0.5 font-display text-[11px] font-extrabold tracking-widest text-pink-400 shadow-sm sm:text-xs">
          {title}
        </span>
      </div>

      {/* True 1 - 4 - 6 Pyramid Tiers */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-2 sm:gap-3">
        {/* Tier 1: #1 Peak */}
        {peak && <div className="flex justify-center">{renderPyramidCard(peak, 1)}</div>}

        {/* Tier 2: #2 - #5 */}
        <div className="grid w-full max-w-[490px] grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2.5">
          {row2.map((entry) => renderPyramidCard(entry, 2))}
        </div>

        {/* Tier 3: #6 - #11 */}
        <div className="grid w-full max-w-[740px] grid-cols-3 sm:grid-cols-6 gap-1 sm:gap-2">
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
  const delta =
    episode >= 2 && trainee.prevRank && !trainee.eliminated
      ? trainee.prevRank - rank
      : 0;
  const sparkline = buildSparklineCoordinates(trainee, rank, episode);
  const isDebutZone = rank <= 11 && !trainee.eliminated;
  const isSafe = rank <= cutoff && !trainee.eliminated;

  return (
    <div
      className={`prism-card-bg relative overflow-hidden rounded-2xl border-2 shadow-sm transition-transform hover:-translate-y-0.5 ${
        isBias
          ? 'border-[#FF2E8B] ring-2 ring-neutral-700'
          : isSupport
            ? 'border-neutral-700'
            : trainee.eliminated
              ? 'border-slate-300 opacity-65 grayscale-[25%]'
              : 'border-neutral-700'
      }`}
    >
      {/* Upper Prism Broadcast Frame */}
      <div className="relative flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5 sm:px-4">

        {/* Left: Iconic Pink Diamond Rank Crest + Tabular Votes */}
        <div className="relative z-10 flex shrink-0 flex-col items-center">
          <div className="relative flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14">
            <div
              className={`absolute inset-0 m-auto h-9 w-9 rotate-45 rounded-[7px] border-2 border-white shadow-md sm:h-10 sm:w-10 ${
                trainee.eliminated
                  ? 'bg-neutral-900  '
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

          <div className="mt-1 rounded-full bg-neutral-900 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-pink-400 shadow-sm ring-1 ring-neutral-700">
            {trainee.points.toLocaleString('id-ID')}
          </div>
        </div>

        {/* Center/Right: Portrait Cutout */}
        <div className="relative z-10 flex items-end gap-2">
          {delta !== 0 && (
            <span
              className={`mb-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold ${
                delta > 0
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-neutral-800 text-pink-400'
              }`}
            >
              {delta > 0 ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" />}
              {Math.abs(delta)}
            </span>
          )}
          <CharacterPortrait trainee={trainee} size="lg" showCrown={isBias} />
        </div>
      </div>

      {/* Bottom: Crisp Broadcast Lower-Third Nameplate + Mini Trend Sparkline */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t-2 border-neutral-700 bg-neutral-900 px-3 py-2 sm:px-4">
        {/* Mini Rank History Chart */}
        <div className="flex shrink-0 items-center gap-2">
          <svg
            viewBox="0 0 58 18"
            className="h-5 w-14 rounded bg-neutral-800 px-0.5 ring-1 ring-neutral-700"
            aria-hidden="true"
          >
            <polyline
              fill="none"
              stroke={trainee.eliminated ? '#94A3B8' : '#EC4899'}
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
                  ? 'bg-slate-200 text-neutral-300'
                  : isSafe
                    ? 'bg-neutral-800 text-neutral-300'
                    : 'bg-neutral-800 text-pink-400'
            }`}
          >
            {trainee.eliminated ? 'GUGUR' : isDebutZone ? 'TOP 11' : `KLS ${trainee.grade}`}
          </span>
        </div>

        {/* Name & Group Agency Label */}
        <div className="min-w-0 text-right">
          <div className="truncate text-[10px] font-extrabold uppercase tracking-wider text-pink-400">
            {GROUP_LABEL[trainee.cat] ?? trainee.country} · {trainee.pos}
          </div>
          <div className="flex items-center justify-end gap-1">
            {isBias && (
              <span className="rounded bg-amber-100 px-1 text-[9px] font-extrabold text-amber-800">
                BIAS
              </span>
            )}
            <span className="truncate font-display text-sm font-extrabold text-neutral-100 sm:text-base">
              {trainee.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
