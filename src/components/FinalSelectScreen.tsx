import React from 'react';
import { Crown } from 'lucide-react';
import { EP5_SONGS } from '../data/episodes';
import { useLanguage } from '../i18n';
import { localizeEp5Song } from '../i18n/gameData';
import { Trainee } from '../types/game';
import { CozyCounterShell } from './CozyCounterShell';

interface FinalSelectScreenProps {
  bias: Trainee;
  songId: number | null;
  debutName: string;
  onSelectSong: (id: number) => void;
  onChangeDebutName: (name: string) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const FinalSelectScreen: React.FC<FinalSelectScreenProps> = ({
  bias,
  songId,
  debutName,
  onSelectSong,
  onChangeDebutName,
  onConfirm,
  onBack,
}) => {
  const { lang, tr } = useLanguage();
  const songs = EP5_SONGS.map((s) => localizeEp5Song(s, lang));
  const chosen = songs.find((s) => s.id === songId) ?? null;

  return (
    <CozyCounterShell
      title={tr(
        'Episode 7 · Final Debut & Nama Grup',
        'Episode 7 · Final Debut & Group Name',
        '7화 · 파이널 데뷔곡 & 그룹명'
      )}
      subtitle={tr(
        '24 Finalis bersaing untuk Piramida Top 11 Debut!',
        '24 Finalists compete for the Top 11 Debut Pyramid!',
        '24명의 파이널리스트가 데뷔 Top 11 피라미드를 향해 경쟁합니다!'
      )}
      coachQuote={
        chosen
          ? tr(
              `Nama "${debutName || 'XI'}" bakal legendaris!`,
              `"${debutName || 'XI'}" is going to be legendary!`,
              `"${debutName || 'XI'}" 그룹명 정말 레전드가 될 거예요!`
            )
          : tr(
              'Pilih 1 lagu final & nama grup debut!',
              'Pick 1 final song & name the debut group!',
              '파이널 곡 1개와 데뷔 그룹 이름을 정해주세요!'
            )
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep5-debut-name"
            className="text-xs font-extrabold text-purple-900 whitespace-nowrap"
          >
            {tr('Nama Grup XI:', 'XI Group Name:', 'XI 데뷔 그룹명:')}
          </label>
          <input
            id="ep5-debut-name"
            type="text"
            maxLength={22}
            value={debutName}
            onChange={(e) => onChangeDebutName(e.target.value)}
            placeholder={tr('Nama grup debut...', 'Debut group name...', '데뷔 그룹명 입력...')}
            className="w-full rounded-xl border-2 border-pink-200 bg-white px-3 py-1.5 text-sm font-extrabold uppercase text-[#24103A] focus:border-pink-500 focus:outline-none sm:w-56"
          />
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={songId === null}
          onClick={onConfirm}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {tr('Pilih 3 Rekan Final', 'Pick 3 Final Teammates', '파이널 팀원 3명 선택')}
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {songs.map((s) => {
          const isSel = songId === s.id;
          const fits = s.fit.includes(bias.arch);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSong(s.id)}
              className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                  : 'border-purple-100 bg-white hover:border-pink-300'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-pink-200 bg-gradient-to-br from-pink-100 to-purple-100 text-pink-600">
                <Crown className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-extrabold text-[#24103A] sm:text-xl">
                    {s.title}
                  </span>
                  {fits && (
                    <span className="shrink-0 rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-extrabold text-pink-700">
                      {tr('Cocok Bias', 'Bias Fit', '최애 찰떡')}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs font-bold text-purple-800/75">
                  {s.concept} · {tr('8 member', '8 members', '8인조')}
                </div>
                <div className="mt-1 text-xs text-purple-900/70">{s.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
