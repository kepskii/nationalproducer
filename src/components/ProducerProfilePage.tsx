import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Crown,
  Edit3,
  Flame,
  Globe2,
  Layers,
  LogIn,
  LogOut,
  Music,
  RefreshCw,
  Trash2,
  Trophy,
  UploadCloud,
} from 'lucide-react';
import { auth, signInWithGoogle, signOutProducer } from '../firebase';
import { BADGE_CATALOG, HallOfFameEntry, ProducerRecords } from '../game/achievements';
import { isDeveloperUser } from '../game/developer';
import { isDebutGroupSynced } from '../game/globalDebut';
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
import { COLLECTOR_PHOTOCARDS } from '../game/photocards';
import { producerNameFor } from '../game/producerName';
import { Trainee } from '../types/game';
import { useLanguage } from '../i18n';
import { localizeBadge, localizeDifficulty, localizeFreePlayTrack } from '../i18n/gameData';
import { CharacterPortrait } from './CharacterPortrait';
import { FREE_PLAY_TRACKS } from './FreePlayScreen';
import { PhotocardCollectorSection } from './PhotocardAlbum';
import { ProducerAvatar } from './ProducerAvatar';
import { ProducerAvatarModal } from './ProducerAvatarModal';

export type ProducerProfileTab = 'PHOTOCARD' | 'BADGES' | 'GROUPS' | 'ARCADE' | 'GLOBAL';

interface ProducerProfilePageProps {
  open: boolean;
  onClose: () => void;
  records: ProducerRecords;
  trainees?: Trainee[];
  unlockedCollectorIds?: string[];
  initialTab?: ProducerProfileTab;
  producerName?: string | null;
  isDeveloper?: boolean;
  onEditProducerName?: () => void;
  onSignOut?: () => void;
  onDeleteDebutGroup?: (entryId: string) => void;
  onGlobalHubChanged?: () => void;
}

export const ProducerProfilePage: React.FC<ProducerProfilePageProps> = ({
  open,
  onClose,
  records,
  trainees = [],
  unlockedCollectorIds = [],
  initialTab = 'PHOTOCARD',
  producerName,
  isDeveloper = false,
  onEditProducerName,
  onSignOut,
  onDeleteDebutGroup,
  onGlobalHubChanged,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const [tab, setTab] = useState<ProducerProfileTab>(initialTab);
  const [globalMode, setGlobalMode] = useState<'ONEPICK' | 'SEASON' | 'ARCADE'>('ONEPICK');
  const [cloudUser, setCloudUser] = useState<User | null>(() => auth.currentUser);
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState<string | null>(null);
  const [loadingGlobal, setLoadingGlobal] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [traineeStats, setTraineeStats] = useState<TraineeGlobalStat[]>([]);
  const [leaderboard, setLeaderboard] = useState<GlobalLeaderboardEntry[]>([]);
  const [postingId, setPostingId] = useState<string | null>(null);
  const [postingAll, setPostingAll] = useState(false);
  const [postNotice, setPostNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingDeleteGroup, setPendingDeleteGroup] = useState<HallOfFameEntry | null>(null);
  const [deletingGroup, setDeletingGroup] = useState(false);
  const [pendingCloudDelete, setPendingCloudDelete] = useState<{
    kind: 'LEADERBOARD' | 'TRAINEE_STAT';
    id: string;
    label: string;
  } | null>(null);
  const [deletingCloud, setDeletingCloud] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  const devActive = isDeveloper || isDeveloperUser(cloudUser);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setPostNotice(null);
      setPendingDeleteGroup(null);
      setPendingCloudDelete(null);
      setAvatarModalOpen(false);
    }
  }, [open, initialTab]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCloudUser(u));
    return unsub;
  }, []);

  useEffect(() => {
    if (!open || avatarModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingCloudDelete) {
          if (!deletingCloud) setPendingCloudDelete(null);
        } else if (pendingDeleteGroup) {
          if (!deletingGroup) setPendingDeleteGroup(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, avatarModalOpen, onClose, pendingDeleteGroup, deletingGroup, pendingCloudDelete, deletingCloud]);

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
    if (open && (tab === 'GLOBAL' || tab === 'GROUPS')) {
      void loadGlobalData();
    }
  }, [open, tab, loadGlobalData]);

  if (!open) return null;

  const unlockedBadgesCount = Object.keys(records.unlockedBadges).length;
  const totalGlobalPicks = traineeStats.reduce((s, t) => s + t.pickCount, 0);
  const filteredLeaderboard = leaderboard.filter((e) =>
    globalMode === 'ARCADE' ? e.mode === 'ARCADE' : e.mode === 'SEASON'
  );
  const resolvedProducerName =
    producerName || (cloudUser ? producerNameFor(cloudUser) : null);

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

  const handleSignOutAction = async () => {
    if (onSignOut) {
      onSignOut();
      return;
    }
    await signOutProducer();
  };

  const unpostedGroups = records.debutGroups.filter(
    (g) => !isDebutGroupSynced(g, leaderboard, cloudUser?.uid)
  );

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

  const handlePostGroup = async (entry: HallOfFameEntry) => {
    setPostNotice(null);
    setPostingId(entry.id);
    try {
      const user = await ensureSignedInUser();
      if (!user) return;
      const posted = await publishDebutGroupToGlobal(entry);
      setLeaderboard((prev) => [posted, ...prev.filter((e) => e.id !== posted.id)]);
      onGlobalHubChanged?.();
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
          'Gagal memposting ke Global Hub. Coba lagi.',
          'Failed to post to Global Hub. Please try again.',
          '글로벌 허브 게시에 실패했습니다. 다시 시도해 주세요.',
          'グローバルハブへの投稿に失敗しました。再試行してください。'
        ),
      });
    } finally {
      setPostingId(null);
    }
  };

  const handlePostAllGroups = async () => {
    if (unpostedGroups.length === 0) return;
    setPostNotice(null);
    setPostingAll(true);
    try {
      const user = await ensureSignedInUser();
      if (!user) return;
      const uploaded: GlobalLeaderboardEntry[] = [];
      for (const entry of unpostedGroups) {
        uploaded.push(await publishDebutGroupToGlobal(entry));
      }
      if (uploaded.length > 0) {
        const ids = new Set(uploaded.map((u) => u.id));
        setLeaderboard((prev) => [...uploaded, ...prev.filter((e) => !ids.has(e.id))]);
        onGlobalHubChanged?.();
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
          'Sebagian grup gagal diposting. Coba lagi.',
          'Some groups failed to post. Please try again.',
          '일부 그룹 게시에 실패했습니다. 다시 시도해 주세요.',
          '一部の投稿に失敗しました。もう一度お試しください。'
        ),
      });
    } finally {
      setPostingAll(false);
    }
  };

  const handleConfirmDeleteGroup = async () => {
    if (!pendingDeleteGroup || deletingGroup) return;
    const target = pendingDeleteGroup;
    setDeletingGroup(true);
    setPostNotice(null);
    try {
      const deletedIds = await deleteDebutGroupFromGlobal(target);
      const deletedSet = new Set(deletedIds);
      const targetName = target.debutName.trim().toLowerCase();
      const targetScore = Math.round(Number(target.totalVotes) || 0);
      const uid = auth.currentUser?.uid;
      setLeaderboard((prev) =>
        prev.filter((row) => {
          if (deletedSet.has(row.id)) return false;
          if (
            row.mode === 'SEASON' &&
            (row.ownerId === uid || isDeveloper) &&
            row.debutName.trim().toLowerCase() === targetName &&
            Math.round(Number(row.score) || 0) === targetScore
          ) {
            return false;
          }
          return true;
        })
      );
      onDeleteDebutGroup?.(target.id);
      onGlobalHubChanged?.();
      setPendingDeleteGroup(null);
      setPostNotice({
        type: 'ok',
        text:
          deletedIds.length > 0
            ? tr(
                `"${target.debutName}" telah dihapus dari Profile dan Global Hub.`,
                `"${target.debutName}" has been deleted from Profile and Global Hub.`,
                `"${target.debutName}" 그룹이 프로필과 글로벌 허브에서 삭제되었습니다.`,
                `「${target.debutName}」をプロフィールとグローバルハブから削除しました。`
              )
            : tr(
                `"${target.debutName}" telah dihapus dari Profile.`,
                `"${target.debutName}" has been deleted from Profile.`,
                `"${target.debutName}" 그룹이 프로필에서 삭제되었습니다.`,
                `「${target.debutName}」をプロフィールから削除しました。`
              ),
      });
    } catch {
      setPostNotice({
        type: 'err',
        text: tr(
          'Gagal menghapus grup dari Global Hub. Periksa koneksi internet lalu coba lagi.',
          'Failed to delete group from Global Hub. Check your connection and try again.',
          '글로벌 허브에서 그룹 삭제에 실패했습니다. 네트워크를 확인한 뒤 다시 시도해 주세요.',
          'グローバルハブからの削除に失敗しました。接続を確認して再試行してください。'
        ),
      });
    } finally {
      setDeletingGroup(false);
    }
  };

  const handleConfirmCloudDelete = async () => {
    if (!pendingCloudDelete || deletingCloud || !devActive) return;
    const target = pendingCloudDelete;
    setDeletingCloud(true);
    setPostNotice(null);
    try {
      if (target.kind === 'LEADERBOARD') {
        await deleteGlobalLeaderboardEntryById(target.id);
        setLeaderboard((prev) => prev.filter((row) => row.id !== target.id));
      } else {
        await deleteGlobalTraineeStat(target.id);
        setTraineeStats((prev) => prev.filter((st) => st.traineeId !== target.id));
      }
      onGlobalHubChanged?.();
      setPendingCloudDelete(null);
      setPostNotice({
        type: 'ok',
        text: tr(
          `"${target.label}" telah dihapus dari Global Hub.`,
          `"${target.label}" has been deleted from Global Hub.`,
          `"${target.label}" 항목이 글로벌 허브에서 삭제되었습니다.`,
          `「${target.label}」をグローバルハブから削除しました。`
        ),
      });
    } catch {
      setPostNotice({
        type: 'err',
        text: tr(
          'Gagal menghapus data dari Global Hub. Periksa koneksi internet lalu coba lagi.',
          'Failed to delete entry from Global Hub. Check your connection and try again.',
          '글로벌 허브에서 삭제하지 못했습니다. 다시 시도해 주세요.',
          'グローバルハブからの削除に失敗しました。再試行してください。'
        ),
      });
    } finally {
      setDeletingCloud(false);
    }
  };

  const tabs: { id: ProducerProfileTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'PHOTOCARD',
      label: tr(
        `Photocard (${unlockedCollectorIds.length}/${COLLECTOR_PHOTOCARDS.length})`,
        `Photocards (${unlockedCollectorIds.length}/${COLLECTOR_PHOTOCARDS.length})`,
        `포토카드 (${unlockedCollectorIds.length}/${COLLECTOR_PHOTOCARDS.length})`,
        `フォトカード (${unlockedCollectorIds.length}/${COLLECTOR_PHOTOCARDS.length})`
      ),
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: 'BADGES',
      label: tr(
        `Lencana (${unlockedBadgesCount}/${BADGE_CATALOG.length})`,
        `Badges (${unlockedBadgesCount}/${BADGE_CATALOG.length})`,
        `배지 (${unlockedBadgesCount}/${BADGE_CATALOG.length})`,
        `バッジ (${unlockedBadgesCount}/${BADGE_CATALOG.length})`
      ),
      icon: <Trophy className="h-4 w-4" />,
    },
    {
      id: 'GROUPS',
      label: tr(
        `Grup Debut (${records.debutGroups.length})`,
        `Debut Groups (${records.debutGroups.length})`,
        `데뷔 그룹 (${records.debutGroups.length})`,
        `デビュー組 (${records.debutGroups.length})`
      ),
      icon: <Crown className="h-4 w-4" />,
    },
    {
      id: 'ARCADE',
      label: tr('Rekor Arcade', 'Arcade Records', '아케이드 기록', 'アーケード記録'),
      icon: <Music className="h-4 w-4" />,
    },
    {
      id: 'GLOBAL',
      label: tr('Global Ranking', 'Global Ranking', '글로벌 랭킹', '世界ランキング'),
      icon: <Globe2 className="h-4 w-4" />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Profile Producer', 'Producer Profile', '프로듀서 프로필', 'プロデューサープロフィール')}
      className="fixed inset-0 z-[75] overflow-y-auto bg-[#12061f] text-[#f6e7bd]"
    >
      {/* Subtle Ambient Stage Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(122,43,194,0.34),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(226,181,86,0.12),transparent_55%)]"
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 border-b border-[#e2b556]/25 bg-[#190831]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e2b556]/40 bg-white/5 px-3.5 py-2 text-xs font-extrabold text-[#ffe9a8] transition hover:border-[#ffe6a0] hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{tr('Kembali', 'Back', '뒤로', '戻る')}</span>
          </button>

          <h1 className="truncate font-display text-base font-black tracking-wide text-[#fff7dc] sm:text-xl">
            {tr('Profile Producer', 'Producer Profile', '프로듀서 프로필', 'プロデューサープロフィール')}
          </h1>

          {cloudUser ? (
            <button
              type="button"
              onClick={() => void handleSignOutAction()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-300/40 bg-rose-950/50 px-3.5 py-2 text-xs font-extrabold text-rose-100 transition hover:bg-rose-900/60 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{tr('Keluar Akun', 'Sign Out', '로그아웃', 'ログアウト')}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleGoogleSignIn()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] to-[#e2b556] px-3.5 py-2 text-xs font-black text-[#2b0f45] shadow-sm transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>{tr('Masuk Google', 'Google Sign-In', 'Google 로그인', 'Googleログイン')}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto max-w-5xl px-4 pt-5 pb-16 sm:px-6">
        {/* Producer Identity Summary Card */}
        <section className="rounded-3xl border border-[#e2b556]/40 bg-gradient-to-br from-[#2d124f]/90 via-[#1d0a37]/95 to-[#150628]/95 p-5 shadow-[0_14px_38px_rgba(0,0,0,0.45)] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5 min-w-0">
              <ProducerAvatar
                uid={cloudUser?.uid}
                size="md"
                editable
                onClick={() => setAvatarModalOpen(true)}
                alt={tr(
                  'Lihat atau ganti foto profil',
                  'View or change profile photo',
                  '프로필 사진 보기 또는 변경',
                  'プロフィール写真を見る・変更'
                )}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-xl font-black text-white sm:text-2xl">
                    {resolvedProducerName || tr('National Producer (Tamu)', 'National Producer (Guest)', '국민 프로듀서 (게스트)', '国民プロデューサー (ゲスト)')}
                  </h2>
                  {cloudUser && onEditProducerName && (
                    <button
                      type="button"
                      onClick={onEditProducerName}
                      aria-label={tr('Ubah nama produser', 'Edit producer name', '프로듀서 이름 수정', 'プロデューサー名を編集')}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#e2b556]/40 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-amber-200 transition hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{tr('Ubah Nama', 'Edit Name', '이름 변경', '名前変更')}</span>
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-purple-200/85">
                  {cloudUser
                    ? devActive
                      ? 'Developer Cloud Account · Synced'
                      : tr(
                          'Akun Google Terhubung · Progres & Hall of Fame tersinkronisasi',
                          'Google Account Synced · Progress & Hall of Fame synced',
                          'Google 계정 연동됨 · 진행도 및 명예의 전당 동기화',
                          'Googleアカウント連携済み・記録同期中'
                        )
                    : tr(
                        'Mode Tamu · Tersimpan di perangkat ini · Masuk Google untuk leaderboard global',
                        'Guest Mode · Saved on this device · Sign in with Google for global rankings',
                        '게스트 모드 · 이 기기에 저장됨 · 글로벌 랭킹을 위해 Google 로그인 가능',
                        'ゲストモード・この端末に保存・世界ランキングはGoogleログインが必要'
                      )}
                </p>
              </div>
            </div>

            {/* 3 Tabular Metrics */}
            <div className="grid grid-cols-3 gap-2.5 border-t border-white/10 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
              <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-center">
                <div className="font-mono-num text-base font-black text-amber-300 sm:text-lg">
                  {unlockedBadgesCount}/{BADGE_CATALOG.length}
                </div>
                <div className="text-[10.5px] font-semibold text-purple-200/80">
                  {tr('Lencana', 'Badges', '배지', 'バッジ')}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-center">
                <div className="font-mono-num text-base font-black text-pink-300 sm:text-lg">
                  {unlockedCollectorIds.length}/{COLLECTOR_PHOTOCARDS.length}
                </div>
                <div className="text-[10.5px] font-semibold text-purple-200/80">
                  {tr('Photocard', 'Photocards', '포토카드', 'フォトカード')}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-center">
                <div className="font-mono-num text-base font-black text-white sm:text-lg">
                  {records.debutGroups.length}
                </div>
                <div className="text-[10.5px] font-semibold text-purple-200/80">
                  {tr('Grup Debut', 'Debut Groups', '데뷔 그룹', 'デビュー組')}
                </div>
              </div>
            </div>
          </div>

          {authErr && (
            <div role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2 text-xs font-bold text-rose-100">
              {authErr}
            </div>
          )}
        </section>

        {/* Navigation Tabs */}
        <nav
          aria-label={tr('Menu Profile Producer', 'Producer Profile Navigation', '프로듀서 프로필 메뉴', 'プロデューサーメニュー')}
          className="mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] to-[#e2b556] text-[#24103A] shadow-[0_6px_18px_rgba(226,181,86,0.32)]'
                    : 'border-[#e2b556]/30 bg-[#230e3f]/80 text-purple-100 hover:border-[#e2b556]/60 hover:bg-[#311557]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab Panels */}
        <div className="mt-5">
          {tab === 'PHOTOCARD' && (
            <PhotocardCollectorSection unlockedCollectorIds={unlockedCollectorIds} />
          )}

          {tab === 'BADGES' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {BADGE_CATALOG.map((raw) => {
                const b = localizeBadge(raw, lang);
                const earned = Boolean(records.unlockedBadges[b.id]);
                return (
                  <div
                    key={b.id}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 transition-opacity ${
                      earned
                        ? 'border-[#e2b556]/60 bg-gradient-to-br from-[#35165d] via-[#260e45] to-[#1a0831]'
                        : 'border-white/10 bg-white/[0.04] opacity-65'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                        earned
                          ? 'border border-amber-300/50 bg-amber-400/20'
                          : 'bg-white/10 grayscale'
                      }`}
                    >
                      {b.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-sm font-extrabold text-white">
                          {b.title}
                        </h3>
                        <span
                          className={`shrink-0 text-[11px] font-bold ${
                            earned ? 'text-emerald-300' : 'text-purple-300/70'
                          }`}
                        >
                          {earned
                            ? tr('Terbuka', 'Unlocked', '획득', '獲得済')
                            : tr('Terkunci', 'Locked', '잠김', '未獲得')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-purple-200/80">
                        {b.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'GROUPS' && (
            <>
              {records.debutGroups.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#e2b556]/35 bg-[#1b0933]/70 py-14 px-6 text-center">
                  <Crown className="mb-3 h-10 w-10 text-amber-300/80" />
                  <h3 className="font-display text-lg font-black text-white">
                    {tr(
                      'Belum Ada Grup Debut Tersimpan',
                      'No Saved Debut Groups Yet',
                      '저장된 데뷔 그룹이 아직 없습니다',
                      '保存されたデビューグループはまだありません'
                    )}
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-purple-200/80">
                    {tr(
                      'Selesaikan perjalanan 7 episode hingga Malam Final Debut agar grup lineup pertamamu tercatat di Hall of Fame.',
                      'Complete the 7-episode journey to Final Debut Night to archive your debut lineup here.',
                      '7화 파이널 데뷔 나이트까지 완주하면 첫 데뷔 라인업이 이곳에 기록됩니다.',
                      '第7話のファイナルデビューナイトまで完走すると、ここに記録されます。'
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {postNotice && (
                    <div
                      role="status"
                      className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
                        postNotice.type === 'ok'
                          ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                          : 'border-rose-400/50 bg-rose-950/60 text-rose-100'
                      }`}
                    >
                      {postNotice.text}
                    </div>
                  )}

                  {!loadingGlobal && unpostedGroups.length > 0 && (
                    <div className="flex flex-col gap-3 rounded-3xl border border-[#e2b556]/60 bg-gradient-to-r from-[#3a1763]/90 to-[#240d42]/90 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="text-sm font-black text-amber-200">
                          {tr(
                            `${unpostedGroups.length} Grup Belum Diposting ke Global Hub`,
                            `${unpostedGroups.length} Group(s) Not Posted to Global Hub`,
                            `글로벌 허브 미등록 그룹 ${unpostedGroups.length}개`,
                            `グローバルハブ未投稿のグループ ${unpostedGroups.length}件`
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-purple-200/85">
                          {tr(
                            'Posting grup dari perangkat ini ke Global Hub agar terlihat di perangkat lain.',
                            'Post groups from this device to Global Hub so they appear on other devices.',
                            '다른 기기에서도 확인할 수 있도록 글로벌 허브에 게시하세요.',
                            '他の端末からも見られるようグローバルハブへ投稿しましょう。'
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={postingAll || Boolean(postingId)}
                        onClick={() => void handlePostAllGroups()}
                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] to-[#e2b556] px-4 py-2 text-xs font-black text-[#24103A] shadow-sm transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
                      >
                        <UploadCloud className="h-4 w-4" />
                        <span>
                          {postingAll
                            ? tr('Memposting…', 'Posting…', '게시 중…', '投稿中…')
                            : cloudUser
                              ? tr(`Posting Semua (${unpostedGroups.length})`, `Post All (${unpostedGroups.length})`, `모두 게시 (${unpostedGroups.length})`, `すべて投稿 (${unpostedGroups.length})`)
                              : tr('Masuk Google & Posting', 'Sign In & Post', '로그인 후 게시', 'ログインして投稿')}
                        </span>
                      </button>
                    </div>
                  )}

                  {records.debutGroups.map((g) => {
                    const synced = !loadingGlobal && isDebutGroupSynced(g, leaderboard, cloudUser?.uid);
                    return (
                      <div
                        key={g.id}
                        className="rounded-3xl border border-[#e2b556]/40 bg-gradient-to-br from-[#2a104a]/90 to-[#190730]/95 p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Award className="h-4 w-4 shrink-0 text-amber-300" />
                              <h3 className="truncate font-display text-lg font-black text-white">
                                {g.debutName}
                              </h3>
                              {synced && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-950/60 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-200">
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>{tr('Tersinkron Global', 'Synced to Global', '글로벌 동기화됨', '世界同期済み')}</span>
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs font-semibold text-pink-200">
                              {tr(
                                `Center #1: ${g.centerName} · Biasmu: ${g.biasName} (#${g.biasRank})`,
                                `#1 Center: ${g.centerName} · Your Bias: ${g.biasName} (#${g.biasRank})`,
                                `1위 센터: ${g.centerName} · 최애: ${g.biasName} (${g.biasRank}위)`,
                                `1位センター: ${g.centerName} · 推し: ${g.biasName} (${g.biasRank}位)`
                              )}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <div className="font-mono-num text-right text-sm font-black text-amber-300">
                              {g.totalVotes.toLocaleString(numLocale)} pts
                            </div>
                            {!synced && (
                              <button
                                type="button"
                                disabled={postingAll || postingId === g.id}
                                onClick={() => void handlePostGroup(g)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] to-[#e2b556] px-3 py-1.5 text-xs font-black text-[#24103A] transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
                              >
                                <UploadCloud className="h-3.5 w-3.5" />
                                <span>
                                  {postingId === g.id
                                    ? tr('Memposting…', 'Posting…', '게시 중…', '投稿中…')
                                    : tr('Posting ke Global Hub', 'Post to Global Hub', '글로벌 허브 게시', 'グローバルハブ投稿')}
                                </span>
                              </button>
                            )}
                            {onDeleteDebutGroup && (
                              <button
                                type="button"
                                disabled={deletingGroup}
                                onClick={() => setPendingDeleteGroup(g)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3 py-1.5 text-xs font-bold text-rose-200 transition hover:bg-rose-900/70 disabled:opacity-50 cursor-pointer"
                                title={tr('Hapus grup debut ini', 'Delete this debut group', '이 데뷔 그룹 삭제', 'このデビューグループを削除')}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{tr('Hapus', 'Delete', '삭제', '削除')}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {g.members.map((m, i) => (
                            <span
                              key={m.id}
                              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                                i === 0
                                  ? 'border border-amber-300/60 bg-amber-400/20 text-amber-200'
                                  : 'border border-white/10 bg-white/5 text-purple-100'
                              }`}
                            >
                              #{i + 1} {m.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'ARCADE' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {FREE_PLAY_TRACKS.map((rawTrack) => {
                const track = localizeFreePlayTrack(rawTrack, lang);
                const rec = records.arcadeScores[track.id];
                return (
                  <div
                    key={track.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2b556]/30 bg-[#230e3f]/80 px-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-pink-300/30 bg-pink-500/15 text-pink-300">
                        <Music className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-white">
                          {track.title}
                        </div>
                        <div className="truncate text-xs text-purple-200/75">
                          {track.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right font-mono-num">
                      {rec ? (
                        <>
                          <div className="text-sm font-black text-amber-300">
                            {rec.bestScore.toLocaleString(numLocale)} pts
                          </div>
                          <div className="text-[11px] font-semibold text-purple-200">
                            {tr('Akurasi', 'Acc', '정확도', '精度')} {rec.bestAcc}% · {localizeDifficulty(rec.difficulty)}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs font-medium text-purple-300/60">
                          {tr('Belum dimainkan', 'Not played', '미플레이', '未プレイ')}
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
              {/* Sub-mode controls + Refresh */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['ONEPICK', tr('Global 1-Pick Tracker', 'Global 1-Pick Tracker', '글로벌 원픽 순위', '世界1pickランキング')],
                      ['SEASON', tr('Top Musim Debut', 'Global Debut Runs', '파이널 데뷔 랭킹', 'デビューTOP記録')],
                      ['ARCADE', tr('Top Arcade', 'Global Arcade Highs', '아케이드 최고점', 'フリープレイ記録')],
                    ] as const
                  ).map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setGlobalMode(m)}
                      className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                        globalMode === m
                          ? 'border-amber-300 bg-purple-700 text-amber-200 shadow-sm'
                          : 'border-white/15 bg-white/5 text-purple-200 hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void loadGlobalData()}
                  disabled={loadingGlobal}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e2b556]/40 bg-white/5 px-3.5 py-2 text-xs font-extrabold text-amber-200 transition hover:bg-white/10 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingGlobal ? 'animate-spin' : ''}`} />
                  <span>{tr('Muat Ulang', 'Refresh', '새로고침', '更新')}</span>
                </button>
              </div>

              {postNotice && (
                <div
                  role="status"
                  className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
                    postNotice.type === 'ok'
                      ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                      : 'border-rose-400/50 bg-rose-950/60 text-rose-100'
                  }`}
                >
                  {postNotice.text}
                </div>
              )}

              {globalError && (
                <div className="rounded-xl border border-rose-400/40 bg-rose-950/60 px-4 py-3 text-xs font-bold text-rose-100">
                  {globalError}
                </div>
              )}

              {loadingGlobal ? (
                <div className="py-12 text-center text-xs font-bold text-purple-200/75">
                  {tr('Mengambil data panggung global...', 'Loading global stage records...', '글로벌 데이터를 불러오는 중...', 'グローバル記録を読み込み中...')}
                </div>
              ) : globalMode === 'ONEPICK' ? (
                traineeStats.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-[#e2b556]/35 bg-[#1b0933]/70 py-12 px-6 text-center">
                    <Flame className="mx-auto mb-2.5 h-8 w-8 text-pink-400" />
                    <p className="text-sm font-extrabold text-white">
                      {tr(
                        'Belum ada suara Global 1-Pick tercatat',
                        'No Global 1-Pick votes recorded yet',
                        '아직 등록된 글로벌 원픽 투표가 없습니다',
                        'まだ世界1pick投票がありません'
                      )}
                    </p>
                    <p className="mx-auto mt-1 max-w-md text-xs text-purple-200/75">
                      {tr(
                        'Masuk dengan Google lalu pilih bias di Episode 1 untuk menjadi National Producer pertama di grafik global.',
                        'Sign in with Google and lock your Episode 1 bias to kick off the global 1-Pick chart.',
                        'Google 로그인 후 1화에서 최애를 확정하면 글로벌 원픽 차트에 반영됩니다.',
                        'Googleログイン後に第1話で推しを確定すると、ここに世界1pickが集計されます。'
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {traineeStats.slice(0, 20).map((st, idx) => {
                      const tObj = trainees.find((t) => t.id === st.traineeId);
                      const share =
                        totalGlobalPicks > 0
                          ? Math.round((st.pickCount / totalGlobalPicks) * 1000) / 10
                          : 0;
                      return (
                        <div
                          key={st.traineeId}
                          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                            idx === 0
                              ? 'border-amber-300/70 bg-gradient-to-r from-[#3a1a60] to-[#240d42]'
                              : 'border-white/10 bg-[#1f0b38]/85'
                          }`}
                        >
                          <div className="w-8 text-center font-mono-num text-sm font-black text-amber-300">
                            #{idx + 1}
                          </div>
                          {tObj ? (
                            <CharacterPortrait trainee={tObj} size="xs" showCrown={idx === 0} />
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-extrabold text-white">
                                {st.name}
                              </span>
                              <span className="text-[11px] font-bold text-purple-200/80">
                                {st.cat}-Group
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-pink-500 to-amber-300"
                                style={{ width: `${Math.max(4, Math.min(100, share * 2.5))}%` }}
                              />
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <div className="text-right font-mono-num">
                              <div className="text-xs font-black text-white">
                                {st.pickCount.toLocaleString(numLocale)} {tr('1-Pick', '1-Picks', '원픽', '1pick')} ({share}%)
                              </div>
                              <div className="text-[11px] font-semibold text-amber-200/85">
                                {st.debutCount} {tr('Debut', 'Debuts', '데뷔', 'デビュー')} · {st.centerCount} {tr('Center', 'Centers', '센터', 'センター')}
                              </div>
                            </div>
                            {devActive && (
                              <button
                                type="button"
                                disabled={deletingCloud}
                                onClick={() =>
                                  setPendingCloudDelete({
                                    kind: 'TRAINEE_STAT',
                                    id: st.traineeId,
                                    label: st.name,
                                  })
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-950/60 text-rose-200 transition hover:bg-rose-900/75 disabled:opacity-50 cursor-pointer"
                                title={tr('Hapus statistik trainee ini dari Global Hub', 'Delete trainee stats from Global Hub', '글로벌 허브 통계 삭제', 'グローバル統計を削除')}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : filteredLeaderboard.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#e2b556]/35 bg-[#1b0933]/70 py-12 px-6 text-center">
                  <Trophy className="mx-auto mb-2.5 h-8 w-8 text-amber-300" />
                  <p className="text-sm font-extrabold text-white">
                    {tr('Papan Peringkat Global Masih Kosong', 'Global Leaderboard Is Empty', '글로벌 랭킹 기록이 아직 없습니다', 'グローバルランキングはまだ空です')}
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-xs text-purple-200/75">
                    {tr(
                      'Tamatkan Episode 7 atau mainkan Free Stage saat login Google untuk mencetak rekor dunia pertamamu.',
                      'Finish Episode 7 or clear a Free Stage song while signed in with Google to post the first world record.',
                      'Google 로그인 상태로 7화를 완주하거나 아케이드를 플레이해 첫 글로벌 기록을 세워보세요.',
                      'Googleログイン中に第7話を完走またはフリーステージをプレイして最初の一位を目指そう。'
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredLeaderboard.slice(0, 25).map((entry, idx) => (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                        idx === 0
                          ? 'border-amber-300/70 bg-gradient-to-r from-[#3a1a60] to-[#240d42]'
                          : 'border-white/10 bg-[#1f0b38]/85'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-8 text-center font-mono-num text-sm font-black text-amber-300">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-extrabold text-white">
                              {entry.producerName}
                            </span>
                            <span className="text-[11px] font-bold text-amber-200/85">
                              {localizeDifficulty(entry.difficulty)}
                            </span>
                          </div>
                          <div className="truncate text-xs text-purple-200/80">
                            {entry.mode === 'SEASON'
                              ? `${entry.debutName}${entry.fandomName ? ` (${entry.fandomName})` : ''} · ${entry.biasName} (#${entry.rankOrAcc})`
                              : `${entry.biasName} · ${entry.rankOrAcc}% ${tr('Akurasi', 'Acc', '정확도', '精度')}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <div className="font-mono-num text-right">
                          <div className="text-sm font-black text-amber-300">
                            {entry.score.toLocaleString(numLocale)} pts
                          </div>
                        </div>
                        {devActive && (
                          <button
                            type="button"
                            disabled={deletingCloud}
                            onClick={() =>
                              setPendingCloudDelete({
                                kind: 'LEADERBOARD',
                                id: entry.id,
                                label:
                                  entry.mode === 'SEASON'
                                    ? entry.debutName
                                    : `${entry.biasName} (${entry.producerName})`,
                              })
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-950/60 text-rose-200 transition hover:bg-rose-900/75 disabled:opacity-50 cursor-pointer"
                            title={tr('Hapus entri ini dari Global Hub', 'Delete this entry from Global Hub', '글로벌 허브에서 삭제', 'グローバルハブから削除')}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {pendingDeleteGroup && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-group-confirm-title"
          aria-describedby="delete-group-confirm-desc"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-rose-400/50 bg-gradient-to-b from-[#2b104b] to-[#17062c] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.75)] sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-950/70 text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id="delete-group-confirm-title"
                  className="font-display text-base font-black text-white sm:text-lg"
                >
                  {tr(
                    `Hapus "${pendingDeleteGroup.debutName}"?`,
                    `Delete "${pendingDeleteGroup.debutName}"?`,
                    `"${pendingDeleteGroup.debutName}" 삭제할까요?`,
                    `「${pendingDeleteGroup.debutName}」を削除しますか？`
                  )}
                </h2>
                <p
                  id="delete-group-confirm-desc"
                  className="mt-1.5 text-xs leading-relaxed text-purple-100/90 sm:text-sm"
                >
                  {tr(
                    'Apakah Anda yakin? Tindakan ini tidak dapat dibatalkan. Grup ini juga akan dihapus dari Global Hub.',
                    'Are you sure? This action cannot be undone. This group will also be removed from Global Hub.',
                    '정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없으며 글로벌 허브에서도 삭제됩니다.',
                    '本当に削除しますか？この操作は取り消せず、グローバルハブからも削除されます。'
                  )}
                </p>
              </div>
            </div>

            {postNotice?.type === 'err' && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-rose-400/40 bg-rose-950/70 px-3 py-2 text-xs font-bold text-rose-100"
              >
                {postNotice.text}
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingGroup}
                onClick={() => setPendingDeleteGroup(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-extrabold text-purple-100 transition hover:bg-white/10 disabled:opacity-50 cursor-pointer"
              >
                {tr('Batal', 'Cancel', '취소', 'キャンセル')}
              </button>
              <button
                type="button"
                disabled={deletingGroup}
                onClick={() => void handleConfirmDeleteGroup()}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-300/60 bg-rose-600 px-4 py-2 text-xs font-black text-white shadow-sm transition hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {deletingGroup
                    ? tr('Menghapus…', 'Deleting…', '삭제 중…', '削除中…')
                    : tr('Ya, Hapus', 'Yes, Delete', '예, 삭제', 'はい、削除')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingCloudDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[92] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-rose-400/50 bg-gradient-to-b from-[#2b104b] to-[#17062c] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.75)] sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-950/70 text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-base font-black text-white sm:text-lg">
                  {tr(
                    `Hapus "${pendingCloudDelete.label}" dari Global Hub?`,
                    `Remove "${pendingCloudDelete.label}" from Global Hub?`,
                    `글로벌 허브에서 "${pendingCloudDelete.label}" 삭제할까요?`,
                    `「${pendingCloudDelete.label}」をグローバルハブから削除しますか？`
                  )}
                </h2>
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

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingCloud}
                onClick={() => setPendingCloudDelete(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-extrabold text-purple-100 transition hover:bg-white/10 disabled:opacity-50 cursor-pointer"
              >
                {tr('Batal', 'Cancel', '취소', 'キャンセル')}
              </button>
              <button
                type="button"
                disabled={deletingCloud}
                onClick={() => void handleConfirmCloudDelete()}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-300/60 bg-rose-600 px-4 py-2 text-xs font-black text-white shadow-sm transition hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {deletingCloud
                    ? tr('Menghapus…', 'Deleting…', '삭제 중…', '削除中…')
                    : tr('Ya, Hapus', 'Yes, Delete', '예, 삭제', 'はい、削除')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ProducerAvatarModal
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        uid={cloudUser?.uid}
        producerName={resolvedProducerName}
      />
    </div>
  );
};
