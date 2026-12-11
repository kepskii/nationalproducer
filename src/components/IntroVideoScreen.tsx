import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, Sparkles } from 'lucide-react';
import { ASSET_CACHE_NAME } from '../utils/assetLoader';
import { useLanguage } from '../i18n';

interface IntroVideoScreenProps {
  onContinue: () => void;
  videoSrc?: string;
  title?: string;
  subtitle?: string;
  isStagePerformance?: boolean;
}

const DEFAULT_VIDEO_SRC = '/assets/aistudio/gemini_generated_video_b968a9d6_18cb6323.mp4';

export const IntroVideoScreen: React.FC<IntroVideoScreenProps> = ({
  onContinue,
  videoSrc = DEFAULT_VIDEO_SRC,
  title,
  subtitle,
  isStagePerformance = false,
}) => {
  const { tr } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [resolvedSrc, setResolvedSrc] = useState<string>(videoSrc);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [, setSlow] = useState(false);
  const [isPC, setIsPC] = useState(false);
  const [rotateLeft, setRotateLeft] = useState(false);

  // Sync resolvedSrc if prop changes
  useEffect(() => {
    setResolvedSrc(videoSrc);
  }, [videoSrc]);

  // Detect PC / desktop and default to rotated left for stage performance video
  useEffect(() => {
    const checkPC = () => {
      const desktop = window.innerWidth >= 768;
      setIsPC(desktop);
      if (desktop && isStagePerformance) {
        setRotateLeft(true);
      }
    };
    checkPC();
    window.addEventListener('resize', checkPC);
    return () => window.removeEventListener('resize', checkPC);
  }, [isStagePerformance]);

  // Prefer cached Blob URL on iOS Safari so playback avoids flaky HTTP range requests
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    const resolveCachedVideo = async () => {
      if (typeof caches === 'undefined') return;
      try {
        const cache = await caches.open(ASSET_CACHE_NAME);
        const match = await cache.match(videoSrc);
        if (match && active) {
          const blob = await match.blob();
          if (active && blob.size > 0) {
            objectUrl = URL.createObjectURL(blob);
            setResolvedSrc(objectUrl);
          }
        }
      } catch {
        // fallback cleanly to videoSrc
      }
    };

    void resolveCachedVideo();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [videoSrc]);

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
      attempt
        .then(() => {
          setPlaying(true);
        })
        .catch(() => {
          el.muted = true;
          setMuted(true);
          el.play()
            .then(() => setPlaying(true))
            .catch(() => {
              setVideoFailed(true);
            });
        });
    }

    const safetyTimer = window.setTimeout(() => {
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

  const handleContainerClick = () => {
    const el = videoRef.current;
    if (isStagePerformance) {
      // Dalam mode penampilan panggung: ketuk video untuk toggle pause/play agar video tidak terlewatkan secara tidak sengaja
      if (el) {
        if (el.paused) {
          el.play().then(() => setPlaying(true)).catch(() => {});
        } else {
          el.pause();
          setPlaying(false);
        }
      }
      return;
    }

    // Mode intro logo pembuka: sentuhan pertama saat video belum jalan = putar, jika sedang jalan = lewati/mulai
    if (el && !playing && !videoFailed && !ended) {
      el.muted = muted;
      el.play().catch(() => setVideoFailed(true));
      return;
    }
    onContinue();
  };

  return (
    <div
      onClick={handleContainerClick}
      className="relative flex min-h-dvh w-full cursor-pointer items-center justify-center overflow-hidden bg-[#0E031A] text-white select-none"
      role="region"
      aria-label={title || 'Video National Producer XI'}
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

      {/* Top stage banner for Stage Performance mode */}
      {isStagePerformance && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col items-center bg-gradient-to-b from-[#0D0219]/90 via-[#0D0219]/60 to-transparent px-4 pb-6 pt-4 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-[11px] font-black tracking-widest text-amber-200 uppercase backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-amber-300" />
            <span>{subtitle || tr('Simulasi Panggung Evaluasi · Episode 2', 'Evaluation Stage Simulation · Episode 2', '2화 평가 무대 시뮬레이션')}</span>
          </div>
          <h2 className="mt-1.5 text-base sm:text-lg font-black tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            {title || tr('Penampilan Panggung: PICK THE XI', 'Stage Performance: PICK THE XI', '무대 공연: PICK THE XI')}
          </h2>
        </div>
      )}

      {/* Gorgeous fallback / center logo displayed before video starts or if video fails */}
      {(!playing || videoFailed) && !ended && (
        <div className="relative z-20 flex flex-col items-center justify-center px-6 text-center animate-fade-in">
          {!isStagePerformance ? (
            <img
              src="/logo-np.png?v=2"
              alt="National Producer XI"
              className="w-64 max-w-full drop-shadow-[0_10px_25px_rgba(74,21,79,0.8)] sm:w-80"
            />
          ) : (
            <div className="max-w-md rounded-2xl border border-fuchsia-500/30 bg-[#240638]/90 p-6 backdrop-blur shadow-2xl">
              <Sparkles className="mx-auto h-8 w-8 text-amber-300 animate-spin" />
              <h3 className="mt-3 text-lg font-black text-amber-100">
                {title || tr('Penampilan Panggung: PICK THE XI', 'Stage Performance: PICK THE XI', '무대 공연: PICK THE XI')}
              </h3>
              <p className="mt-1 text-xs text-fuchsia-200/80">
                {subtitle || tr('Center & Seluruh Trainee Tampil di Panggung', 'Center & All Trainees Perform on Stage', '센터 & 전체 연습생 합동 무대')}
              </p>
            </div>
          )}
          <div className="mt-8 inline-flex items-center gap-2 rounded-xl border border-amber-300/70 bg-[#2A0845]/90 px-6 py-3.5 text-sm font-extrabold text-amber-100 shadow-2xl animate-pulse">
            <Play className="h-4 w-4 fill-current" />
            <span>{tr('Tekan di Sini untuk Putar Video', 'Tap Here to Play Video', '비디오 재생하기')}</span>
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
          style={{
            transform: rotateLeft ? 'rotate(-90deg)' : 'none',
            transition: 'transform 0.3s ease',
          }}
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
          className={`z-10 h-dvh w-full max-w-[460px] object-contain sm:object-cover transition-opacity duration-300 ${
            playing && !videoFailed ? 'relative opacity-100' : 'pointer-events-none absolute opacity-0'
          }`}
        />
      )}

      {/* Pause indicator icon overlay in stage performance mode when paused */}
      {isStagePerformance && !playing && !ended && !videoFailed && (
        <div className="pointer-events-none absolute z-25 flex h-16 w-16 items-center justify-center rounded-full bg-black/60 border border-white/30 backdrop-blur">
          <Play className="h-8 w-8 fill-white text-white ml-1" />
        </div>
      )}

      {/* Rotation toggle button for PC users */}
      {isStagePerformance && isPC && !videoFailed && !ended && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setRotateLeft((r) => !r);
          }}
          aria-label={tr('Putar orientasi video', 'Rotate video orientation', '영상 방향 회전')}
          className="fixed left-4 top-4 z-35 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-200 backdrop-blur transition-colors hover:bg-amber-500/30 whitespace-nowrap shrink-0"
        >
          <span>🔄 {rotateLeft ? tr('Rotasi Normal', 'Normal Orientation', '기본 화면') : tr('Rotasi Kiri (-90°)', 'Rotate Left (-90°)', '왼쪽 회전 (-90°)')}</span>
        </button>
      )}

      {/* Subtle audio toggle while video plays */}
      {!videoFailed && !ended && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMuted((m) => !m);
          }}
          aria-label={muted ? tr('Nyalakan suara video', 'Unmute video', '소리 켜기') : tr('Bisukan suara video', 'Mute video', '음소거')}
          className="fixed right-4 top-4 z-35 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/25 bg-black/65 px-3 py-2 text-xs font-bold text-white backdrop-blur transition-colors hover:bg-black/85 whitespace-nowrap shrink-0"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span>{muted ? tr('Suara Mati', 'Muted', '음소거') : tr('Suara Aktif', 'Sound On', '소리 켜짐')}</span>
        </button>
      )}

      {/* Skip button while playing or ended */}
      {!ended && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onContinue();
          }}
          className="fixed bottom-5 right-4 z-35 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/20 bg-black/60 px-4 py-2 text-xs font-bold tracking-wider text-neutral-200 backdrop-blur transition-colors hover:bg-black/85 hover:text-white whitespace-nowrap shrink-0"
        >
          <span>{tr('Lewati', 'Skip', '건너뛰기')}</span>
          <span className="text-[10px] text-amber-300">▶</span>
        </button>
      )}

      {/* Bottom prompt: only on startup intro */}
      {!isStagePerformance && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center bg-gradient-to-t from-[#0D0219] via-[#0D0219]/60 to-transparent px-4 pb-6 pt-16">
          <div className="animate-pulse bg-transparent px-4 py-2 font-display text-xs font-black tracking-[0.25em] text-amber-200 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-sm">
            {tr('Sentuh Mana Saja untuk Mulai', 'Press Anywhere to Start', '화면을 터치하여 시작하세요')}
          </div>
        </div>
      )}
    </div>
  );
};
