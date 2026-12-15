import React, { useEffect, useState } from 'react';
import { BarChart3, Check, Copy, Crown, Globe2, Pencil, RotateCcw, Sparkles } from 'lucide-react';
import { auth, signInWithGoogle } from '../firebase';
import { publishDebutGroupToGlobal, recordDebutGlobal } from '../game/globalStats';
import { GameState, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { Top11PyramidStage } from './ProduceRankingVisuals';
import { TitleStageBackdrop } from './SceneArt';
import { DebutReveal } from './DebutReveal';
import { Farewell } from './Farewell';
import { BiasEnding } from './BiasEnding';
import { EndingShowcase } from './EndingShowcase';
import { ClassChangeReveal } from './ClassChangeReveal';
import { FinalLiveVote } from './FinalLiveVote';
import { BadgeDef } from '../game/achievements';
import { relationEpilogue } from '../game/relations';
import { buildSocialCaption, shareResultCard, ShareExtras } from '../utils/shareCard';
import { shareRecapCard } from '../utils/recapCard';
import { ChallengeDef } from '../game/challenges';
import { endingTagline } from '../game/photocards';
import { useLanguage } from '../i18n';
import { Confetti } from './Fx';
import { haptic } from '../utils/fx';
import { localizeBadge, localizeChallenge, localizeCountry, localizePos } from '../i18n/gameData';

interface FinalDebutScreenProps {
  trainees: Trainee[];
  state: GameState;
  unlockedBadges?: BadgeDef[];
  challengeResult?: { def: ChallengeDef; success: boolean } | null;
  /** pemain belum masuk akun (mode tamu) */
  isGuest?: boolean;
  onChangeFandomName?: (name: string) => void;
  onOpenGlobalLeaderboard?: () => void;
  onViewFullRanking: () => void;
  onResetGame: () => void;
}

export const FinalDebutScreen: React.FC<FinalDebutScreenProps> = ({
  trainees,
  state,
  unlockedBadges = [],
  challengeResult = null,
  isGuest = false,
  onChangeFandomName,
  onOpenGlobalLeaderboard,
  onViewFullRanking,
  onResetGame,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const hasVote = state.ep5Teams.length > 0 && state.ep5Teams.every((t) => !!t.liveBoard);
  const [voting, setVoting] = useState(hasVote);
  const [revealing, setRevealing] = useState(true);
  const [classView, setClassView] = useState(true);
  const [farewell, setFarewell] = useState(true);
  const [ending, setEnding] = useState(true);
  const [showcase, setShowcase] = useState(true);
  const [editingFandom, setEditingFandom] = useState(false);
  const [copiedSns, setCopiedSns] = useState(false);
  const [syncingGlobal, setSyncingGlobal] = useState(false);
  const [syncedGlobal, setSyncedGlobal] = useState(false);

  const centerMember = trainees[0];
  const bias = trainees.find((t) => t.id === state.biasId)!;
  const biasRank = trainees.findIndex((t) => t.id === state.biasId) + 1;
  const biasDebuted = biasRank <= 11;
  const debutMembers = trainees.slice(0, 11);
  const debutSongTitle =
    state.ep5Teams.find((t) => t.isPlayer)?.title ?? 'XI: Starlight Symphony';
  const fandomName = (state.ep7FandomName ?? 'STARLIGHT').trim() || 'STARLIGHT';

  const localizedChallenge = challengeResult ? localizeChallenge(challengeResult.def, lang) : null;

  const shareExtras: ShareExtras = {
    songTitle: debutSongTitle,
    fandomName,
    challengeLabel: localizedChallenge ? `${localizedChallenge.icon} ${localizedChallenge.title}` : undefined,
    challengeSuccess: challengeResult?.success,
  };
  const doShare = () =>
    void shareResultCard(trainees, state.ep5DebutName, state.biasId, endingTagline(biasRank, bias.oldGrade), shareExtras);

  const doShareRecap = () =>
    void shareRecapCard(trainees, state, { debutName: state.ep5DebutName, songTitle: debutSongTitle });

  const handleCopyCaption = async () => {
    const caption = buildSocialCaption({
      debutName: state.ep5DebutName,
      fandomName,
      biasName: bias.name,
      biasRank,
      songTitle: debutSongTitle,
    });
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedSns(true);
      setTimeout(() => setCopiedSns(false), 2400);
    } catch {
      // ignore clipboard restrictions cleanly
    }
  };

  const handleSyncGlobal = async () => {
    if (syncedGlobal) {
      onOpenGlobalLeaderboard?.();
      return;
    }
    setSyncingGlobal(true);
    try {
      const wasSignedIn = Boolean(auth.currentUser);
      if (!auth.currentUser) {
        await signInWithGoogle();
      }
      if (auth.currentUser) {
        if (wasSignedIn) {
          await publishDebutGroupToGlobal(
            {
              id: `${state.ep5DebutName}-${bias.id}-${centerMember?.points ?? 0}`,
              debutName: state.ep5DebutName,
              createdAt: new Date().toISOString(),
              centerId: centerMember?.id ?? bias.id,
              centerName: centerMember?.name ?? bias.name,
              biasId: bias.id,
              biasName: bias.name,
              biasRank,
              totalVotes: centerMember?.points ?? 0,
              members: trainees.slice(0, 11).map((m) => ({ id: m.id, name: m.name, grade: m.grade })),
            },
            { fandomName, difficulty: state.difficulty ?? 'NORMAL' }
          );
        } else {
          await recordDebutGlobal({
            bias,
            biasRank,
            debutName: state.ep5DebutName,
            fandomName,
            difficulty: state.difficulty ?? 'NORMAL',
            centerScore: centerMember?.points ?? 0,
            lineupIds: trainees.slice(0, 11).map((t) => t.id),
          });
        }
        setSyncedGlobal(true);
      }
      onOpenGlobalLeaderboard?.();
    } catch {
      // handled gracefully in UI
    } finally {
      setSyncingGlobal(false);
    }
  };

  const celebrating = !voting && !revealing && !classView && !farewell && !ending && !showcase;
  useEffect(() => {
    if (celebrating) haptic([60, 50, 60, 50, 120]);
  }, [celebrating]);

  return (
    <div className="relative block min-h-dvh w-full overflow-y-auto px-3 py-5 sm:px-6 sm:py-6">
      <TitleStageBackdrop />
      {celebrating && <Confetti count={160} />}
      {voting && (
        <FinalLiveVote teams={state.ep5Teams} trainees={trainees} biasId={state.biasId} onDone={() => setVoting(false)} />
      )}
      {!voting && revealing && (
        <DebutReveal
          trainees={trainees}
          biasId={state.biasId}
          debutName={state.ep5DebutName}
          onDone={() => setRevealing(false)}
        />
      )}
      {!revealing && classView && (
        <ClassChangeReveal trainees={trainees} biasId={state.biasId} onDone={() => setClassView(false)} />
      )}
      {!revealing && !classView && farewell && (
        <Farewell members={trainees.slice(11, 24)} biasId={state.biasId} onDone={() => setFarewell(false)} />
      )}
      {!revealing && !classView && !farewell && ending && (
        <BiasEnding
          bias={bias}
          rank={biasRank}
          debutName={state.ep5DebutName}
          extra={[...((state.lostBiases ?? []).map((l) => tr(`Kamu sempat mendukung ${l.name}, yang tersingkir di Episode ${l.ep}. Namanya tetap kamu ingat.`, `You once backed ${l.name}, who fell in Episode ${l.ep}. You never forgot her name.`, `에피소드 ${l.ep}에서 탈락한 ${l.name}님을 응원했던 기억은 잊지 않습니다.`))), ...(state.interlude?.varietyMemory ? [state.interlude.varietyMemory] : []), ...(state.interlude?.fanMemory ? [state.interlude.fanMemory] : []), ...(state.interlude?.interimRank ? [tr(`Setelah Episode 2 kamu sempat berada di posisi sementara #${state.interlude.interimRank}.`, `After Episode 2 you stood at interim rank #${state.interlude.interimRank}.`, `2화 이후 임시 순위 ${state.interlude.interimRank}위에 올랐던 기억.`, `第2話の後、暫定${state.interlude.interimRank}位だった日のこと。`)] : []), ...(state.homecomingMemory ? [state.homecomingMemory] : []), ...relationEpilogue(trainees, state)]}
          onDone={() => setEnding(false)}
        />
      )}
      {!revealing && !classView && !farewell && !ending && showcase && (
        <EndingShowcase
          debutMembers={debutMembers}
          debutName={state.ep5DebutName}
          debutSongTitle={debutSongTitle}
          biasId={state.biasId}
          onDone={() => setShowcase(false)}
        />
      )}

      <div className="game-panel relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-5 rounded-3xl p-4 sm:p-7">
        {/* Hero */}
        <div className="text-center">
          <div className="game-plaque inline-block rounded-full px-4 py-1 text-xs font-extrabold">
            {tr(
              'Episode 7 · Lineup Debut Resmi · The Final XI',
              'Episode 7 · Official Debut Lineup · The Final XI',
              '7화 · 공식 데뷔 라인업 · The Final XI',
              '第7話 · 公式デビューラインナップ · The Final XI'
            )}
          </div>
          <h1 className="mt-2 font-display text-4xl font-black tracking-tight text-[#24103A] sm:text-5xl">
            {state.ep5DebutName}
          </h1>

          {/* Editable Fandom Badge */}
          <div className="mt-2 flex items-center justify-center gap-2">
            {editingFandom && onChangeFandomName ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  maxLength={20}
                  value={state.ep7FandomName ?? 'STARLIGHT'}
                  onChange={(e) => onChangeFandomName(e.target.value)}
                  className="w-40 rounded-xl border-2 border-pink-400 bg-white px-2.5 py-1 text-center text-xs font-black uppercase text-[#24103A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setEditingFandom(false)}
                  className="rounded-xl bg-pink-600 px-3 py-1 text-xs font-extrabold text-white"
                >
                  OK
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-extrabold text-purple-900">
                <span>✦ {tr('Fandom Resmi', 'Official Fandom', '공식 팬덤명', '公式ファンダム名')}:</span>
                <span className="font-black text-pink-700 uppercase">{fandomName}</span>
                {onChangeFandomName && (
                  <button
                    type="button"
                    onClick={() => setEditingFandom(true)}
                    aria-label={tr('Ubah nama fandom', 'Edit fandom name', '팬덤명 수정', 'ファンダム名を編集')}
                    className="ml-0.5 rounded-full p-0.5 text-purple-700 hover:bg-amber-200/70"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          <p className="mt-2 text-sm font-extrabold text-purple-900">
            {tr('Juara #1 W Countdown', '#1 W Countdown Winner', 'W 카운트다운 1위', 'Wカウントダウン1位')} · {bias.name}:{' '}
            <span className={biasDebuted ? 'text-pink-600' : 'text-rose-600'}>
              {biasDebuted
                ? tr(`Debut Peringkat #${biasRank}!`, `Debuted at Rank #${biasRank}!`, `최종 ${biasRank}위로 데뷔!`, `最終${biasRank}位でデビュー確定！`)
                : tr(`Peringkat #${biasRank}`, `Rank #${biasRank}`, `최종 ${biasRank}위`, `最終${biasRank}位`)}
            </span>
          </p>
        </div>

        {challengeResult && localizedChallenge && (
          <div
            className={`mx-auto flex w-full max-w-xl items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold ${
              challengeResult.success ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            <span className="text-xl">{localizedChallenge.icon}</span>
            <span>
              {challengeResult.success
                ? tr('TANTANGAN BERHASIL', 'CHALLENGE CLEARED', '챌린지 성공', 'チャレンジ成功')
                : tr('TANTANGAN GAGAL', 'CHALLENGE FAILED', '챌린지 실패', 'チャレンジ失敗')}{' '}
              · {localizedChallenge.title}
            </span>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={doShare} className="game-btn-pink inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-extrabold">
            {tr('📤 Bagikan Kartu Debut', '📤 Share Debut Card', '📤 데뷔 카드 공유', '📤 デビューカード共有')}
          </button>
          <button type="button" onClick={doShareRecap} className="game-btn-pearl inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold">
            {tr('🧾 Bagikan Rekap Musim', '🧾 Share Season Recap', '🧾 시즌 리캡 공유', '🧾 シーズンリキャップ共有')}
          </button>
          <button
            type="button"
            onClick={() => void handleCopyCaption()}
            className="game-btn-pearl inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold"
          >
            {copiedSns ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-pink-600" />}
            <span>
              {copiedSns
                ? tr('Teks & Tagar Tersalin!', 'Copied X/TikTok Caption!', 'SNS 글·해시태그 복사됨!', 'SNS文＆ハッシュタグコピー完了！')
                : tr('Salin Teks & Tagar SNS', 'Copy X/TikTok Caption', 'SNS 글·해시태그 복사', 'SNS用キャプションをコピー')}
            </span>
          </button>
          <button
            type="button"
            disabled={syncingGlobal}
            onClick={() => void handleSyncGlobal()}
            className="game-btn-pearl inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold disabled:opacity-50"
          >
            <Globe2 className="h-4 w-4 text-purple-700" />
            <span>
              {syncingGlobal
                ? tr('Memposting ke Global Hub…', 'Posting to Global Hub…', '글로벌 허브 게시 중…', '投稿中…')
                : syncedGlobal
                  ? tr('🌐 Tersimpan · Lihat Global Hub', '🌐 Saved · View Global Hub', '🌐 저장됨 · 글로벌 허브 보기', '🌐 保存済・世界ハブを見る')
                  : tr('🌐 Posting ke Global Hub', '🌐 Post to Global Hub', '🌐 글로벌 허브에 게시', '🌐 グローバルハブに投稿')}
            </span>
          </button>
        </div>

        {/* Full Produce 1-4-6 Pyramid Debut Stage */}
        <Top11PyramidStage
          trainees={trainees}
          biasId={state.biasId}
          title={tr(
            `FORMASI DEBUT ${state.ep5DebutName}`,
            `${state.ep5DebutName} DEBUT FORMATION`,
            `${state.ep5DebutName} 데뷔 포메이션`,
            `${state.ep5DebutName} デビューフォーメーション`
          )}
        />

        {/* #1 Center Produce Diamond Banner */}
        {centerMember && (
          <div className="prism-card-bg flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-pink-300 p-4 text-center shadow-sm sm:flex-row sm:text-left">
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <CharacterPortrait trainee={centerMember} size="xl" showCrown />
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-pink-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                  <Crown className="h-3.5 w-3.5" />
                  <span>{tr('#1 Center Nasional', '#1 National Center', '#1 내셔널 센터', '#1 国民的センター')}</span>
                </div>
                <h2 className="mt-1 font-display text-3xl font-black text-[#24103A]">
                  {centerMember.name}
                  {centerMember.id === state.biasId ? tr(' (Biasmu)', ' (Your Bias)', ' (내 최애)', ' (あなたの推し)') : ''}
                </h2>
                <div className="text-xs font-bold text-pink-700">
                  {localizeCountry(centerMember.country, lang)} · {localizePos(centerMember.pos, lang)}
                </div>
              </div>
            </div>

            <div className="font-mono-num text-center sm:text-right">
              <div className="text-xs font-extrabold uppercase tracking-wider text-purple-700">
                {tr('Total Vote Final', 'Final Total Votes', '최종 총 득표수', '最終総得票数')}
              </div>
              <div className="text-2xl font-extrabold text-pink-600">
                {centerMember.points.toLocaleString(numLocale)}
              </div>
            </div>
          </div>
        )}

        {unlockedBadges.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50/90 px-4 py-3 text-xs font-extrabold text-[#24103A]">
            <span>{tr('Lencana Produser Terbuka:', 'Producer Badges Unlocked:', '획득한 프로듀서 배지:', '獲得プロデューサーバッジ:')}</span>
            {unlockedBadges.map((raw) => {
              const b = localizeBadge(raw, lang);
              return (
                <span
                  key={b.id}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 shadow-sm"
                >
                  <span>{b.icon}</span>
                  <span>{b.title}</span>
                </span>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setShowcase(true)}
            className="game-btn-pink inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold"
          >
            <Sparkles className="h-4 w-4" />
            <span>{tr('Putar Epilog W Countdown', 'Replay W Countdown Epilogue', 'W 카운트다운 에필로그 다시 보기', 'Wカウントダウンエピローグ再再生')}</span>
          </button>
          <button
            type="button"
            onClick={doShare}
            className="game-btn-pink rounded-2xl px-6 py-3 text-sm font-extrabold"
          >
            {tr('Bagikan Hasil', 'Share Results', '결과 공유하기', '結果をシェア')}
          </button>
          <button
            type="button"
            onClick={onViewFullRanking}
            className="game-btn-pink inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold"
          >
            <BarChart3 className="h-4 w-4" />
            <span>{tr('Lihat Kartu Siaran Lengkap', 'View Full Broadcast Cards', '전체 순위 카드 보기', '全順位カードを見る')}</span>
          </button>
          <button
            type="button"
            onClick={onResetGame}
            className="game-btn-pearl inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{tr('Main Ulang', 'Play Again', '다시 플레이', 'もう一度プレイ')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
