import React from 'react';
import { useLanguage } from '../i18n';
import { localizeCountry, localizePos } from '../i18n/gameData';
import { Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { BroadcastStudioBackdrop } from './SceneArt';

interface GradeRevealScreenProps {
  bias: Trainee;
  auditionMembers: Trainee[];
  message: string;
  onContinue: () => void;
}

const GRADE_STYLE: Record<string, string> = {
  A: 'bg-pink-600 text-white border-pink-300',
  B: 'bg-purple-600 text-white border-purple-300',
  C: 'bg-amber-500 text-white border-amber-200',
  D: 'bg-sky-600 text-white border-sky-300',
  F: 'bg-slate-600 text-white border-slate-300',
};

export const GradeRevealScreen: React.FC<GradeRevealScreenProps> = ({
  bias,
  auditionMembers,
  message,
  onContinue,
}) => {
  const { lang, tr } = useLanguage();

  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center px-4 py-6">
      <BroadcastStudioBackdrop />
      <div className="game-panel relative z-10 w-full max-w-2xl rounded-3xl p-5 text-center sm:p-7">
        <div className="game-plaque mx-auto inline-block rounded-full px-4 py-1 text-xs font-extrabold">
          {tr(
            'Episode 1 · Hasil Evaluasi Audisi Awal',
            'Episode 1 · Initial Audition Evaluation',
            '1화 · 1차 오디션 등급 평가 결과'
          )}
        </div>

        <div className="mt-4 flex flex-col items-center">
          <CharacterPortrait trainee={bias} size="xl" showCrown />
          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#24103A]">
            {bias.name}
          </h1>
          <div className="mt-0.5 text-xs font-extrabold uppercase tracking-wider text-pink-600">
            {localizeCountry(bias.country, lang)} · {localizePos(bias.pos, lang)}
          </div>
        </div>

        {/* Iconic Produce Diamond Grade Shield */}
        <div className="my-4 flex flex-col items-center justify-center gap-2.5">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <div className="produce-diamond-bg absolute inset-0 m-auto h-18 w-18 rotate-45 rounded-2xl border-4 border-white shadow-xl" />
            <div className="relative z-10 flex flex-col items-center justify-center leading-none text-white drop-shadow">
              <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-90">
                {tr('Kelas', 'Class', '클래스')}
              </span>
              <span className="font-display text-3xl font-black">
                {bias.grade}
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-pink-400 bg-pink-50 px-4 py-1 text-sm font-extrabold text-pink-700 shadow-sm">
            {tr(
              `Penempatan Awal: Kelas ${bias.grade}`,
              `Initial Placement: Class ${bias.grade}`,
              `첫 등급 배정: ${bias.grade} 클래스`
            )}
          </div>
        </div>

        <p className="mx-auto max-w-md text-sm font-bold text-[#3B0764]">
          {message}
        </p>

        {/* Kelas Seluruh Anggota Grup Audisi (3-4 Member) */}
        <div className="mt-5 rounded-2xl border-2 border-purple-200 bg-white/90 p-3.5 text-left">
          <div className="mb-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-purple-900">
            {tr(
              `Kelas Anggota Grup Audisi (${auditionMembers.length} Member)`,
              `Audition Team Class Results (${auditionMembers.length} Members)`,
              `오디션 팀원 등급 (${auditionMembers.length}명)`
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {auditionMembers.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col items-center rounded-xl border-2 p-2 text-center ${
                  m.id === bias.id
                    ? 'border-pink-400 bg-pink-50'
                    : 'border-purple-100 bg-purple-50/40'
                }`}
              >
                <CharacterPortrait trainee={m} size="sm" showCrown={m.id === bias.id} />
                <div className="mt-1.5 w-full truncate text-xs font-extrabold text-[#24103A]">
                  {m.name}
                </div>
                <span
                  className={`mt-1 inline-block rounded-md border px-2 py-0.5 font-mono-num text-[11px] font-black ${
                    GRADE_STYLE[m.grade] ?? 'bg-purple-600 text-white'
                  }`}
                >
                  {tr(`Kelas ${m.grade}`, `Class ${m.grade}`, `${m.grade} 클래스`)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="cta-bottom">
          <button
            type="button"
            onClick={onContinue}
            className="game-btn-pink w-full rounded-2xl px-6 py-3.5 text-sm font-extrabold"
          >
            {tr(
              'Lanjut Episode 2 · Evaluasi Theme Song PICK THE XI',
              'Continue to Episode 2 · PICK THE XI Theme Song Evaluation',
              '2화로 이동 · PICK THE XI 테마송 평가'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
