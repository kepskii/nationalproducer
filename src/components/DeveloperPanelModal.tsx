import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Edit3,
  FastForward,
  Globe,
  LockOpen,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { COLLECTOR_PHOTOCARDS } from '../game/photocards';
import { BADGE_CATALOG } from '../game/achievements';
import {
  deleteGlobalLeaderboardEntryById,
  deleteGlobalTraineeStat,
  fetchGlobalLeaderboard,
  fetchGlobalTraineeStats,
  GlobalLeaderboardEntry,
  TraineeGlobalStat,
  updateGlobalLeaderboardEntryByDev,
  updateGlobalTraineeStat,
} from '../game/globalStats';
import { useLanguage } from '../i18n';
import { localizeDifficulty } from '../i18n/gameData';

interface DeveloperPanelModalProps {
  open: boolean;
  onClose: () => void;
  email: string;
  unlockedCardsCount: number;
  unlockedBadgesCount: number;
  inActiveSeason: boolean;
  currentEpisode: number;
  onUnlockEverything: () => void;
  onResetUnlocks: () => void;
  onJumpEpisode: (ep: 1 | 2 | 3 | 4 | 5 | 6 | 7) => void;
  onBoostBiasVotes: () => void;
  onGlobalHubChanged?: () => void;
}

type DevTab = 'GAME' | 'GLOBAL_HUB';
type GlobalSubTab = 'SEASON' | 'ARCADE' | 'TRAINEES';

export const DeveloperPanelModal: React.FC<DeveloperPanelModalProps> = ({
  open,
  onClose,
  email,
  unlockedCardsCount,
  unlockedBadgesCount,
  inActiveSeason,
  currentEpisode,
  onUnlockEverything,
  onResetUnlocks,
  onJumpEpisode,
  onBoostBiasVotes,
  onGlobalHubChanged,
}) => {
  const { tr, numLocale } = useLanguage();
  const [devTab, setDevTab] = useState<DevTab>('GAME');
  const [globalSubTab, setGlobalSubTab] = useState<GlobalSubTab>('SEASON');
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingGlobal, setLoadingGlobal] = useState(false);
  const [globalErr, setGlobalErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [leaderboard, setLeaderboard] = useState<GlobalLeaderboardEntry[]>([]);
  const [traineeStats, setTraineeStats] = useState<TraineeGlobalStat[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'LEADERBOARD' | 'TRAINEE_STAT';
    id: string;
    label: string;
  } | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [editingEntry, setEditingEntry] = useState<{
    id: string;
    debutName: string;
    producerName: string;
    score: string;
  } | null>(null);
  const [editingStat, setEditingStat] = useState<{
    traineeId: string;
    name: string;
    pickCount: string;
    debutCount: string;
    centerCount: string;
  } | null>(null);

  const loadGlobalHub = useCallback(async () => {
    setLoadingGlobal(true);
    setGlobalErr(null);
    try {
      const [lb, stats] = await Promise.all([
        fetchGlobalLeaderboard(),
        fetchGlobalTraineeStats(),
      ]);
      setLeaderboard(lb);
      setTraineeStats(stats);
    } catch {
      setGlobalErr(
        tr(
          'Gagal memuat data Global Hub. Periksa koneksi internetmu.',
          'Failed to load Global Hub data. Check your internet connection.',
          '글로벌 허브 데이터를 불러오지 못했습니다.',
          'グローバルハブのデータを読み込めませんでした。'
        )
      );
    } finally {
      setLoadingGlobal(false);
    }
  }, [tr]);

  useEffect(() => {
    if (open && devTab === 'GLOBAL_HUB') {
      void loadGlobalHub();
    }
  }, [open, devTab, loadGlobalHub]);

  useEffect(() => {
    if (!open) {
      setConfirmDelete(null);
      setEditingEntry(null);
      setEditingStat(null);
      setNotice(null);
    }
  }, [open]);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (globalSubTab === 'TRAINEES') {
      return traineeStats.filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.traineeId.toLowerCase().includes(q)
      );
    }
    return leaderboard
      .filter((e) => e.mode === globalSubTab)
      .filter(
        (e) =>
          !q ||
          e.debutName.toLowerCase().includes(q) ||
          e.producerName.toLowerCase().includes(q) ||
          e.biasName.toLowerCase().includes(q)
      );
  }, [globalSubTab, leaderboard, traineeStats, searchTerm]);

  if (!open) return null;

  const episodes: { ep: 1 | 2 | 3 | 4 | 5 | 6 | 7; label: string }[] = [
    { ep: 1, label: 'Ep 1 · Audisi' },
    { ep: 2, label: 'Ep 2 · PICK THE XI' },
    { ep: 3, label: 'Ep 3 · Group Battle' },
    { ep: 4, label: 'Ep 4 · Position Eval' },
    { ep: 5, label: 'Ep 5 · Concept & Nama' },
    { ep: 6, label: 'Ep 6 · Comeback' },
    { ep: 7, label: 'Ep 7 · Final Debut' },
  ];

  const handleConfirmDelete = async () => {
    if (!confirmDelete || busyAction) return;
    setBusyAction(true);
    setNotice(null);
    try {
      if (confirmDelete.kind === 'LEADERBOARD') {
        await deleteGlobalLeaderboardEntryById(confirmDelete.id);
        setLeaderboard((prev) => prev.filter((r) => r.id !== confirmDelete.id));
      } else {
        await deleteGlobalTraineeStat(confirmDelete.id);
        setTraineeStats((prev) => prev.filter((s) => s.traineeId !== confirmDelete.id));
      }
      onGlobalHubChanged?.();
      setNotice({
        type: 'ok',
        text: tr(
          `"${confirmDelete.label}" berhasil dihapus dari Global Hub.`,
          `"${confirmDelete.label}" deleted from Global Hub.`,
          `"${confirmDelete.label}" 항목이 글로벌 허브에서 삭제되었습니다.`,
          `「${confirmDelete.label}」をグローバルハブから削除しました。`
        ),
      });
      setConfirmDelete(null);
    } catch {
      setNotice({
        type: 'err',
        text: tr(
          'Gagal menghapus data dari Global Hub. Coba lagi.',
          'Failed to delete entry from Global Hub. Please try again.',
          '글로벌 허브 데이터 삭제에 실패했습니다.',
          'グローバルハブからの削除に失敗しました。'
        ),
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveEntryEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry || busyAction) return;
    setBusyAction(true);
    setNotice(null);
    try {
      const cleanScore = Math.max(0, Math.min(50000000, Math.round(Number(editingEntry.score) || 0)));
      await updateGlobalLeaderboardEntryByDev(editingEntry.id, {
        debutName: editingEntry.debutName,
        producerName: editingEntry.producerName,
        score: cleanScore,
      });
      setLeaderboard((prev) =>
        prev.map((row) =>
          row.id === editingEntry.id
            ? {
                ...row,
                debutName: editingEntry.debutName.trim() || row.debutName,
                producerName: editingEntry.producerName.trim() || row.producerName,
                score: cleanScore,
              }
            : row
        )
      );
      onGlobalHubChanged?.();
      setNotice({
        type: 'ok',
        text: tr(
          'Data Global Hub berhasil diperbarui.',
          'Global Hub entry updated.',
          '글로벌 허브 항목이 수정되었습니다.',
          'グローバルハブのデータを更新しました。'
        ),
      });
      setEditingEntry(null);
    } catch {
      setNotice({
        type: 'err',
        text: tr(
          'Gagal memperbarui data Global Hub.',
          'Failed to update Global Hub entry.',
          '글로벌 허브 수정에 실패했습니다.',
          'データの更新に失敗しました。'
        ),
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveStatEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStat || busyAction) return;
    setBusyAction(true);
    setNotice(null);
    try {
      const pickCount = Math.max(0, Math.round(Number(editingStat.pickCount) || 0));
      const debutCount = Math.max(0, Math.round(Number(editingStat.debutCount) || 0));
      const centerCount = Math.max(0, Math.round(Number(editingStat.centerCount) || 0));
      await updateGlobalTraineeStat(editingStat.traineeId, {
        pickCount,
        debutCount,
        centerCount,
      });
      setTraineeStats((prev) =>
        prev.map((s) =>
          s.traineeId === editingStat.traineeId
            ? { ...s, pickCount, debutCount, centerCount }
            : s
        )
      );
      onGlobalHubChanged?.();
      setNotice({
        type: 'ok',
        text: tr(
          `Statistik "${editingStat.name}" berhasil diperbarui.`,
          `Stats for "${editingStat.name}" updated.`,
          `"${editingStat.name}" 통계가 수정되었습니다.`,
          `「${editingStat.name}」の統計を更新しました。`
        ),
      });
      setEditingStat(null);
    } catch {
      setNotice({
        type: 'err',
        text: tr(
          'Gagal memperbarui statistik trainee.',
          'Failed to update trainee stats.',
          '연습생 통계 수정에 실패했습니다.',
          '統計の更新に失敗しました。'
        ),
      });
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Panel Developer', 'Developer Panel', '개발자 패널', '開発者パネル')}
      className="fixed inset-0 z-90 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#230b3e] via-[#17062a] to-[#10031f] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/15 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-display text-lg font-black text-amber-200 sm:text-xl">
              <Shield className="h-5 w-5 shrink-0 text-amber-300" />
              <span className="truncate">
                {tr('Akun Developer · Akses Penuh', 'Developer Account · Full Access', '개발자 계정 · 전체 접근', '開発者アカウント · フルアクセス')}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs font-medium text-purple-200">{email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup', 'Close', '닫기', '閉じる')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex gap-2 border-b border-white/10 bg-black/25 px-5 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => setDevTab('GAME')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
              devTab === 'GAME'
                ? 'bg-amber-300 text-[#250d42]'
                : 'border border-white/15 bg-white/5 text-purple-200 hover:bg-white/10'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>{tr('Kontrol Game', 'Game Controls', '게임 제어', 'ゲーム操作')}</span>
          </button>
          <button
            type="button"
            onClick={() => setDevTab('GLOBAL_HUB')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
              devTab === 'GLOBAL_HUB'
                ? 'bg-amber-300 text-[#250d42]'
                : 'border border-white/15 bg-white/5 text-purple-200 hover:bg-white/10'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{tr('Kelola Global Hub', 'Manage Global Hub', '글로벌 허브 관리', 'グローバルハブ管理')}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {devTab === 'GAME' ? (
            <>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
                  <div className="text-[11px] font-semibold text-purple-200">
                    {tr('Photocard Kolektor', 'Collector Photocards', '컬렉터 포토카드', 'フォトカード')}
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-black text-amber-300">
                    {unlockedCardsCount}/{COLLECTOR_PHOTOCARDS.length}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
                  <div className="text-[11px] font-semibold text-purple-200">
                    {tr('Lencana Hall of Fame', 'Hall of Fame Badges', '명예의 전당 배지', 'バッジコレクション')}
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-black text-amber-300">
                    {unlockedBadgesCount}/{BADGE_CATALOG.length}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-purple-200">
                  {tr('Kontrol Unlock Koleksi & Mode', 'Collection & Mode Unlocks', '컬렉션 및 모드 잠금 해제', 'コレクション・モード解放')}
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={onUnlockEverything}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-amber-300/70 bg-gradient-to-r from-amber-400 to-yellow-300 px-4 py-2.5 text-xs font-black text-[#2a0e44] shadow hover:brightness-105 cursor-pointer"
                  >
                    <LockOpen className="h-4 w-4 shrink-0" />
                    <span>{tr('Unlock Semua (33 Kartu & 16 Lencana)', 'Unlock All (33 Cards & 16 Badges)', '전체 잠금 해제', 'すべて解放')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onResetUnlocks}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-purple-100 hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" />
                    <span>{tr('Reset Unlock (Tes Pemain Baru)', 'Reset Unlocks (Test Fresh Player)', '잠금 초기화 (신규 유저 테스트)', '解放状態リセット')}</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-purple-200">
                    <FastForward className="h-3.5 w-3.5 text-amber-300" />
                    <span>{tr('Loncat Langsung ke Episode', 'Jump Directly to Episode', '에피소드 바로 이동', 'エピソードジャンプ')}</span>
                  </span>
                  {inActiveSeason && (
                    <span className="font-mono-num text-[11px] font-bold text-amber-300">
                      Ep {currentEpisode}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {episodes.map((item) => (
                    <button
                      key={item.ep}
                      type="button"
                      onClick={() => onJumpEpisode(item.ep)}
                      className="min-h-[40px] rounded-xl border border-white/20 bg-white/10 px-2.5 py-2 text-[11px] font-bold text-white transition-colors hover:border-amber-300 hover:bg-purple-700/70 cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onBoostBiasVotes}
                  className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-fuchsia-400/50 bg-fuchsia-900/50 px-4 py-2.5 text-xs font-black text-pink-100 hover:bg-fuchsia-800/60 cursor-pointer"
                >
                  <TrendingUp className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>
                    {tr(
                      '+50.000 Vote untuk Bias Aktif (Jamin Top #1)',
                      '+50,000 Votes for Active Bias (Boost to #1)',
                      '현재 픽 +50,000표 추가 (1위 부스트)',
                      '現在の推しに+50,000票 (1位ブースト)'
                    )}
                  </span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-purple-200/80">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>
                  {tr(
                    'Challenge Mode & seluruh kesulitan terbuka otomatis untuk akun Developer.',
                    'Challenge Mode & all difficulty tiers stay unlocked for Developer account.',
                    '개발자 계정에서는 챌린지 모드와 모든 난이도가 상시 개방됩니다.',
                    '開発者アカウントではチャレンジモードと全難易度が常時解放されます。'
                  )}
                </span>
              </div>
            </>
          ) : (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['SEASON', tr('Grup Debut', 'Debut Groups', '데뷔 그룹', 'デビュー組')],
                      ['ARCADE', tr('Skor Arcade', 'Arcade Highs', '아케이드', 'アーケード')],
                      ['TRAINEES', tr('Statistik Trainee', 'Trainee Stats', '연습생 통계', '練習生統計')],
                    ] as const
                  ).map(([sub, label]) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => {
                        setGlobalSubTab(sub);
                        setEditingEntry(null);
                        setEditingStat(null);
                      }}
                      className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                        globalSubTab === sub
                          ? 'border border-amber-300/70 bg-purple-700 text-amber-200'
                          : 'border border-white/15 bg-white/5 text-purple-200 hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={loadingGlobal}
                  onClick={() => void loadGlobalHub()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-300/40 bg-white/5 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-white/10 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingGlobal ? 'animate-spin' : ''}`} />
                  <span>{tr('Muat Ulang', 'Refresh', '새로고침', '更新')}</span>
                </button>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-purple-300/70" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={tr(
                    'Cari nama grup, produser, atau trainee…',
                    'Search group, producer, or trainee…',
                    '그룹, 프로듀서, 연습생 검색…',
                    'グループ・プロデューサー・練習生を検索…'
                  )}
                  className="w-full rounded-xl border border-white/15 bg-black/35 py-2.5 pr-3 pl-9 text-xs text-white placeholder-purple-300/60 outline-none focus:border-amber-300"
                />
              </div>

              {notice && (
                <div
                  role="status"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                    notice.type === 'ok'
                      ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                      : 'border-rose-400/50 bg-rose-950/60 text-rose-100'
                  }`}
                >
                  {notice.text}
                </div>
              )}

              {globalErr && (
                <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 px-3.5 py-2.5 text-xs font-bold text-rose-100">
                  {globalErr}
                </div>
              )}

              {editingEntry && (
                <form
                  onSubmit={(e) => void handleSaveEntryEdit(e)}
                  className="space-y-2.5 rounded-2xl border border-amber-300/50 bg-purple-950/60 p-3.5"
                >
                  <div className="text-xs font-black text-amber-200">
                    {tr('Ubah Entri Leaderboard', 'Edit Leaderboard Entry', '순위 항목 수정', 'ランキング項目編集')}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      maxLength={40}
                      value={editingEntry.debutName}
                      onChange={(e) =>
                        setEditingEntry((prev) => (prev ? { ...prev, debutName: e.target.value } : null))
                      }
                      placeholder={tr('Nama Grup / Label', 'Group / Label', '그룹명', 'グループ名')}
                      className="rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-300"
                    />
                    <input
                      type="text"
                      maxLength={40}
                      value={editingEntry.producerName}
                      onChange={(e) =>
                        setEditingEntry((prev) => (prev ? { ...prev, producerName: e.target.value } : null))
                      }
                      placeholder={tr('Nama Produser', 'Producer Name', '프로듀서', 'プロデューサー')}
                      className="rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-300"
                    />
                    <input
                      type="number"
                      min={0}
                      max={50000000}
                      value={editingEntry.score}
                      onChange={(e) =>
                        setEditingEntry((prev) => (prev ? { ...prev, score: e.target.value } : null))
                      }
                      placeholder="Score"
                      className="rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 font-mono-num text-xs text-white outline-none focus:border-amber-300"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => setEditingEntry(null)}
                      className="min-h-[34px] rounded-lg border border-white/20 px-3 text-xs font-bold text-purple-200 hover:bg-white/10 cursor-pointer"
                    >
                      {tr('Batal', 'Cancel', '취소', 'キャンセル')}
                    </button>
                    <button
                      type="submit"
                      disabled={busyAction}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-amber-300 px-3 text-xs font-black text-[#250d42] hover:brightness-105 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{tr('Simpan', 'Save', '저장', '保存')}</span>
                    </button>
                  </div>
                </form>
              )}

              {editingStat && (
                <form
                  onSubmit={(e) => void handleSaveStatEdit(e)}
                  className="space-y-2.5 rounded-2xl border border-amber-300/50 bg-purple-950/60 p-3.5"
                >
                  <div className="text-xs font-black text-amber-200">
                    {tr(`Ubah Statistik · ${editingStat.name}`, `Edit Stats · ${editingStat.name}`, `통계 수정 · ${editingStat.name}`, `統計編集 · ${editingStat.name}`)}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="text-[11px] font-bold text-purple-200">
                      1-Pick
                      <input
                        type="number"
                        min={0}
                        max={10000000}
                        value={editingStat.pickCount}
                        onChange={(e) =>
                          setEditingStat((prev) => (prev ? { ...prev, pickCount: e.target.value } : null))
                        }
                        className="mt-1 w-full rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 font-mono-num text-xs text-white outline-none focus:border-amber-300"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-purple-200">
                      Debut
                      <input
                        type="number"
                        min={0}
                        max={10000000}
                        value={editingStat.debutCount}
                        onChange={(e) =>
                          setEditingStat((prev) => (prev ? { ...prev, debutCount: e.target.value } : null))
                        }
                        className="mt-1 w-full rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 font-mono-num text-xs text-white outline-none focus:border-amber-300"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-purple-200">
                      Center #1
                      <input
                        type="number"
                        min={0}
                        max={10000000}
                        value={editingStat.centerCount}
                        onChange={(e) =>
                          setEditingStat((prev) => (prev ? { ...prev, centerCount: e.target.value } : null))
                        }
                        className="mt-1 w-full rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 font-mono-num text-xs text-white outline-none focus:border-amber-300"
                      />
                    </label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => setEditingStat(null)}
                      className="min-h-[34px] rounded-lg border border-white/20 px-3 text-xs font-bold text-purple-200 hover:bg-white/10 cursor-pointer"
                    >
                      {tr('Batal', 'Cancel', '취소', 'キャンセル')}
                    </button>
                    <button
                      type="submit"
                      disabled={busyAction}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-amber-300 px-3 text-xs font-black text-[#250d42] hover:brightness-105 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{tr('Simpan', 'Save', '저장', '保存')}</span>
                    </button>
                  </div>
                </form>
              )}

              {loadingGlobal && filteredRows.length === 0 ? (
                <div className="py-8 text-center text-xs font-bold text-purple-200/75">
                  {tr('Memuat data Global Hub…', 'Loading Global Hub data…', '글로벌 허브 불러오는 중…', '読み込み中…')}
                </div>
              ) : filteredRows.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 py-8 text-center text-xs text-purple-200/75">
                  {tr('Tidak ada data yang cocok.', 'No matching entries found.', '일치하는 데이터가 없습니다.', '一致するデータがありません。')}
                </div>
              ) : globalSubTab === 'TRAINEES' ? (
                <div className="space-y-2">
                  {(filteredRows as TraineeGlobalStat[]).map((st) => (
                    <div
                      key={st.traineeId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-black text-white">
                          {st.name} · {st.traineeId} ({st.cat}-Group)
                        </div>
                        <div className="mt-0.5 font-mono-num text-[11px] text-purple-200/80">
                          {st.pickCount} 1-Pick · {st.debutCount} Debut · {st.centerCount} Center
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingStat({
                              traineeId: st.traineeId,
                              name: st.name,
                              pickCount: String(st.pickCount),
                              debutCount: String(st.debutCount),
                              centerCount: String(st.centerCount),
                            })
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-300/40 bg-white/5 px-2.5 text-[11px] font-bold text-amber-200 hover:bg-white/10 cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>{tr('Ubah', 'Edit', '수정', '編集')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'TRAINEE_STAT',
                              id: st.traineeId,
                              label: `${st.name} (${st.traineeId})`,
                            })
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-950/60 px-2.5 text-[11px] font-bold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>{tr('Hapus', 'Delete', '삭제', '削除')}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {(filteredRows as GlobalLeaderboardEntry[]).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-black text-amber-200">
                          {entry.mode === 'SEASON' ? entry.debutName : entry.biasName} ·{' '}
                          <span className="font-mono-num text-white">
                            {entry.score.toLocaleString(numLocale)} pts
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-purple-200/80">
                          {entry.producerName} · {localizeDifficulty(entry.difficulty)}
                          {entry.mode === 'SEASON' ? ` · ${entry.biasName} (#${entry.rankOrAcc})` : ` · ${entry.rankOrAcc}%`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingEntry({
                              id: entry.id,
                              debutName: entry.debutName,
                              producerName: entry.producerName,
                              score: String(entry.score),
                            })
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-300/40 bg-white/5 px-2.5 text-[11px] font-bold text-amber-200 hover:bg-white/10 cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>{tr('Ubah', 'Edit', '수정', '編集')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'LEADERBOARD',
                              id: entry.id,
                              label: entry.mode === 'SEASON' ? entry.debutName : `${entry.biasName} (${entry.producerName})`,
                            })
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-950/60 px-2.5 text-[11px] font-bold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>{tr('Hapus', 'Delete', '삭제', '削除')}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {confirmDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-full max-w-sm rounded-3xl border border-rose-400/50 bg-gradient-to-b from-[#2b104b] to-[#17062c] p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-950/70 text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-black text-white">
                  {tr(`Hapus "${confirmDelete.label}"?`, `Delete "${confirmDelete.label}"?`, `"${confirmDelete.label}" 삭제할까요?`, `「${confirmDelete.label}」を削除しますか？`)}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-purple-100/90">
                  {tr(
                    'Apakah Anda yakin? Tindakan ini tidak dapat dibatalkan.',
                    'Are you sure? This action cannot be undone.',
                    '정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
                    '本当に削除しますか？この操作は取り消せません。'
                  )}
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => setConfirmDelete(null)}
                className="min-h-[40px] rounded-xl border border-white/20 bg-white/5 px-4 text-xs font-extrabold text-purple-100 hover:bg-white/10 cursor-pointer"
              >
                {tr('Batal', 'Cancel', '취소', 'キャンセル')}
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-black text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{busyAction ? tr('Menghapus…', 'Deleting…', '삭제 중…', '削除中…') : tr('Ya, Hapus', 'Yes, Delete', '예, 삭제', 'はい、削除')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
