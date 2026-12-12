import React, { useState } from 'react';
import { LogIn } from 'lucide-react';
import { signInWithGoogle } from '../firebase';
import { useLanguage } from '../i18n';
import { soundEngine } from '../utils/audio';

interface GoogleSignInButtonProps {
  /** teks tombol; default: Masuk dengan Google */
  label?: string;
  /** tampilan: 'gold' (tombol emas penuh) atau 'chip' (kecil) */
  variant?: 'gold' | 'chip';
}

/** Tombol masuk Google yang dipakai di landing page dan layar hasil debut (mode tamu). */
export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({ label, variant = 'gold' }) => {
  const { tr } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      soundEngine.init();
      await signInWithGoogle();
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg(
          tr(
            'Jendela masuk ditutup sebelum selesai. Klik tombol di atas untuk mencoba lagi.',
            'Sign-in window was closed before completing. Click above to try again.',
            '로그인이 완료되기 전에 창이 닫혔습니다. 다시 시도해 주세요.',
            'サインイン完了前にウィンドウが閉じられました。もう一度お試しください。'
          )
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg(
          tr(
            'Pop-up diblokir browser. Izinkan pop-up untuk situs ini lalu klik lagi.',
            'Browser blocked the sign-in popup. Allow popups for this site and retry.',
            '브라우저에서 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.',
            'ポップアップがブロックされました。許可してから再度お試しください。'
          )
        );
      } else {
        setErrorMsg(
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
      : 'inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/50 bg-white/10 px-4 py-2 text-xs font-extrabold text-amber-100 disabled:opacity-60 cursor-pointer';

  return (
    <div className="w-full">
      <button type="button" disabled={busy} onClick={handleGoogleAuth} className={cls}>
        <LogIn className="h-4 w-4 shrink-0" />
        <span>{text}</span>
      </button>
      {errorMsg && (
        <div role="alert" className="mt-2 rounded-lg border border-rose-300/40 bg-rose-950/50 px-3 py-2 text-xs font-semibold text-rose-100">
          {errorMsg}
        </div>
      )}
    </div>
  );
};
