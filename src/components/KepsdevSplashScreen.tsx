import React, { useCallback, useEffect, useRef } from 'react';

interface KepsdevSplashScreenProps {
  onComplete: () => void;
}

const SPLASH_CSS = `
@keyframes kepsdev-fade {
  0% { opacity: 0; transform: scale(0.98); }
  22% { opacity: 1; transform: scale(1); }
  78% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(1); }
}
.kepsdev-anim {
  animation: kepsdev-fade 3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@media (prefers-reduced-motion: reduce) {
  .kepsdev-anim {
    animation: none;
    opacity: 1;
  }
}
`;

export const KepsdevSplashScreen: React.FC<KepsdevSplashScreenProps> = ({ onComplete }) => {
  const completedRef = useRef(false);

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const timer = window.setTimeout(finish, 3050);
    return () => window.clearTimeout(timer);
  }, [finish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finish]);

  return (
    <div
      onClick={finish}
      className="relative flex min-h-dvh w-full cursor-pointer items-center justify-center overflow-hidden bg-black px-6 text-white select-none"
      role="region"
      aria-label="Splashscreen KEPSDEV Keps Development"
    >
      <style>{SPLASH_CSS}</style>

      <div className="kepsdev-anim flex flex-col items-center text-center">
        <h1 className="font-display text-4xl font-black tracking-[0.26em] text-white sm:text-5xl">
          KEPSDEV
        </h1>
        <div className="my-3 h-px w-12 bg-white/35" aria-hidden="true" />
        <p className="text-xs font-medium tracking-[0.28em] text-white/80 sm:text-sm">
          Keps Development
        </p>
      </div>
    </div>
  );
};
