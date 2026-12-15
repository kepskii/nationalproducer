import React, { useEffect, useState } from 'react';
import { ChevronRight, FastForward, Pause, Play, SkipForward } from 'lucide-react';
import { useLanguage } from '../i18n';
import { GameState, StoryLine, Trainee } from '../types/game';
import { RoomScene } from './RoomScene';
import { SceneStage } from './SceneStage';
import { Host, useTypewriter } from './Host';
import { TitleStageBackdrop } from './SceneArt';
import { interimRankOf } from './InterimRank';

interface StoryScreenProps {
  title: string;
  tag: string;
  bias: Trainee;
  trainees: Trainee[];
  state: GameState;
  line: StoryLine;
  stepIndex: number;
  totalSteps: number;
  isLastLine: boolean;
  finalButtonLabel: string;
  onChoose: (idx: number) => void;
  onNext: () => void;
  onSkipToEnd?: () => void;
  modalPaused?: boolean;
}

const VN_CSS = `
.vn-sp{width:104px;height:104px;border-radius:50%;padding:3px;margin-bottom:-6px;background:linear-gradient(135deg,#fff0b8,var(--ep-a,#e2b556));box-shadow:0 8px 24px rgba(0,0,0,.5);animation:vn-in .35s cubic-bezier(.2,1.2,.4,1) both}
.vn-sp img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:center 20%;display:block;border:2px solid #1b0b32}
.vn-sp.talking{animation:vn-in .35s cubic-bezier(.2,1.2,.4,1) both,vn-bob .5s ease-in-out .35s infinite alternate;box-shadow:0 0 0 3px rgba(255,255,255,.15),0 0 26px var(--ep-a,#e2b556)}
@keyframes vn-in{from{opacity:0;transform:translateY(14px) scale(.85)}to{opacity:1;transform:none}}
@keyframes vn-bob{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.vn-sp,.vn-sp.talking{animation:none}}
`;

export const StoryScreen: React.FC<StoryScreenProps> = ({
  title,
  tag,
  bias,
  trainees,
  state,
  line,
  stepIndex,
  totalSteps,
  isLastLine,
  finalButtonLabel,
  onChoose,
  onNext,
  onSkipToEnd,
  modalPaused = false,
}) => {
  const { tr, numLocale } = useLanguage();
  const [autoPlay, setAutoPlay] = useState(false);
  const [fastSpeed, setFastSpeed] = useState<1 | 2>(1);

  const chemVal =
    state.phase === 'BATTLE'
      ? state.ep2Chem
      : state.phase === 'POSITION'
        ? state.ep3Chem
        : state.phase === 'CONCEPT'
          ? state.ep4Chem
          : state.phase === 'FINAL'
            ? state.ep5Chem
            : null;

  const teamIds =
    state.phase === 'AUDITION'
      ? state.ep1AuditionIds
      : state.phase === 'BATTLE'
        ? state.ep2SupportIds
        : state.phase === 'POSITION'
          ? state.ep3Teams.find((t) => t.isPlayer)?.members
          : state.phase === 'CONCEPT'
            ? state.ep4Teams.find((t) => t.isPlayer)?.members
            : state.phase === 'FINAL'
              ? state.ep5Teams.find((t) => t.isPlayer)?.members
              : [];
  const mates = trainees.filter((t) => t.id !== bias.id && teamIds?.includes(t.id));
  const biasRank = interimRankOf(trainees, bias.id) || trainees.findIndex((t) => t.id === bias.id) + 1;
  const hasChoices = Boolean(line.choices && line.choices.length > 0);
  // Gaya visual novel: bila yang bicara adalah trainee, tampilkan potretnya besar di samping kotak dialog
  const speakerT = trainees.find((t) => t.name === line.speaker);

  const [typed, talking, completeNow] = useTypewriter(line.text, fastSpeed);

  useEffect(() => {
    if (hasChoices || modalPaused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (talking) completeNow();
        else onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasChoices, modalPaused, talking, completeNow, onNext]);

  // Auto-Play pauses cleanly whenever choices appear or a modal overlay is open
  useEffect(() => {
    if (!autoPlay || hasChoices || talking || modalPaused || isLastLine) return;
    const delay = fastSpeed === 2 ? 420 : 1150;
    const id = setTimeout(() => onNext(), delay);
    return () => clearTimeout(id);
  }, [autoPlay, hasChoices, talking, modalPaused, isLastLine, fastSpeed, onNext]);

  const caption = !state.gradesRevealed
    ? tr(
        `${bias.name} · ${bias.cat}-Group (Audisi)`,
        `${bias.name} · ${bias.cat}-Group (Audition)`,
        `${bias.name} · ${bias.cat}-그룹 (오디션)`,
        `${bias.name} · ${bias.cat}-Group (オーディション)`
      )
    : !state.votesRevealed
      ? tr(
          `${bias.name} · Kelas ${bias.grade}`,
          `${bias.name} · Class ${bias.grade}`,
          `${bias.name} · ${bias.grade}클래스`,
          `${bias.name} · ${bias.grade}クラス`
        )
      : tr(
          `${bias.name} · #${biasRank} · Kelas ${bias.grade}`,
          `${bias.name} · #${biasRank} · Class ${bias.grade}`,
          `${bias.name} · #${biasRank} · ${bias.grade}클래스`,
          `${bias.name} · #${biasRank} · ${bias.grade}クラス`
        );

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip px-3 py-3 sm:px-6 sm:py-5">
      <style>{VN_CSS}</style>
      <TitleStageBackdrop />

      {/* Top Slanted Idol-Manager HUD Strip + Playback Controls */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 rounded-xl border-2 border-pink-400/70 bg-[#1B0B32]/90 px-3.5 py-1.5 text-white shadow-lg">
          <span
            className="rounded bg-pink-600 px-2 py-0.5 font-mono-num text-[11px] font-extrabold"
            style={{ background: 'var(--ep-a, #db2777)', color: '#2b0f45' }}
          >
            {tr(`EP ${state.episode}`, `EP ${state.episode}`, `${state.episode}화`, `第${state.episode}話`)}
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-extrabold text-pink-200 sm:text-sm">
              {tag} · {title}
            </div>
          </div>
          <span className="ml-1 font-mono-num text-[11px] font-bold text-purple-200/80">
            {stepIndex + 1}/{totalSteps}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {chemVal !== null && (
            <div className="rounded-xl border-2 border-purple-400/70 bg-[#1B0B32]/90 px-3 py-1.5 font-mono-num text-xs font-extrabold text-pink-200 shadow-lg">
              {tr('Chemistry:', 'Chemistry:', '팀 케미:', 'ケミ:')} <span className="text-white">{chemVal}%</span>
            </div>
          )}
          {state.votesRevealed && (
            <div className="rounded-xl border-2 border-amber-300/70 bg-[#1B0B32]/90 px-3 py-1.5 font-mono-num text-xs font-extrabold text-amber-200 shadow-lg">
              {tr('Vote:', 'Votes:', '득표:', '得票:')} <span className="text-white">{bias.points.toLocaleString(numLocale)}</span>
            </div>
          )}

          {/* Story Controls: Auto-Play, 2x Speed, Skip non-choice */}
          <div className="flex items-center gap-1 rounded-xl border border-white/20 bg-[#1B0B32]/90 p-1 shadow-lg">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-pressed={autoPlay}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-black transition-colors ${
                autoPlay
                  ? 'bg-pink-600 text-white'
                  : 'text-pink-100 hover:bg-white/10'
              }`}
            >
              {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{tr('Auto', 'Auto', '자동', 'オート')}</span>
            </button>
            <button
              type="button"
              onClick={() => setFastSpeed((s) => (s === 1 ? 2 : 1))}
              aria-pressed={fastSpeed === 2}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-black transition-colors ${
                fastSpeed === 2
                  ? 'bg-amber-400 text-[#2b0f45]'
                  : 'text-pink-100 hover:bg-white/10'
              }`}
            >
              <FastForward className="h-3 w-3" />
              <span>2x</span>
            </button>
            {onSkipToEnd && !hasChoices && !isLastLine && (
              <button
                type="button"
                onClick={onSkipToEnd}
                title={tr('Lompati dialog hingga pilihan berikutnya', 'Fast-forward to next decision / stage', '다음 선택지·무대로 건너뛰기', '次の選択肢・ステージへスキップ')}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-black text-amber-200 hover:bg-white/10"
              >
                <SkipForward className="h-3 w-3" />
                <span className="hidden sm:inline">{tr('Skip', 'Skip', '스킵', 'スキップ')}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Ruang diskusi dengan karakter */}
      <main className="relative z-10 mx-auto my-auto w-full max-w-5xl py-3">
        {line.scene ? (
          <SceneStage kind={line.scene} bias={bias} caption={caption} />
        ) : (
          <RoomScene
            bias={bias}
            mates={mates}
            stage={state.phase === 'FINAL' ? state.ep5DebutName : undefined}
            caption={caption}
          />
        )}
      </main>

      {/* Bottom Visual Novel Checkered Dialogue Box */}
      <section className="relative z-20 mx-auto w-full max-w-5xl pt-2">
        <div className="pointer-events-none -mb-2 flex justify-end pr-3">
          {speakerT ? (
            <div key={speakerT.id} className={`vn-sp${talking ? ' talking' : ''}`}>
              <img src={`/portraits/${speakerT.id}.jpg`} alt={speakerT.name} />
            </div>
          ) : (
            <Host speaker={line.speaker} talking={talking} />
          )}
        </div>
        <div className="-mb-3 ml-3 inline-block rounded-lg border-2 border-white bg-gradient-to-r from-[#9c17cb] to-[#762892] px-4 py-1 text-xs font-extrabold tracking-wide text-white shadow-md sm:ml-5 sm:text-sm">
          {line.speaker}
        </div>

        <div
          onClick={() => {
            if (talking) completeNow();
          }}
          style={{ borderColor: 'var(--ep-a, #f472b6)' }}
          className="vn-checkered-panel rounded-2xl border-2 border-pink-400 px-4 pb-4 pt-5 text-white shadow-[0_12px_36px_rgba(12,4,24,0.65)] sm:px-6 sm:pb-5 sm:pt-6"
        >
          <p className="text-sm font-semibold leading-relaxed text-pink-50 sm:text-lg">
            {typed}
          </p>

          {line.isGamble && (
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-amber-400/70 bg-gradient-to-r from-amber-500/20 via-rose-500/15 to-amber-500/20 px-3.5 py-2 text-xs font-extrabold text-amber-200 shadow-inner sm:text-sm">
              <span className="shrink-0 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#2b0f45]">
                {tr('TARUHAN', 'GAMBLE', '승부수', '賭け')}
              </span>
              <span>
                {tr(
                  'Pertaruhan Poin! Pilihan berani bisa MENAMBAH (+6.000) atau MENGURANGI (-4.000) poin biasmu!',
                  'Point Gamble! The bold choice can ADD (+6,000) or DEDUCT (-4,000) your bias’s points!',
                  '포인트 승부수! 과감한 선택은 포인트를 크게 늘리거나(+6,000) 깎을 수 있습니다(-4,000)!',
                  'ポイント賭け！勝負に出るとポイントが大幅増加(+6,000)または減少(-4,000)します！'
                )}
              </span>
            </div>
          )}

          {hasChoices ? (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {line.choices!.map((ch, idx) => {
                const isRiskyChoice = Boolean(ch.isRisky);
                const isGambleSafe = Boolean(line.isGamble && !ch.isRisky);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChoose(idx);
                    }}
                    className={`flex flex-col rounded-xl border-2 px-4 py-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-95 ${
                      isRiskyChoice
                        ? 'border-amber-400 bg-gradient-to-br from-amber-50 to-rose-50 shadow-[0_0_18px_rgba(251,191,36,0.3)]'
                        : isGambleSafe
                          ? 'border-emerald-300/80 bg-emerald-50/95'
                          : 'border-pink-300/75 bg-white/95'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#24103A] sm:text-sm">
                        {ch.label}
                      </span>
                      {isRiskyChoice && (
                        <span className="shrink-0 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-black text-white">
                          ± {tr('TARUHAN', 'RISK', '도박', 'ハイリスク')}
                        </span>
                      )}
                      {isGambleSafe && (
                        <span className="shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                          {tr('AMAN', 'SAFE', '안전', '安全')}
                        </span>
                      )}
                    </div>
                    <span
                      className={`mt-0.5 text-[11px] font-extrabold ${
                        isRiskyChoice
                          ? 'text-rose-700'
                          : isGambleSafe
                            ? 'text-emerald-700'
                            : 'text-pink-600'
                      }`}
                    >
                      {ch.effectHint}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="hidden text-xs font-semibold text-pink-200/75 sm:inline">
                {tr(
                  'Tekan Enter / Space atau klik lanjut',
                  'Press Enter / Space or click Next',
                  'Enter / Space 키를 누르거나 다음을 클릭하세요',
                  'Enter / Spaceキーまたは「次へ」をクリック'
                )}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (talking) completeNow();
                  else onNext();
                }}
                className="game-btn-pink ml-auto inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-6 py-2.5 text-sm font-extrabold sm:w-auto"
              >
                <span>{isLastLine ? finalButtonLabel : tr('Lanjut', 'Next', '다음', '次へ')}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
