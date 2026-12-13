import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  Crown,
  Sparkles,
  Trophy,
  Users,
  X,
  RefreshCw,
  Flame,
  Award,
  Globe,
  ChevronRight,
  Trash2,
  UploadCloud,
  CheckCircle2,
} from 'lucide-react';
import { auth, signInWithGoogle } from '../firebase';
import { isDeveloperUser } from '../game/developer';
import { Trainee, RegionCode } from '../types/game';
import { HallOfFameEntry, ProducerRecords } from '../game/achievements';
import {
  deleteDebutGroupFromGlobal,
  deleteGlobalLeaderboardEntryById,
  deleteGlobalTraineeStat,
  fetchGlobalLeaderboard,
  fetchGlobalTraineeStats,
  GlobalLeaderboardEntry,
  publishDebutGroupToGlobal,
  TraineeGlobalStat,
} from '../game/globalStats';
import {
  buildGlobalDebutRankings,
  buildGlobalPickRankings,
  buildRecentDebutGroups,
  buildTopCenterMembers,
  GlobalDebutTraineeEntry,
  isDebutGroupSynced,
  RecentDebutGroup,
  TopCenterEntry,
} from '../game/globalDebut';
import { CharacterPortrait } from './CharacterPortrait';
import { useLanguage } from '../i18n';

interface GlobalDebutModalProps {
  open: boolean;
  onClose: () => void;
  roster: Trainee[];
  records?: ProducerRecords;
  initialTab?: 'CENTERS' | 'GROUPS' | 'MEMBERS';
  isDeveloper?: boolean;
  onPosted?: () => void;
}

const REGION_BADGES: Record<RegionCode, { label: string; bg: string; text: string }> = {
  K: { label: 'K-Group', bg: 'bg-blue-900/60 border-blue-400/50', text: 'text-blue-200' },
  J: { label: 'J-Group', bg: 'bg-rose-900/60 border-rose-400/50', text: 'text-rose-200' },
  G: { label: 'G-Group', bg: 'bg-emerald-900/60 border-emerald-400/50', text: 'text-emerald-200' },
};

export const GlobalDebutModal: React.FC<GlobalDebutModalProps> = ({
  open,
  onClose,
  roster,
  records,
  initialTab = 'CENTERS',
  isDeveloper = false,
  onPosted,
}) => {
  const { tr, numLocale } = useLanguage();
  const [tab, setTab] = useState<'CENTERS' | 'GROUPS' | 'MEMBERS'>(initialTab);
  const [regionFilter, setRegionFilter] = useState<'ALL' | 'K' | 'J' | 'G'>('ALL');
  const [memberMetric, setMemberMetric] = useState<'DEBUT' | 'PICK'>('DEBUT');
  const [loading, setLoading] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [traineeStats, setTraineeStats] = useState<TraineeGlobalStat[]>([]);
  const [leaderboard, setLeaderboard] = useState<GlobalLeaderboardEntry[]>([]);
  const [cloudUser, setCloudUser] = useState<User | null>(() => auth.currentUser);
  const [postingId, setPostingId] = useState<string | null>(null);
  const [postingAll, setPostingAll] = useState(false);
  const [postNotice, setPostNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingDevDelete, setPendingDevDelete] = useState<
    | { kind: 'GROUP'; group: RecentDebutGroup }
    | { kind: 'TRAINEE'; traineeId: string; name: string }
    | null
  >(null);
  const [devDeleting, setDevDeleting] = useState(false);

  const devActive = isDeveloper || isDeveloperUser(cloudUser);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCloudUser(u));
    return unsub;
  }, []);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setPostNotice(null);
      setPendingDevDelete(null);
    }
  }, [open, initialTab]);

  const loadCloudStats = useCallback(async () => {
    setLoading(true);
    setCloudError(null);
    try {
      const [stats, lb] = await Promise.all([
        fetchGlobalTraineeStats(),
        fetchGlobalLeaderboard('SEASON'),
      ]);
      setTraineeStats(stats || []);
      setLeaderboard(lb || []);
    } catch {
      setCloudError(
        tr(
          'Gagal memuat data global dari server. Coba tekan Perbarui.',
          'Failed to load global data from server. Try tapping Refresh.',
          '서버에서 글로벌 데이터를 불러오지 못했습니다. 새로고침을 눌러 주세요.',
          'サーバーからグローバルデータを読み込めませんでした。更新を押してください。'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [tr]);

  useEffect(() => {
    if (open) {
      void loadCloudStats();
    }
  }, [open, loadCloudStats]);

  const ensureSignedInUser = async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    try {
      return await signInWithGoogle();
    } catch {
      setPostNotice({
        type: 'err',
        text: tr(
          'Login Google diperlukan untuk memposting grup ke Global Hub.',
          'Google sign-in is required to post groups to Global Hub.',
          '글로벌 허브에 그룹을 게시하려면 Google 로그인이 필요합니다.',
          'グローバルハブへ投稿するにはGoogleログインが必要です。'
        ),
      });
      return null;
    }
  };

  const handlePostEntry = async (entry: HallOfFameEntry) => {
    setPostNotice(null);
    setPostingId(entry.id);
    try {
      const user = await ensureSignedInUser();
      if (!user) return;
      const posted = await publishDebutGroupToGlobal(entry);
      setLeaderboard((prev) => [posted, ...prev.filter((e) => e.id !== posted.id)]);
      onPosted?.();
      setPostNotice({
        type: 'ok',
        text: tr(
          `"${entry.debutName}" berhasil diposting ke Global Hub!`,
          `"${entry.debutName}" posted to Global Hub!`,
          `"${entry.debutName}" 그룹이 글로벌 허브에 게시되었습니다!`,
          `「${entry.debutName}」をグローバルハブに投稿しました！`
        ),
      });
    } catch {
      setPostNotice({
        type: 'err',
        text: tr(
          'Gagal memposting ke Global Hub. Periksa koneksi lalu coba lagi.',
          'Failed to post to Global Hub. Check your connection and try again.',
          '글로벌 허브 게시에 실패했습니다. 연결을 확인하고 다시 시도하세요.',
          '投稿に失敗しました。接続を確認して再試行してください。'
        ),
      });
    } finally {
      setPostingId(null);
    }
  };

  const unpostedLocalGroups = useMemo(() => {
    const locals = records?.debutGroups ?? [];
    return locals.filter((g) => !isDebutGroupSynced(g, leaderboard, cloudUser?.uid));
  }, [records, leaderboard, cloudUser]);

  const handlePostAllUnposted = async () => {
    if (unpostedLocalGroups.length === 0) return;
    setPostNotice(null);
    setPostingAll(true);
    try {
      const user = await ensureSignedInUser();
      if (!user) return;
      const uploaded: GlobalLeaderboardEntry[] = [];
      for (const entry of unpostedLocalGroups) {
        const res = await publishDebutGroupToGlobal(entry);
        uploaded.push(res);
      }
      if (uploaded.length > 0) {
        const uploadedIds = new Set(uploaded.map((u) => u.id));
        setLeaderboard((prev) => [...uploaded, ...prev.filter((e) => !uploadedIds.has(e.id))]);
        onPosted?.();
        setPostNotice({
          type: 'ok',
          text: tr(
            `${uploaded.length} grup debut berhasil diposting ke Global Hub!`,
            `${uploaded.length} debut group(s) posted to Global Hub!`,
            `${uploaded.length}개 데뷔 그룹이 글로벌 허브에 게시되었습니다!`,
            `${uploaded.length}組のデビューグループを投稿しました！`
          ),
        });
      }
    } catch {
      setPostNotice({
        type: 'err',
        text: tr(
          'Sebagian grup gagal diposting. Coba tekan lagi.',
          'Some groups failed to post. Please try again.',
          '일부 그룹 게시에 실패했습니다. 다시 시도해 주세요.',
          '一部のグループの投稿に失敗しました。もう一度お試しください。'
        ),
      });
    } finally {
      setPostingAll(false);
    }
  };

  const topCenters = useMemo(
    () => buildTopCenterMembers(traineeStats, roster),
    [traineeStats, roster]
  );

  const debutRankings = useMemo(
    () =>
      memberMetric === 'PICK'
        ? buildGlobalPickRankings(traineeStats, roster, regionFilter)
        : buildGlobalDebutRankings(traineeStats, roster, regionFilter),
    [traineeStats, roster, regionFilter, memberMetric]
  );

  const recentGroups = useMemo(
    () => buildRecentDebutGroups(leaderboard, records, roster, cloudUser?.uid),
    [leaderboard, records, roster, cloudUser]
  );

  const handleConfirmDevDelete = async () => {
    if (!pendingDevDelete || devDeleting || !devActive) return;
    setDevDeleting(true);
    setPostNotice(null);
    try {
      if (pendingDevDelete.kind === 'GROUP') {
        const g = pendingDevDelete.group;
        if (g.isLocal && g.localEntry) {
          const deletedIds = await deleteDebutGroupFromGlobal(g.localEntry);
          const delSet = new Set(deletedIds);
          setLeaderboard((prev) => prev.filter((row) => !delSet.has(row.id)));
        } else {
          await deleteGlobalLeaderboardEntryById(g.id);
          setLeaderboard((prev) => prev.filter((row) => row.id !== g.id));
        }
        onPosted?.();
        setPostNotice({
          type: 'ok',
          text: tr(
            `"${g.debutName}" telah dihapus dari Global Hub.`,
            `"${g.debutName}" has been removed from Global Hub.`,
            `"${g.debutName}" 그룹이 글로벌 허브에서 삭제되었습니다.`,
            `「${g.debutName}」をグローバルハブから削除しました。`
          ),
        });
      } else {
        await deleteGlobalTraineeStat(pendingDevDelete.traineeId);
        setTraineeStats((prev) => prev.filter((s) => s.traineeId !== pendingDevDelete.traineeId));
        onPosted?.();
        setPostNotice({
          type: 'ok',
          text: tr(
            `Statistik global "${pendingDevDelete.name}" berhasil dihapus.`,
            `Global stats for "${pendingDevDelete.name}" deleted.`,
            `"${pendingDevDelete.name}" 글로벌 통계가 삭제되었습니다.`,
            `「${pendingDevDelete.name}」のグローバル統計を削除しました。`
          ),
        });
      }
      setPendingDevDelete(null);
    } catch {
      setPostNotice({
        type: 'err',
        text: tr(
          'Gagal menghapus data dari Global Hub. Coba lagi.',
          'Failed to delete entry from Global Hub. Please try again.',
          '글로벌 허브 삭제에 실패했습니다.',
          'グローバルハブからの削除に失敗しました。'
        ),
      });
    } finally {
      setDevDeleting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0417]/85 p-2 backdrop-blur-md sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={tr('Statistik Global Debut & Top Center', 'Global Debut & Top Center Tracker', '글로벌 데뷔 및 센터 순위')}
    >
      <div className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-amber-300/40 bg-gradient-to-b from-[#1e0e33] via-[#150926] to-[#0e0419] text-[#fbf5e6] shadow-[0_0_40px_rgba(226,181,86,0.25)] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-300/20 bg-[#25123d]/80 px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-amber-300 animate-pulse" />
              <h2 className="truncate font-display text-lg font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 sm:text-2xl">
                {tr('Global Debut Hub', 'Global Debut Hub', '글로벌 데뷔 허브')}
              </h2>
            </div>
            <p className="truncate text-xs font-semibold text-purple-200/80">
              {tr(
                'Top 5 Center #1 · Grup Debut Terbaru · Peringkat Debut Trainee',
                'Top 5 #1 Centers · Newly Debuted Groups · Trainee Debut Frequency',
                'Top 5 센터 · 최신 데뷔 그룹 · 연습생 글로벌 데뷔 순위'
              )}
              {devActive && ' · 🛡️ Mode Developer'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadCloudStats()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-purple-950/70 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-purple-900/80 disabled:opacity-50 transition-colors"
              title={tr('Perbarui Data', 'Refresh Data', '새로고침')}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-amber-300' : ''}`} />
              <span className="hidden sm:inline">{tr('Perbarui', 'Refresh', '새로고침')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={tr('Tutup', 'Close', '닫기')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/30 bg-purple-950/80 text-amber-200 hover:bg-rose-900/50 hover:text-rose-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-amber-300/15 bg-[#170a2b]/90 px-4 py-2.5 sm:px-6 no-scrollbar">
          {(
            [
              ['CENTERS', `👑 ${tr('Top 5 Center Member', 'Top 5 Center Members', 'Top 5 센터 멤버')}`],
              ['GROUPS', `🌟 ${tr(`Grup Debut Baru (${recentGroups.length})`, `New Debut Groups (${recentGroups.length})`, `신규 데뷔 그룹 (${recentGroups.length})`)}`],
              ['MEMBERS', `💎 ${tr('Global Member Debut', 'Global Trainee Debuts', '글로벌 연습생 데뷔 순위')}`],
            ] as const
          ).map(([tId, label]) => (
            <button
              key={tId}
              type="button"
              onClick={() => setTab(tId)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap transition-all ${
                tab === tId
                  ? 'border border-amber-300/60 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 text-[#250d42] shadow-[0_0_15px_rgba(245,197,66,0.35)]'
                  : 'border border-purple-800/40 bg-purple-950/40 text-purple-200 hover:bg-purple-900/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {cloudError && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-400/50 bg-rose-950/60 px-4 py-3 text-xs font-semibold text-rose-100">
              <span>{cloudError}</span>
              <button
                type="button"
                onClick={() => void loadCloudStats()}
                className="shrink-0 rounded-lg border border-rose-300/50 bg-rose-800/60 px-3 py-1 font-bold text-white hover:bg-rose-700/70"
              >
                {tr('Coba lagi', 'Retry', '재시도', '再試行')}
              </button>
            </div>
          )}

          {loading && traineeStats.length === 0 && leaderboard.length === 0 && (
            <div className="rounded-2xl border border-amber-300/20 bg-purple-950/40 py-10 text-center text-xs font-bold text-amber-200">
              {tr('Memuat data global…', 'Loading global data…', '글로벌 데이터 불러오는 중…', 'グローバルデータを読み込み中…')}
            </div>
          )}

          {/* TAB 1: TOP 5 CENTER MEMBER */}
          {tab === 'CENTERS' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-300/30 bg-gradient-to-r from-amber-500/10 via-purple-900/20 to-purple-950/30 p-3.5 text-xs text-amber-100 flex items-center gap-3">
                <Crown className="h-6 w-6 shrink-0 text-amber-300" />
                <div>
                  <b className="text-amber-200">{tr('Tahta Puncak Piramida Debut', 'The Summit of Debut Pyramid', '데뷔 피라미드 정상')}</b>
                  <p className="text-purple-200/80 mt-0.5">
                    {tr(
                      '5 Trainee paling dominan yang paling sering dinobatkan sebagai Center #1 pilihan para produser di seluruh dunia.',
                      'The 5 most dominant trainees who crowned Center #1 by producers worldwide.',
                      '전 세계 프로듀서들에게 가장 많이 센터(1위)로 선택된 상위 5명의 연습생입니다.'
                    )}
                  </p>
                </div>
              </div>

              {/* Podium Visual: #1 in center, #2 left, #3 right */}
              {topCenters.length >= 3 && (
                <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end pt-4 pb-2">
                  {/* #2 */}
                  <div className="flex flex-col items-center rounded-2xl border border-slate-300/40 bg-[#1f1136]/90 p-3 text-center shadow-lg order-1">
                    <div className="relative">
                      <CharacterPortrait trainee={topCenters[1].trainee} size="md" />
                      <span className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-300 font-black text-[#1a0f2e] text-xs shadow">
                        #2
                      </span>
                    </div>
                    <div className="mt-2 text-xs font-black text-slate-100 truncate w-full">
                      {topCenters[1].name}
                    </div>
                    <span className="mt-1 rounded-md border border-slate-400/40 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                      {topCenters[1].centerCount}x {tr('Center #1', 'Center #1', '센터 #1')}
                    </span>
                  </div>

                  {/* #1 Center King / Queen */}
                  <div className="flex flex-col items-center rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-[#381a5c] via-[#240e3b] to-[#160729] p-4 text-center shadow-[0_0_30px_rgba(245,197,66,0.35)] order-2 scale-105">
                    <div className="relative">
                      <CharacterPortrait trainee={topCenters[0].trainee} size="lg" showCrown />
                      <span className="absolute -top-3 -right-3 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 font-black text-[#250d42] text-sm shadow-md animate-bounce">
                        👑
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-black text-amber-200 truncate w-full">
                      {topCenters[0].name}
                    </div>
                    <div className="text-[11px] font-bold text-amber-300/90">
                      {topCenters[0].country} · {topCenters[0].cat}-Group
                    </div>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/60 px-3 py-0.5 text-xs font-black text-amber-200">
                      🏆 {topCenters[0].centerCount}x {tr('Center Nasional', 'National Center', '국민 센터')}
                    </span>
                  </div>

                  {/* #3 */}
                  <div className="flex flex-col items-center rounded-2xl border border-amber-700/50 bg-[#1f1136]/90 p-3 text-center shadow-lg order-3">
                    <div className="relative">
                      <CharacterPortrait trainee={topCenters[2].trainee} size="md" />
                      <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-700 font-black text-amber-100 text-xs shadow">
                        #3
                      </span>
                    </div>
                    <div className="mt-2 text-xs font-black text-amber-200 truncate w-full">
                      {topCenters[2].name}
                    </div>
                    <span className="mt-1 rounded-md border border-amber-700/50 px-2 py-0.5 text-[10px] font-bold text-amber-300/90">
                      {topCenters[2].centerCount}x {tr('Center #1', 'Center #1', '센터 #1')}
                    </span>
                  </div>
                </div>
              )}

              {/* Full Top 5 List */}
              {!loading && topCenters.length === 0 ? (
                <div className="rounded-2xl border border-purple-800/50 bg-purple-950/40 px-4 py-8 text-center text-xs text-purple-200/80">
                  {tr(
                    'Belum ada data Center #1 global. Selesaikan musim sambil masuk Google agar datamu muncul di sini.',
                    'No global #1 Center records yet. Finish a season while signed in with Google to appear here.',
                    '아직 글로벌 센터 1위 기록이 없습니다. Google 로그인 상태로 시즌을 완료해 보세요.',
                    'まだグローバルセンター1位の記録がありません。Googleログイン状態でシーズンを完走すると表示されます。'
                  )}
                </div>
              ) : (
                <div className="space-y-2 mt-4">
                  {topCenters.map((item) => {
                    const reg = REGION_BADGES[item.cat];
                    return (
                      <div
                        key={item.traineeId}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-all ${
                          item.rank === 1
                            ? 'border-amber-300/60 bg-gradient-to-r from-amber-400/15 via-purple-900/30 to-purple-950/40'
                            : 'border-purple-800/40 bg-purple-950/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                              item.rank === 1
                                ? 'bg-amber-300 text-[#250d42]'
                                : item.rank === 2
                                ? 'bg-slate-300 text-[#1a0f2e]'
                                : item.rank === 3
                                ? 'bg-amber-700 text-amber-100'
                                : 'bg-purple-900/80 text-purple-200'
                            }`}
                          >
                            #{item.rank}
                          </span>
                          <CharacterPortrait trainee={item.trainee} size="sm" showCrown={item.rank === 1} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-sm text-amber-100 truncate">
                                {item.name}
                              </span>
                              <span className={`rounded-md border px-1.5 py-0.2 text-[10px] font-bold ${reg.bg} ${reg.text}`}>
                                {item.cat}
                              </span>
                            </div>
                            <div className="text-[11px] text-purple-300/80">
                              {item.country} · {item.debutCount}x {tr('Debut Total', 'Total Debuts', '총 데뷔')}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono-num text-sm font-black text-amber-300">
                            {item.centerCount}x 👑
                          </div>
                          <div className="text-[10px] font-semibold text-purple-300/70">
                            {tr('Menang Center #1', 'Center #1 Wins', '센터 1위 달성')}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: GRUP DEBUT BARU */}
          {tab === 'GROUPS' && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-amber-300/30 bg-purple-950/40 p-3 text-xs text-amber-100 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>{tr('Feed langsung grup yang sukses debut dari seluruh produser:', 'Live feed of freshly debuted groups by producers:', '프로듀서들이 성공적으로 데뷔시킨 그룹 목록:')}</span>
                </span>
                <span className="text-[11px] font-bold text-amber-200/80">
                  {recentGroups.length} {tr('Grup Terdata', 'Groups Recorded', '그룹 기록됨')}
                </span>
              </div>

              {postNotice && (
                <div
                  role="status"
                  className={`rounded-2xl border px-4 py-2.5 text-xs font-bold ${
                    postNotice.type === 'ok'
                      ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                      : 'border-rose-400/50 bg-rose-950/60 text-rose-100'
                  }`}
                >
                  {postNotice.text}
                </div>
              )}

              {!loading && unpostedLocalGroups.length > 0 && (
                <div className="flex flex-col gap-3 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#3a1763]/90 to-[#240d42]/90 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-xs font-black text-amber-200">
                      {tr(
                        `${unpostedLocalGroups.length} grup debut dari perangkat ini belum ada di Global Hub`,
                        `${unpostedLocalGroups.length} debut group(s) on this device aren't on Global Hub yet`,
                        `이 기기의 데뷔 그룹 ${unpostedLocalGroups.length}개가 아직 글로벌 허브에 없습니다`,
                        `この端末のデビュー組${unpostedLocalGroups.length}件がまだグローバルハブにありません`
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-purple-200/85">
                      {tr(
                        'Posting ke Global Hub agar grup lama maupun baru muncul di semua perangkat.',
                        'Post to Global Hub so past and recent groups appear across all devices.',
                        '모든 기기에서 보이도록 글로벌 허브에 게시하세요.',
                        'すべての端末で表示されるようグローバルハブへ投稿しましょう。'
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={postingAll || Boolean(postingId)}
                    onClick={() => void handlePostAllUnposted()}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] to-[#e2b556] px-4 py-2 text-xs font-black text-[#250d42] shadow-sm transition hover:brightness-105 disabled:opacity-50"
                  >
                    <UploadCloud className="h-4 w-4" />
                    <span>
                      {postingAll
                        ? tr('Memposting…', 'Posting…', '게시 중…', '投稿中…')
                        : cloudUser
                          ? tr('Posting ke Global Hub', 'Post to Global Hub', '글로벌 허브에 게시', 'グローバルハブへ投稿')
                          : tr('Masuk Google & Posting', 'Sign in & Post', '로그인 후 게시', 'ログインして投稿')}
                    </span>
                  </button>
                </div>
              )}

              {recentGroups.map((g) => (
                <div
                  key={g.id}
                  className={`rounded-2xl border p-4 transition-all shadow-md ${
                    g.isLocal
                      ? 'border-amber-300/70 bg-gradient-to-br from-[#3b1a59] via-[#260f3d] to-[#1a082b]'
                      : 'border-purple-800/50 bg-[#1c0c32]/80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-800/40 pb-2.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Award className="h-5 w-5 text-amber-300" />
                        <h3 className="font-display text-lg font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-400">
                          {g.debutName}
                        </h3>
                        {g.isLocal && (
                          <span className="rounded-full bg-amber-400/20 border border-amber-300/60 px-2 py-0.5 text-[10px] font-black text-amber-200">
                            ⭐ {tr('Grupmu', 'Your Group', '내 그룹')}
                          </span>
                        )}
                        {g.isLocal && g.isSynced && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>{tr('Tersinkron Global', 'Synced Globally', '글로벌 동기화됨')}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-purple-200/80 mt-0.5">
                        {tr('Produser', 'Producer', '프로듀서')}: <b className="text-amber-100">{g.producerName}</b>
                        {g.centerName ? (
                          <> · Center #1: <b className="text-amber-300">{g.centerName}</b></>
                        ) : null}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {g.isLocal && !g.isSynced && g.localEntry && (
                        <button
                          type="button"
                          disabled={postingAll || postingId === g.id}
                          onClick={() => void handlePostEntry(g.localEntry!)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#fff0b8]/70 bg-gradient-to-r from-amber-300 to-yellow-400 px-3 py-1.5 text-[11px] font-black text-[#250d42] transition hover:brightness-105 disabled:opacity-50"
                        >
                          <UploadCloud className="h-3.5 w-3.5" />
                          <span>
                            {postingId === g.id
                              ? tr('Memposting…', 'Posting…', '게시 중…')
                              : tr('Posting ke Global Hub', 'Post to Global Hub', '글로벌 허브에 게시')}
                          </span>
                        </button>
                      )}
                      {devActive && (!g.isLocal || g.isSynced) && (
                        <button
                          type="button"
                          disabled={devDeleting}
                          onClick={() => setPendingDevDelete({ kind: 'GROUP', group: g })}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-rose-400/50 bg-rose-950/70 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 transition hover:bg-rose-900/80 disabled:opacity-50 cursor-pointer"
                          title={tr('Hapus dari Global Hub (Developer)', 'Delete from Global Hub (Developer)', '글로벌 허브에서 삭제', 'グローバルハブから削除')}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{tr('Hapus', 'Delete', '삭제', '削除')}</span>
                        </button>
                      )}
                      <div className="text-right font-mono-num text-xs">
                        <div className="font-extrabold text-amber-300">
                          {g.score.toLocaleString(numLocale)} pts
                        </div>
                        <div className="text-[10px] text-purple-300/60">
                          Bias #{g.biasRank}: {g.biasName}
                        </div>
                      </div>
                    </div>
                  </div>

                  {g.members && g.members.length > 0 && (
                    <div className="mt-3">
                      {g.members.length > 1 ? (
                        <>
                          <div className="text-[11px] font-bold text-purple-300/80 mb-1.5">
                            {tr(
                              `Lineup ${g.members.length} Member Debut:`,
                              `${g.members.length} Debut Member Lineup:`,
                              `${g.members.length}인 데뷔 멤버 라인업:`,
                              `${g.members.length}人デビューメンバーラインナップ:`
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {g.members.map((m, idx) => {
                              const isCenter = idx === 0;
                              const isBias = m.id === g.biasId;
                              return (
                                <span
                                  key={m.id || idx}
                                  className={`rounded-lg px-2 py-1 text-[11px] font-bold flex items-center gap-1 ${
                                    isCenter
                                      ? 'bg-amber-400 text-[#250d42]'
                                      : isBias
                                      ? 'bg-pink-900/70 text-pink-100 border border-pink-400/70'
                                      : 'bg-purple-900/60 text-purple-100 border border-purple-700/40'
                                  }`}
                                >
                                  {isCenter ? '👑' : `#${idx + 1}`} {m.name}
                                  {!isCenter && isBias ? ' ❤️' : ''}
                                </span>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-[11px] font-bold text-purple-300/80 mb-1.5">
                            {tr(
                              'Member Terdata (Arsip Lama):',
                              'Recorded Member (Legacy Entry):',
                              '기록된 멤버 (이전 기록):',
                              '記録済みメンバー（旧記録）:'
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 ${
                                g.biasRank === 1
                                  ? 'bg-amber-400 text-[#250d42]'
                                  : 'bg-pink-900/70 text-pink-100 border border-pink-400/70'
                              }`}
                            >
                              {g.biasRank === 1 ? '👑' : `#${g.biasRank}`} {g.members[0].name}
                            </span>
                            <span className="text-[10px] leading-snug text-purple-300/70">
                              {tr(
                                '10 member lain belum tersimpan di arsip lama ini. Grup baru yang debut otomatis menampilkan lengkap 11 member.',
                                'Other 10 members were not saved in this older record. Newly debuted groups display all 11 members.',
                                '이 이전 기록에는 나머지 10명이 저장되지 않았습니다. 새로 데뷔하는 그룹은 11명 전원이 표시됩니다.',
                                'この旧記録には他10名が保存されていません。今後のデビュー組は11人全員が表示されます。'
                              )}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: GLOBAL MEMBER DEBUT RANKING */}
          {tab === 'MEMBERS' && (
            <div className="space-y-3">
              {/* Filter Metrik & Wilayah */}
              <div className="flex flex-col gap-2.5 border-b border-purple-800/40 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMemberMetric('DEBUT')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      memberMetric === 'DEBUT'
                        ? 'bg-amber-300 text-[#250d42]'
                        : 'border border-purple-700/50 bg-purple-950/60 text-purple-200 hover:bg-purple-900/50'
                    }`}
                  >
                    👑 {tr('Terbanyak Debut', 'Most Debuts', '최다 데뷔', '最多デビュー')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMemberMetric('PICK')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      memberMetric === 'PICK'
                        ? 'bg-pink-500 text-white'
                        : 'border border-purple-700/50 bg-purple-950/60 text-purple-200 hover:bg-purple-900/50'
                    }`}
                  >
                    ❤️ {tr('1-Pick Terpopuler', 'Top 1-Pick Bias', '인기 원픽 순위', '人気1pickランキング')}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-purple-200">
                    {tr('Filter Wilayah:', 'Filter Region:', '지역 필터:')}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['ALL', tr('Semua (96)', 'All (96)', '전체 (96)')],
                        ['K', 'K-Group (32)'],
                        ['J', 'J-Group (32)'],
                        ['G', 'G-Group (32)'],
                      ] as const
                    ).map(([catKey, label]) => (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => setRegionFilter(catKey)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          regionFilter === catKey
                            ? 'bg-amber-300 text-[#250d42]'
                            : 'bg-purple-950/60 text-purple-200 border border-purple-800/40 hover:bg-purple-900/40'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Trainee List */}
              {!loading && debutRankings.length === 0 ? (
                <div className="rounded-2xl border border-purple-800/50 bg-purple-950/40 px-4 py-8 text-center text-xs text-purple-200/80">
                  {memberMetric === 'PICK'
                    ? tr(
                        'Belum ada trainee yang dipilih sebagai 1-Pick di wilayah ini.',
                        'No 1-Pick bias records in this region yet.',
                        '이 지역에서 기록된 원픽이 아직 없습니다.',
                        'この地域の1pick記録はまだありません。'
                      )
                    : tr(
                        'Belum ada trainee yang tercatat debut di wilayah ini.',
                        'No trainee debut records in this region yet.',
                        '이 지역에서 기록된 데뷔 연습생이 아직 없습니다.',
                        'この地域のデビュー記録はまだありません。'
                      )}
                </div>
              ) : (
                <div className="space-y-2">
                  {debutRankings.map((t) => {
                    const reg = REGION_BADGES[t.cat];
                    return (
                      <div
                        key={t.traineeId}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-purple-800/40 bg-purple-950/40 p-2.5 sm:p-3 hover:border-amber-300/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                              t.rank <= 3
                                ? 'bg-amber-400 text-[#250d42]'
                                : t.rank <= 11
                                ? 'bg-purple-800 text-amber-200'
                                : 'bg-purple-950 text-purple-400'
                            }`}
                          >
                            #{t.rank}
                          </span>
                          <CharacterPortrait trainee={t.trainee} size="sm" showCrown={t.rank === 1} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-amber-100 truncate">
                                {t.name}
                              </span>
                              <span className={`rounded-md border px-1.5 py-0.2 text-[10px] font-bold ${reg.bg} ${reg.text}`}>
                                {t.cat}
                              </span>
                            </div>
                            <div className="text-[11px] text-purple-300/70">
                              {t.country} · Kelas {t.trainee.grade}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right">
                            {memberMetric === 'PICK' ? (
                              <>
                                <div className="font-mono-num text-sm font-black text-pink-300">
                                  {t.pickCount}x {tr('1-Pick', '1-Pick', '원픽')}
                                </div>
                                <div className="text-[10px] text-purple-300/70">
                                  {t.debutCount}x {tr('Debut', 'Debuts', '데뷔')}
                                  {t.centerCount > 0 ? ` · 👑 ${t.centerCount}x` : ''}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="font-mono-num text-sm font-black text-amber-200">
                                  {t.debutCount}x {tr('Debut', 'Debuts', '데뷔')}
                                </div>
                                <div className="text-[10px] text-purple-300/70">
                                  {t.centerCount > 0 ? `👑 ${t.centerCount}x Center · ` : ''}
                                  {t.pickCount}x 1-Pick
                                </div>
                              </>
                            )}
                          </div>
                          {devActive && (
                            <button
                              type="button"
                              disabled={devDeleting}
                              onClick={() =>
                                setPendingDevDelete({
                                  kind: 'TRAINEE',
                                  traineeId: t.traineeId,
                                  name: t.name,
                                })
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-400/40 bg-rose-950/60 text-rose-200 hover:bg-rose-900/80 disabled:opacity-50 cursor-pointer"
                              title={tr('Reset statistik trainee ini (Developer)', 'Reset trainee stats (Developer)', '연습생 통계 삭제', '練習生統計を削除')}
                              aria-label={tr(`Hapus statistik ${t.name}`, `Delete ${t.name} stats`, `${t.name} 통계 삭제`, `${t.name}の統計を削除`)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {pendingDevDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-rose-400/50 bg-gradient-to-b from-[#2b104b] to-[#17062c] p-5 shadow-2xl sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-950/70 text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-black text-white sm:text-lg">
                  {pendingDevDelete.kind === 'GROUP'
                    ? tr(
                        `Hapus "${pendingDevDelete.group.debutName}" dari Global Hub?`,
                        `Remove "${pendingDevDelete.group.debutName}" from Global Hub?`,
                        `글로벌 허브에서 "${pendingDevDelete.group.debutName}" 삭제할까요?`,
                        `「${pendingDevDelete.group.debutName}」をグローバルハブから削除しますか？`
                      )
                    : tr(
                        `Hapus statistik global "${pendingDevDelete.name}"?`,
                        `Delete global stats for "${pendingDevDelete.name}"?`,
                        `"${pendingDevDelete.name}" 글로벌 통계를 삭제할까요?`,
                        `「${pendingDevDelete.name}」のグローバル統計を削除しますか？`
                      )}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-purple-100/90 sm:text-sm">
                  {tr(
                    'Apakah Anda yakin? Tindakan ini tidak dapat dibatalkan.',
                    'Are you sure? This action cannot be undone.',
                    '정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
                    '本当に削除しますか？この操作は取り消せません。'
                  )}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={devDeleting}
                onClick={() => setPendingDevDelete(null)}
                className="min-h-[42px] rounded-xl border border-white/20 bg-white/5 px-4 text-xs font-extrabold text-purple-100 hover:bg-white/10 disabled:opacity-50 cursor-pointer"
              >
                {tr('Batal', 'Cancel', '취소', 'キャンセル')}
              </button>
              <button
                type="button"
                disabled={devDeleting}
                onClick={() => void handleConfirmDevDelete()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-black text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {devDeleting
                    ? tr('Menghapus…', 'Deleting…', '삭제 중…', '削除中…')
                    : tr('Ya, Hapus', 'Yes, Delete', '예, 삭제', 'はい、削除')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
