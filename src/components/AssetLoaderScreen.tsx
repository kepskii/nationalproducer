import React, { useCallback, useEffect, useState } from 'react';
import {
  AssetDownloadProgress,
  discoverAndPreloadAssets,
  formatMb,
} from '../utils/assetLoader';
import { useLanguage } from '../i18n';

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
  currentLabel: '',
  fromCache: false,
};

export const AssetLoaderScreen: React.FC<AssetLoaderScreenProps> = ({ onComplete }) => {
  const { tr } = useLanguage();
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
      ? tr('Data siap.', 'Data ready.', '데이터 준비 완료.')
      : progress.phase === 'error'
        ? tr('Unduhan terhenti.', 'Download paused.', '다운로드 중단됨.')
        : progress.phase === 'checking'
          ? tr('Memeriksa data...', 'Checking assets...', '에셋 확인 중...')
          : tr('Mengunduh data...', 'Downloading data...', '데이터 다운로드 중...');

  const labelText = progress.currentLabel || tr('Menyiapkan aset...', 'Preparing assets...', '에셋 준비 중...');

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
            : tr('Menghitung ukuran file...', 'Calculating file size...', '파일 크기 계산 중...')}
        </p>

        <p className="text-xs text-neutral-500">
          {progress.totalFiles > 0
            ? `${labelText} (${progress.completedFiles}/${progress.totalFiles})`
            : labelText}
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
                {tr('Coba lagi', 'Retry', '다시 시도')}
              </button>
            )}
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[44px] px-2 text-xs font-medium text-neutral-400 underline underline-offset-4 hover:text-white whitespace-nowrap shrink-0"
            >
              {tr('Lewati', 'Skip', '건너뛰기')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
