import React, { useMemo, useState } from 'react';
import { ChevronLeft, Dumbbell, Flame, Music, Play, RotateCcw, Trophy } from 'lucide-react';
import { EpisodePhase, Trainee } from '../types/game';
import { BadgeDef, ProducerRecords } from '../game/achievements';
import { CharacterPortrait } from './CharacterPortrait';
import { TitleStageBackdrop } from './SceneArt';
import { RhythmGame } from './minigames/RhythmGame';
import { LanguageSwitcher, useLanguage } from '../i18n';
import { localizeBadge, localizeDifficulty, localizeFreePlayTrack } from '../i18n/gameData';

export interface FreePlayTrack {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  phase: EpisodePhase;
}

export const FREE_PLAY_TRACKS: FreePlayTrack[] = [
  {
    id: 'audisi',
    title: 'Audisi Awal · Panggung Debut',
    subtitle: 'Episode 1 · Ritme Pembuka',
    url: '/music/rhythm-audisi.mp3',
    phase: 'AUDITION',
  },
  {
    id: 'audisi2',
    title: 'Audisi Awal · Versi 2',
    subtitle: 'Episode 1 · Ritme Pembuka (selang-seling)',
    url: '/music/rhythm-audisi-2.mp3',
    phase: 'AUDITION',
  },
  {
    id: 'themesong',
    title: 'Theme Song: PICK THE XI',
    subtitle: 'Episode 2 · Durasi 1 Menit',
    url: '/music/rhythm-themesong.mp3',
    phase: 'THEME',
  },
  {
    id: 'battle',
    title: 'Group Battle Stage',
    subtitle: 'Episode 3 · Duel Tim',
    url: '/music/rhythm-battle.mp3',
    phase: 'BATTLE',
  },
  {
    id: 'position',
    title: 'Position Evaluation',
    subtitle: 'Episode 4 · Uji Vokal, Tari & Rap',
    url: '/music/rhythm-position.mp3',
    phase: 'POSITION',
  },
  {
    id: 'concept',
    title: 'Concept Evaluation',
    subtitle: 'Episode 5 · Lagu Konsep Orisinal',
    url: '/music/rhythm-concept.mp3',
    phase: 'CONCEPT',
  },
  {
    id: 'final',
    title: 'XI: Crown Ignition',
    subtitle: 'Episode 7 · Final Debut Night',
    url: '/music/rhythm-final.mp3',
    phase: 'FINAL',
  },
  {
    id: 'bonus',
    title: 'Bonus Stage',
    subtitle: 'Misi Spesial & Encore',
    url: '/music/bonus.mp3',
    phase: 'CONCEPT',
  },
  {
    id: 'rhythm',
    title: 'Panggung Spesial XI',
    subtitle: 'Trek Cadangan · Beat Cepat 142 BPM',
    url: '/music/rhythm.mp3',
    phase: 'POSITION',
  },
];

interface FreePlayScreenProps {
  trainees: Trainee[];
  records: ProducerRecords;
  playingUrl: string | null;
  onStartPlay: (url: string) => void;
  onStopPlay: () => void;
  onRecordScore: (
    trackId: string,
    score: number,
    accuracy: number,
    maxCombo: number,
    difficulty: 'NORMAL' | 'HARD' | 'NIGHTMARE'
  ) => { newlyUnlocked: BadgeDef[]; isNewHighScore: boolean };
  onBackHome: () => void;
}

export const FreePlayScreen: React.FC<FreePlayScreenProps> = ({
  trainees,
  records,
  playingUrl,
  onStartPlay,
  onStopPlay,
  onRecordScore,
  onBackHome,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(FREE_PLAY_TRACKS[1].id);
  const [difficulty, setDifficulty] = useState<'NORMAL' | 'HARD' | 'NIGHTMARE'>('NORMAL');
  const [practice, setPractice] = useState(false);
  const [practiceSpeed, setPracticeSpeed] = useState<0.6 | 0.8 | 1>(0.8);
  const [centerId, setCenterId] = useState<string>(trainees[0]?.id ?? 'K01');
  const [search, setSearch] = useState('');
  const [result, setResult] = useState<{
    score: number;
    accPct: number;
    maxCombo: number;
    rank: 'S' | 'A' | 'B' | 'C';
    isNewHighScore: boolean;
    newlyUnlocked: BadgeDef[];
    practice: boolean;
  } | null>(null);

  const rawSelectedTrack =
    FREE_PLAY_TRACKS.find((t) => t.id === selectedId) ?? FREE_PLAY_TRACKS[0];
  const selectedTrack = localizeFreePlayTrack(rawSelectedTrack, lang);
  const centerTrainee = trainees.find((t) => t.id === centerId) ?? trainees[0];

  const performers = useMemo(() => {
    const others = trainees.filter((t) => t.id !== centerTrainee.id).slice(0, 4);
    return [centerTrainee, ...others];
  }, [trainees, centerTrainee]);

  const filteredTrainees = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? trainees.filter(
          (t) =>
            t.name.toLowerCase().includes(q) || t.country.toLowerCase().includes(q)
        )
      : trainees;
    return list.slice(0, 24);
  }, [trainees, search]);

  const launchStage = () => {
    setResult(null);
    onStartPlay(selectedTrack.url);
  };

  if (playingUrl) {
    return (
      <div className="flex min-h-dvh w-full flex-col bg-[#160928]">
        <div className="flex items-center justify-between border-b border-pink-400/30 bg-[#1F0B3B] px-4 py-2 text-white">
          <span className="font-display text-xs font-extrabold text-pink-300 sm:text-sm">
            {tr(`${practice ? 'Latihan' : 'Mode Panggung Bebas'} · ${localizeDifficulty(difficulty)}${practice ? ` · ${practiceSpeed}x` : ''}`, `${practice ? 'Practice' : 'Free Play Mode'} · ${localizeDifficulty(difficulty)}${practice ? ` · ${practiceSpeed}x` : ''}`, `${practice ? '연습' : '프리 플레이 모드'} · ${localizeDifficulty(difficulty)}${practice ? ` · ${practiceSpeed}x` : ''}`, `${practice ? '練習' : 'フリープレイ'} · ${localizeDifficulty(difficulty)}${practice ? ` · ${practiceSpeed}x` : ''}`)}
          </span>
          <button
            type="button"
            onClick={onStopPlay}
            className="game-btn-pearl inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-extrabold"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>{tr('Pilih Lagu', 'Select Song', '곡 선택')}</span>
          </button>
        </div>
        <RhythmGame
          phase={selectedTrack.phase}
          title={selectedTrack.title}
          banner={tr(`Center ${centerTrainee.name} · ${localizeDifficulty(difficulty)}`, `${centerTrainee.name} Center · ${difficulty}`, `센터 ${centerTrainee.name} · ${localizeDifficulty(difficulty)}`)}
          performers={performers}
          biasId={centerTrainee.id}
          customTrackUrl={playingUrl}
          difficulty={difficulty === 'NORMAL' ? 'NORMAL' : 'HARD'}
          level={difficulty}
          practiceSpeed={practice ? practiceSpeed : undefined}
          onFinish={(score, acc, maxCombo) => {
            onStopPlay();
            const accPct = Math.round(acc * 100);
            const rank =
              accPct >= 92 ? 'S' : accPct >= 78 ? 'A' : accPct >= 60 ? 'B' : 'C';
            const outcome = practice
              ? { isNewHighScore: false, newlyUnlocked: [] as BadgeDef[] }
              : onRecordScore(selectedTrack.id, score, acc, maxCombo, difficulty);
            setResult({
              score,
              accPct,
              maxCombo,
              rank,
              isNewHighScore: outcome.isNewHighScore,
              newlyUnlocked: outcome.newlyUnlocked,
              practice,
            });
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative block min-h-dvh w-full overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
      <TitleStageBackdrop />

      <div className="game-panel relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-pink-100 pb-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              {tr('Mode Arcade · Panggung Bebas', 'Arcade Mode · Free Play', '아케이드 모드 · 프리 플레이', 'アーケードモード · フリープレイ')}
            </div>
            <h1 className="font-display text-2xl font-black text-[#24103A] sm:text-3xl">
              {tr('Pilih Lagu & Center Panggung', 'Pick Song & Stage Center', '선곡 & 무대 센터 선택', '楽曲＆ステージセンター選択')}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher variant="title" />
            <button
              type="button"
              onClick={onBackHome}
              className="game-btn-pearl inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-extrabold"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{tr('Menu Utama', 'Main Menu', '메인 메뉴', 'メインメニュー')}</span>
            </button>
          </div>
        </div>

        {/* Result Banner if just finished a song */}
        {result && (
          <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-white to-pink-50 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-600 font-display text-2xl font-black text-white">
                  {result.rank}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-black text-[#24103A]">
                      {selectedTrack.title}
                    </span>
                    {result.practice && (
                      <span className="rounded bg-purple-200 px-1.5 py-0.5 text-[10px] font-extrabold text-purple-900">
                        {tr('LATIHAN · skor tidak disimpan', 'PRACTICE · score not saved', '연습 · 점수 저장 안 됨', '練習・スコア非保存')}
                      </span>
                    )}
                    {result.isNewHighScore && (
                      <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[10px] font-extrabold text-[#24103A]">
                        {tr('REKOR BARU!', 'NEW RECORD!', '신기록!')}
                      </span>
                    )}
                  </div>
                  <div className="font-mono-num text-xs font-bold text-purple-900">
                    {tr(
                      `Skor ${result.score.toLocaleString(numLocale)} · Akurasi ${result.accPct}% · Max Combo ${result.maxCombo}x`,
                      `Score ${result.score.toLocaleString(numLocale)} · Accuracy ${result.accPct}% · Max Combo ${result.maxCombo}x`,
                      `점수 ${result.score.toLocaleString(numLocale)} · 정확도 ${result.accPct}% · 최대 콤보 ${result.maxCombo}x`
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={launchStage}
                className="game-btn-pink inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{tr('Main Lagi', 'Play Again', '다시 플레이')}</span>
              </button>
            </div>
            {result.newlyUnlocked.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2 border-t border-amber-200 pt-2">
                {result.newlyUnlocked.map((raw) => {
                  const b = localizeBadge(raw, lang);
                  return (
                    <span
                      key={b.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-200/80 px-2.5 py-1 text-xs font-extrabold text-[#24103A]"
                    >
                      <span>{b.icon}</span>
                      <span>{tr('Lencana Terbuka:', 'Badge Unlocked:', '배지 획득:')} {b.title}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Track List */}
          <div className="space-y-2 lg:col-span-7">
            <div className="text-xs font-extrabold uppercase tracking-wider text-purple-900">
              {tr(
                `1. Pilih Lagu (${FREE_PLAY_TRACKS.length} Trek)`,
                `1. Choose Song (${FREE_PLAY_TRACKS.length} Tracks)`,
                `1. 곡 선택 (${FREE_PLAY_TRACKS.length}곡)`
              )}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FREE_PLAY_TRACKS.map((rawTrack) => {
                const track = localizeFreePlayTrack(rawTrack, lang);
                const active = track.id === selectedId;
                const best = records.arcadeScores[track.id];
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedId(track.id)}
                    className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition-transform active:scale-[0.98] ${
                      active
                        ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-300'
                        : 'border-purple-100 bg-white hover:border-pink-300'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-pink-600">
                        <Music className="h-3.5 w-3.5" />
                        <span>{track.phase}</span>
                      </span>
                      {best && (
                        <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-extrabold text-purple-900">
                          <Trophy className="h-3 w-3 text-amber-500" />
                          {best.bestScore.toLocaleString(numLocale)}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-extrabold text-[#24103A]">
                      {track.title}
                    </div>
                    <div className="text-[11px] font-medium text-purple-800/80">
                      {track.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty & Center Picker */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-pink-100 bg-purple-50/60 p-4 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-900">
                  {tr('2. Tingkat Kesulitan', '2. Difficulty', '2. 난이도')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setDifficulty('NORMAL')}
                    className={`rounded-xl border-2 py-2.5 text-xs font-extrabold ${
                      difficulty === 'NORMAL'
                        ? 'border-pink-500 bg-pink-600 text-white'
                        : 'border-purple-200 bg-white text-[#24103A]'
                    }`}
                  >
                    {tr('NORMAL (Santai)', 'NORMAL (Relaxed)', '보통 (일반)', 'ノーマル（気楽）')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficulty('HARD')}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl border-2 py-2.5 text-xs font-extrabold ${
                      difficulty === 'HARD'
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-purple-200 bg-white text-[#24103A]'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    <span>{tr('SULIT (Note Panjang)', 'HARD (Hold Notes)', '어려움 (롱노트)', 'ハード（ロングノーツ）')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficulty('NIGHTMARE')}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl border-2 py-2.5 text-xs font-extrabold ${
                      difficulty === 'NIGHTMARE'
                        ? 'border-red-800 bg-red-800 text-white'
                        : 'border-purple-200 bg-white text-[#24103A]'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    <span>{tr('NERAKA (Dobel + Cepat)', 'NIGHTMARE (Chords + Fast)', '지옥 (동시치기 + 고속)', 'ナイトメア（同時押し・高速）')}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border-2 border-purple-200 bg-white p-2.5">
                <button
                  type="button"
                  onClick={() => setPractice((v) => !v)}
                  aria-pressed={practice}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#24103A]">
                    <Dumbbell className="h-4 w-4 text-pink-600" />
                    {tr('Mode Latihan', 'Practice Mode', '연습 모드', '練習モード')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      practice ? 'bg-pink-600 text-white' : 'bg-purple-100 text-purple-900'
                    }`}
                  >
                    {practice ? tr('AKTIF', 'ON', '켜짐', 'ON') : tr('MATI', 'OFF', '꺼짐', 'OFF')}
                  </span>
                </button>
                <p className="mt-1 text-[11px] font-medium leading-snug text-purple-800/80">
                  {tr(
                    'Note jatuh lebih pelan supaya mudah dibaca. Skor tidak masuk rekor dan lencana.',
                    'Notes fall slower so they are easier to read. Scores do not count for records or badges.',
                    '노트가 더 천천히 떨어져 읽기 쉽습니다. 점수는 기록과 배지에 반영되지 않습니다.',
                    'ノーツがゆっくり落ちて見やすくなります。スコアは記録やバッジに反映されません。'
                  )}
                </p>
                {practice && (
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {([0.6, 0.8, 1] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setPracticeSpeed(v)}
                        className={`rounded-lg border-2 py-1.5 text-xs font-extrabold ${
                          practiceSpeed === v
                            ? 'border-pink-500 bg-pink-600 text-white'
                            : 'border-purple-200 bg-white text-[#24103A]'
                        }`}
                      >
                        {v === 1 ? tr('Normal 1x', 'Normal 1x', '기본 1x', '通常 1x') : `${v}x`}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-purple-900">
                  <span>{tr('3. Center Panggung', '3. Stage Center', '3. 무대 센터')}</span>
                  <span className="text-pink-600">{centerTrainee.name}</span>
                </div>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tr('Cari nama bias dari 96 peserta...', 'Search among 96 trainees...', '96명 연습생 중 이름 검색...')}
                  className="mb-2 w-full rounded-xl border-2 border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#24103A] focus:border-pink-500 focus:outline-none"
                />
                <div className="grid max-h-48 grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4">
                  {filteredTrainees.map((t) => {
                    const isPicked = t.id === centerTrainee.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCenterId(t.id)}
                        className={`flex flex-col items-center rounded-xl border p-1.5 text-center ${
                          isPicked
                            ? 'border-pink-500 bg-pink-100'
                            : 'border-purple-100 bg-white hover:border-pink-300'
                        }`}
                      >
                        <CharacterPortrait trainee={t} size="xs" showCrown={isPicked} />
                        <span className="mt-1 w-full truncate text-[10px] font-bold text-[#24103A]">
                          {t.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={launchStage}
              className="game-btn-pink inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black shadow-md"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>{tr('Mulai Panggung', 'Start Stage', '무대 시작')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
