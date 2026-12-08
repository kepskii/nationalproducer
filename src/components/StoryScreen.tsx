import React, { useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { GameState, StoryLine, Trainee } from '../types/game';
import { RoomScene } from './RoomScene';
import { Host, useTypewriter } from './Host';
import { TitleStageBackdrop } from './SceneArt';

interface StoryScreenProps {
  title: string;
  tag: string;
  bias: Trainee;
  trainees: Trainee[];
  state: GameState;
  line: StoryLine;
  stepIndex: number;
  totalSteps: number;
  isLastLine: boolean;
  finalButtonLabel: string;
  onChoose: (idx: number) => void;
  onNext: () => void;
}

export const StoryScreen: React.FC<StoryScreenProps> = ({
  title,
  tag,
  bias,
  trainees,
  state,
  line,
  stepIndex,
  totalSteps,
  isLastLine,
  finalButtonLabel,
  onChoose,
  onNext,
}) => {
  const chemVal =
    state.phase === 'EP2_BATTLE'
      ? state.ep2Chem
      : state.phase === 'EP3_POSITION'
        ? state.ep3Chem
        : state.phase === 'EP4_CONCEPT'
          ? state.ep4Chem
          : state.phase === 'EP5_FINAL'
            ? state.ep5Chem
            : null;

  // Seluruh anggota tim sesuai episode (final bisa 11 orang)
  const teamIds =
    state.phase === 'THEME'
      ? state.ep1SupportIds
      : state.phase === 'EP2_BATTLE'
        ? state.ep2SupportIds
        : state.phase === 'EP3_POSITION'
          ? state.ep3Teams.find((t) => t.isPlayer)?.members
          : state.phase === 'EP4_CONCEPT'
            ? state.ep4Teams.find((t) => t.isPlayer)?.members
            : state.phase === 'EP5_FINAL'
              ? state.ep5Teams.find((t) => t.isPlayer)?.members
              : [];
  const mates = trainees.filter((t) => t.id !== bias.id && teamIds?.includes(t.id));
  const biasRank = trainees.findIndex((t) => t.id === bias.id) + 1;
  const hasChoices = Boolean(line.choices && line.choices.length > 0);

  const [typed, talking] = useTypewriter(line.text);

  // Quick Enter/Space advance when there are no branching choices
  useEffect(() => {
    if (hasChoices) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasChoices, onNext]);

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip px-3 py-3 sm:px-6 sm:py-5">
      <TitleStageBackdrop />

      {/* Top Slanted Idol-Manager HUD Strip */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 rounded-xl border-2 border-pink-400/70 bg-[#1B0B32]/90 px-3.5 py-1.5 text-white shadow-lg">
          <span className="rounded bg-pink-600 px-2 py-0.5 font-mono-num text-[11px] font-extrabold">
            EP {state.episode === 5 ? 6 : state.episode}
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-extrabold text-pink-200 sm:text-sm">
              {tag} · {title}
            </div>
          </div>
          <span className="ml-1 font-mono-num text-[11px] font-bold text-purple-200/80">
            {stepIndex + 1}/{totalSteps}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {chemVal !== null && (
            <div className="rounded-xl border-2 border-purple-400/70 bg-[#1B0B32]/90 px-3 py-1.5 font-mono-num text-xs font-extrabold text-pink-200 shadow-lg">
              Chemistry: <span className="text-white">{chemVal}%</span>
            </div>
          )}
          <div className="rounded-xl border-2 border-amber-300/70 bg-[#1B0B32]/90 px-3 py-1.5 font-mono-num text-xs font-extrabold text-amber-200 shadow-lg">
            Vote: <span className="text-white">{bias.points.toLocaleString('id-ID')}</span>
          </div>
        </div>
      </header>

      {/* Ruang diskusi dengan karakter */}
      <main className="relative z-10 mx-auto my-auto w-full max-w-5xl py-3">
        <RoomScene
          bias={bias}
          mates={mates}
          stage={state.phase === 'EP5_FINAL' ? state.ep5DebutName : undefined}
          caption={`${bias.name} · ${state.gradesRevealed ? `Kelas ${bias.grade}` : `#${biasRank}`}`}
        />
      </main>

      {/* Bottom Visual Novel Checkered Dialogue Box (Gambar 3 Style) */}
      <section className="relative z-20 mx-auto w-full max-w-5xl pt-2">
        <div className="pointer-events-none -mb-2 flex justify-end pr-3">
          <Host speaker={line.speaker} talking={talking} />
        </div>
        {/* Angled Speaker Tag */}
        <div className="-mb-3 ml-3 inline-block rounded-lg border-2 border-white bg-gradient-to-r from-[#9c17cb] to-[#762892] px-4 py-1 text-xs font-extrabold tracking-wide text-white shadow-md sm:ml-5 sm:text-sm">
          {line.speaker}
        </div>

        <div className="vn-checkered-panel rounded-2xl border-2 border-pink-400 px-4 pb-4 pt-5 text-white shadow-[0_12px_36px_rgba(12,4,24,0.65)] sm:px-6 sm:pb-5 sm:pt-6">
          <p className="text-sm font-semibold leading-relaxed text-pink-50 sm:text-lg">
            {typed}
          </p>

          {hasChoices ? (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {line.choices!.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChoose(idx)}
                  className="flex flex-col rounded-xl border-2 border-pink-300/75 bg-white/95 px-4 py-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-95"
                >
                  <span className="text-xs font-extrabold text-[#24103A] sm:text-sm">
                    {ch.label}
                  </span>
                  <span className="mt-0.5 text-[11px] font-extrabold text-pink-600">
                    {ch.effectHint}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="hidden text-xs font-semibold text-pink-200/75 sm:inline">
                Tekan Enter / Space atau klik lanjut
              </span>
              <button
                type="button"
                onClick={onNext}
                className="game-btn-pink ml-auto inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-6 py-2.5 text-sm font-extrabold sm:w-auto"
              >
                <span>{isLastLine ? finalButtonLabel : 'Lanjut'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
