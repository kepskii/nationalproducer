import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play } from 'lucide-react';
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
  const [ended, setEnded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [, setSlow] = useState(false);

  const canStart = ended || videoFailed || !playing;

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

  // Play video with robust fallback timer so screen never stays blank black on iPhone/Android
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    el.playsInline = true;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');

    el.muted = false;
    const attempt = el.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        el.muted = true;
        setMuted(true);
        el.play().catch(() => {
          setVideoFailed(true);
        });
      });
    }

    const safetyTimer = window.setTimeout(() => {
      // Video lambat (koneksi seluler): jangan dibuang, layar mulai tetap tampil
      // dan video tetap dicoba diputar saat dimuat / saat pemain menyentuh layar.
      if (!playing && !ended) setSlow(true);
    }, 2500);

    return () => window.clearTimeout(safetyTimer);
  }, [resolvedSrc, playing, ended]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onContinue]);

  return (
    <div
      onClick={() => {
        const el = videoRef.current;
        // Sentuhan pertama saat video belum jalan = izin autoplay browser, putar dulu
        if (el && !playing && !videoFailed && !ended) {
          el.muted = muted;
          el.play().catch(() => setVideoFailed(true));
          return;
        }
        onContinue();
      }}
      className="relative flex min-h-dvh w-full cursor-pointer items-center justify-center overflow-hidden bg-[#0E031A] text-white"
      role="region"
      aria-label="Intro Pembuka National Producer XI"
    >
      {/* Ambient backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(119, 35, 148, 0.45), rgba(14, 3, 26, 0.98) 72%)',
        }}
      />

      {/* Gorgeous fallback / center logo displayed before video starts or if video fails */}
      {(!playing || videoFailed) && !ended && (
        <div className="relative z-20 flex flex-col items-center justify-center px-6 text-center animate-fade-in">
          <img
            src="/logo-np.png?v=2"
            alt="National Producer XI"
            className="w-64 max-w-full drop-shadow-[0_10px_25px_rgba(74,21,79,0.8)] sm:w-80"
          />
          <div className="mt-8 inline-flex items-center gap-2 rounded-xl border border-amber-300/70 bg-[#2A0845]/90 px-6 py-3.5 text-sm font-extrabold text-amber-100 shadow-2xl animate-pulse">
            <Play className="h-4 w-4 fill-current" />
            <span>Tekan di Sini untuk Mulai</span>
          </div>
        </div>
      )}

      {/* Single crisp <video> element */}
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
          }}
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime > 0.05 && !playing) {
              setPlaying(true);
            }
          }}
          onEnded={() => {
            setPlaying(true);
            setEnded(true);
            onContinue();
          }}
          onError={() => setVideoFailed(true)}
          className={`z-10 h-dvh w-full max-w-[460px] object-contain sm:object-cover ${
            playing && !videoFailed ? 'relative opacity-100' : 'pointer-events-none absolute opacity-0'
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

      {/* Skip button while playing */}
      {!ended && playing && (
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

      {/* Permanent Press Anywhere to Start prompt at bottom */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center bg-gradient-to-t from-[#0D0219] via-[#0D0219]/60 to-transparent px-4 pb-6 pt-16">
        <div className="animate-pulse bg-transparent px-4 py-2 font-display text-xs font-black tracking-[0.25em] text-amber-200 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-sm">
          Press Anywhere to Start
        </div>
      </div>
    </div>
  );
};
