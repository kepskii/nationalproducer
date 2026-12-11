import React from 'react';
import { Flame, Newspaper, ShieldAlert, Sparkles } from 'lucide-react';
import { PortalHeadline } from '../types/game';
import { useLanguage } from '../i18n';

interface HeadlineModalProps {
  headline: PortalHeadline;
  onClose: () => void;
}

export const HeadlineModal: React.FC<HeadlineModalProps> = ({ headline, onClose }) => {
  const { tr } = useLanguage();

  const styleMap = {
    EVIL_EDIT: {
      border: 'border-rose-400',
      badgeBg: 'bg-rose-600 text-white',
      label: tr('EVIL EDIT ALERT', 'EVIL EDIT ALERT', '악마의 편집 경보', '悪魔の編集速報'),
      icon: <ShieldAlert className="h-5 w-5 text-rose-300" />,
      glow: 'from-rose-950 via-[#2a0c24] to-[#15071f]',
    },
    PD_PICK: {
      border: 'border-amber-400',
      badgeBg: 'bg-amber-400 text-[#2b0f45]',
      label: tr('SOROTAN PD-PICK', 'PD-PICK SPOTLIGHT', '피디픽 집중 조명', '運営推し注目'),
      icon: <Sparkles className="h-5 w-5 text-amber-300" />,
      glow: 'from-amber-950/90 via-[#2a113f] to-[#15071f]',
    },
    ANGEL_EDIT: {
      border: 'border-emerald-400',
      badgeBg: 'bg-emerald-500 text-white',
      label: tr('ANGEL EDIT VIRAL', 'ANGEL EDIT VIRAL', '훈훈 서사 폭발', '神編集バイラル'),
      icon: <Sparkles className="h-5 w-5 text-emerald-300" />,
      glow: 'from-emerald-950/90 via-[#1f133b] to-[#15071f]',
    },
    VIRAL_FANCAM: {
      border: 'border-pink-400',
      badgeBg: 'bg-pink-600 text-white',
      label: tr('TRENDING GLOBAL #1', 'GLOBAL VIRAL #1', '글로벌 실트 1위', '世界トレンド1位'),
      icon: <Flame className="h-5 w-5 text-pink-300" />,
      glow: 'from-pink-950 via-[#2d0f46] to-[#15071f]',
    },
  }[headline.tag];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={headline.outlet}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        className={`w-full max-w-lg overflow-hidden rounded-3xl border-2 ${styleMap.border} bg-gradient-to-br ${styleMap.glow} p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.8)] sm:p-6`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
          <div className="flex items-center gap-2">
            {styleMap.icon}
            <div className="flex flex-col">
              <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-200/80">
                <Newspaper className="h-3 w-3" />
                <span>{headline.outlet} · Ep {headline.episode}</span>
              </span>
            </div>
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${styleMap.badgeBg}`}>
            {styleMap.label}
          </span>
        </div>

        <h3 className="mt-4 font-display text-lg font-black leading-snug text-white sm:text-xl">
          {headline.headline}
        </h3>
        <p className="mt-2.5 text-xs leading-relaxed text-pink-100/85 sm:text-sm">
          {headline.subtext}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-[11px] font-bold text-amber-200">
          <span>
            {tr(
              'Komentar TheQoo, Pann & X telah diperbarui!',
              'TheQoo, Pann & X netizen buzz updated!',
              '더쿠·판·X 실시간 네티즌 반응이 업데이트되었습니다!',
              'SNS・掲示板のネット反応が更新されました！'
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="game-btn-pink mt-5 w-full rounded-2xl py-3 text-sm font-extrabold"
        >
          {tr('Lanjutkan Siaran →', 'Continue Broadcast →', '방송 계속하기 →', '放送を続ける →')}
        </button>
      </div>
    </div>
  );
};
