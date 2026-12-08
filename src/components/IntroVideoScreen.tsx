import React, { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { ASSET_CACHE_NAME } from '../utils/assetLoader';

interface IntroVideoScreenProps {
  onContinue: () => void;
}

const VIDEO_SRC = '/assets/aistudio/gemini_generated_video_b968a9d6_18cb6323.mp4';

export const IntroVideoScreen: React.FC<IntroVideoScreenProps> = ({ onContinue }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [resolvedSrc, setResolvedSrc] = useState<string>(VIDEO_SRC);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [ended, setEnded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const canStart = ended || videoFailed;

  // Prefer cached Blob URL on iOS Safari so playback avoids flaky HTTP range requests
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    const resolveCachedVideo = async () => {
      if (typeof caches === 'undefined') return;
      try {
        const cache = await caches.open(ASSET_CACHE_NAME);
        const match = await cache.match(VIDEO_SRC);
        if (match && active) {
          const blob = await match.blob();
          if (active && blob.size > 0) {
            objectUrl = URL.createObjectURL(blob);
            setResolvedSrc(objectUrl);
          }
        }
      } catch {
        // fallback cleanly to VIDEO_SRC
      }
    };

    void resolveCachedVideo();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // Play unmuted by default; if mobile browser blocks unmuted autoplay before gesture, show tap-to-play prompt
  useEffect(() => {
    const el = videoRef.current;
    if (!el || videoFailed) return;

    el.defaultMuted = false;
    el.muted = false;
    el.playsInline = true;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');

    const attempt = el.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        setAutoplayBlocked(true);
      });
    }

    const stallTimer = window.setTimeout(() => {
      if (videoRef.current && videoRef.current.paused && !videoRef.current.ended) {
        setAutoplayBlocked(true);
      }
    }, 1400);

    return () => window.clearTimeout(stallTimer);
  }, [resolvedSrc, videoFailed]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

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

  const handleManualPlayWithSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    el.muted = false;
    setMuted(false);
    setAutoplayBlocked(false);
    el.play().catch(() => {
      setVideoFailed(true);
    });
  };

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
      {/* Ambient backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(119, 35, 148, 0.38), rgba(14, 3, 26, 0.98) 72%)',
        }}
      />

      {/* Fallback logo + Tap-to-Play button if mobile browser blocks unmuted autoplay */}
      {(!playing || videoFailed || autoplayBlocked) && !ended && (
        <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">
          <img
            src="/logo-np.png"
            alt="National Producer XI"
            className="w-60 max-w-full drop-shadow-2xl sm:w-72"
          />
          {autoplayBlocked && !videoFailed && (
            <button
              type="button"
              onClick={handleManualPlayWithSound}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-200/70 bg-[#2A0845]/95 px-6 py-3 text-sm font-extrabold text-amber-100 shadow-xl"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Putar Intro Bersuara</span>
            </button>
          )}
        </div>
      )}

      {/* Single crisp <video> element playing unmuted */}
      {!videoFailed && (
        <video
          ref={videoRef}
          src={resolvedSrc}
          autoPlay
          muted={muted}
          playsInline
          preload="auto"
          onPlaying={() => {
            setPlaying(true);
            setAutoplayBlocked(false);
          }}
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime > 0.05 && !playing) {
              setPlaying(true);
              setAutoplayBlocked(false);
            }
          }}
          onEnded={() => {
            setPlaying(true);
            setEnded(true);
          }}
          onError={() => setVideoFailed(true)}
          className={`z-10 h-dvh w-full max-w-[460px] object-contain sm:object-cover ${
            playing || ended ? 'relative opacity-100' : 'pointer-events-none absolute opacity-0'
          }`}
        />
      )}

      {/* Subtle audio toggle while video plays */}
      {!videoFailed && !ended && playing && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMuted((m) => !m);
          }}
          aria-label={muted ? 'Nyalakan suara video' : 'Bisukan suara video'}
          className="fixed right-4 top-4 z-30 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/25 bg-black/55 px-3 py-2 text-xs font-bold text-white backdrop-blur transition-colors hover:bg-black/80 whitespace-nowrap shrink-0"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span>{muted ? 'Suara Mati' : 'Suara Aktif'}</span>
        </button>
      )}

      {/* Skip button while playing or waiting */}
      {!canStart && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onContinue();
          }}
          className="fixed bottom-5 right-4 z-30 inline-flex min-h-[44px] items-center px-4 py-2 text-xs font-semibold tracking-wider text-neutral-300 transition-colors hover:text-white whitespace-nowrap shrink-0"
        >
          Lewati
        </button>
      )}

      {/* Appears once video finishes or fails */}
      {canStart && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center bg-gradient-to-t from-[#0D0219]/90 via-[#0D0219]/45 to-transparent px-4 pb-10 pt-24">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onContinue();
            }}
            className="pointer-events-auto animate-pulse bg-transparent px-4 py-2 font-display text-sm font-black tracking-[0.22em] text-amber-100 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-base"
          >
            Press Anywhere to Start
          </button>
        </div>
      )}
    </div>
  );
};
