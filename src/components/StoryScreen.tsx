import React, { useEffect } from 'react';
import { ChevronRight, Users } from 'lucide-react';
import { getActiveStagePerformers, getTraineeStatProfile } from '../game/stage';
import { GameState, StoryLine, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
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

const STAT_BARS = [
  { key: 'vocal', label: 'Vocals', color: 'from-sky-400 to-cyan-500' },
  { key: 'dance', label: 'Dance', color: 'from-violet-400 to-purple-500' },
  { key: 'rap', label: 'Rap', color: 'from-amber-400 to-orange-500' },
  { key: 'charm', label: 'Charm', color: 'from-pink-400 to-rose-500' },
] as const;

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

  const teamMembers = getActiveStagePerformers(trainees, state);
  const sidePolaroids = teamMembers.filter((m) => m.id !== bias.id).slice(0, 3);
  const profileStats = getTraineeStatProfile(bias);
  const biasRank = trainees.findIndex((t) => t.id === bias.id) + 1;
  const hasChoices = Boolean(line.choices && line.choices.length > 0);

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
            EP {state.episode}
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

      {/* Center Stage: Tilted Team Polaroids + Lined Trainee Profile Sheet + Right Cutout Portrait */}
      <main className="relative z-10 mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-4 py-3 lg:grid-cols-12">
        {/* Left/Center: Stacked Polaroids + Central Idol Profile Sheet */}
        <div className="relative flex items-center justify-center lg:col-span-7">
          {/* Decorative Stacked Team Polaroids (Desktop) */}
          <div className="hidden xl:flex xl:flex-col xl:gap-2 xl:-mr-6 xl:z-0">
            {sidePolaroids.map((mate, idx) => (
              <div
                key={mate.id}
                className={`w-28 rounded-xl border-2 border-pink-200 bg-white p-1.5 shadow-xl transition-transform ${
                  idx === 0
                    ? '-rotate-12'
                    : idx === 1
                      ? '-rotate-6 translate-x-2'
                      : '-rotate-3 translate-x-4'
                }`}
              >
                <div className="flex flex-col items-center rounded-lg bg-gradient-to-b from-pink-50 to-purple-100 p-1.5">
                  <CharacterPortrait trainee={mate} size="sm" />
                  <span className="mt-1 w-full truncate text-center text-[10px] font-extrabold text-[#24103A]">
                    {mate.name}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Central Idol Dossier Notebook Card */}
          <div className="notebook-lined-paper relative z-10 w-full max-w-lg rounded-2xl border-2 border-purple-300 p-4 shadow-[0_14px_35px_rgba(15,5,30,0.45)] sm:p-5">
            {/* Violet Notepad Header */}
            <div className="flex items-center justify-between gap-3 border-b-2 border-purple-200 pb-2.5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl border-2 border-pink-300 bg-pink-50 p-1 shadow-sm">
                  <CharacterPortrait trainee={bias} size="sm" showCrown />
                </div>
                <div>
                  <h2 className="font-display text-xl font-black text-[#24103A] sm:text-2xl">
                    {bias.name}
                  </h2>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
                    {bias.country} · {bias.pos}
                  </div>
                </div>
              </div>

              <div className="text-right font-mono-num">
                <div className="text-[10px] font-extrabold uppercase text-purple-700">
                  {state.gradesRevealed ? 'Kelas' : 'Rank'}
                </div>
                <div className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 px-2 font-display text-lg font-black text-white shadow">
                  {state.gradesRevealed ? bias.grade : `#${biasRank}`}
                </div>
              </div>
            </div>

            {/* Stat Bars */}
            <div className="mt-3 space-y-2">
              {STAT_BARS.map(({ key, label, color }) => {
                const val = profileStats[key];
                return (
                  <div key={key} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <span className="col-span-3 font-extrabold text-purple-950">{label}</span>
                    <div className="col-span-7 h-3.5 overflow-hidden rounded-full border border-purple-200 bg-purple-100/80 p-0.5">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${color}`}
                        style={{ width: `${val}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-mono-num font-extrabold text-[#24103A]">
                      {val}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Footer Profile Bio & Teammates Row */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-purple-200 pt-2.5 text-xs font-bold text-purple-900">
              <span>
                Arketipe: <strong className="text-pink-700">{bias.arch}</strong>
              </span>
              {sidePolaroids.length > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-purple-700">
                  <Users className="h-3.5 w-3.5" />
                  <span>Tim: {sidePolaroids.map((m) => m.name).join(', ')}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Stage: Featured Trainee Cutout */}
        <div className="animate-cozy-float flex flex-col items-center justify-center lg:col-span-5">
          <div className="relative flex flex-col items-center">
            <div className="rounded-full border-4 border-pink-400 bg-gradient-to-b from-white via-pink-50 to-purple-100 p-2 shadow-[0_0_40px_rgba(236,72,153,0.45)]">
              <CharacterPortrait trainee={bias} size="xl" showCrown />
            </div>
            <div className="mt-2 rounded-xl border-2 border-pink-300 bg-[#1B0B32]/90 px-4 py-1 text-xs font-extrabold text-white shadow-lg">
              {bias.name} · {state.gradesRevealed ? `Kelas ${bias.grade}` : bias.arch}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Visual Novel Checkered Dialogue Box (Gambar 3 Style) */}
      <section className="relative z-20 mx-auto w-full max-w-5xl pt-2">
        {/* Angled Speaker Tag */}
        <div className="-mb-3 ml-3 inline-block rounded-lg border-2 border-white bg-gradient-to-r from-[#FF3B9A] to-[#DB2777] px-4 py-1 text-xs font-extrabold tracking-wide text-white shadow-md sm:ml-5 sm:text-sm">
          {line.speaker}
        </div>

        <div className="vn-checkered-panel rounded-2xl border-2 border-pink-400 px-4 pb-4 pt-5 text-white shadow-[0_12px_36px_rgba(12,4,24,0.65)] sm:px-6 sm:pb-5 sm:pt-6">
          <p className="text-sm font-semibold leading-relaxed text-pink-50 sm:text-lg">
            {line.text}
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
