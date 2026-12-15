import React, { useEffect, useMemo, useState } from 'react';
import { Trainee } from '../types/game';
import { soundEngine } from '../utils/audio';
import { CharacterPortrait } from './CharacterPortrait';
import { playMusic, stopMusic } from '../utils/bgm';
import { Audience, LiveChat, LiveTicker } from './LiveBroadcast';
import { Bench } from './Bench';
import { tickerItems } from '../game/live';
import { useLanguage } from '../i18n';
import { Confetti } from './Fx';
import { haptic } from '../utils/fx';

const SPOT_CSS = `
@keyframes rr-swing{0%,100%{transform:rotate(-18deg)}50%{transform:rotate(18deg)}}
.rr-spot{position:absolute;top:-4%;width:130px;height:90%;pointer-events:none;transform-origin:top center;background:linear-gradient(180deg,rgba(230,200,255,.55),rgba(150,80,200,0));clip-path:polygon(43% 0,57% 0,100% 100%,0 100%);animation:rr-swing 5s ease-in-out infinite}
`;

interface RankRevealProps {
  trainees: Trainee[]; // sudah urut peringkat
  biasId: string | null;
  episode: number;
  onDone: () => void;
}

/** Pengumuman Top 11 ala siaran TV: #11 ke #3, lalu duel untuk #1. */
export const RankReveal: React.FC<RankRevealProps> = ({ trainees, biasId, episode, onDone }) => {
  const { lang, tr, numLocale } = useLanguage();
  const [rank, setRank] = useState(Math.min(11, trainees.length));
  const [open, setOpen] = useState(false);
  const duel = rank === 2;
  const shown = duel ? trainees.slice(0, 2) : [trainees[rank - 1]];
  // Urutan duel diacak lewat nama supaya posisi kiri tidak membocorkan pemenang.
  // Semua peserta yang tampil di evaluasi ini (yang lolos + yang gugur di episode ini).
  const performers = useMemo(() => {
    const all = trainees.filter((t) => !t.eliminated || t.eliminatedEp === episode);
    return all.length >= 11 ? all : trainees.filter((t) => !t.eliminated);
  }, [trainees, episode]);
  const news = useMemo(() => tickerItems(trainees, biasId), [trainees, biasId, lang]);
  // Nama di chat hanya dari peserta di luar Top 11 supaya tidak membocorkan pengumuman.
  const chatNames = useMemo(
    () => performers.slice(11, 25).map((t) => t.name).concat([tr('dia', 'her', '그녀')]),
    [performers, lang]
  );
  const cards = duel ? [...shown].sort((a, b) => a.name.localeCompare(b.name)) : shown;

  useEffect(() => {
    playMusic('tense');
    soundEngine.playCrowdCheer(0.3);
    return stopMusic;
  }, []);

  // Jeda dramatis: makin dekat #1, makin lama dengan drumroll & detak jantung.
  useEffect(() => {
    setOpen(false);
    if (duel) {
      soundEngine.playHeartbeat();
      const hbTimer = setTimeout(() => soundEngine.playHeartbeat(), 1200);
      const drTimer = setTimeout(() => soundEngine.playDrumroll(2.2), 1400);
      const timer = setTimeout(() => {
        setOpen(true);
        soundEngine.playCrowdCheer(0.9);
        soundEngine.playFanfare();
      }, 3600);
      return () => {
        clearTimeout(hbTimer);
        clearTimeout(drTimer);
        clearTimeout(timer);
      };
    } else {
      if (rank <= 5) {
        soundEngine.playDrumroll(1.6);
      } else {
        soundEngine.playHeartbeat(0.18);
      }
      const timer = setTimeout(() => {
        setOpen(true);
        soundEngine.playCrowdCheer(rank <= 5 ? 0.75 : 0.55);
        soundEngine.playFanfare();
      }, rank <= 5 ? 1900 : 1000);
      return () => clearTimeout(timer);
    }
  }, [rank, duel, biasId]);

  // Bias terungkap: getar + confetti (bias di Top 11 atau jadi #1)
  const biasRevealed = open && !duel && shown.some((t) => t?.id === biasId);
  useEffect(() => {
    if (biasRevealed) haptic([50, 40, 50, 40, 100]);
    else if (open && duel && trainees[0]?.id === biasId) haptic([80, 60, 80, 60, 160]);
  }, [biasRevealed, open, duel]);

  const next = () => {
    if (!open) return;
    if (duel) onDone();
    else {
      setOpen(false);
      setRank(rank - 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Pengumuman peringkat', 'Rank reveal', '순위 발표')}
      className="fixed inset-0 z-50 flex overflow-y-auto px-4 text-center text-white"
      style={{ background: '#12041f' }}
    >
      <style>{SPOT_CSS}</style>
      {(biasRevealed || (open && duel && trainees[0]?.id === biasId)) && <Confetti key={`cf-${rank}`} count={rank <= 3 ? 170 : 110} />}
      <i className="rr-spot" style={{ left: '4%' }} />
      <i className="rr-spot" style={{ left: '38%', animationDelay: '-1.6s' }} />
      <i className="rr-spot" style={{ right: '4%', animationDelay: '-3s' }} />
      <button type="button" onClick={onDone} className="fixed right-4 top-4 z-[80] text-sm font-bold text-white/60">
        {tr('Lewati', 'Skip', '건너뛰기')}
      </button>

      <div className="relative z-10 m-auto flex w-full flex-col items-center gap-5 py-6" style={{ paddingBottom: 190 }}>
      <div className="relative">
        <div className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">
          {tr(`Episode ${episode}`, `Episode ${episode}`, `에피소드 ${episode}`)}
        </div>
        <div className="font-display text-4xl font-black">
          {duel
            ? tr('Siapa peringkat 1?', 'Who is #1?', '과연 1위는 누구?')
            : tr(`Peringkat ${rank}`, `Rank #${rank}`, `${rank}위`)}
        </div>
      </div>

      <div className="relative flex items-start justify-center gap-6">
        {cards.map((t) => (
          <div key={t.id} className="flex w-36 flex-col items-center gap-2">
            <div className={open || duel ? '' : 'brightness-0 invert-[0.15]'}>
              <CharacterPortrait trainee={t} size="md" showCrown={open && t.id === biasId} />
            </div>
            <div className="min-h-14">
              <div className="font-display text-lg font-extrabold">{open || duel ? t.name : '? ? ?'}</div>
              {open && (
                <div className="text-sm font-bold text-pink-400">
                  {duel && `#${trainees.indexOf(t) + 1} · `}
                  {t.points.toLocaleString(numLocale)} pts
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="relative w-full">
        <Bench members={performers} tick={rank} open={open} biasId={biasId} />
      </div>
      <button
        type="button"
        onClick={next}
        disabled={!open}
        className="game-btn-pink relative rounded-2xl px-8 py-3 font-extrabold disabled:opacity-30"
      >
        {!open
          ? tr('Tunggu...', 'Wait...', '집계 중...')
          : duel
            ? tr('Lihat semua peringkat', 'View all rankings', '전체 순위 보기')
            : tr('Lanjut', 'Continue', '계속하기')}
      </button>
      </div>
      <LiveChat names={chatNames} every={open ? 1400 : 2600} lines={2} compact />
      <Audience excited={open} count={trainees.filter((t) => !t.eliminated).length} />
      <LiveTicker items={news} />

    </div>
  );
};
