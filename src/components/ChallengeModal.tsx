import React from 'react';
import { X } from 'lucide-react';
import { ProducerRecords } from '../game/achievements';
import { CAREER_CHALLENGES, RUN_CHALLENGES, careerProgress } from '../game/challenges';

interface ChallengeModalProps {
  records: ProducerRecords;
  onSelect: (id: string | null) => void;
  onClose: () => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({ records, onSelect, onClose }) => {
  const prog = careerProgress(records);
  const done = (badge: string) => !!records.unlockedBadges[badge as keyof typeof records.unlockedBadges];
  const careerInfo: Record<string, string> = {
    trio_bias: `${Math.min(prog.biases.length, 3)}/3 bias`,
    three_regions: `${prog.regions.length}/3 wilayah (${prog.regions.join(' ') || '-'})`,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140826]/85 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Mode Tantangan"
    >
      <div className="game-panel flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-extrabold text-[#24103A]">Mode Tantangan</h2>
            <p className="text-xs font-semibold text-pink-700">Pilih 1 tantangan untuk game baru berikutnya.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="game-btn-coral inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {RUN_CHALLENGES.map((c) => {
            const active = records.activeChallenge === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelect(active ? null : c.id)}
                className={`flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left ${active ? 'border-amber-400 bg-amber-50' : 'border-pink-100 bg-white'}`}
              >
                <span className="text-3xl">{c.icon}</span>
                <span className="min-w-0 flex-1">
                  <b className="block text-sm text-[#24103A]">{c.title} {done(c.badge) && '✅'}</b>
                  <span className="block text-xs text-slate-600">{c.desc}</span>
                </span>
                <span className="shrink-0 text-xs font-black text-pink-700">{active ? 'AKTIF' : 'Pilih'}</span>
              </button>
            );
          })}
          <p className="pt-2 text-[11px] font-extrabold uppercase tracking-widest text-purple-700">Target Karier (otomatis)</p>
          {CAREER_CHALLENGES.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-xl border-2 border-purple-100 bg-purple-50/60 p-3">
              <span className="text-3xl">{c.icon}</span>
              <span className="min-w-0 flex-1">
                <b className="block text-sm text-[#24103A]">{c.title} {done(c.badge) && '✅'}</b>
                <span className="block text-xs text-slate-600">{c.desc}</span>
              </span>
              <span className="shrink-0 text-xs font-bold text-purple-700">{careerInfo[c.id]}</span>
            </div>
          ))}
          <button type="button" onClick={() => onSelect(null)} className="w-full pt-2 text-center text-xs font-bold text-slate-500 underline">
            Main tanpa tantangan
          </button>
        </div>
      </div>
    </div>
  );
};
