import React, { useMemo, useState } from 'react';
import { Trainee } from '../types/game';
import { MOVES, MOVE_ICON, Move, randomMove, resolveRound } from '../game/rps';
import { soundEngine } from '../utils/audio';
import type { ThemeBoard } from '../game/engine';

interface Props {
  contenders: Trainee[];
  /** semua peserta + skor individu Theme Song */
  all: Trainee[];
  board: ThemeBoard;
  biasId: string | null;
  onDone: (winnerId: string, loserIds: string[]) => void;
}

const REGION: Record<string, string> = { K: 'KOREA', J: 'JEPANG', G: 'GLOBAL' };

export const RpsDuel: React.FC<Props> = ({ contenders, all, board, biasId, onDone }) => {
  const [step, setStep] = useState<'board' | 'duel'>('board');
  const ids = useMemo(() => contenders.map((c) => c.id), [contenders]);
  const [alive, setAlive] = useState<string[]>(ids);
  const [losers, setLosers] = useState<string[]>([]);
  const [moves, setMoves] = useState<Record<string, Move> | null>(null);
  const [note, setNote] = useState('');
  const byId = (id: string) => contenders.find((c) => c.id === id)!;
  const playerIn = !!biasId && alive.includes(biasId);
  const done = alive.length === 1;

  const play = (mine?: Move) => {
    const m: Record<string, Move> = {};
    alive.forEach((id) => (m[id] = id === biasId && mine ? mine : randomMove()));
    const next = resolveRound(alive, m);
    setMoves(m);
    soundEngine.playFanfare?.();
    if (next.length === alive.length) {
      setNote('SERI! Ulangi ronde.');
    } else {
      const out = alive.filter((id) => !next.includes(id));
      setLosers((l) => [...l, ...out]);
      setNote(next.length === 1 ? `${byId(next[0]).name} jadi CENTER!` : `${out.map((i) => byId(i).name).join(', ')} tersingkir. Lanjut duel!`);
      setAlive(next);
    }
  };

  if (step === 'board') {
    const regions = (['K', 'J', 'G'] as const).map((c) => ({
      c,
      list: all.filter((t) => t.cat === c && board[t.id]).sort((a, b) => board[b.id].total - board[a.id].total).slice(0, 5),
    }));
    return (
      <div style={{ minHeight: '100dvh', background: 'linear-gradient(#1a0b2e,#3b1a6b)', color: '#fff', padding: 16 }}>
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <h2 style={{ fontWeight: 900, textAlign: 'center', margin: '8px 0' }}>SKOR EVALUASI THEME SONG</h2>
          <p style={{ fontSize: 12, opacity: 0.85, textAlign: 'center', margin: '0 0 10px' }}>
            Penilaian individu: penampilan + mentor + voting penonton. Peringkat 1 tiap grup maju ke duel center.
          </p>
          <button type="button" onClick={() => setStep('duel')} style={{ display: 'block', margin: '0 auto 14px', padding: '12px 24px', borderRadius: 999, border: 0, fontWeight: 900, background: '#ffd54a', cursor: 'pointer' }}>
            Lanjut ke Duel Center
          </button>
          {regions.map(({ c, list }) => (
            <div key={c} style={{ background: '#ffffff12', borderRadius: 14, padding: 10, marginBottom: 10 }}>
              <b style={{ color: '#ffd54a', fontSize: 13 }}>{REGION[c]}</b>
              {list.map((t, i) => {
                const b = board[t.id];
                return (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderTop: '1px solid #ffffff18', background: t.id === biasId ? '#ffd54a22' : undefined }}>
                    <b style={{ width: 18 }}>{i + 1}</b>
                    <img src={`/portraits/${t.id}.jpg`} alt="" loading="lazy" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top' }} />
                    <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 700 }}>
                      {t.name}{i === 0 ? ' 👑' : ''}
                      <br />
                      <small style={{ opacity: 0.7 }}>Tampil {b.perf} · Mentor {b.mentor} · Vote {b.vote}</small>
                    </span>
                    <b>{b.total}</b>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'linear-gradient(#1a0b2e,#3b1a6b)', color: '#fff', padding: 16, textAlign: 'center' }}>
      <h2 style={{ fontWeight: 900, margin: '8px 0' }}>BATTLE CENTER THEME SONG</h2>
      <p style={{ fontSize: 13, opacity: 0.85, margin: '0 0 14px' }}>
        Skor tertinggi tiap grup bertarung gunting-batu-kertas. Menang: Center +1.000 poin. Kalah: +500 poin.
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        {contenders.map((c) => {
          const out = !alive.includes(c.id);
          return (
            <div key={c.id} style={{ flex: 1, maxWidth: 120, opacity: out ? 0.4 : 1, border: c.id === biasId ? '2px solid #ffd54a' : '1px solid #ffffff44', borderRadius: 12, padding: 8, background: '#ffffff10' }}>
              <img src={`/portraits/${c.id}.jpg`} alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ fontWeight: 800, fontSize: 13 }}>{c.name}</div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>{REGION[c.cat]}{c.id === biasId ? ' · BIAS' : ''}</div>
              <div style={{ fontSize: 34, minHeight: 44 }}>{moves?.[c.id] ? MOVE_ICON[moves[c.id]] : '❔'}</div>
            </div>
          );
        })}
      </div>
      <p style={{ minHeight: 24, fontWeight: 800, color: '#ffd54a', margin: '14px 0' }}>{note}</p>

      {!done && playerIn && (
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          {MOVES.map((m) => (
            <button key={m} type="button" onClick={() => play(m)} style={{ fontSize: 30, padding: '10px 16px', borderRadius: 14, border: 0, background: '#fff', cursor: 'pointer' }}>
              {MOVE_ICON[m]}<div style={{ fontSize: 11, fontWeight: 800 }}>{m.toUpperCase()}</div>
            </button>
          ))}
        </div>
      )}
      {!done && !playerIn && (
        <button type="button" onClick={() => play()} style={{ padding: '12px 24px', borderRadius: 999, border: 0, fontWeight: 900, background: '#ffd54a', cursor: 'pointer' }}>
          Mulai Ronde
        </button>
      )}
      {done && (
        <button type="button" onClick={() => onDone(alive[0], losers)} style={{ padding: '12px 24px', borderRadius: 999, border: 0, fontWeight: 900, background: '#ffd54a', cursor: 'pointer' }}>
          Lanjut
        </button>
      )}
    </div>
  );
};
