import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { EP4_CONCEPTS, EP5_SONGS } from '../data/episodes';
import { useLanguage } from '../i18n';
import { localizeEp4Concept, localizeEp5Song, localizePos } from '../i18n/gameData';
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
  const { lang, tr } = useLanguage();
  const findTrainee = (id: string) => trainees.find((t) => t.id === id);

  const renderEp2 = () => {
    const myMatch = state.ep2Bracket.find((m) => m.isMyMatch);
    return (
      <>
        {myMatch && (
          <div className="rounded-2xl border-2 border-pink-200 bg-pink-50/70 p-4">
            <div className="mb-3 text-center text-xs font-extrabold uppercase tracking-wider text-pink-700">
              {tr(`Duel Lagu "${myMatch.song.title}"`, `Song Battle "${myMatch.song.title}"`, `곡 배틀 "${myMatch.song.title}"`)}
            </div>
            <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-11">
              <div className="rounded-xl border-2 border-pink-400 bg-white p-3 md:col-span-5">
                <div className="text-xs font-extrabold text-pink-700">
                  {myMatch.teamA.name} ({tr('Kamu', 'You', '내 팀')} · {myMatch.teamA.members.length})
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {myMatch.teamA.members.map((id) => {
                    const m = findTrainee(id);
                    if (!m) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-1 rounded-lg border border-pink-200 bg-pink-50/60 px-2 py-1 text-xs font-bold text-[#24103A]"
                      >
                        <CharacterPortrait trainee={m} size="xs" showCrown={id === state.biasId} />
                        <span>{m.name}</span>
                        <span className="font-mono-num text-[10px] text-pink-700">{m.grade}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="text-center font-display text-2xl font-black text-pink-600 md:col-span-1">
                VS
              </div>

              <div className="rounded-xl border-2 border-purple-200 bg-white p-3 md:col-span-5">
                <div className="text-xs font-extrabold text-purple-900">
                  {myMatch.teamB.name} ({tr('Rival', 'Rival', '라이벌')} · {myMatch.teamB.members.length})
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {myMatch.teamB.members.map((id) => {
                    const m = findTrainee(id);
                    if (!m) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-1 rounded-lg border border-purple-100 bg-purple-50/40 px-2 py-1 text-xs font-bold text-[#24103A]"
                      >
                        <CharacterPortrait trainee={m} size="xs" />
                        <span>{m.name}</span>
                        <span className="font-mono-num text-[10px] text-purple-700">{m.grade}</span>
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
                  ? 'border-pink-400 bg-pink-50'
                  : 'border-purple-100 bg-white'
              }`}
            >
              <div className="font-extrabold text-[#24103A]">
                {idx + 1}. {m.song.title}
              </div>
              <div className="mt-1 font-semibold text-purple-800/80">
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
          <div className="rounded-2xl border-2 border-pink-400 bg-pink-50/70 p-4 text-center">
            <div className="text-xs font-extrabold text-pink-700">
              {tr('Unit', 'Unit', '유닛')} {localizePos(myT.pos, lang)} · "{myT.title}"
            </div>
            <div className="mt-0.5 font-display text-2xl font-extrabold text-[#24103A]">
              {myT.name}
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {myT.members.map((id) => {
                const m = findTrainee(id);
                if (!m) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-pink-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#24103A]"
                  >
                    <CharacterPortrait trainee={m} size="xs" showCrown={id === state.biasId} />
                    <span>{m.name}</span>
                    <span className="font-mono-num text-[10px] text-pink-700">{m.grade}</span>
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
                tm.isPlayer ? 'border-pink-400 bg-pink-50' : 'border-purple-100 bg-white'
              }`}
            >
              <div className="font-extrabold text-[#24103A]">
                {tm.name} {tm.isPlayer ? tr('(Kamu)', '(You)', '(내 팀)') : ''}
              </div>
              <div className="font-semibold text-purple-800/75">
                {localizePos(tm.pos, lang)} · "{tm.title}" · {tm.members.length} {tr('Org', 'Mem', '명')}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderEp4 = () => {
    const myT = state.ep4Teams.find((t) => t.isPlayer);
    const getConceptLabel = (conceptId: number, fallback: string) => {
      const raw = EP4_CONCEPTS.find((c) => c.id === conceptId);
      return raw ? localizeEp4Concept(raw, lang).concept : fallback;
    };
    return (
      <>
        {myT && (
          <div className="rounded-2xl border-2 border-pink-400 bg-pink-50/70 p-4 text-center">
            <div className="text-xs font-extrabold text-pink-700">
              {getConceptLabel(myT.conceptId, myT.concept)} · "{myT.title}"
            </div>
            <div className="mt-0.5 font-display text-2xl font-extrabold text-[#24103A]">
              {myT.name}
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {myT.members.map((id) => {
                const m = findTrainee(id);
                if (!m) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-pink-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#24103A]"
                  >
                    <CharacterPortrait trainee={m} size="xs" showCrown={id === state.biasId} />
                    <span>{m.name}</span>
                    <span className="font-mono-num text-[10px] text-pink-700">{m.grade}</span>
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
                tm.isPlayer ? 'border-pink-400 bg-pink-50' : 'border-purple-100 bg-white'
              }`}
            >
              <div className="font-extrabold text-[#24103A]">
                {tm.name} {tm.isPlayer ? tr('(Kamu)', '(You)', '(내 팀)') : ''}
              </div>
              <div className="font-semibold text-purple-800/75">
                "{tm.title}" · {tm.members.length} {tr('Org', 'Mem', '명')}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderEp5 = () => {
    const myT = state.ep5Teams.find((t) => t.isPlayer);
    const rivals = state.ep5Teams.filter((t) => !t.isPlayer);
    const getFinalConceptLabel = (songId: number, fallback: string) => {
      const raw = EP5_SONGS.find((s) => s.id === songId);
      return raw ? localizeEp5Song(raw, lang).concept : fallback;
    };
    return (
      <>
        {myT && (
          <div className="rounded-2xl border-2 border-pink-300 bg-gradient-to-r from-pink-50 via-white to-purple-50 p-3 text-center">
            <div className="text-xs font-extrabold text-pink-700">
              {tr(
                `Final 3 Lagu × 8 Member · Grup Debut: ${state.ep5DebutName}`,
                `3 Final Songs × 8 Members · Debut Group: ${state.ep5DebutName}`,
                `파이널 3곡 × 8명 · 데뷔 그룹명: ${state.ep5DebutName}`
              )}
            </div>
            <div className="font-display text-xl font-extrabold text-[#24103A] sm:text-2xl">
              "{myT.title}" vs {rivals.map((r) => `"${r.title}"`).join(' vs ')}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {state.ep5Teams.map((tm) => (
            <div
              key={tm.songId}
              className={`rounded-2xl border-2 p-3.5 ${
                tm.isPlayer ? 'border-pink-400 bg-pink-50/70' : 'border-purple-200 bg-white'
              }`}
            >
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-[#24103A]">
                <span>
                  {tm.name} ({tm.members.length} {tr('Finalis', 'Finalists', '명')})
                </span>
                <span className="text-pink-700">{getFinalConceptLabel(tm.songId, tm.concept)}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tm.members.map((id) => {
                  const m = findTrainee(id);
                  if (!m) return null;
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-1 rounded-lg border border-purple-100 bg-white px-2 py-1 text-xs font-bold text-[#24103A]"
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
    state.episode === 3
      ? tr('Masuk Diskusi Tim', 'Enter Team Discussion', '팀 회의 입장')
      : state.episode === 4
        ? tr('Masuk Latihan Position', 'Enter Position Rehearsal', '포지션 연습 입장')
        : state.episode === 5
          ? tr('Masuk Studio Konsep', 'Enter Concept Studio', '콘셉트 스튜디오 입장')
          : tr('Masuk Panggung Final Debut Night', 'Enter Final Debut Stage', '파이널 데뷔 나이트 무대 입장');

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
            <span>{tr('Kembali', 'Back', '뒤로')}</span>
          </button>
        )}
      </div>

      <div className="game-panel relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col gap-4 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-pink-100 pb-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              {tr(`Formasi Tim · Episode ${state.episode}`, `Team Lineup · Episode ${state.episode}`, `팀 편성 · ${state.episode}화`)}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#24103A] sm:text-3xl">
              {tr('Susunan Panggung', 'Stage Lineup', '무대 라인업')}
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
          {state.episode === 3 && renderEp2()}
          {state.episode === 4 && renderEp3()}
          {state.episode === 5 && renderEp4()}
          {state.episode === 7 && renderEp5()}
        </div>
      </div>
    </div>
  );
};
