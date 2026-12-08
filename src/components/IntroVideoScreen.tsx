import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface IntroVideoScreenProps {
  onContinue: () => void;
}

const VIDEO_SRC = '/assets/aistudio/gemini_generated_video_b968a9d6_18cb6323.mp4';

export const IntroVideoScreen: React.FC<IntroVideoScreenProps> = ({ onContinue }) => {
  const [muted, setMuted] = useState(true);
  const [ended, setEnded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const canStart = ended || videoFailed;

  useEffect(() => {
    if (!canStart) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canStart, onContinue]);

  return (
    <div
      onClick={() => {
        if (canStart) onContinue();
      }}
      className={`relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#0E031A] text-white ${
        canStart ? 'cursor-pointer' : 'cursor-default'
      }`}
      role="region"
      aria-label="Intro Pembuka National Producer XI"
    >
      {/* Ambient blurred fill behind 9:16 portrait video on wide screens (plays once) */}
      {!videoFailed && (
        <video
          src={VIDEO_SRC}
          autoPlay
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
        />
      )}

      {/* Main crisp opening video (plays 1x and holds final frame on end) */}
      {!videoFailed ? (
        <video
          src={VIDEO_SRC}
          autoPlay
          muted={muted}
          playsInline
          onEnded={() => setEnded(true)}
          onError={() => setVideoFailed(true)}
          className="relative z-10 h-dvh w-full max-w-[460px] object-contain sm:object-cover"
        />
      ) : (
        <div className="relative z-10 flex h-dvh w-full max-w-[460px] flex-col items-center justify-center bg-gradient-to-b from-[#2A0845] via-[#1B0530] to-[#0E031A] px-6 text-center">
          <img
            src="/logo-np.png"
            alt="National Producer XI"
            className="w-64 max-w-full drop-shadow-2xl"
          />
        </div>
      )}

      {/* Subtle audio toggle while video plays */}
      {!videoFailed && !ended && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMuted((m) => !m);
          }}
          aria-label={muted ? 'Nyalakan suara video' : 'Bisukan suara video'}
          className="fixed right-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/55 px-3 py-2 text-xs font-bold text-white backdrop-blur transition-colors hover:bg-black/80"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span>{muted ? 'Suara Mati' : 'Suara Aktif'}</span>
        </button>
      )}

      {/* Appears ONLY after video finishes playing once */}
      {canStart && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center bg-gradient-to-t from-[#0D0219]/95 via-[#0D0219]/65 to-transparent px-4 pb-10 pt-24">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onContinue();
            }}
            className="pointer-events-auto animate-pulse rounded-xl border border-amber-200/70 bg-[#1B0730]/85 px-7 py-3 font-display text-sm font-black tracking-[0.2em] text-amber-100 uppercase shadow-2xl backdrop-blur sm:text-base"
          >
            Press Anywhere to Start
          </button>
        </div>
      )}
    </div>
  );
};
