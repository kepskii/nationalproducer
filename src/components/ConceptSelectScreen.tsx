import React from 'react';
import { Disc3 } from 'lucide-react';
import { EP4_CONCEPTS } from '../data/episodes';
import { useLanguage } from '../i18n';
import { localizeEp4Concept } from '../i18n/gameData';
import { Trainee } from '../types/game';
import { CozyCounterShell } from './CozyCounterShell';

interface ConceptSelectScreenProps {
  bias: Trainee;
  conceptId: number | null;
  groupName: string;
  onSelectConcept: (id: number) => void;
  onChangeGroupName: (name: string) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const ConceptSelectScreen: React.FC<ConceptSelectScreenProps> = ({
  bias,
  conceptId,
  groupName,
  onSelectConcept,
  onChangeGroupName,
  onConfirm,
  onBack,
}) => {
  const { lang, tr } = useLanguage();
  const concepts = EP4_CONCEPTS.map((c) => localizeEp4Concept(c, lang));
  const chosen = concepts.find((c) => c.id === conceptId) ?? null;

  return (
    <CozyCounterShell
      title={tr(
        'Episode 5 · Pilih Konsep Orisinal',
        'Episode 5 · Pick Original Concept',
        '5화 · 오리지널 콘셉트 선택'
      )}
      subtitle={tr(
        '33 Besar · Tim #1 dapat total 130.000 poin (50.000 #1 + 20.000 lainnya)!',
        'Top 33 · Winning team gets 130,000 pts total (50,000 for #1 + 20,000 each)!',
        '33강 · 1위 팀 총 130,000점 베네핏 (팀 내 1위 50,000점 + 팀원 각 20,000점)!'
      )}
      coachQuote={
        chosen
          ? tr(
              `"${chosen.title}" kece! Ayo pilih 2 rekan!`,
              `"${chosen.title}" is awesome! Pick 2 teammates!`,
              `"${chosen.title}" 정말 멋져요! 팀원 2명을 선택해 봐요!`
            )
          : tr(
              `Cari konsep yang pas dengan ${bias.name}!`,
              `Find a concept that suits ${bias.name}!`,
              `${bias.name}에게 딱 맞는 콘셉트를 찾아보세요!`
            )
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep4-group-name"
            className="text-xs font-extrabold text-purple-900 whitespace-nowrap"
          >
            {tr('Nama Tim:', 'Team Name:', '팀 이름:')}
          </label>
          <input
            id="ep4-group-name"
            type="text"
            maxLength={22}
            value={groupName}
            onChange={(e) => onChangeGroupName(e.target.value)}
            placeholder={tr('Nama tim konsep...', 'Concept team name...', '콘셉트 팀 이름...')}
            className="w-full rounded-xl border-2 border-pink-200 bg-white px-3 py-1.5 text-sm font-bold text-[#24103A] focus:border-pink-500 focus:outline-none sm:w-52"
          />
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={conceptId === null || !groupName.trim()}
          onClick={onConfirm}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {tr('Pilih 2 Rekan Tim', 'Pick 2 Teammates', '팀원 2명 선택')}
        </button>
      }
    >
      <div className="grid max-h-[54dvh] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
        {concepts.map((c) => {
          const isSel = conceptId === c.id;
          const biasFits = c.fit.includes(bias.arch);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectConcept(c.id)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                  : 'border-purple-100 bg-white hover:border-pink-300'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-pink-200 bg-gradient-to-br from-pink-100 to-purple-100 text-pink-600">
                <Disc3 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-extrabold text-[#24103A]">
                    {c.title}
                  </span>
                  {biasFits && (
                    <span className="shrink-0 rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-extrabold text-pink-700">
                      {tr('Cocok Bias', 'Bias Fit', '최애 찰떡')}
                    </span>
                  )}
                </div>
                <div className="truncate text-xs font-semibold text-purple-800/75">
                  {c.concept}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
