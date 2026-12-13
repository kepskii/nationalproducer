import { producerNameFor } from '../game/producerName';
import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Award,
  Crown,
  Flame,
  Globe2,
  LogIn,
  LogOut,
  Music,
  RefreshCw,
  Trophy,
  X,
} from 'lucide-react';
import { auth, signInWithGoogle, signOutProducer } from '../firebase';
import { BADGE_CATALOG, ProducerRecords } from '../game/achievements';
import {
  fetchGlobalLeaderboard,
  fetchGlobalTraineeStats,
  GlobalLeaderboardEntry,
  TraineeGlobalStat,
} from '../game/globalStats';
import { Trainee } from '../types/game';
import { FREE_PLAY_TRACKS } from './FreePlayScreen';
import { CharacterPortrait } from './CharacterPortrait';
import { useLanguage } from '../i18n';
import { localizeBadge, localizeFreePlayTrack } from '../i18n/gameData';

interface HallOfFameModalProps {
  open: boolean;
  onClose: () => void;
  records: ProducerRecords;
  trainees?: Trainee[];
  initialTab?: 'BADGES' | 'GROUPS' | 'ARCADE' | 'GLOBAL';
  onDeleteDebutGroup?: (entryId: string) => void;
}

export const HallOfFameModal: React.FC<HallOfFameModalProps> = ({
  open,
  onClose,
  records,
  trainees = [],
  initialTab = 'BADGES',
  onDeleteDebutGroup,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const [tab, setTab] = useState<'BADGES' | 'GROUPS' | 'ARCADE' | 'GLOBAL'>(initialTab);
  const [globalMode, setGlobalMode] = useState<'ONEPICK' | 'SEASON' | 'ARCADE'>('ONEPICK');
  const [cloudUser, setCloudUser] = useState<User | null>(() => auth.currentUser);
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState<string | null>(null);
  const [loadingGlobal, setLoadingGlobal] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [traineeStats, setTraineeStats] = useState<TraineeGlobalStat[]>([]);
  const [leaderboard, setLeaderboard] = useState<GlobalLeaderboardEntry[]>([]);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCloudUser(u));
    return unsub;
  }, []);

  const loadGlobalData = useCallback(async () => {
    setLoadingGlobal(true);
    setGlobalError(null);
    try {
      const [stats, lb] = await Promise.all([
        fetchGlobalTraineeStats(),
        fetchGlobalLeaderboard(),
      ]);
      setTraineeStats(stats);
      setLeaderboard(lb);
    } catch {
      setGlobalError(
        tr(
          'Gagal memuat data global. Periksa koneksi internetmu.',
          'Failed to load global stats. Please check your connection.',
          '글로벌 데이터를 불러오지 못했습니다. 네트워크를 확인하세요.',
          'グローバルデータの読み込みに失敗しました。'
        )
      );
    } finally {
      setLoadingGlobal(false);
    }
  }, [tr]);

  useEffect(() => {
    if (open && tab === 'GLOBAL') {
      void loadGlobalData();
    }
  }, [open, tab, loadGlobalData]);

  if (!open) return null;

  const unlockedCount = Object.keys(records.unlockedBadges).length;
  const totalGlobalPicks = traineeStats.reduce((s, t) => s + t.pickCount, 0);
  const filteredLeaderboard = leaderboard.filter((e) =>
    globalMode === 'ARCADE' ? e.mode === 'ARCADE' : e.mode === 'SEASON'
  );

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthErr(null);
    try {
      await signInWithGoogle();
      await loadGlobalData();
    } catch {
      setAuthErr(
        tr(
          'Login Google dibatalkan atau popup terblokir.',
          'Google sign-in was cancelled or blocked.',
          'Google 로그인이 취소되었거나 팝업이 차단되었습니다.',
          'Googleログインがキャンセルまたはブロックされました。'
        )
      );
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140826]/80 p-2 backdrop-blur-sm sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={tr('Hall of Fame dan Lencana Produser', 'Hall of Fame & Producer Badges', '명예의 전당 & 프로듀서 배지', '名誉の殿堂＆プロデューサーバッジ')}
    >
      <div className="game-panel flex h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-extrabold text-[#24103A] sm:text-2xl">
              {tr('Hall of Fame & Global Tracker', 'Hall of Fame & Global Tracker', '명예의 전당 & 글로벌 트래커', '名誉の殿堂＆グローバルトラッカー')}
            </h2>
            <p className="truncate text-xs font-semibold text-pink-700">
              {tr(
                `${unlockedCount}/${BADGE_CATALOG.length} Lencana · ${records.debutGroups.length} Grup Debut`,
                `${unlockedCount}/${BADGE_CATALOG.length} Badges · ${records.debutGroups.length} Debut Groups`,
                `${unlockedCount}/${BADGE_CATALOG.length} 배지 · ${records.debutGroups.length} 데뷔 그룹`,
                `${unlockedCount}/${BADGE_CATALOG.length} バッジ · ${records.debutGroups.length} デビューグループ`
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup Hall of Fame', 'Close Hall of Fame', '명예의 전당 닫기', '名誉の殿堂を閉じる')}
            className="game-btn-coral inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-pink-100 bg-purple-50/60 px-4 py-2 sm:px-6 no-scrollbar">
          {(
            [
              ['BADGES', tr(`Lencana (${unlockedCount}/${BADGE_CATALOG.length})`, `Badges (${unlockedCount}/${BADGE_CATALOG.length})`, `배지 (${unlockedCount}/${BADGE_CATALOG.length})`, `バッジ (${unlockedCount}/${BADGE_CATALOG.length})`)],
              ['GROUPS', tr(`Grup Debut (${records.debutGroups.length})`, `Debut Groups (${records.debutGroups.length})`, `데뷔 그룹 (${records.debutGroups.length})`, `デビュー組 (${records.debutGroups.length})`)],
              ['ARCADE', tr('Rekor Panggung Bebas', 'Free Play Records', '프리 플레이 기록', 'フリープレイ記録')],
              ['GLOBAL', tr('🌐 Global 1-Pick & Rekor', '🌐 Global 1-Pick & Rank', '🌐 글로벌 원픽 & 랭킹', '🌐 世界1pick＆ランキング')],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-purple-900 hover:bg-pink-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'BADGES' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BADGE_CATALOG.map((raw) => {
                const b = localizeBadge(raw, lang);
                const earned = records.unlockedBadges[b.id];
                return (
                  <div
                    key={b.id}
                    className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 transition-opacity ${
                      earned
                        ? 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-pink-50'
                        : 'border-purple-100 bg-purple-50/40 opacity-65'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                        earned ? 'bg-amber-200/80' : 'bg-purple-100 grayscale'
                      }`}
                    >
                      {b.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-extrabold text-[#24103A]">
                          {b.title}
                        </span>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                            earned
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          {earned ? tr('Terbuka', 'Unlocked', '획득함', '獲得済') : tr('Terkunci', 'Locked', '잠김', '未獲得')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-purple-900/80">{b.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'GROUPS' && (
            <>
              {records.debutGroups.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Crown className="mb-2 h-10 w-10 text-pink-300" />
                  <p className="text-sm font-extrabold text-[#24103A]">
                    {tr('Belum Ada Grup Debut Tersimpan', 'No Saved Debut Groups Yet', '저장된 데뷔 그룹이 아직 없습니다', '保存されたデビューグループはまだありません')}
                  </p>
                  <p className="mt-1 max-w-sm text-xs font-medium text-purple-900/75">
                    {tr(
                      'Selesaikan perjalanan 7 episode hingga Malam Final Debut agar grup lineup pertamamu tercatat di sini.',
                      'Complete the 7-episode journey to Final Debut Night to record your first debut lineup here.',
                      '7화 파이널 데뷔 나이트까지 완주하면 첫 데뷔 라인업이 이곳에 기록됩니다.',
                      '第7話のファイナルデビューナイトまで完走すると、ここに記録されます。'
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {records.debutGroups.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-2xl border-2 border-pink-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pink-100 pb-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <Award className="h-4 w-4 text-pink-600" />
                            <h3 className="font-display text-lg font-black text-[#24103A]">
                              {g.debutName}
                            </h3>
                          </div>
                          <p className="text-xs font-bold text-pink-700">
                            {tr(
                              `Center #1: ${g.centerName} · Biasmu: ${g.biasName} (#${g.biasRank})`,
                              `#1 Center: ${g.centerName} · Your Bias: ${g.biasName} (#${g.biasRank})`,
                              `1위 센터: ${g.centerName} · 최애: ${g.biasName} (${g.biasRank}위)`,
                              `1位センター: ${g.centerName} · 推し: ${g.biasName} (${g.biasRank}位)`
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="font-mono-num text-right text-xs font-extrabold text-purple-800">
                            {g.totalVotes.toLocaleString(numLocale)} pts
                          </div>
                          {onDeleteDebutGroup && (
                            <button
                              type="button"
                              onClick={() => onDeleteDebutGroup(g.id)}
                              className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-700 hover:bg-rose-200 transition-colors"
                              title={tr('Hapus grup debut ini', 'Delete this debut group', '이 데뷔 그룹 삭제', 'このデビューグループを削除')}
                            >
                              🗑️ {tr('Hapus', 'Delete', '삭제', '削除')}
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {g.members.map((m, i) => (
                          <span
                            key={m.id}
                            className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                              i === 0
                                ? 'bg-amber-200 text-[#24103A]'
                                : 'bg-purple-50 text-purple-900'
                            }`}
                          >
                            #{i + 1} {m.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'ARCADE' && (
            <div className="space-y-2.5">
              {FREE_PLAY_TRACKS.map((rawTrack) => {
                const track = localizeFreePlayTrack(rawTrack, lang);
                const rec = records.arcadeScores[track.id];
                return (
                  <div
                    key={track.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border-2 border-purple-100 bg-white px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Music className="h-4 w-4 shrink-0 text-pink-600" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-[#24103A]">
                          {track.title}
                        </div>
                        <div className="truncate text-[11px] font-semibold text-purple-800/75">
                          {track.subtitle}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono-num">
                      {rec ? (
                        <>
                          <div className="text-sm font-extrabold text-pink-600">
                            {rec.bestScore.toLocaleString(numLocale)} pts
                          </div>
                          <div className="text-[11px] font-bold text-purple-900">
                            {tr('Akurasi', 'Accuracy', '정확도', '精度')} {rec.bestAcc}% · {rec.difficulty}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs font-semibold text-purple-400">
                          {tr('Belum dimainkan', 'Not played yet', '플레이 기록 없음', '未プレイ')}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'GLOBAL' && (
            <div className="space-y-4">
              {/* Cloud Account Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-purple-200 bg-gradient-to-r from-purple-50 via-white to-pink-50 p-3.5 shadow-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-900 text-amber-300">
                    <Globe2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-black text-[#24103A] sm:text-sm">
                      {cloudUser
                        ? tr(
                            `Terhubung: ${producerNameFor(cloudUser) || 'National Producer'}`,
                            `Synced: ${producerNameFor(cloudUser) || 'National Producer'}`,
                            `연동됨: ${producerNameFor(cloudUser) || '국민 프로듀서'}`,
                            `連携中: ${producerNameFor(cloudUser) || '国民プロデューサー'}`
                          )
                        : tr(
                            'Sinkronisasi Produser Global (Opsional)',
                            'Global Producer Sync (Optional)',
                            '글로벌 프로듀서 계정 연동 (선택)',
                            'グローバル連携（任意）'
                          )}
                    </div>
                    <p className="text-[11px] font-medium text-purple-900/75">
                      {cloudUser
                        ? tr(
                            'Pilihan 1-Pick & rekor musimmu otomatis tercatat di papan peringkat dunia!',
                            'Your 1-Pick votes & top records automatically sync to the global board!',
                            '원픽 투표와 데뷔·아케이드 최고 기록이 글로벌 보드에 자동 반영됩니다!',
                            '1pick投票やハイスコアが世界ランキングに自動登録されます！'
                          )
                        : tr(
                            'Masuk dengan Google agar 1-Pick dan skor debutmu masuk leaderboard dunia.',
                            'Sign in with Google to record your 1-Pick votes & top scores worldwide.',
                            'Google 로그인으로 내 원픽 투표와 데뷔 기록을 글로벌 랭킹에 등록하세요.',
                            'Googleログインであなたの1pickと記録を世界ランキングへ登録できます。'
                          )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadGlobalData()}
                    disabled={loadingGlobal}
                    className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-xs font-extrabold text-purple-900 hover:bg-purple-50 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingGlobal ? 'animate-spin' : ''}`} />
                    <span>{tr('Muat Ulang', 'Refresh', '새로고침', '更新')}</span>
                  </button>

                  {cloudUser ? (
                    <button
                      type="button"
                      onClick={() => void signOutProducer()}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{tr('Keluar', 'Sign Out', '로그아웃', 'ログアウト')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => void handleGoogleSignIn()}
                      className="game-btn-pink inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold disabled:opacity-50"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>{tr('Masuk Google', 'Google Sign-In', 'Google 로그인', 'Googleログイン')}</span>
                    </button>
                  )}
                </div>
              </div>

              {authErr && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">
                  {authErr}
                </div>
              )}

              {/* Sub-mode pills */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['ONEPICK', tr('🔥 Global 1-Pick Tracker', '🔥 Global 1-Pick Tracker', '🔥 글로벌 원픽 순위', '🔥 世界1pickランキング')],
                    ['SEASON', tr('👑 Top Musim Debut', '👑 Global Debut Runs', '👑 파이널 데뷔 랭킹', '👑 デビューTOP記録')],
                    ['ARCADE', tr('🎵 Top Panggung Bebas', '🎵 Global Arcade Highs', '🎵 아케이드 최고점', '🎵 フリープレイ記録')],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setGlobalMode(m)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      globalMode === m
                        ? 'border-purple-900 bg-purple-900 text-amber-200'
                        : 'border-purple-200 bg-white text-purple-900 hover:bg-purple-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {globalError && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800">
                  {globalError}
                </div>
              )}

              {loadingGlobal ? (
                <div className="py-10 text-center text-xs font-bold text-purple-800/70">
                  {tr('Mengambil data panggung global...', 'Loading global stage records...', '글로벌 데이터를 불러오는 중...', 'グローバル記録を読み込み中...')}
                </div>
              ) : globalMode === 'ONEPICK' ? (
                traineeStats.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/40 py-10 text-center">
                    <Flame className="mx-auto mb-2 h-8 w-8 text-pink-500" />
                    <p className="text-sm font-extrabold text-[#24103A]">
                      {tr(
                        'Belum ada suara Global 1-Pick tercatat',
                        'No Global 1-Pick votes recorded yet',
                        '아직 등록된 글로벌 원픽 투표가 없습니다',
                        'まだ世界1pick投票がありません'
                      )}
                    </p>
                    <p className="mx-auto mt-1 max-w-sm text-xs font-medium text-purple-900/75">
                      {tr(
                        'Masuk dengan Google lalu pilih bias di Episode 1 untuk menjadi National Producer pertama di grafik global!',
                        'Sign in with Google and lock your Episode 1 bias to kick off the global 1-Pick chart!',
                        'Google 로그인 후 1화에서 최애를 확정하면 글로벌 원픽 차트에 반영됩니다!',
                        'Googleログイン後に第1話で推しを確定すると、ここに世界1pickが集計されます！'
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {traineeStats.slice(0, 20).map((st, idx) => {
                      const tObj = trainees.find((t) => t.id === st.traineeId);
                      const share =
                        totalGlobalPicks > 0
                          ? Math.round((st.pickCount / totalGlobalPicks) * 1000) / 10
                          : 0;
                      return (
                        <div
                          key={st.traineeId}
                          className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 ${
                            idx === 0
                              ? 'border-amber-400 bg-gradient-to-r from-amber-50 to-pink-50'
                              : idx < 3
                                ? 'border-pink-200 bg-white'
                                : 'border-purple-100 bg-white'
                          }`}
                        >
                          <div className="w-7 text-center font-mono-num text-sm font-black text-pink-600">
                            #{idx + 1}
                          </div>
                          {tObj ? (
                            <CharacterPortrait trainee={tObj} size="xs" showCrown={idx === 0} />
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-sm font-extrabold text-[#24103A]">
                                {st.name}
                              </span>
                              <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-black text-purple-800">
                                {st.cat}-Group
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-pink-500 to-amber-400"
                                style={{ width: `${Math.max(4, Math.min(100, share * 2.5))}%` }}
                              />
                            </div>
                          </div>
                          <div className="shrink-0 text-right font-mono-num">
                            <div className="text-xs font-black text-[#24103A]">
                              {st.pickCount.toLocaleString(numLocale)} {tr('1-Pick', '1-Picks', '원픽', '1pick')} ({share}%)
                            </div>
                            <div className="text-[10px] font-bold text-pink-700">
                              {st.debutCount} {tr('Debut', 'Debuts', '데뷔', 'デビュー')} · {st.centerCount} {tr('Center', 'Centers', '센터', 'センター')}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : filteredLeaderboard.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/40 py-10 text-center">
                  <Trophy className="mx-auto mb-2 h-8 w-8 text-amber-500" />
                  <p className="text-sm font-extrabold text-[#24103A]">
                    {tr('Papan Peringkat Global Masih Kosong', 'Global Leaderboard Is Empty', '글로벌 랭킹 기록이 아직 없습니다', 'グローバルランキングはまだ空です')}
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs font-medium text-purple-900/75">
                    {tr(
                      'Tamatkan Episode 7 atau mainkan Free Stage saat login Google untuk mencetak rekor dunia pertamamu!',
                      'Finish Episode 7 or clear a Free Stage song while signed in with Google to post the first world record!',
                      'Google 로그인 상태로 7화를 완주하거나 아케이드를 플레이해 첫 글로벌 기록을 세워보세요!',
                      'Googleログイン中に第7話を完走またはフリーステージをプレイして最初の一位を目指そう！'
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredLeaderboard.slice(0, 25).map((entry, idx) => (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 ${
                        idx === 0
                          ? 'border-amber-400 bg-gradient-to-r from-amber-50 to-white'
                          : 'border-purple-100 bg-white'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-7 text-center font-mono-num text-sm font-black text-pink-600">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-extrabold text-[#24103A]">
                              {entry.producerName}
                            </span>
                            <span className="rounded bg-purple-900 px-1.5 py-0.5 text-[10px] font-black text-amber-200">
                              {entry.difficulty}
                            </span>
                          </div>
                          <div className="truncate text-[11px] font-semibold text-purple-800/80">
                            {entry.mode === 'SEASON'
                              ? `${entry.debutName}${entry.fandomName ? ` (${entry.fandomName})` : ''} · ${entry.biasName} (#${entry.rankOrAcc})`
                              : `${entry.biasName} · ${entry.rankOrAcc}% ${tr('Akurasi', 'Acc', '정확도', '精度')}`}
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 font-mono-num text-right">
                        <div className="text-sm font-black text-pink-600">
                          {entry.score.toLocaleString(numLocale)} pts
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
