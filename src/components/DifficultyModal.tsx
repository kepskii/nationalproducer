import React from 'react';
import { X } from 'lucide-react';
import { DIFFICULTIES } from '../game/difficulty';
import { Difficulty } from '../types/game';

interface DifficultyModalProps {
  onSelect: (d: Difficulty) => void;
  onClose: () => void;
}

export const DifficultyModal: React.FC<DifficultyModalProps> = ({ onSelect, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-[#140826]/85 p-3 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-label="Pilih Kesulitan"
  >
    <div className="game-panel flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-extrabold text-[#24103A]">Pilih Kesulitan</h2>
          <p className="text-xs font-semibold text-pink-700">Makin sulit, makin besar peluang sad ending.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup" className="game-btn-coral inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {DIFFICULTIES.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onSelect(d.id)}
            className="flex w-full items-center gap-3 rounded-xl border-2 border-pink-100 bg-white p-3 text-left hover:border-amber-400 hover:bg-amber-50"
          >
            <span className="text-3xl">{d.icon}</span>
            <span className="min-w-0 flex-1">
              <b className="block text-sm text-[#24103A]">{d.title}</b>
              <span className="block text-xs text-slate-600">{d.desc}</span>
            </span>
            <span className="shrink-0 text-xs font-black text-pink-700">Mulai</span>
          </button>
        ))}
      </div>
    </div>
  </div>
);
