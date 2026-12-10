import React, { useEffect, useState } from 'react';
import { Award, Camera, ChevronRight, Clapperboard, Music, Sparkles, Trophy } from 'lucide-react';
import { Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { ConcertArenaBackdrop, PerformingGroupStage } from './ConcertStageBackdrop';
import { playMusic, stopMusic } from '../utils/bgm';
import { useLanguage } from '../i18n';

interface EndingShowcaseProps {
  debutMembers: Trainee[];
  debutName: string;
  debutSongTitle: string;
  biasId: string | null;
  onDone: () => void;
}

export const EndingShowcase: React.FC<EndingShowcaseProps> = ({
  debutMembers,
  debutName,
  debutSongTitle,
  biasId,
  onDone,
}) => {
  const { tr, numLocale } = useLanguage();
  const scenes = [
    {
      id: 'w_countdown',
      badge: tr('PROMOSI DEBUT · W COUNTDOWN', 'DEBUT PROMOTION · W COUNTDOWN', '데뷔 활동 · W 카운트다운'),
      title: tr('Debut Stage di Acara Musik "W Countdown"', 'Debut Stage on "W Countdown"', '음악 방송 "W 카운트다운" 데뷔 무대'),
      icon: Music,
    },
    {
      id: 'w_win',
      badge: tr('KEMENANGAN PERTAMA · #1 TROPHY', 'FIRST WIN · #1 TROPHY', '첫 1위 · #1 트로피'),
      title: tr('Juara #1 di "W Countdown"!', '1st Place Win on "W Countdown"!', '"W 카운트다운" 첫 1위!'),
      icon: Trophy,
    },
    {
      id: 'mv_release',
      badge: tr('PREMIER DUNIA · MUSIC VIDEO', 'WORLD PREMIERE · MUSIC VIDEO', '월드 프리미어 · 뮤직비디오'),
      title: tr('Perilisan MV Debut Resmi', 'Official Debut MV Premiere', '공식 데뷔 MV 공개'),
      icon: Clapperboard,
    },
    {
      id: 'photoshoot',
      badge: tr('MAJALAH & ALBUM EDITORIAL', 'MAGAZINE & ALBUM EDITORIAL', '매거진 & 앨범 화보'),
      title: tr('Pemotretan Eksklusif 11 Member', 'Exclusive 11-Member Photoshoot', '11인 완전체 단독 화보 촬영'),
      icon: Camera,
    },
    {
      id: 'the_end',
      badge: 'NATIONAL PRODUCER : XI',
      title: 'THE END',
      icon: Sparkles,
    },
  ] as const;

  const [idx, setIdx] = useState(0);
  const scene = scenes[idx];
  const center = debutMembers[0];

  useEffect(() => {
    playMusic('glory');
    return stopMusic;
  }, []);

  const handleNext = () => {
    if (idx + 1 < scenes.length) {
      setIdx((v) => v + 1);
    } else {
      onDone();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Epilog Debut', 'Debut Epilogue', '데뷔 에필로그')}
      className="fixed inset-0 z-55 flex flex-col overflow-y-auto px-3 py-4 text-white sm:px-6 sm:py-6"
    >
      <ConcertArenaBackdrop />

      <div className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col gap-4 rounded-3xl border-2 border-pink-400/60 bg-[#1B0933]/92 p-4 shadow-2xl backdrop-blur sm:p-7">
        {/* Progress Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-pink-600 px-3 py-1 text-[11px] font-extrabold tracking-wider">
            <scene.icon className="h-3.5 w-3.5" />
            <span>{scene.badge}</span>
          </div>
          <span className="font-mono-num text-xs font-bold text-pink-200">
            {tr(`Epilog ${idx + 1} / ${scenes.length}`, `Epilogue ${idx + 1} / ${scenes.length}`, `에필로그 ${idx + 1} / ${scenes.length}`)}
          </span>
        </div>

        <h2 className="text-center font-display text-2xl font-black text-amber-200 sm:text-4xl">
          {scene.title}
        </h2>

        {/* Scene 1: W Countdown Live Stage */}
        {scene.id === 'w_countdown' && (
          <div className="space-y-4">
            <PerformingGroupStage
              performers={debutMembers.slice(0, 11)}
              biasId={biasId}
              stageLabel={`W COUNTDOWN LIVE · ${debutName} - "${debutSongTitle}"`}
              combo={12}
              active
            />
            <p className="mx-auto max-w-2xl text-center text-sm font-semibold leading-relaxed text-pink-50">
              {tr(
                `Sebelas anggota resmi ${debutName} menaklukkan panggung promosi perdana di acara musik bergengsi W Countdown dengan lagu debut "${debutSongTitle}"! Sorakan ribuan fans menggema di seluruh studio.`,
                `The eleven official members of ${debutName} conquer their debut promotion stage on W Countdown with "${debutSongTitle}"! Thousands of fans fill the studio with deafening cheers.`,
                `${debutName}의 11명 공식 멤버들이 음악 방송 W 카운트다운에서 데뷔곡 "${debutSongTitle}"으로 압도적인 첫 무대를 선보였습니다! 스튜디오를 가득 채운 팬들의 함성이 울려 퍼집니다.`
              )}
            </p>
          </div>
        )}

        {/* Scene 2: Winning W Countdown */}
        {scene.id === 'w_win' && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-400/20 to-pink-600/20 p-5">
              <Award className="h-14 w-14 text-amber-300" />
              <div className="font-display text-2xl font-black text-white">
                {debutName} — #1 W COUNTDOWN!
              </div>
              <div className="font-mono-num text-sm font-extrabold text-amber-200">
                {tr('Total Skor Acara Musik: 10.480 Poin', 'Total Music Show Score: 10,480 Pts', '음악 방송 최종 점수: 10,480점')}
              </div>
              {center && (
                <p className="text-xs font-semibold text-pink-100">
                  {tr(
                    `${center.name} (Center) mengangkat piala emas pertama sambil memeluk seluruh 11 anggota di panggung encore!`,
                    `${center.name} (Center) lifts the golden trophy high and embraces all 11 members during the encore stage!`,
                    `센터 ${center.name}이(가) 첫 금빛 트로피를 들어 올리며 11명의 멤버들과 앙코르 무대에서 감격의 포옹을 나눕니다!`
                  )}
                </p>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {debutMembers.map((m, i) => (
                <div key={m.id} className="flex flex-col items-center">
                  <CharacterPortrait trainee={m} size="xs" showCrown={m.id === biasId || i === 0} />
                  <span className="mt-1 text-[10px] font-bold text-pink-100">{m.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scene 3: MV Release */}
        {scene.id === 'mv_release' && (
          <div className="space-y-4 text-center">
            <div className="relative mx-auto max-w-2xl overflow-hidden rounded-2xl border-2 border-pink-300/70 bg-gradient-to-br from-[#2B1055] via-[#762892] to-[#3B0764] p-6">
              <div className="text-xs font-extrabold tracking-widest text-amber-200">
                OFFICIAL MUSIC VIDEO PREMIERE
              </div>
              <div className="mt-1 font-display text-3xl font-black text-white">
                {debutName} — "{debutSongTitle}" MV
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {debutMembers.slice(0, 5).map((m) => (
                  <CharacterPortrait key={m.id} trainee={m} size="sm" showCrown={m.id === biasId} />
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-black/30 p-3 font-mono-num text-xs">
                <div>
                  <div className="text-[10px] text-pink-200">{tr('24 JAM', '24 HOURS', '24시간')}</div>
                  <div className="font-extrabold text-amber-300">{tr('28,4 Juta Views', '28.4M Views', '2,840만 뷰')}</div>
                </div>
                <div>
                  <div className="text-[10px] text-pink-200">{tr('TRENDING', 'TRENDING', '인기 급상승')}</div>
                  <div className="font-extrabold text-white">#1 Worldwide</div>
                </div>
                <div>
                  <div className="text-[10px] text-pink-200">{tr('ALBUM DEBUT', 'DEBUT ALBUM', '데뷔 앨범')}</div>
                  <div className="font-extrabold text-emerald-300">{tr('Platinum', 'Platinum', '플래티넘')}</div>
                </div>
              </div>
            </div>
            <p className="mx-auto max-w-2xl text-sm font-semibold text-pink-50">
              {tr(
                `Music Video debut ${debutName} resmi dirilis serentak ke seluruh dunia dan langsung memecahkan rekor trending global!`,
                `${debutName}'s official debut Music Video premieres worldwide and immediately shatters global trending records!`,
                `${debutName}의 공식 데뷔 뮤직비디오가 전 세계 동시 공개되자마자 글로벌 트렌딩 신기록을 갈아치웠습니다!`
              )}
            </p>
          </div>
        )}

        {/* Scene 4: Photoshoot */}
        {scene.id === 'photoshoot' && (
          <div className="space-y-4 text-center">
            <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#2D0C4A] via-[#58217B] to-[#1E0833] p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/20 pb-2 text-xs font-black tracking-widest text-amber-200 uppercase">
                <span>National Producer Magazine</span>
                <span>Special Edition • Vol. 11</span>
              </div>
              <div className="my-3">
                <div className="font-display text-2xl font-black tracking-wider text-white sm:text-3xl">
                  EXECUTIVE PHOTOBOOK & COVER SHOOT
                </div>
                <div className="text-xs font-extrabold text-pink-300">
                  {debutName} — Official Debut Pictorial
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {debutMembers.map((m, i) => (
                  <div
                    key={m.id}
                    className={`flex flex-col items-center rounded-2xl border-2 p-2 shadow-md ${
                      m.id === biasId
                        ? 'border-amber-300 bg-amber-400/25'
                        : 'border-pink-300/50 bg-white/12'
                    }`}
                  >
                    <CharacterPortrait trainee={m} size="sm" showCrown={m.id === biasId || i === 0} />
                    <div className="mt-1 text-[11px] font-black text-amber-200">#{i + 1}</div>
                    <div className="w-full truncate text-xs font-extrabold text-white">{m.name}</div>
                    <div className="text-[9px] font-bold text-pink-200">{m.points.toLocaleString(numLocale)} pts</div>
                  </div>
                ))}
              </div>
            </div>
            <p className="mx-auto max-w-2xl text-sm font-semibold text-pink-50">
              {tr(
                `Hasil pemotretan eksklusif ke-11 anggota ${debutName} langsung menjadi topik utama trending nasional dan terjual 1 juta kopi dalam hitungan jam!`,
                `The exclusive 11-member ${debutName} pictorial sweeps national headlines and sells 1 million copies within hours!`,
                `${debutName} 11인의 단독 화보집은 공개 직후 전국 실시간 검색어를 장악하며 단 몇 시간 만에 100만 부가 완판되었습니다!`
              )}
            </p>
          </div>
        )}

        {/* Scene 5: THE END */}
        {scene.id === 'the_end' && (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto max-w-lg rounded-3xl border-2 border-amber-300/80 bg-gradient-to-b from-pink-600/30 to-purple-950/80 p-6">
              <div className="font-display text-5xl font-black tracking-widest text-amber-200">
                THE END
              </div>
              <p className="mt-3 text-sm font-semibold leading-relaxed text-pink-50">
                {tr(
                  `Terima kasih telah menemani perjalanan 96 peserta dari audisi perdana hingga terbentuknya ${debutName}. Setiap suara National Producer telah menciptakan sejarah baru!`,
                  `Thank you for guiding all 96 trainees from initial auditions to the debut of ${debutName}. Every single National Producer vote wrote a brand new chapter of history!`,
                  `첫 오디션부터 ${debutName} 탄생의 순간까지 96명 참가자들의 여정을 함께해 주셔서 감사합니다. 국민 프로듀서님의 소중한 한 표가 새로운 역사를 만들었습니다!`
                )}
              </p>
              <div className="mt-4 text-xs font-extrabold tracking-wider text-pink-200">
                Presented by KepsDev · National Producer : XI
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end border-t border-white/15 pt-3">
          <button
            type="button"
            onClick={handleNext}
            className="game-btn-pink inline-flex w-full items-center justify-center gap-1.5 rounded-2xl px-6 py-3 text-sm font-extrabold sm:w-auto"
          >
            <span>
              {idx + 1 < scenes.length
                ? tr('Lanjutkan Epilog', 'Next Epilogue', '다음 에필로그')
                : tr('Lihat Hasil Akhir Debut', 'View Final Debut Results', '최종 데뷔 결과 보기')}
            </span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
