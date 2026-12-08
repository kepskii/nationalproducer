import React, { useEffect, useState } from 'react';
import { Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { playMusic, stopMusic } from '../utils/bgm';

interface RankRevealProps {
  trainees: Trainee[]; // sudah urut peringkat
  biasId: string | null;
  episode: number;
  onDone: () => void;
}

/** Pengumuman Top 11 ala siaran TV: #11 ke #3, lalu duel untuk #1. */
export const RankReveal: React.FC<RankRevealProps> = ({ trainees, biasId, episode, onDone }) => {
  const [rank, setRank] = useState(Math.min(11, trainees.length));
  const [open, setOpen] = useState(false);
  const duel = rank === 2;
  const shown = duel ? trainees.slice(0, 2) : [trainees[rank - 1]];
  // Urutan duel diacak lewat nama supaya posisi kiri tidak membocorkan pemenang.
  const cards = duel ? [...shown].sort((a, b) => a.name.localeCompare(b.name)) : shown;

  useEffect(() => {
    playMusic('tense');
    return stopMusic;
  }, []);

  // Jeda dramatis: makin dekat #1, makin lama.
  useEffect(() => {
    setOpen(false);
    const timer = setTimeout(() => setOpen(true), duel ? 3500 : rank <= 5 ? 2000 : 1000);
    return () => clearTimeout(timer);
  }, [rank, duel]);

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
      aria-label="Pengumuman peringkat"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/95 px-4 text-center text-white"
    >
      <button type="button" onClick={onDone} className="absolute right-4 top-4 text-sm font-bold text-white/60">
        Lewati
      </button>

      <div>
        <div className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">Episode {episode}</div>
        <div className="font-display text-4xl font-black">{duel ? 'Siapa peringkat 1?' : `Peringkat ${rank}`}</div>
      </div>

      <div className="flex items-start justify-center gap-6">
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
                  {t.points.toLocaleString('id-ID')} pts
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={next}
        disabled={!open}
        className="game-btn-pink rounded-2xl px-8 py-3 font-extrabold disabled:opacity-30"
      >
        {!open ? 'Tunggu...' : duel ? 'Lihat semua peringkat' : 'Lanjut'}
      </button>
    </div>
  );
};
