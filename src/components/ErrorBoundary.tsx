import React from 'react';
import { tr } from '../i18n';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error ?? '');
    let display = raw;
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.error) {
        display = String(parsed.error);
      }
    } catch {
      // plain error string
    }
    return { hasError: true, message: display };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
        <div className="max-w-md w-full rounded-2xl border border-rose-400/30 bg-slate-900/95 p-6 text-center shadow-2xl space-y-4">
          <div className="text-3xl">⚠️</div>
          <h1 className="text-lg font-black tracking-wide text-rose-200">
            {tr(
              'Terjadi Kendala Aplikasi',
              'Something Went Wrong',
              '일시적인 오류가 발생했습니다',
              'エラーが発生しました'
            )}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed break-words">
            {this.state.message ||
              tr(
                'Gagal memuat atau menyinkronkan data. Silakan muat ulang halaman.',
                'Failed to load or sync data. Please reload the page.',
                '데이터를 불러오거나 동기화하지 못했습니다. 페이지를 새로고침해 주세요.',
                'データの読み込みまたは同期に失敗しました。ページを再読み込みしてください。'
              )}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-600 font-black text-xs text-white shadow-lg hover:brightness-110 transition-all cursor-pointer"
          >
            {tr('Muat Ulang', 'Reload App', '새로고침', '再読み込み')}
          </button>
        </div>
      </div>
    );
  }
}
