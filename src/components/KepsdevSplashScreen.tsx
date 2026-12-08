import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface KepsdevSplashScreenProps {
  onComplete: () => void;
}

const KEPSDEV_VIDEO_SRC = '/assets/aistudio/gemini_generated_video_c9feec97_fe00e7d7.mp4';

export const KepsdevSplashScreen: React.FC<KepsdevSplashScreenProps> = ({ onComplete }) => {
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const completedRef = useRef(false);

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (!failed) return;
    const timer = window.setTimeout(finish, 1800);
    return () => window.clearTimeout(timer);
  }, [failed, finish]);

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
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-black text-white"
      role="region"
      aria-label="Splashscreen Kepsdev Development"
    >
      {!failed ? (
        <video
          src={KEPSDEV_VIDEO_SRC}
          autoPlay
          muted={muted}
          playsInline
          onEnded={finish}
          onError={() => setFailed(true)}
          className="h-dvh w-full max-w-[460px] object-contain sm:object-cover"
        />
      ) : (
        <div className="px-6 text-center">
          <p className="font-display text-2xl font-bold tracking-[0.22em] text-white uppercase">
            KEPSDEV
          </p>
          <p className="mt-1 text-xs tracking-[0.35em] text-neutral-400 uppercase">
            Development
          </p>
        </div>
      )}

      {!failed && (
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Nyalakan suara splashscreen' : 'Bisukan suara splashscreen'}
          className="fixed right-4 top-4 z-20 inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-xs font-medium text-neutral-300 transition-colors hover:text-white whitespace-nowrap shrink-0"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span>{muted ? 'Suara Mati' : 'Suara Aktif'}</span>
        </button>
      )}

      <button
        type="button"
        onClick={finish}
        className="fixed bottom-5 right-4 z-20 inline-flex min-h-[44px] items-center px-4 py-2 text-xs font-medium tracking-wider text-neutral-400 transition-colors hover:text-white whitespace-nowrap shrink-0"
      >
        Lewati
      </button>
    </div>
  );
};
