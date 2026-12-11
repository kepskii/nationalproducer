import React, { useState } from 'react';
import { LogIn, ShieldCheck, Sparkles } from 'lucide-react';
import { signInWithGoogle } from '../firebase';
import { LanguageSwitcher, useLanguage } from '../i18n';
import { soundEngine } from '../utils/audio';

interface AuthGateProps {
  loadingAuth?: boolean;
}

export const AuthGate: React.FC<AuthGateProps> = ({ loadingAuth = false }) => {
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

  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#12061f] px-4 py-8 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-[-30px] bg-cover bg-center blur-2xl brightness-[0.38] saturate-125"
        style={{ backgroundImage: 'url(/assets/landing-bg.webp)' }}
      />

      <div className="fixed left-4 top-4 z-20">
        <LanguageSwitcher variant="title" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-amber-300/35 bg-gradient-to-b from-[#2a1047]/95 via-[#1a0830]/95 to-[#120522]/98 p-6 sm:p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-amber-300/40 bg-black/30 p-2 shadow-lg">
          <img
            src="/logo-np.png?v=2"
            alt="National Producer : XI"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-wide text-white text-balance">
          National Producer : XI
        </h1>
        <p className="mt-1.5 text-sm font-bold text-amber-200">
          {tr(
            'Masuk atau Daftar Akun Produser',
            'Sign In or Sign Up Producer Account',
            '프로듀서 계정 로그인 / 회원가입',
            'プロデューサーアカウント登録 / サインイン'
          )}
        </p>

        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-purple-100/90">
          {tr(
            'Masuk dengan akun Google untuk mulai bermain, menyimpan progres musim, koleksi 33 Photocard Kolektor, lencana Hall of Fame, serta skor Papan Peringkat Global.',
            'Sign in with your Google account to start playing and sync your season progress, 33 Collector Photocards, badges, and Global Leaderboard records.',
            'Google 계정으로 로그인하여 시즌 진행도, 컬렉터 포토카드 33종, 배지 및 글로벌 순위를 안전하게 저장하세요.',
            'Googleアカウントでサインインしてプレイを開始し、33種のフォトカードやバッジ・世界ランキング記録を保存しましょう。'
          )}
        </p>

        <div className="mt-6">
          {loadingAuth ? (
            <div className="rounded-xl border border-white/15 bg-white/8 px-4 py-3.5 text-xs font-bold text-purple-200">
              {tr(
                'Memeriksa sesi akun...',
                'Checking account session...',
                '계정 세션을 확인하는 중...',
                'アカウント状態を確認中...'
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleAuth}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] via-[#fff1b8] to-[#d29a38] px-5 py-3.5 text-sm font-black uppercase tracking-wider text-[#2b0f45] shadow-[0_6px_22px_rgba(226,181,86,0.45)] transition-transform hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span>
                {busy
                  ? tr(
                      'Menghubungkan...',
                      'Connecting...',
                      '연결 중...',
                      '接続中...'
                    )
                  : tr(
                      'Daftar / Masuk dengan Google',
                      'Sign Up / Sign In with Google',
                      'Google로 시작 / 로그인',
                      'Googleで登録 / サインイン'
                    )}
              </span>
            </button>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-xs font-semibold text-rose-100"
          >
            {errorMsg}
          </div>
        )}

        <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/10 pt-4 text-[11px] font-medium text-purple-200/80">
          <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            {tr(
              'Terhubung ke Firebase Auth · Akses akun Developer terverifikasi otomatis',
              'Secured by Firebase Auth · Verified Developer account recognized automatically',
              'Firebase Auth 보안 연결 · 인증된 개발자 계정 자동 인식',
              'Firebase Authで保護 · 認証済み開発者アカウントを自動認識'
            )}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-amber-300/75">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Kenny TV · Official Survival Season</span>
        </div>
      </div>
    </div>
  );
};
