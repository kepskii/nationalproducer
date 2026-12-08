import React, { useCallback, useEffect, useState } from 'react';
import {
  AssetDownloadProgress,
  discoverAndPreloadAssets,
  formatMb,
} from '../utils/assetLoader';

interface AssetLoaderScreenProps {
  onComplete: () => void;
}

const INITIAL_PROGRESS: AssetDownloadProgress = {
  phase: 'checking',
  totalBytes: 0,
  loadedBytes: 0,
  audioCount: 0,
  totalFiles: 0,
  completedFiles: 0,
  currentLabel: 'Menyiapkan aset...',
  fromCache: false,
};

export const AssetLoaderScreen: React.FC<AssetLoaderScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState<AssetDownloadProgress>(INITIAL_PROGRESS);
  const [attempt, setAttempt] = useState(0);
  const [allowSkip, setAllowSkip] = useState(false);

  const runLoader = useCallback(() => {
    setAllowSkip(false);
    setProgress(INITIAL_PROGRESS);
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let timerId: number | undefined;
    const skipTimer = window.setTimeout(() => setAllowSkip(true), 2200);

    void discoverAndPreloadAssets(
      (next) => {
        if (!controller.signal.aborted) {
          setProgress(next);
        }
      },
      controller.signal
    ).then((ok) => {
      if (ok && !controller.signal.aborted) {
        timerId = window.setTimeout(() => {
          if (!controller.signal.aborted) onComplete();
        }, 350);
      }
    });

    return () => {
      controller.abort();
      window.clearTimeout(skipTimer);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [attempt, onComplete]);

  const pct =
    progress.phase === 'ready'
      ? 100
      : progress.totalBytes > 0
        ? Math.min(99, Math.round((progress.loadedBytes / progress.totalBytes) * 100))
        : 0;

  const headline =
    progress.phase === 'ready'
      ? 'Data siap.'
      : progress.phase === 'error'
        ? 'Unduhan terhenti.'
        : progress.phase === 'checking'
          ? 'Memeriksa data...'
          : 'Mengunduh data...';

  return (
    <div
      className="flex min-h-dvh w-full flex-col items-center justify-center bg-black px-6 text-center text-white"
      role="status"
      aria-live="polite"
    >
      <div className="max-w-sm space-y-2.5">
        <p className="text-base font-medium tracking-wide text-white">{headline}</p>

        <p className="font-mono-num text-sm tabular-nums text-neutral-300">
          {progress.totalBytes > 0
            ? `${formatMb(progress.loadedBytes)} / ${formatMb(progress.totalBytes)} · ${pct}%`
            : 'Menghitung ukuran file...'}
        </p>

        <p className="text-xs text-neutral-500">
          {progress.totalFiles > 0
            ? `${progress.currentLabel} (${progress.completedFiles}/${progress.totalFiles})`
            : progress.currentLabel}
        </p>

        {progress.errorMessage && (
          <p className="pt-2 text-xs text-rose-400">{progress.errorMessage}</p>
        )}

        {(progress.phase === 'error' || (allowSkip && progress.phase !== 'ready')) && (
          <div className="flex items-center justify-center gap-6 pt-3">
            {progress.phase === 'error' && (
              <button
                type="button"
                onClick={runLoader}
                className="min-h-[44px] px-2 text-xs font-medium text-white underline underline-offset-4 hover:text-neutral-300 whitespace-nowrap shrink-0"
              >
                Coba lagi
              </button>
            )}
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[44px] px-2 text-xs font-medium text-neutral-400 underline underline-offset-4 hover:text-white whitespace-nowrap shrink-0"
            >
              Lewati
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
