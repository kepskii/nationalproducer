import React, { useEffect, useState } from 'react';
import { ChevronDown, Sparkles, X } from 'lucide-react';
import {
  ChangeKind,
  LATEST_RELEASE,
  localizeChangeItem,
  localizeReleaseSummary,
  localizeReleaseTitle,
  RELEASE_NOTES,
} from '../data/changelog';
import { useLanguage } from '../i18n';

interface WhatsNewModalProps {
  open: boolean;
  onClose: () => void;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({ open, onClose }) => {
  const { tr } = useLanguage();
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const badgeFor = (kind: ChangeKind) => {
    if (kind === 'NEW') {
      return {
        label: tr('BARU', 'NEW', '신규', '新機能'),
        cls: 'border-amber-300/60 bg-amber-400/20 text-amber-200',
      };
    }
    if (kind === 'IMPROVED') {
      return {
        label: tr('UPDATE', 'IMPROVED', '개선', '改善'),
        cls: 'border-violet-300/50 bg-violet-400/20 text-violet-200',
      };
    }
    return {
      label: tr('PERBAIKAN', 'FIX', '수정', '修正'),
      cls: 'border-emerald-300/50 bg-emerald-400/20 text-emerald-200',
    };
  };

  const olderReleases = RELEASE_NOTES.slice(1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
      className="fixed inset-0 z-[140] flex items-center justify-center bg-[#080210]/85 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-[#e2b556] bg-gradient-to-b from-[#34145c] via-[#220c3d] to-[#150728] text-[#f6e7bd] shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="relative border-b border-[#e2b556]/30 bg-gradient-to-r from-[#451b77]/70 via-[#2e1053]/80 to-[#451b77]/70 px-5 pt-5 pb-4">
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup', 'Close', '닫기', '閉じる')}
            className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#e2b556]/40 bg-black/25 text-amber-200 transition hover:border-amber-300 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-black tracking-wide text-amber-200">
              <Sparkles className="h-3 w-3" />
              {LATEST_RELEASE.version}
            </span>
            <span className="text-[11px] font-semibold text-purple-200/80">{LATEST_RELEASE.date}</span>
          </div>

          <p className="mt-2 text-[11px] font-extrabold uppercase tracking-widest text-amber-300/85">
            {tr('Yang Baru di Update Ini', "What's New in This Update", '이번 업데이트 안내', '今回のアップデート内容')}
          </p>
          <h2
            id="whats-new-title"
            className="mt-0.5 bg-gradient-to-b from-[#fff7dc] to-[#e2b556] bg-clip-text text-xl font-black leading-tight text-transparent"
          >
            {localizeReleaseTitle(LATEST_RELEASE)}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-purple-100/85">
            {localizeReleaseSummary(LATEST_RELEASE)}
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <ul className="space-y-2.5">
            {LATEST_RELEASE.items.map((item, idx) => {
              const badge = badgeFor(item.kind);
              return (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-2xl border border-[#e2b556]/25 bg-black/25 px-3.5 py-3 shadow-inner"
                >
                  <span
                    className={`mt-0.5 shrink-0 rounded-md border px-1.5 py-0.5 text-[9.5px] font-black tracking-wider ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  <span className="text-xs leading-relaxed text-[#f7ecff]">
                    {localizeChangeItem(item)}
                  </span>
                </li>
              );
            })}
          </ul>

          {olderReleases.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-purple-200 transition hover:border-amber-300/40 hover:text-amber-100 cursor-pointer"
              >
                <span>
                  {tr(
                    'Lihat Update Sebelumnya',
                    'View Previous Updates',
                    '이전 업데이트 보기',
                    '過去のアップデートを見る'
                  )}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${showHistory ? 'rotate-180' : ''}`}
                />
              </button>

              {showHistory && (
                <div className="mt-2.5 space-y-3">
                  {olderReleases.map((rel) => (
                    <div
                      key={rel.id}
                      className="rounded-2xl border border-white/10 bg-black/20 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-amber-200">
                          {rel.version} · {localizeReleaseTitle(rel)}
                        </span>
                        <span className="shrink-0 text-[10.5px] text-purple-300/75">{rel.date}</span>
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {rel.items.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-purple-100/80">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300/70" />
                            <span>{localizeChangeItem(item)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="border-t border-[#e2b556]/25 bg-[#160729]/90 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] via-[#fff1b8] to-[#d29a38] px-5 py-3 text-sm font-black uppercase tracking-wider text-[#2b0f45] shadow-[0_6px_20px_rgba(226,181,86,0.4)] transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
          >
            {tr('Mengerti, Lanjut!', 'Got It, Let’s Play!', '확인, 계속하기!', 'OK、プレイする！')}
          </button>
        </div>
      </div>
    </div>
  );
};
