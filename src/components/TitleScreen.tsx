import React, { useState } from 'react';
import { BookOpen, Maximize2, Play, RotateCcw, Trash2, Volume2, VolumeX } from 'lucide-react';
import { NP_LOGO_IMG } from './ConcertStageBackdrop';
import { TitleStageBackdrop } from './SceneArt';

interface TitleScreenProps {
  hasSavedGame: boolean;
  muted?: boolean;
  onContinue: () => void;
  onStartNewGame: () => void;
  onOpenGallery: () => void;
  onToggleMute?: () => void;
  onResetGame?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedGame,
  muted = false,
  onContinue,
  onStartNewGame,
  onOpenGallery,
  onToggleMute,
  onResetGame,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    } catch {
      // ignore if fullscreen denied
    }
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip px-4 py-4 sm:px-8 sm:py-6 md:px-12">
      <TitleStageBackdrop />

      {/* Top-Right Compact Utility Row */}
      <div className="relative z-10 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onOpenGallery}
          className="game-btn-pearl inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold sm:text-sm"
        >
          <BookOpen className="h-4 w-4" />
          <span>Galeri 96 Peserta</span>
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="game-btn-pearl hidden items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold sm:inline-flex sm:text-sm"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Layar penuh</span>
        </button>
        {onToggleMute && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            className="game-btn-pearl inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold sm:text-sm"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'Bisu' : 'Suara'}</span>
          </button>
        )}
      </div>

      {/* Center Menu Stack + National Producer Emblem */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-5xl flex-col-reverse items-center justify-between gap-6 py-4 md:flex-row md:gap-10">
        <div className="flex w-full max-w-[340px] flex-col gap-3 sm:max-w-[390px]">
          <div className="mb-1 text-center md:text-left">
            <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-pink-300">
              Produce Survival Simulation
            </div>
            <h1 className="game-title-stroke mt-1 font-display text-4xl font-black leading-[0.98] tracking-tight text-white sm:text-5xl">
              NATIONAL
              <br />
              PRODUCER :{' '}
              <span className="text-pink-400">XI</span>
            </h1>
            <p className="mt-2 text-xs font-bold text-purple-100/90 sm:text-sm">
              96 Kontestan K-J-G · Piramida Top 11 Debut
            </p>
          </div>

          {hasSavedGame && (
            <button
              type="button"
              onClick={onContinue}
              className="game-btn-pink flex w-full flex-col items-center justify-center rounded-2xl px-5 py-3 text-center"
            >
              <span className="text-base font-extrabold sm:text-lg">Continue</span>
              <span className="text-[11px] font-semibold opacity-95">
                Lanjut Arena Survival XI
              </span>
            </button>
          )}

          <button
            type="button"
            data-start="true"
            onClick={onStartNewGame}
            className={`${
              hasSavedGame ? 'game-btn-pearl' : 'game-btn-pink'
            } flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-extrabold sm:text-lg`}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Mulai Baru</span>
          </button>

          {hasSavedGame && onResetGame && (
            <button
              type="button"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  return;
                }
                setConfirmReset(false);
                onResetGame();
              }}
              className="game-btn-coral flex w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-extrabold"
            >
              {confirmReset ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  <span>Tap Lagi untuk Reset</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>Reset Akun Game</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* User-Provided National Producer Logo Emblem */}
        <div className="flex items-center justify-center">
          <div className="animate-cozy-float relative h-44 w-44 overflow-hidden rounded-[2rem] border-2 border-pink-300/70 bg-[#0D051A] shadow-[0_0_45px_rgba(236,72,153,0.45)] sm:h-60 sm:w-60 lg:h-72 lg:w-72">
            <img
              src={NP_LOGO_IMG}
              alt="Logo National Producer"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </main>

      <p className="relative z-10 mb-2 text-center text-[11px] font-semibold tracking-wide text-purple-200/80">
        Presented by KepsDev ©2027
      </p>

      {/* Bottom Control Hint */}
      <div className="relative z-10 flex items-center justify-between text-xs font-bold text-purple-200/80">
        <span>Enter / Space mulai · D F J K rhythm · Klik lanjut cerita</span>
        <span className="hidden sm:inline">96 Kontestan · 11 Kursi</span>
      </div>
    </div>
  );
};
