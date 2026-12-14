import React from 'react';
import { Mic2, Music2, Sparkles } from 'lucide-react';
import { EP3_SONGS } from '../data/episodes';
import { useLanguage } from '../i18n';
import { localizeEp3Song, localizePos } from '../i18n/gameData';
import { PositionCategory } from '../types/game';
import { CozyCounterShell } from './CozyCounterShell';

interface PositionSelectScreenProps {
  pos: PositionCategory;
  songId: number | null;
  groupName: string;
  onSelectPos: (pos: PositionCategory) => void;
  onSelectSong: (id: number) => void;
  onChangeGroupName: (name: string) => void;
  onConfirm: () => void;
  onBack?: () => void;
}

export const PositionSelectScreen: React.FC<PositionSelectScreenProps> = ({
  pos,
  songId,
  groupName,
  onSelectPos,
  onSelectSong,
  onChangeGroupName,
  onConfirm,
  onBack,
}) => {
  const { lang, tr } = useLanguage();
  const songs = EP3_SONGS[pos].map((s) => localizeEp3Song(s, lang));
  const selectedSong = songs.find((s) => s.id === songId) ?? null;

  return (
    <CozyCounterShell
      title={tr(
        'Episode 4 · Pilih Posisi & Lagu',
        'Episode 4 · Choose Position & Song',
        '4화 · 포지션 및 선곡'
      )}
      subtitle={tr(
        '#1 tiap grup +5.000 poin · #1 kategori (Vocal/Dance/Rap) +100.000 poin!',
        'Team #1 +5,000 pts · Category #1 (Vocal/Dance/Rap) +100,000 pts!',
        '팀 1위 +5,000점 · 포지션 전체 1위(보컬/댄스/랩) +100,000점!'
      )}
      coachQuote={
        selectedSong
          ? tr(
              `Unit ${pos} "${selectedSong.title}" siap diacak!`,
              `${pos} Unit "${selectedSong.title}" ready to form!`,
              `${localizePos(pos, lang)} 유닛 "${selectedSong.title}" 팀 편성 준비 완료!`
            )
          : tr(
              'Pilih posisi Vocal, Dance, atau Rap!',
              'Choose Vocal, Dance, or Rap position!',
              '보컬, 댄스, 또는 랩 포지션을 선택하세요!'
            )
      }
      onBack={onBack}
      bottomLeft={
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <label
            htmlFor="ep3-unit-name"
            className="text-xs font-extrabold text-purple-900 whitespace-nowrap"
          >
            {tr('Nama Unit:', 'Unit Name:', '유닛 이름:')}
          </label>
          <input
            id="ep3-unit-name"
            type="text"
            maxLength={22}
            value={groupName}
            onChange={(e) => onChangeGroupName(e.target.value)}
            placeholder={tr('Nama unit...', 'Unit name...', '유닛 이름 입력...')}
            className="w-full rounded-xl border-2 border-pink-200 bg-white px-3 py-1.5 text-sm font-bold text-[#24103A] focus:border-pink-500 focus:outline-none sm:w-52"
          />
        </div>
      }
      bottomRight={
        <button
          type="button"
          disabled={songId === null || !groupName.trim()}
          onClick={onConfirm}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {tr('Acak Tim & Lihat Unit', 'Draw Teams & View Unit', '팀 추첨 & 유닛 보기')}
        </button>
      }
    >
      <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-xl border-2 border-pink-200 bg-pink-50/70 p-1 sm:inline-flex">
        {(
          [
            ['Vocal', tr('Vocal (4)', 'Vocal (4)', '보컬 (4)')],
            ['Dance', tr('Dance (4)', 'Dance (4)', '댄스 (4)')],
            ['Rap', tr('Rap (3)', 'Rap (3)', '랩 (3)')],
          ] as const
        ).map(([code, label]) => (
          <button
            key={code}
            type="button"
            onClick={() => onSelectPos(code)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
              pos === code
                ? 'bg-pink-600 text-white shadow-sm'
                : 'text-purple-900 hover:bg-pink-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {songs.map((s) => {
          const isSel = songId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSong(s.id)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-transform active:scale-95 ${
                isSel
                  ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                  : 'border-purple-100 bg-white hover:border-pink-300'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-pink-200 bg-gradient-to-br from-pink-100 to-purple-100 text-pink-600">
                {pos === 'Vocal' ? (
                  <Mic2 className="h-5 w-5" />
                ) : pos === 'Dance' ? (
                  <Sparkles className="h-5 w-5" />
                ) : (
                  <Music2 className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold text-[#24103A]">
                  {s.title}
                </div>
                <div className="truncate text-xs font-semibold text-purple-800/75">
                  {s.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
