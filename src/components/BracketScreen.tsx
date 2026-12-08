import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { GameState, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { BroadcastStudioBackdrop } from './SceneArt';

interface BracketScreenProps {
  trainees: Trainee[];
  state: GameState;
  onProceed: () => void;
  onBack?: () => void;
}

export const BracketScreen: React.FC<BracketScreenProps> = ({
  trainees,
  state,
  onProceed,
  onBack,
}) => {
  const findTrainee = (id: string) => trainees.find((t) => t.id === id);

  const renderEp2 = () => {
    const myMatch = state.ep2Bracket.find((m) => m.isMyMatch);
    return (
      <>
        {myMatch && (
          <div className="rounded-2xl border-2 border-neutral-700 bg-neutral-800 p-4">
            <div className="mb-3 text-center text-xs font-extrabold uppercase tracking-wider text-pink-400">
              Duel Lagu "{myMatch.song.title}"
            </div>
            <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-11">
              <div className="rounded-xl border-2 border-neutral-700 bg-neutral-900 p-3 md:col-span-5">
                <div className="text-xs font-extrabold text-pink-400">
                  {myMatch.teamA.name} (Kamu · {myMatch.teamA.members.length})
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {myMatch.teamA.members.map((id) => {
                    const m = findTrainee(id);
                    if (!m) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-800 px-2 py-1 text-xs font-bold text-neutral-100"
                      >
                        <CharacterPortrait trainee={m} size="xs" showCrown={id === state.biasId} />
                        <span>{m.name}</span>
                        <span className="font-mono-num text-[10px] text-pink-400">{m.grade}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="text-center font-display text-2xl font-black text-pink-400 md:col-span-1">
                VS
              </div>

              <div className="rounded-xl border-2 border-neutral-700 bg-neutral-900 p-3 md:col-span-5">
                <div className="text-xs font-extrabold text-neutral-300">
                  {myMatch.teamB.name} (Rival · {myMatch.teamB.members.length})
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {myMatch.teamB.members.map((id) => {
                    const m = findTrainee(id);
                    if (!m) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-800 px-2 py-1 text-xs font-bold text-neutral-100"
                      >
                        <CharacterPortrait trainee={m} size="xs" />
                        <span>{m.name}</span>
                        <span className="font-mono-num text-[10px] text-neutral-300">{m.grade}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {state.ep2Bracket.map((m, idx) => (
            <div
              key={m.song.id}
              className={`rounded-xl border-2 p-3 text-xs ${
                m.isMyMatch
                  ? 'border-neutral-700 bg-neutral-800'
                  : 'border-neutral-700 bg-neutral-900'
              }`}
            >
              <div className="font-extrabold text-neutral-100">
                {idx + 1}. {m.song.title}
              </div>
              <div className="mt-1 font-semibold text-neutral-300">
                {m.teamA.name} ({m.teamA.members.length}) vs {m.teamB.name} ({m.teamB.members.length})
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderEp3 = () => {
    const myT = state.ep3Teams.find((t) => t.isPlayer);
    return (
      <>
        {myT && (
          <div className="rounded-2xl border-2 border-neutral-700 bg-neutral-800 p-4 text-center">
            <div className="text-xs font-extrabold text-pink-400">
              Unit {myT.pos} · "{myT.title}"
            </div>
            <div className="mt-0.5 font-display text-2xl font-extrabold text-neutral-100">
              {myT.name}
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {myT.members.map((id) => {
                const m = findTrainee(id);
                if (!m) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-bold text-neutral-100"
                  >
                    <CharacterPortrait trainee={m} size="xs" showCrown={id === state.biasId} />
                    <span>{m.name}</span>
                    <span className="font-mono-num text-[10px] text-pink-400">{m.grade}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {state.ep3Teams.map((tm) => (
            <div
              key={tm.songId}
              className={`rounded-xl border-2 p-3 text-xs ${
                tm.isPlayer ? 'border-neutral-700 bg-neutral-800' : 'border-neutral-700 bg-neutral-900'
              }`}
            >
              <div className="font-extrabold text-neutral-100">
                {tm.name} {tm.isPlayer ? '(Kamu)' : ''}
              </div>
              <div className="font-semibold text-neutral-300">
                {tm.pos} · "{tm.title}" · {tm.members.length} Org
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderEp4 = () => {
    const myT = state.ep4Teams.find((t) => t.isPlayer);
    return (
      <>
        {myT && (
          <div className="rounded-2xl border-2 border-neutral-700 bg-neutral-800 p-4 text-center">
            <div className="text-xs font-extrabold text-pink-400">
              {myT.concept} · "{myT.title}"
            </div>
            <div className="mt-0.5 font-display text-2xl font-extrabold text-neutral-100">
              {myT.name}
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {myT.members.map((id) => {
                const m = findTrainee(id);
                if (!m) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-bold text-neutral-100"
                  >
                    <CharacterPortrait trainee={m} size="xs" showCrown={id === state.biasId} />
                    <span>{m.name}</span>
                    <span className="font-mono-num text-[10px] text-pink-400">{m.grade}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {state.ep4Teams.map((tm) => (
            <div
              key={tm.conceptId}
              className={`rounded-xl border-2 p-3 text-xs ${
                tm.isPlayer ? 'border-neutral-700 bg-neutral-800' : 'border-neutral-700 bg-neutral-900'
              }`}
            >
              <div className="font-extrabold text-neutral-100">
                {tm.name} {tm.isPlayer ? '(Kamu)' : ''}
              </div>
              <div className="font-semibold text-neutral-300">
                "{tm.title}" · {tm.members.length} Org
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderEp5 = () => {
    const myT = state.ep5Teams.find((t) => t.isPlayer);
    const rivT = state.ep5Teams.find((t) => !t.isPlayer);
    return (
      <>
        {myT && rivT && (
          <div className="rounded-2xl border-2 border-neutral-700 bg-neutral-900    p-3 text-center">
            <div className="text-xs font-extrabold text-pink-400">
              Duel Final 11 vs 11 · Grup Debut: {state.ep5DebutName}
            </div>
            <div className="font-display text-xl font-extrabold text-neutral-100 sm:text-2xl">
              "{myT.title}" vs "{rivT.title}"
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {state.ep5Teams.map((tm) => (
            <div
              key={tm.songId}
              className={`rounded-2xl border-2 p-3.5 ${
                tm.isPlayer ? 'border-neutral-700 bg-neutral-800' : 'border-neutral-700 bg-neutral-900'
              }`}
            >
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-neutral-100">
                <span>
                  {tm.name} ({tm.members.length} Finalis)
                </span>
                <span className="text-pink-400">{tm.concept}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tm.members.map((id) => {
                  const m = findTrainee(id);
                  if (!m) return null;
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs font-bold text-neutral-100"
                    >
                      <CharacterPortrait trainee={m} size="xs" showCrown={id === state.biasId} />
                      <span>{m.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const ctaText =
    state.episode === 2
      ? 'Masuk Diskusi Tim'
      : state.episode === 3
        ? 'Masuk Latihan Position'
        : state.episode === 4
          ? 'Masuk Studio Konsep'
          : 'Masuk Panggung Final Debut Night';

  return (
    <div className="relative flex min-h-dvh w-full flex-col px-3 py-3 sm:px-6 sm:py-5">
      <BroadcastStudioBackdrop />

      <div className="relative z-10 mx-auto mb-2.5 flex w-full max-w-6xl items-center justify-between">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="game-btn-coral inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-extrabold sm:px-4 sm:py-2 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Kembali</span>
          </button>
        )}
      </div>

      <div className="game-panel relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col gap-4 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-neutral-700 pb-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-pink-400">
              Formasi Tim · Episode {state.episode}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-neutral-100 sm:text-3xl">
              Susunan Panggung
            </h1>
          </div>
          <button
            type="button"
            onClick={onProceed}
            className="game-btn-pink w-full rounded-2xl px-6 py-3 text-sm font-extrabold sm:w-auto"
          >
            {ctaText}
          </button>
        </div>

        <div className="max-h-[62dvh] space-y-3 overflow-y-auto pr-1">
          {state.episode === 2 && renderEp2()}
          {state.episode === 3 && renderEp3()}
          {state.episode === 4 && renderEp4()}
          {state.episode === 5 && renderEp5()}
        </div>
      </div>
    </div>
  );
};
