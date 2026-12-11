import React from 'react';
import { Award, FastForward, LockOpen, RotateCcw, Shield, Sparkles, TrendingUp, X } from 'lucide-react';
import { COLLECTOR_PHOTOCARDS } from '../game/photocards';
import { BADGE_CATALOG } from '../game/achievements';
import { useLanguage } from '../i18n';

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
}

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
}) => {
  const { tr } = useLanguage();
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Panel Developer', 'Developer Panel', '개발자 패널', '開発者パネル')}
      className="fixed inset-0 z-90 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#230b3e] via-[#17062a] to-[#10031f] p-5 sm:p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-display text-lg sm:text-xl font-black text-amber-200">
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status overview */}
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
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

        {/* Unlock controls */}
        <div className="mt-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-purple-200">
            {tr('Kontrol Unlock Koleksi & Mode', 'Collection & Mode Unlocks', '컬렉션 및 모드 잠금 해제', 'コレクション・モード解放')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onUnlockEverything}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/70 bg-gradient-to-r from-amber-400 to-yellow-300 px-4 py-2.5 text-xs font-black text-[#2a0e44] shadow hover:brightness-105 cursor-pointer"
            >
              <LockOpen className="h-4 w-4 shrink-0" />
              <span>{tr('Unlock Semua (33 Kartu & 16 Lencana)', 'Unlock All (33 Cards & 16 Badges)', '전체 잠금 해제', 'すべて解放')}</span>
            </button>
            <button
              type="button"
              onClick={onResetUnlocks}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-purple-100 hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>{tr('Reset Unlock (Tes Pemain Baru)', 'Reset Unlocks (Test Fresh Player)', '잠금 초기화 (신규 유저 테스트)', '解放状態リセット')}</span>
            </button>
          </div>
        </div>

        {/* Jump Episode Controls */}
        <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
              <FastForward className="h-3.5 w-3.5 text-amber-300" />
              <span>{tr('Loncat Langsung ke Episode', 'Jump Directly to Episode', '에피소드 바로 이동', 'エピソードジャンプ')}</span>
            </span>
            {inActiveSeason && (
              <span className="font-mono-num text-[11px] font-bold text-amber-300">
                Ep {currentEpisode}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {episodes.map((item) => (
              <button
                key={item.ep}
                type="button"
                onClick={() => onJumpEpisode(item.ep)}
                className="rounded-xl border border-white/20 bg-white/10 px-2.5 py-2 text-[11px] font-bold text-white hover:border-amber-300 hover:bg-purple-700/70 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onBoostBiasVotes}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-fuchsia-400/50 bg-fuchsia-900/50 px-4 py-2.5 text-xs font-black text-pink-100 hover:bg-fuchsia-800/60 cursor-pointer"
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
      </div>
    </div>
  );
};
