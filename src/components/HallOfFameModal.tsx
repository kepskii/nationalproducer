import React, { useState } from 'react';
import { Award, Crown, Music, X } from 'lucide-react';
import { BADGE_CATALOG, ProducerRecords } from '../game/achievements';
import { FREE_PLAY_TRACKS } from './FreePlayScreen';

interface HallOfFameModalProps {
  open: boolean;
  onClose: () => void;
  records: ProducerRecords;
}

export const HallOfFameModal: React.FC<HallOfFameModalProps> = ({
  open,
  onClose,
  records,
}) => {
  const [tab, setTab] = useState<'BADGES' | 'GROUPS' | 'ARCADE'>('BADGES');

  if (!open) return null;

  const unlockedCount = Object.keys(records.unlockedBadges).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140826]/80 p-2 backdrop-blur-sm sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Hall of Fame dan Lencana Produser"
    >
      <div className="game-panel flex h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-extrabold text-[#24103A] sm:text-2xl">
              Hall of Fame & Lencana
            </h2>
            <p className="truncate text-xs font-semibold text-pink-700">
              {unlockedCount}/{BADGE_CATALOG.length} Lencana · {records.debutGroups.length} Grup Debut
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Hall of Fame"
            className="game-btn-coral inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-pink-100 bg-purple-50/60 px-4 py-2 sm:px-6">
          {(
            [
              ['BADGES', `Lencana (${unlockedCount}/${BADGE_CATALOG.length})`],
              ['GROUPS', `Grup Debut (${records.debutGroups.length})`],
              ['ARCADE', 'Rekor Panggung Bebas'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                tab === id
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-purple-900 hover:bg-pink-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'BADGES' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BADGE_CATALOG.map((b) => {
                const earned = records.unlockedBadges[b.id];
                return (
                  <div
                    key={b.id}
                    className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 transition-opacity ${
                      earned
                        ? 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-pink-50'
                        : 'border-purple-100 bg-purple-50/40 opacity-65'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                        earned ? 'bg-amber-200/80' : 'bg-purple-100 grayscale'
                      }`}
                    >
                      {b.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-extrabold text-[#24103A]">
                          {b.title}
                        </span>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                            earned
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          {earned ? 'Terbuka' : 'Terkunci'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-purple-900/80">{b.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'GROUPS' && (
            <>
              {records.debutGroups.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Crown className="mb-2 h-10 w-10 text-pink-300" />
                  <p className="text-sm font-extrabold text-[#24103A]">
                    Belum Ada Grup Debut Tersimpan
                  </p>
                  <p className="mt-1 max-w-sm text-xs font-medium text-purple-900/75">
                    Selesaikan perjalanan 7 episode hingga Malam Final Debut agar grup lineup pertamamu tercatat di sini.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {records.debutGroups.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-2xl border-2 border-pink-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pink-100 pb-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <Award className="h-4 w-4 text-pink-600" />
                            <h3 className="font-display text-lg font-black text-[#24103A]">
                              {g.debutName}
                            </h3>
                          </div>
                          <p className="text-xs font-bold text-pink-700">
                            Center #1: {g.centerName} · Biasmu: {g.biasName} (#{g.biasRank})
                          </p>
                        </div>
                        <div className="font-mono-num text-right text-xs font-extrabold text-purple-800">
                          {g.totalVotes.toLocaleString('id-ID')} pts
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {g.members.map((m, i) => (
                          <span
                            key={m.id}
                            className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                              i === 0
                                ? 'bg-amber-200 text-[#24103A]'
                                : 'bg-purple-50 text-purple-900'
                            }`}
                          >
                            #{i + 1} {m.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'ARCADE' && (
            <div className="space-y-2.5">
              {FREE_PLAY_TRACKS.map((tr) => {
                const rec = records.arcadeScores[tr.id];
                return (
                  <div
                    key={tr.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border-2 border-purple-100 bg-white px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Music className="h-4 w-4 shrink-0 text-pink-600" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-[#24103A]">
                          {tr.title}
                        </div>
                        <div className="truncate text-[11px] font-semibold text-purple-800/75">
                          {tr.subtitle}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono-num">
                      {rec ? (
                        <>
                          <div className="text-sm font-extrabold text-pink-600">
                            {rec.bestScore.toLocaleString('id-ID')} pts
                          </div>
                          <div className="text-[11px] font-bold text-purple-900">
                            Akurasi {rec.bestAcc}% · {rec.difficulty}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs font-semibold text-purple-400">Belum dimainkan</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
