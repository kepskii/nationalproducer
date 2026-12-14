import React from 'react';
import { Music } from 'lucide-react';
import { EP2_SONGS } from '../data/episodes';
import { useLanguage } from '../i18n';
import { localizeEp2Song } from '../i18n/gameData';
import { CozyCounterShell } from './CozyCounterShell';

interface SongSelectScreenProps {
  selectedIdx: number | null;
  groupName: string;
  onChangeGroupName: (name: string) => void;
  onSelectSong: (idx: number) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const SongSelectScreen: React.FC<SongSelectScreenProps> = ({
  selectedIdx,
  groupName,
  onChangeGroupName,
  onSelectSong,
  onConfirm,
  onBack,
}) => {
  const { lang, tr } = useLanguage();
  const chosenSong = selectedIdx !== null ? localizeEp2Song(EP2_SONGS[selectedIdx], lang) : null;

  return (
    <CozyCounterShell
      title={tr(
        'Episode 3 · Pilih Lagu Duel',
        'Episode 3 · Choose Battle Song',
        '3화 · 그룹 배틀 곡 선택'
      )}
      subtitle={tr(
        '9 lagu duel · Vote penonton studio + pemenang dapat +1.200 poin!',
        '9 battle tracks · Studio audience votes + winners earn +1,200 pts!',
        '9개 배틀 곡 · 현장 관객 투표 + 승리 팀 보너스 +1,200점!'
      )}
      coachQuote={
        chosenSong
          ? tr(
              `"${chosenSong.title}" cocok banget! Ayo duel!`,
              `"${chosenSong.title}" is a great fit! Let’s duel!`,
              `"${chosenSong.title}" 정말 잘 어울려요! 배틀 시작!`
            )
          : tr(
              'Pilih lagu duel & beri nama grupmu!',
              'Pick a battle song & name your group!',
              '배틀 곡을 고르고 팀 이름을 지어주세요!'
            )
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep2-group-name"
            className="text-xs font-extrabold text-purple-900 whitespace-nowrap"
          >
            {tr('Nama Grup:', 'Group Name:', '팀 이름:')}
          </label>
          <input
            id="ep2-group-name"
            type="text"
            maxLength={22}
            value={groupName}
            onChange={(e) => onChangeGroupName(e.target.value)}
            placeholder={tr('Nama grup...', 'Group name...', '팀 이름 입력...')}
            className="w-full rounded-xl border-2 border-pink-200 bg-white px-3 py-1.5 text-sm font-bold text-[#24103A] focus:border-pink-500 focus:outline-none sm:w-52"
          />
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={selectedIdx === null || !groupName.trim()}
          onClick={onConfirm}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {tr('Lihat Bracket Duel', 'View Battle Bracket', '대진표 보기')}
        </button>
      }
    >
      <div className="grid max-h-[54dvh] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
        {EP2_SONGS.map((rawSong, idx) => {
          const song = localizeEp2Song(rawSong, lang);
          const isSel = selectedIdx === idx;
          return (
            <button
              key={song.id}
              type="button"
              onClick={() => onSelectSong(idx)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                  : 'border-purple-100 bg-white hover:border-pink-300'
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-pink-200 bg-gradient-to-br from-pink-100 to-purple-100 text-pink-600">
                <Music className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold text-[#24103A]">
                  {song.title}
                </div>
                <div className="truncate text-xs font-semibold text-purple-800/75">
                  {song.genre}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
