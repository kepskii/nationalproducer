import React, { useMemo, useState } from 'react';
import { ChevronLeft, Crown, Trophy } from 'lucide-react';
import { GameState, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { ProduceBroadcastCard, Top11PyramidStage } from './ProduceRankingVisuals';
import { BroadcastStudioBackdrop } from './SceneArt';
import { RankReveal } from './RankReveal';
import { Farewell } from './Farewell';

interface RankingScreenProps {
  trainees: Trainee[];
  state: GameState;
  onNextEpisode: () => void;
  onShowDebutPodium: () => void;
  onResetGame: () => void;
  onGoHome?: () => void;
}

export const RankingScreen: React.FC<RankingScreenProps> = ({
  trainees,
  state,
  onNextEpisode,
  onShowDebutPodium,
  onResetGame,
  onGoHome,
}) => {
  const [tab, setTab] = useState<'ALL' | 'TOP11' | 'MINE' | 'GROUPS' | 'ELIM'>('ALL');
  const [revealing, setRevealing] = useState(state.episode < 5);
  const justOut = ({ 2: 30, 3: 33, 4: 11 } as Record<number, number>)[state.episode] ?? 0;
  const [farewell, setFarewell] = useState(justOut > 0);
  const cardsAnchorRef = React.useRef<HTMLDivElement | null>(null);

  const bias = trainees.find((t) => t.id === state.biasId);
  const biasRank = bias ? trainees.findIndex((t) => t.id === state.biasId) + 1 : 96;

  const currentSupIds =
    state.episode === 1
      ? state.ep1SupportIds
      : state.episode === 2
        ? state.ep2SupportIds
        : state.episode === 3
          ? state.ep3SupportIds
          : state.episode === 4
            ? state.ep4SupportIds
            : state.ep5SupportIds;

  const headerTitle =
    state.episode === 1
      ? 'Ranking Episode 1'
      : state.episode === 2
        ? 'Pengumuman 66 Besar'
        : state.episode === 3
          ? 'Pengumuman 33 Besar'
          : state.episode === 4
            ? 'Pengumuman 22 Finalis'
            : `Hasil Final · ${state.ep5DebutName}`;

  const cutoff =
    state.episode === 2
      ? 66
      : state.episode === 3
        ? 33
        : state.episode === 4
          ? 22
          : state.episode === 5
            ? 11
            : 96;

  const filteredTrainees = useMemo(() => {
    return trainees
      .map((t, i) => ({ t, rank: i + 1 }))
      .filter(({ t, rank }) => {
        const isMine = t.id === state.biasId || currentSupIds.includes(t.id);
        if (tab === 'ALL') {
          if (state.episode === 3 && rank > 66) return false;
          if (state.episode === 4 && rank > 33) return false;
          if (state.episode === 5 && rank > 24) return false;
          return true;
        }
        if (tab === 'TOP11') return rank <= 11;
        if (tab === 'MINE') return isMine;
        if (tab === 'ELIM') return t.eliminated;
        return false;
      });
  }, [trainees, tab, state.episode, state.biasId, currentSupIds]);

  const scrollToCards = () => {
    cardsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Selama pengumuman, daftar peringkat tidak dirender sama sekali agar tidak bocor.
  if (revealing) {
    return (
      <RankReveal
        trainees={trainees}
        biasId={state.biasId}
        episode={state.episode}
        onDone={() => setRevealing(false)}
      />
    );
  }

  return (
    <div className="relative block min-h-dvh w-full overflow-y-auto px-3 py-3 sm:px-6 sm:py-5">
      <BroadcastStudioBackdrop />

      {farewell && (
        <Farewell
          members={trainees.filter((t) => t.eliminated).slice(0, justOut)}
          biasId={state.biasId}
          onDone={() => setFarewell(false)}
        />
      )}

      {onGoHome && (
        <div className="relative z-10 mx-auto mb-2.5 flex w-full max-w-6xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="game-btn-coral inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-extrabold sm:px-4 sm:py-2 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Menu Utama</span>
          </button>
          <button
            type="button"
            onClick={scrollToCards}
            className="game-btn-pearl inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold sm:text-sm"
          >
            <span>Lihat Daftar Peringkat ↓</span>
          </button>
        </div>
      )}

      <div className="game-panel relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4 rounded-3xl p-3.5 sm:p-6">
        {/* Header & Primary Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-pink-100 pb-3">
          <div className="min-w-0">
            <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              Siaran Evaluasi · Episode {state.episode === 5 ? 6 : state.episode}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#24103A] sm:text-3xl">
              {headerTitle}
            </h1>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {state.episode < 5 ? (
              <button
                type="button"
                onClick={onNextEpisode}
                className="game-btn-pink w-full rounded-2xl px-5 py-2.5 text-sm font-extrabold sm:w-auto"
              >
                {bias && biasRank > cutoff
                  ? `Planet Pass (${bias.name} → Ep ${state.episode + 1})`
                  : `Lanjut Episode ${state.episode + 1}`}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onShowDebutPodium}
                  className="game-btn-pink inline-flex w-full items-center justify-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-extrabold sm:w-auto"
                >
                  <Crown className="h-4 w-4" />
                  <span>Piramida Debut {state.ep5DebutName}</span>
                </button>
                <button
                  type="button"
                  onClick={onResetGame}
                  className="game-btn-pearl w-full rounded-2xl px-4 py-2.5 text-sm font-extrabold sm:w-auto"
                >
                  Main Ulang
                </button>
              </>
            )}
          </div>
        </div>

        {/* Bias Broadcast Status Banner */}
        {bias && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-pink-200 bg-gradient-to-r from-pink-50 via-white to-purple-50 px-3.5 py-2.5 text-xs font-extrabold text-[#24103A]">
            <div className="flex items-center gap-2.5">
              <CharacterPortrait trainee={bias} size="xs" showCrown />
              <span>
                Biasmu: {bias.name} · Peringkat #{biasRank} ({bias.points.toLocaleString('id-ID')} pts)
              </span>
            </div>
            {state.twists[0] && (
              <span className="rounded-full border border-pink-200 bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-pink-700">
                {state.twists[0]}
              </span>
            )}
          </div>
        )}

        {/* Iconic Top 11 Produce Pyramid Always Visible Post-Evaluation */}
        <Top11PyramidStage
          trainees={trainees}
          biasId={state.biasId}
          title={state.episode === 5 ? `FINAL TOP 11 · ${state.ep5DebutName}` : `TOP 11 SEMENTARA · EPISODE ${state.episode}`}
        />

        {/* Filter Tabs */}
        <div
          ref={cardsAnchorRef}
          className="flex w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border-2 border-purple-200 bg-purple-50/70 p-1 sm:w-auto sm:self-start"
        >
          {(
            [
              ['ALL', 'Kartu Siaran'],
              ['TOP11', 'Top 11 (XI)'],
              ['MINE', 'Pilihanku'],
              ...(state.episode >= 2 ? [['GROUPS' as const, 'Grup'] as const] : []),
              ...(state.episode >= 2 ? [['ELIM' as const, 'Gugur'] as const] : []),
            ] as const
          ).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => setTab(code)}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                tab === code
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-purple-900 hover:bg-pink-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Broadcast Cards or Group Results */}
        {tab === 'GROUPS' ? (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {state.episode === 2 &&
              state.ep2Bracket.map((m, idx) => (
                <div
                  key={m.song.id}
                  className="rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs shadow-sm"
                >
                  <div className="font-extrabold text-[#24103A]">
                    {idx + 1}. {m.song.title}
                  </div>
                  <div className="mt-1.5 flex justify-between font-bold text-pink-700">
                    <span>{m.teamA.name}</span>
                    <span className="font-mono-num">{m.teamA.score} pts</span>
                  </div>
                  <div className="flex justify-between font-semibold text-purple-800/80">
                    <span>{m.teamB.name}</span>
                    <span className="font-mono-num">{m.teamB.score} pts</span>
                  </div>
                </div>
              ))}
            {state.episode === 3 &&
              state.ep3Teams.map((tm) => (
                <div
                  key={tm.songId}
                  className="rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs shadow-sm"
                >
                  <div className="flex items-center justify-between font-extrabold text-[#24103A]">
                    <span>{tm.name}</span>
                    <span className="font-mono-num">{tm.score} pts</span>
                  </div>
                  {tm.wonPos && (
                    <div className="mt-1 inline-flex items-center gap-1 font-bold text-pink-600">
                      <Trophy className="h-3.5 w-3.5" /> Juara {tm.pos}
                    </div>
                  )}
                </div>
              ))}
            {state.episode === 4 &&
              state.ep4Teams.map((tm) => (
                <div
                  key={tm.conceptId}
                  className="rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs shadow-sm"
                >
                  <div className="flex items-center justify-between font-extrabold text-[#24103A]">
                    <span>{tm.name} · {tm.title}</span>
                    <span className="font-mono-num">{tm.score} pts</span>
                  </div>
                </div>
              ))}
            {state.episode === 5 &&
              state.ep5Teams.map((tm) => (
                <div
                  key={tm.songId}
                  className="rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs shadow-sm"
                >
                  <div className="flex items-center justify-between font-extrabold text-[#24103A]">
                    <span>{tm.title}</span>
                    <span className="font-mono-num">{tm.score} pts</span>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredTrainees.map(({ t, rank }) => (
              <ProduceBroadcastCard
                key={t.id}
                trainee={t}
                rank={rank}
                episode={state.episode}
                isBias={t.id === state.biasId}
                isSupport={currentSupIds.includes(t.id)}
                cutoff={cutoff}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
