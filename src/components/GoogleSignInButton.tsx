import React, { useState } from 'react';
import { LogIn } from 'lucide-react';
import { signInWithGoogle } from '../firebase';
import { useLanguage } from '../i18n';
import { soundEngine } from '../utils/audio';

interface GoogleSignInButtonProps {
  /** teks tombol; default: Masuk dengan Google */
  label?: string;
  /** tampilan: 'gold' (tombol emas penuh), 'chip' (kecil), atau 'header' (bilah atas) */
  variant?: 'gold' | 'chip' | 'header';
  /** callback opsional jika caller ingin menampilkan pesan error di luar tombol */
  onError?: (msg: string | null) => void;
}

const GoogleGIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4 shrink-0' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

/** Tombol masuk Google yang dipakai di landing page dan layar hasil debut (mode tamu). */
export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({ label, variant = 'gold', onError }) => {
  const { tr } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reportError = (msg: string | null) => {
    setErrorMsg(msg);
    onError?.(msg);
  };

  const handleGoogleAuth = async () => {
    reportError(null);
    setBusy(true);
    try {
      soundEngine.init();
      await signInWithGoogle();
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        reportError(
          tr(
            'Jendela masuk ditutup sebelum selesai. Klik tombol di atas untuk mencoba lagi.',
            'Sign-in window was closed before completing. Click above to try again.',
            '로그인이 완료되기 전에 창이 닫혔습니다. 다시 시도해 주세요.',
            'サインイン完了前にウィンドウが閉じられました。もう一度お試しください。'
          )
        );
      } else if (code === 'auth/popup-blocked') {
        reportError(
          tr(
            'Pop-up diblokir browser. Izinkan pop-up untuk situs ini lalu klik lagi.',
            'Browser blocked the sign-in popup. Allow popups for this site and retry.',
            '브라우저에서 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.',
            'ポップアップがブロックされました。許可してから再度お試しください。'
          )
        );
      } else {
        reportError(
          tr(
            'Gagal masuk ke akun Google. Pastikan koneksi stabil lalu coba lagi.',
            'Failed to sign in with Google. Please check your connection and try again.',
            'Google 로그인에 실패했습니다. 연결 상태를 확인 후 다시 시도해 주세요.',
            'Googleサインインに失敗しました。接続を確認して再試行してください。'
          )
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const text = busy
    ? tr('Menghubungkan...', 'Connecting...', '연결 중...', '接続中...')
    : label ?? tr('Masuk dengan Google', 'Sign in with Google', 'Google로 로그인', 'Googleでサインイン');

  const cls =
    variant === 'gold'
      ? 'inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] via-[#fff1b8] to-[#d29a38] px-5 py-3 text-sm font-black uppercase tracking-wider text-[#2b0f45] shadow-[0_6px_22px_rgba(226,181,86,0.45)] disabled:opacity-60 cursor-pointer'
      : variant === 'header'
      ? 'inline-flex items-center justify-center gap-2 rounded-xl border border-[#fff3c4] bg-gradient-to-r from-[#fff8df] via-[#ffefb8] to-[#eab85c] px-3.5 py-2 text-xs font-black tracking-wide text-[#2b0f45] shadow-[0_4px_16px_rgba(226,181,86,0.45)] hover:brightness-105 active:scale-95 disabled:opacity-60 cursor-pointer whitespace-nowrap'
      : 'inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/50 bg-white/10 px-4 py-2 text-xs font-extrabold text-amber-100 disabled:opacity-60 cursor-pointer';

  return (
    <div className={variant === 'header' ? 'shrink-0' : 'w-full'}>
      <button type="button" disabled={busy} onClick={handleGoogleAuth} className={cls}>
        {variant === 'header' ? <GoogleGIcon /> : <LogIn className="h-4 w-4 shrink-0" />}
        <span>{text}</span>
      </button>
      {errorMsg && !onError && (
        <div role="alert" className="mt-2 rounded-lg border border-rose-300/40 bg-rose-950/50 px-3 py-2 text-xs font-semibold text-rose-100">
          {errorMsg}
        </div>
      )}
    </div>
  );
};
