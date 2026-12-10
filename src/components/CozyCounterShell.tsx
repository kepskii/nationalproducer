import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useLanguage } from '../i18n';
import { BroadcastGuideWidget, BroadcastStudioBackdrop } from './SceneArt';

interface CozyCounterShellProps {
  title: string;
  subtitle?: string;
  coachQuote: string;
  onBack?: () => void;
  backLabel?: string;
  bottomLeft?: React.ReactNode;
  bottomRight?: React.ReactNode;
  /** Posisi strip aksi (nama grup + tombol lanjut). Default atas supaya tidak terlewat. */
  actionsAt?: 'top' | 'bottom';
  children: React.ReactNode;
}

export const CozyCounterShell: React.FC<CozyCounterShellProps> = ({
  title,
  subtitle,
  coachQuote,
  onBack,
  backLabel,
  bottomLeft,
  bottomRight,
  actionsAt = 'top',
  children,
}) => {
  const { tr } = useLanguage();
  const resolvedBackLabel = backLabel ?? tr('Kembali', 'Back', '뒤로');
  const actions =
    bottomLeft || bottomRight ? (
      <div
        className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
          actionsAt === 'top' ? 'border-b-2 border-pink-100 pb-3 pt-3' : 'border-t-2 border-pink-100 pt-3'
        }`}
      >
        <div className="min-w-0">{bottomLeft}</div>
        <div className="flex shrink-0 items-center gap-2 sm:justify-end">{bottomRight}</div>
      </div>
    ) : null;

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden px-3 py-3 sm:px-6 sm:py-5">
      <BroadcastStudioBackdrop />

      {/* Top Back Bar */}
      <div className="relative z-10 mx-auto mb-2.5 flex w-full max-w-6xl items-center justify-between gap-2 sm:mb-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="game-btn-coral inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-extrabold sm:px-4 sm:py-2 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{resolvedBackLabel}</span>
          </button>
        ) : (
          <div />
        )}
      </div>

      {/* Main Broadcast Panel + Side Planet Pyramid Guide */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-1 items-center gap-6">
        <div className="game-panel flex w-full flex-1 flex-col justify-between rounded-2xl p-4 sm:rounded-3xl sm:p-6">
          {/* Header */}
          <div className="border-b-2 border-pink-100 pb-2.5 sm:pb-3">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#24103A] sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-xs font-semibold text-purple-900/75 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>

          {actionsAt === 'top' && actions}

          {/* Interactive Cards Body */}
          <div className="my-3 flex-1 sm:my-4">{children}</div>

          {actionsAt === 'bottom' && actions}
        </div>

        {/* Right Planet Guide Crest */}
        <div className="hidden shrink-0 lg:flex lg:items-end lg:self-end lg:pb-3">
          <BroadcastGuideWidget quote={coachQuote} />
        </div>
      </div>
    </div>
  );
};
