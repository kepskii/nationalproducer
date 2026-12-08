import React from 'react';
import { Music, Sparkles } from 'lucide-react';
import { Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';

export const CONCERT_ARENA_BG =
  '/assets/aistudio/idol-club-kpop-idol-game-arena-fans-light-sticks-800_5b1f64f5.webp';

export const NP_LOGO_IMG =
  '/assets/aistudio/Gemini_Generated_Image_i8ucypi8ucypi8uc_3ae3b535.jpg';

export const ConcertArenaBackdrop: React.FC = () => (
  <div
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    aria-hidden="true"
  >
    <img
      src={CONCERT_ARENA_BG}
      alt=""
      referrerPolicy="no-referrer"
      className="animate-stage-pan h-full w-full object-cover object-center opacity-40"
    />
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 25%, rgba(145, 39, 183,0.22), rgba(22,9,40,0.88) 72%)',
      }}
    />
    {/* Sweeping Live Concert Spotlights (zero-blur feathered beams for 60fps mobile compositing) */}
    <div className="animate-spotlight-left spotlight-beam-pink absolute -top-24 left-[12%] h-[130%] w-44 origin-top" />
    <div className="animate-spotlight-right spotlight-beam-purple absolute -top-24 right-[12%] h-[130%] w-44 origin-top" />
  </div>
);

interface PerformingGroupStageProps {
  performers: Trainee[];
  biasId: string | null;
  stageLabel: string;
  combo?: number;
  active?: boolean;
}

export const PerformingGroupStage: React.FC<PerformingGroupStageProps> = ({
  performers,
  biasId,
  stageLabel,
  combo = 0,
  active = true,
}) => {
  // Put Bias at center of choreography formation
  const arranged = React.useMemo(() => {
    if (performers.length <= 1) return performers;
    const centerIdx = Math.floor(performers.length / 2);
    const copy = performers.slice();
    const biasIdx = copy.findIndex((p) => p.id === biasId);
    if (biasIdx > -1 && biasIdx !== centerIdx) {
      const [biasItem] = copy.splice(biasIdx, 1);
      copy.splice(centerIdx, 0, biasItem);
    }
    return copy;
  }, [performers, biasId]);

  const isHyped = combo >= 4;

  return (
    <div className="relative flex h-32 flex-col justify-between overflow-hidden rounded-2xl border-2 border-pink-400/70 bg-[#140726] shadow-lg sm:h-36">
      {/* Arena Stage Camera Feed Backdrop */}
      <img
        src={CONCERT_ARENA_BG}
        alt="Panggung Konser Idol Group"
        referrerPolicy="no-referrer"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_54%] ${
          active ? 'animate-stage-pan' : ''
        }`}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(20,7,38,0.5) 0%, rgba(20,7,38,0.16) 42%, rgba(14,5,26,0.85) 100%)',
        }}
      />

      {/* Sweeping Stage Beams */}
      {active && (
        <>
          <div className="animate-spotlight-left spotlight-beam-pink pointer-events-none absolute -top-8 left-[18%] h-48 w-28 origin-top" />
          <div className="animate-spotlight-right spotlight-beam-sky pointer-events-none absolute -top-8 right-[18%] h-48 w-28 origin-top" />
        </>
      )}

      {/* Top Live Stage Caption */}
      <div className="relative z-10 flex items-center justify-between px-3 pt-2 text-[10px] font-extrabold tracking-wider text-white sm:text-xs">
        <span className="inline-flex items-center gap-1 rounded bg-pink-600/90 px-2 py-0.5 shadow">
          <Music className="h-3 w-3" />
          <span className="max-w-[190px] truncate sm:max-w-xs">{stageLabel}</span>
        </span>
        {isHyped ? (
          <span className="inline-flex items-center gap-1 rounded bg-amber-400 px-2 py-0.5 text-[#24103A] shadow">
            <Sparkles className="h-3 w-3" />
            FEVER {combo}x
          </span>
        ) : (
          <span className="rounded bg-black/55 px-2 py-0.5 text-pink-200">
            LIVE PERFORM
          </span>
        )}
      </div>

      {/* Animated Performing Idols Lineup Standing on Stage */}
      <div className="relative z-10 flex items-end justify-center gap-2.5 px-3 pb-2 sm:gap-6">
        {arranged.map((idol, idx) => {
          const isCenter = idol.id === biasId || idx === Math.floor(arranged.length / 2);
          const danceClass = !active
            ? ''
            : isCenter
              ? 'animate-idol-dance-center'
              : idx % 2 === 0
                ? 'animate-idol-dance-left'
                : 'animate-idol-dance-right';

          return (
            <div
              key={idol.id}
              className={`flex flex-col items-center ${danceClass}`}
              style={{ animationDelay: `${idx * 110}ms` }}
            >
              <div
                className={`rounded-full p-0.5 transition-transform ${
                  isCenter
                    ? 'bg-gradient-to-b from-amber-300 via-pink-400 to-purple-500 shadow-[0_0_16px_rgba(165, 24, 215,0.85)]'
                    : 'bg-white/80 shadow-md'
                }`}
              >
                <CharacterPortrait
                  trainee={idol}
                  size={isCenter ? 'sm' : 'xs'}
                  showCrown={idol.id === biasId}
                />
              </div>
              <span
                className={`mt-1 max-w-[58px] truncate rounded px-1.5 py-0.5 text-[9px] font-extrabold sm:max-w-[76px] sm:text-[10px] ${
                  isCenter
                    ? 'bg-pink-600 text-white shadow'
                    : 'bg-[#1F0B3B]/85 text-pink-100'
                }`}
              >
                {idol.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
