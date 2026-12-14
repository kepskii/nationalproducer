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
  fandomName?: string;
  onSelectSong: (id: number) => void;
  onChangeDebutName: (name: string) => void;
  onChangeFandomName?: (name: string) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const FinalSelectScreen: React.FC<FinalSelectScreenProps> = ({
  bias,
  songId,
  debutName,
  fandomName = 'STARLIGHT',
  onSelectSong,
  onChangeDebutName,
  onChangeFandomName,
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
        '7화 · 파이널 데뷔곡 & 그룹명',
        '第7話 · ファイナル＆グループ名'
      )}
      subtitle={tr(
        '24 Finalis bersaing untuk Piramida Top 11 Debut!',
        '24 Finalists compete for the Top 11 Debut Pyramid!',
        '24명의 파이널리스트가 데뷔 Top 11 피라미드를 향해 경쟁합니다!',
        '24名のファイナリストがデビューTOP11ピラミッドを懸けて激突！'
      )}
      coachQuote={
        chosen
          ? tr(
              `Nama "${debutName || 'XI'}" bersama fandom "${fandomName || 'STARLIGHT'}" bakal legendaris!`,
              `"${debutName || 'XI'}" & fandom "${fandomName || 'STARLIGHT'}" will be legendary!`,
              `"${debutName || 'XI'}"와 팬덤 "${fandomName || 'STARLIGHT'}" 정말 레전드가 될 거예요!`,
              `"${debutName || 'XI'}" とファンダム "${fandomName || 'STARLIGHT'}" は伝説になる！`
            )
          : tr(
              'Pilih 1 lagu final, nama grup debut & nama fandom!',
              'Pick 1 final song, group name & fandom name!',
              '파이널 곡 1개와 데뷔 그룹명·팬덤명을 정해주세요!',
              'ファイナル曲・グループ名・ファンダム名を決めよう！'
            )
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-1.5">
            <label
              htmlFor="ep5-debut-name"
              className="text-xs font-extrabold text-purple-900 whitespace-nowrap"
            >
              {tr('Grup:', 'Group:', '그룹명:', 'グループ:')}
            </label>
            <input
              id="ep5-debut-name"
              type="text"
              maxLength={22}
              value={debutName}
              onChange={(e) => onChangeDebutName(e.target.value)}
              placeholder={tr('Nama grup...', 'Group name...', '그룹명 입력...', 'グループ名...')}
              className="w-full rounded-xl border-2 border-pink-200 bg-white px-2.5 py-1.5 text-xs font-extrabold uppercase text-[#24103A] focus:border-pink-500 focus:outline-none sm:w-40 sm:text-sm"
            />
          </div>
          {onChangeFandomName && (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-1.5">
              <label
                htmlFor="ep7-fandom-name"
                className="text-xs font-extrabold text-pink-700 whitespace-nowrap"
              >
                {tr('Fandom:', 'Fandom:', '팬덤명:', 'ファン名:')}
              </label>
              <input
                id="ep7-fandom-name"
                type="text"
                maxLength={20}
                value={fandomName}
                onChange={(e) => onChangeFandomName(e.target.value)}
                placeholder={tr('Nama fandom...', 'Fandom name...', '팬덤명 입력...', 'ファンダム名...')}
                className="w-full rounded-xl border-2 border-amber-300 bg-white px-2.5 py-1.5 text-xs font-extrabold uppercase text-[#24103A] focus:border-pink-500 focus:outline-none sm:w-36 sm:text-sm"
              />
            </div>
          )}
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={songId === null || !debutName.trim()}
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
