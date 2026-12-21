import React, { useMemo, useState } from 'react';
import { ChevronLeft, Crown, Flame, MessageCircle, Newspaper, Trophy } from 'lucide-react';
import { GameState, PositionCategory, Trainee } from '../types/game';
import { buildRankingComments } from '../game/netizen';
import { useLanguage } from '../i18n';
import { localizeLastEvent } from '../i18n/gameData';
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
  onOpenForum?: () => void;
}

export const RankingScreen: React.FC<RankingScreenProps> = ({
  trainees,
  state,
  onNextEpisode,
  onShowDebutPodium,
  onResetGame,
  onGoHome,
  onOpenForum,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const [tab, setTab] = useState<'ALL' | 'TOP11' | 'MINE' | 'GROUPS' | 'ELIM'>('ALL');
  const [revealing, setRevealing] = useState(state.episode < 7);
  const justOut = ({ 3: 30, 4: 33, 5: 11 } as Record<number, number>)[state.episode] ?? 0;
  const [farewell, setFarewell] = useState(justOut > 0);
  const cardsAnchorRef = React.useRef<HTMLDivElement | null>(null);

  const bias = trainees.find((t) => t.id === state.biasId);
  const biasRank = bias ? trainees.findIndex((t) => t.id === state.biasId) + 1 : 96;
  const findById = (id: string) => trainees.find((t) => t.id === id);

  const netizenComments = useMemo(
    () =>
      buildRankingComments({
        bias,
        biasRank,
        episode: state.episode,
        dramaEvents: state.dramaEvents,
        top1Name: trainees[0]?.name,
        portalTag: state.portalTag,
      }),
    [bias, biasRank, state.episode, state.dramaEvents, state.portalTag, trainees, lang]
  );

  const currentSupIds =
    state.episode === 3
      ? state.ep2SupportIds
      : state.episode === 4
        ? state.ep3SupportIds
        : state.episode === 5
          ? state.ep4SupportIds
          : state.episode === 7
            ? state.ep5SupportIds
            : state.ep1AuditionIds;

  const headerTitle =
    state.episode === 3
      ? tr('Pengumuman 66 Besar (Group Battle)', 'Top 66 Announcement (Group Battle)', '66위 생존자 발표 (그룹 배틀)')
      : state.episode === 4
        ? tr('Pengumuman 33 Besar (Position Battle)', 'Top 33 Announcement (Position Battle)', '33위 생존자 발표 (포지션 배틀)')
        : state.episode === 5
          ? tr('Pengumuman 22 Finalis (Concept Battle)', 'Top 22 Finalists (Concept Battle)', '파이널 진출 22인 발표 (콘셉트 배틀)')
          : tr(`Hasil Final · ${state.ep5DebutName}`, `Final Results · ${state.ep5DebutName}`, `최종 결과 · ${state.ep5DebutName}`);

  const cutoff =
    state.episode === 3
      ? 66
      : state.episode === 4
        ? 33
        : state.episode === 5
          ? 22
          : state.episode === 7
            ? 11
            : 96;

  const filteredTrainees = useMemo(() => {
    return trainees
      .map((t, i) => ({ t, rank: i + 1 }))
      .filter(({ t, rank }) => {
        const isMine = t.id === state.biasId || currentSupIds.includes(t.id);
        if (tab === 'ALL') {
          if (state.episode === 4 && rank > 66) return false;
          if (state.episode === 5 && rank > 33) return false;
          if (state.episode === 7 && rank > 24) return false;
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
    <div className="relative block min-h-dvh w-full overflow-x-clip px-3 py-3 sm:px-6 sm:py-5">
      <BroadcastStudioBackdrop />

      {farewell && (
        <Farewell
          members={trainees.filter((t) => t.eliminated && t.eliminatedEp === state.episode).slice(0, justOut)}
          biasId={state.biasId}
          onDone={() => setFarewell(false)}
        />
      )}

      <div className="relative z-10 mx-auto mb-2.5 flex w-full max-w-6xl items-center justify-between gap-2">
        {onGoHome ? (
          <button
            type="button"
            onClick={onGoHome}
            className="game-btn-coral inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-extrabold sm:px-4 sm:py-2 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{tr('Menu Utama', 'Main Menu', '메인 메뉴', 'メインメニュー')}</span>
          </button>
        ) : (
          <div />
        )}
        <button
          type="button"
          onClick={scrollToCards}
          className="game-btn-pearl inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold sm:text-sm"
        >
          <span>{tr('Lihat Daftar Peringkat ↓', 'View Ranking Cards ↓', '순위 카드 보기 ↓', '順位カード一覧を見る ↓')}</span>
        </button>
      </div>

      <div className="game-panel relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4 rounded-3xl p-3.5 sm:p-6">
        <div className="cta-top flex flex-wrap items-center justify-between gap-3 border-b-2 border-pink-100 pb-3">
          <div className="min-w-0">
            <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              {tr(
                `Siaran Eliminasi · Episode ${state.episode}`,
                `Elimination Broadcast · Episode ${state.episode}`,
                `순위 발표식 · 에피소드 ${state.episode}`,
                `第${state.episode}話 順位発表式`,
              )}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#24103A] sm:text-3xl">
              {headerTitle}
            </h1>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {state.episode < 7 ? (
              <button
                type="button"
                onClick={onNextEpisode}
                className="game-btn-pink w-full rounded-2xl px-5 py-2.5 text-sm font-extrabold sm:w-auto"
              >
                {bias && biasRank > cutoff
                  ? tr(
                      `Planet Pass (${bias.name} → Ep ${state.episode + 1})`,
                      `Planet Pass (${bias.name} → Ep ${state.episode + 1})`,
                      `플래닛 패스 (${bias.name} → ${state.episode + 1}화)`,
                      `プラネットパス (${bias.name} → 第${state.episode + 1}話)`,
                    )
                  : state.episode === 5
                    ? tr(
                        'Lanjut Episode 6 · Special Comeback',
                        'Continue to Episode 6 · Special Comeback',
                        '6화 · 스페셜 컴백으로 이동',
                        '第6話 スペシャルカムバックへ進む',
                      )
                    : tr(
                        `Lanjut Episode ${state.episode + 1}`,
                        `Continue to Episode ${state.episode + 1}`,
                        `${state.episode + 1}화로 계속하기`,
                        `第${state.episode + 1}話へ進む`,
                      )}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onShowDebutPodium}
                  className="game-btn-pink inline-flex w-full items-center justify-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-extrabold sm:w-auto"
                >
                  <Crown className="h-4 w-4" />
                  <span>{tr(`Piramida Debut ${state.ep5DebutName}`, `${state.ep5DebutName} Debut Pyramid`, `${state.ep5DebutName} 데뷔 피라미드`, `${state.ep5DebutName} デビューピラミッド`)}</span>
                </button>
                <button
                  type="button"
                  onClick={onResetGame}
                  className="game-btn-pearl w-full rounded-2xl px-4 py-2.5 text-sm font-extrabold sm:w-auto"
                >
                  {tr('Main Ulang', 'Play Again', '다시 플레이', 'もう一度プレイ')}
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
              <div className="flex flex-wrap items-center gap-1.5">
                <span>
                  {tr(
                    `Biasmu: ${bias.name} · Peringkat #${biasRank} (${bias.points.toLocaleString(numLocale)} pts)`,
                    `Your Bias: ${bias.name} · Rank #${biasRank} (${bias.points.toLocaleString(numLocale)} pts)`,
                    `내 최애: ${bias.name} · ${biasRank}위 (${bias.points.toLocaleString(numLocale)} pts)`
                  )}
                </span>
                {bias.bonusPoints !== undefined && bias.bonusPoints > 0 && (
                  <span className="rounded bg-pink-100 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-pink-700">
                    +{bias.bonusPoints.toLocaleString(numLocale)} {tr('pts bonus', 'bonus pts', '보너스 pts')}
                  </span>
                )}
              </div>
            </div>
            {bias.lastEvent ? (
              <span className="rounded-lg border border-pink-200 bg-white px-2.5 py-1 text-[11px] font-extrabold text-pink-700">
                {localizeLastEvent(bias.lastEvent, lang)}
              </span>
            ) : biasRank <= 11 ? (
              <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800">
                {tr('✨ Zona Debut Top 11', '✨ Top 11 Debut Zone', '✨ Top 11 데뷔권')}
              </span>
            ) : (
              <span className="rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-[11px] font-extrabold text-purple-700">
                {tr(`Lolos ke Episode ${state.episode + 1}`, `Qualified for Episode ${state.episode + 1}`, `${state.episode + 1}화 진출 확정`)}
              </span>
            )}
          </div>
        )}

        {/* Latest Breaking Entertainment Portal Headline Card */}
        {state.headlineLog && state.headlineLog.length > 0 && (
          <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-amber-300/90 bg-gradient-to-r from-[#24103A] via-[#341552] to-[#24103A] px-4 py-3 text-white shadow-md sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-300">
                <Newspaper className="h-3.5 w-3.5" />
                <span>{state.headlineLog[0].outlet} · Ep {state.headlineLog[0].episode}</span>
                <span className="rounded bg-pink-600 px-1.5 py-0.5 text-[9px] text-white">
                  {state.headlineLog[0].tag.replace('_', ' ')}
                </span>
              </div>
              <div className="mt-1 text-xs font-extrabold text-white sm:text-sm">
                {state.headlineLog[0].headline}
              </div>
              <div className="mt-0.5 text-[11px] text-pink-100/80">
                {state.headlineLog[0].subtext}
              </div>
            </div>
          </div>
        )}

        {/* Iconic Top 11 Produce Pyramid */}
        <Top11PyramidStage
          trainees={trainees}
          biasId={state.biasId}
          title={
            state.episode === 7
              ? `FINAL TOP 11 · ${state.ep5DebutName}`
              : tr(
                  `TOP 11 SEMENTARA · EPISODE ${state.episode}`,
                  `CURRENT TOP 11 · EPISODE ${state.episode}`,
                  `현재 TOP 11 · 에피소드 ${state.episode}`
                )
          }
        />

        {/* >5 Drama Events Feed */}
        {state.dramaEvents.length > 0 && (
          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/75 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-700">
              <Flame className="h-4 w-4" />
              <span>
                {tr(
                  `Drama & Insiden Acara Episode ${state.episode} (${state.dramaEvents.length} Kejadian)`,
                  `Episode ${state.episode} Show Drama & Incidents (${state.dramaEvents.length} Events)`,
                  `에피소드 ${state.episode} 비하인드 & 이슈 (${state.dramaEvents.length}건)`
                )}
              </span>
            </div>
            <div className="grid max-h-44 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {state.dramaEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-white p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-extrabold text-[#24103A]">{ev.title}</div>
                    <div className="mt-0.5 text-[11px] font-medium text-purple-900/75">
                      {ev.detail}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold ${
                      ev.delta >= 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {ev.impact}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Netizen Fan Comments */}
        <div className="rounded-2xl border-2 border-purple-200 bg-purple-50/65 p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-800">
              <MessageCircle className="h-4 w-4 text-pink-600" />
              <span>
                {tr(
                  `Reaksi Netizen Live · Tren Episode ${state.episode}`,
                  `Live Netizen Reactions · Episode ${state.episode} Trends`,
                  `실시간 네티즌 반응 · ${state.episode}화 트렌드`
                )}
              </span>
            </div>
            {onOpenForum && (
              <button
                type="button"
                onClick={onOpenForum}
                className="game-btn-pink inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-extrabold whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{tr('Buka Forum Gosip & Trending', 'Open Fan Forum & Trends', '팬 커뮤니티 & 실시간 트렌드')}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {netizenComments.map((c, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-1 rounded-xl border border-purple-100 bg-white px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#24103A]">{c.handle}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                      c.tone === 'hype'
                        ? 'bg-pink-100 text-pink-700'
                        : c.tone === 'shock'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {c.badge}
                  </span>
                </div>
                <p className="m-0 font-medium leading-snug text-purple-900/85">{c.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          ref={cardsAnchorRef}
          className="flex w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border-2 border-purple-200 bg-purple-50/70 p-1 sm:w-auto sm:self-start"
        >
          {(
            [
              ['ALL', tr('Kartu Vote & Bonus', 'Vote & Bonus Cards', '투표·보너스 카드')],
              ['TOP11', 'Top 11 (XI)'],
              ['MINE', tr('Pilihanku', 'My Picks', '내 픽')],
              ['GROUPS', tr('Hasil Grup & Vote Studio', 'Group & Studio Votes', '팀 결과·현장 투표')],
              ['ELIM', tr('Gugur', 'Eliminated', '탈락')],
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
            {state.episode === 3 &&
              state.ep2Bracket.map((m, idx) => (
                <div
                  key={m.song.id}
                  className="rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs shadow-sm"
                >
                  <div className="font-extrabold text-[#24103A]">
                    {idx + 1}. {m.song.title}
                  </div>
                  {[m.teamA, m.teamB].map((tm) => (
                    <div
                      key={tm.name}
                      className={`mt-2 rounded-xl border p-2 ${
                        tm.won ? 'border-pink-400 bg-pink-50/70' : 'border-purple-100 bg-purple-50/30'
                      }`}
                    >
                      <div className="flex items-center justify-between font-extrabold text-[#24103A]">
                        <span>
                          {tm.name} {tm.won ? tr('🏆 MENANG', '🏆 WIN', '🏆 승리') : ''}
                        </span>
                        <span className="font-mono-num text-pink-700">{tm.score.toLocaleString(numLocale)} pts</span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {tm.members.map((id) => {
                          const mb = findById(id);
                          if (!mb) return null;
                          const isTop = id === tm.topVoteMemberId;
                          return (
                            <span
                              key={id}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                isTop ? 'bg-amber-200 text-[#24103A]' : 'bg-white text-purple-900'
                              }`}
                            >
                              {mb.name}: {mb.studioVotes ?? 0} {tr('vote', 'votes', '표')}{isTop ? ' ★' : ''}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ))}

            {state.episode === 4 && (
              <>
                {state.ep3Summary?.categoryWinners && (
                  <div className="col-span-full grid grid-cols-1 gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50/80 p-3 text-xs sm:grid-cols-3">
                    {(['Vocal', 'Dance', 'Rap'] as PositionCategory[]).map((cat) => {
                      const w = state.ep3Summary!.categoryWinners![cat];
                      return (
                        <div key={cat} className="rounded-xl bg-white p-2.5 font-extrabold text-[#24103A]">
                          <div className="text-[10px] uppercase text-pink-600">
                            {tr(
                              `#1 Kategori ${cat} (+100.000 pts)`,
                              `#1 ${cat} Category (+100,000 pts)`,
                              `${cat} 포지션 1위 (+100,000 pts)`
                            )}
                          </div>
                          <div className="mt-0.5 text-sm">{w.name}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {state.ep3Teams.map((tm) => (
                  <div
                    key={tm.songId}
                    className="rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs shadow-sm"
                  >
                    <div className="flex items-center justify-between font-extrabold text-[#24103A]">
                      <span>{tm.name} · {tm.pos} "{tm.title}"</span>
                      <span className="font-mono-num">{tm.score.toLocaleString(numLocale)} pts</span>
                    </div>
                    {tm.mvpName && (
                      <div className="mt-1 inline-flex items-center gap-1 font-bold text-pink-700">
                        <Trophy className="h-3.5 w-3.5 text-amber-500" />{' '}
                        {tr(
                          `#1 Grup: ${tm.mvpName} (+5.000 pts)`,
                          `Team #1: ${tm.mvpName} (+5,000 pts)`,
                          `팀 내 1위: ${tm.mvpName} (+5,000 pts)`
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}

            {state.episode === 5 &&
              state.ep4Teams.map((tm) => (
                <div
                  key={tm.conceptId}
                  className={`rounded-2xl border-2 p-3.5 text-xs shadow-sm ${
                    tm.wonConcept ? 'border-amber-400 bg-amber-50/70' : 'border-pink-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between font-extrabold text-[#24103A]">
                    <span>{tm.name} · {tm.title}</span>
                    <span className="font-mono-num">{tm.score.toLocaleString(numLocale)} pts</span>
                  </div>
                  {tm.wonConcept && (
                    <div className="mt-1 font-bold text-pink-700">
                      {tr(
                        `🏆 Juara #1 Konsep (+130.000 pts: ${tm.mvpName} +50.000, lainnya +20.000)`,
                        `🏆 #1 Concept Winner (+130,000 pts: ${tm.mvpName} +50,000, others +20,000)`,
                        `🏆 콘셉트 1위 (+130,000 pts: ${tm.mvpName} +50,000, 팀원 +20,000)`
                      )}
                    </div>
                  )}
                </div>
              ))}

            {state.episode === 7 &&
              state.ep5Teams.map((tm) => (
                <div
                  key={tm.songId}
                  className="rounded-2xl border-2 border-pink-200 bg-white p-3.5 text-xs shadow-sm"
                >
                  <div className="flex items-center justify-between font-extrabold text-[#24103A]">
                    <span>{tm.title}</span>
                    <span className="font-mono-num">{tm.score.toLocaleString(numLocale)} pts</span>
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
