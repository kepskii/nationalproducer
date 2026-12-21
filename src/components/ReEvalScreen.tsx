import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Crown, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n';
import { localizeCountry, localizePos } from '../i18n/gameData';
import { GameState, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { BroadcastStudioBackdrop } from './SceneArt';

interface ReEvalScreenProps {
  trainees: Trainee[];
  state: GameState;
  mode: 'EP2_THEME' | 'EP4_MENTOR';
  onProceed: () => void;
}

export const ReEvalScreen: React.FC<ReEvalScreenProps> = ({
  trainees,
  state,
  mode,
  onProceed,
}) => {
  const { lang, tr } = useLanguage();
  const [tab, setTab] = useState<'SHIFT' | 'UP' | 'DN' | 'ALL'>('SHIFT');

  const bias = trainees.find((t) => t.id === state.biasId)!;
  const centerMember =
    mode === 'EP2_THEME' && state.ep2CenterId
      ? trainees.find((t) => t.id === state.ep2CenterId) ?? null
      : null;

  const pool = useMemo(
    () =>
      mode === 'EP2_THEME'
        ? trainees
        : trainees.filter((t) => !t.eliminated),
    [trainees, mode]
  );

  const displayed = useMemo(() => {
    if (tab === 'SHIFT') {
      return pool
        .filter((t) => t.gradeShift !== 0)
        .sort((a, b) => Math.abs(b.gradeShift) - Math.abs(a.gradeShift));
    }
    if (tab === 'UP') {
      return pool
        .filter((t) => t.gradeShift > 0)
        .sort((a, b) => b.gradeShift - a.gradeShift);
    }
    if (tab === 'DN') {
      return pool
        .filter((t) => t.gradeShift < 0)
        .sort((a, b) => a.gradeShift - b.gradeShift);
    }
    return pool;
  }, [pool, tab]);

  return (
    <div className="relative flex min-h-dvh w-full flex-col px-3 py-4 sm:px-6 sm:py-6">
      <BroadcastStudioBackdrop />
      <div className="game-panel relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col gap-4 rounded-3xl p-4 sm:p-6">
        <div className="cta-top flex flex-wrap items-center justify-between gap-3 border-b-2 border-pink-100 pb-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              {mode === 'EP2_THEME'
                ? tr(
                    'Episode 2 · Evaluasi Theme Song "PICK THE XI"',
                    'Episode 2 · "PICK THE XI" Theme Song Evaluation',
                    '2화 · 테마송 "PICK THE XI" 등급 재평가'
                  )
                : tr(
                    'Episode 4 · Pengumuman Perubahan Kelas oleh Mentor (66 Besar)',
                    'Episode 4 · Mentor Class Re-Evaluation (Top 66)',
                    '4화 · 멘토 등급 재조정 발표 (66강)'
                  )}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#24103A] sm:text-3xl">
              {mode === 'EP2_THEME'
                ? tr('Pengumuman Kelas Baru A – F', 'New Classes A – F Announcement', '새 등급 A – F 발표', '新クラス A – F 発表')
                : tr('Perubahan Kelas A – F', 'Class Shifts A – F', '등급 변동 A – F', 'クラス変動 A – F')}
            </h1>
          </div>
          <button
            type="button"
            onClick={onProceed}
            className="game-btn-pink w-full rounded-2xl px-6 py-3 text-sm font-extrabold sm:w-auto"
          >
            {mode === 'EP2_THEME'
              ? tr('Lanjut Duel 3 Center PICK THE XI', 'Proceed to 3-Center Duel', '3인 센터 결정전으로 이동', '3人センター決定戦へ')
              : tr('Lanjut Position Evaluation', 'Continue to Position Evaluation', '포지션 평가로 이동', 'ポジション評価へ進む')}
          </button>
        </div>

        {/* Center Theme Song PICK THE XI Spotlight (Episode 2) */}
        {centerMember && (
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-pink-50 to-purple-50 p-4 shadow-sm sm:flex-row">
            <div className="flex items-center gap-3">
              <CharacterPortrait trainee={centerMember} size="md" showCrown />
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold text-[#24103A]">
                  <Crown className="h-3 w-3" />
                  <span>{tr('CENTER THEME SONG PICK THE XI', 'PICK THE XI THEME SONG CENTER', 'PICK THE XI 테마송 센터')}</span>
                </div>
                <div className="mt-1 font-display text-xl font-black text-[#24103A]">
                  {centerMember.name}
                  {centerMember.id === bias.id ? tr(' (Biasmu!)', ' (Your Bias!)', ' (내 최애!)') : ''}
                </div>
                <div className="text-xs font-bold text-purple-900/80">
                  {localizeCountry(centerMember.country, lang)} ·{' '}
                  {tr(`Kelas ${centerMember.grade}`, `Class ${centerMember.grade}`, `${centerMember.grade} 클래스`)}
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-pink-300 bg-white px-3.5 py-2 text-xs font-extrabold text-pink-700">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>{tr('Benefit Skor Tertinggi: +1.000 Poin', 'Top Center Benefit: +1,000 Pts', '센터 베네핏: +1,000점')}</span>
            </div>
          </div>
        )}

        {/* Bias Grade Shift Hero */}
        <div className="prism-card-bg flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-pink-200 p-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <CharacterPortrait trainee={bias} size="lg" showCrown />
            <div>
              <div className="font-display text-2xl font-extrabold text-[#24103A]">
                {bias.name}
              </div>
              <div className="text-xs font-bold text-pink-700">
                {localizeCountry(bias.country, lang)} · {localizePos(bias.pos, lang)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono-num">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-purple-200 bg-white text-xl font-extrabold text-purple-900">
              {bias.oldGrade}
            </div>
            <ArrowRight className="h-5 w-5 text-pink-600" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-pink-500 bg-pink-50 text-xl font-extrabold text-pink-700">
              {bias.grade}
            </div>
            <div className="text-xs font-extrabold">
              {bias.gradeShift > 0 ? (
                <span className="text-emerald-700">
                  {tr(`Naik ${bias.gradeShift}`, `Up ${bias.gradeShift}`, `${bias.gradeShift}단계 상승`)}
                </span>
              ) : bias.gradeShift < 0 ? (
                <span className="text-rose-600">
                  {tr(`Turun ${Math.abs(bias.gradeShift)}`, `Down ${Math.abs(bias.gradeShift)}`, `${Math.abs(bias.gradeShift)}단계 하락`)}
                </span>
              ) : (
                <span className="text-purple-800">{tr('Tetap', 'Same', '유지')}</span>
              )}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border-2 border-purple-200 bg-purple-50/70 p-1 sm:w-auto sm:self-start">
          {(
            [
              ['SHIFT', tr('Berubah', 'Changed', '변동')],
              ['UP', tr('Naik', 'Up', '상승')],
              ['DN', tr('Turun', 'Down', '하락')],
              ['ALL', tr(`Semua (${pool.length})`, `All (${pool.length})`, `전체 (${pool.length})`)],
            ] as const
          ).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => setTab(code)}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                tab === code
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-purple-900 hover:bg-pink-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Survivors Grid */}
        <div className="grid max-h-[40dvh] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-2.5 rounded-xl border-2 border-purple-100 bg-white p-2.5"
            >
              <CharacterPortrait trainee={t} size="sm" showCrown={t.id === state.biasId} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-extrabold text-[#24103A] sm:text-sm">
                  {t.name}
                </div>
                <div className="truncate text-[11px] font-semibold text-purple-800/75">
                  {localizeCountry(t.country, lang)} · {localizePos(t.pos, lang)}
                </div>
              </div>
              <div className="flex items-center gap-1 font-mono-num text-xs font-extrabold text-[#24103A]">
                <span>{t.oldGrade}→{t.grade}</span>
                {t.gradeShift > 0 && <ArrowUp className="h-3.5 w-3.5 text-emerald-600" />}
                {t.gradeShift < 0 && <ArrowDown className="h-3.5 w-3.5 text-rose-600" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
