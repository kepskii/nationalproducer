import React, { useMemo, useState } from 'react';
import { useLanguage } from '../i18n';
import { localizeRpsMove } from '../i18n/gameData';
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

export const RpsDuel: React.FC<Props> = ({ contenders, all, board, biasId, onDone }) => {
  const { lang, tr } = useLanguage();
  const [step, setStep] = useState<'board' | 'duel'>('board');
  const ids = useMemo(() => contenders.map((c) => c.id), [contenders]);
  const [alive, setAlive] = useState<string[]>(ids);
  const [losers, setLosers] = useState<string[]>([]);
  const [moves, setMoves] = useState<Record<string, Move> | null>(null);
  const [noteState, setNoteState] = useState<{ type: 'tie' | 'win' | 'elim'; names: string } | null>(null);
  const byId = (id: string) => contenders.find((c) => c.id === id)!;
  const playerIn = !!biasId && alive.includes(biasId);
  const done = alive.length === 1;

  const regionLabel: Record<string, string> = {
    K: tr('KOREA', 'KOREA', '한국 (K-그룹)'),
    J: tr('JEPANG', 'JAPAN', '일본 (J-그룹)'),
    G: tr('GLOBAL', 'GLOBAL', '글로벌 (G-그룹)'),
  };

  const play = (mine?: Move) => {
    const m: Record<string, Move> = {};
    alive.forEach((id) => (m[id] = id === biasId && mine ? mine : randomMove()));
    const next = resolveRound(alive, m);
    setMoves(m);
    soundEngine.playFanfare?.();
    if (next.length === alive.length) {
      setNoteState({ type: 'tie', names: '' });
    } else {
      const out = alive.filter((id) => !next.includes(id));
      setLosers((l) => [...l, ...out]);
      if (next.length === 1) {
        setNoteState({ type: 'win', names: byId(next[0]).name });
      } else {
        setNoteState({ type: 'elim', names: out.map((i) => byId(i).name).join(', ') });
      }
      setAlive(next);
    }
  };

  const note = !noteState
    ? ''
    : noteState.type === 'tie'
      ? tr('SERI! Ulangi ronde.', 'TIE! Replay the round.', '무승부! 다시 대결하세요.')
      : noteState.type === 'win'
        ? tr(`${noteState.names} jadi CENTER!`, `${noteState.names} becomes CENTER!`, `${noteState.names} 센터 확정!`)
        : tr(
            `${noteState.names} tersingkir. Lanjut duel!`,
            `${noteState.names} eliminated. Keep dueling!`,
            `${noteState.names} 탈락. 결승 대결을 이어가세요!`
          );

  if (step === 'board') {
    const regions = (['K', 'J', 'G'] as const).map((c) => ({
      c,
      list: all.filter((t) => t.cat === c && board[t.id]).sort((a, b) => board[b.id].total - board[a.id].total).slice(0, 5),
    }));
    return (
      <div style={{ minHeight: '100dvh', background: 'linear-gradient(#1a0b2e,#3b1a6b)', color: '#fff', padding: 16 }}>
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <h2 style={{ fontWeight: 900, textAlign: 'center', margin: '8px 0' }}>
            {tr('SKOR EVALUASI THEME SONG', 'THEME SONG EVALUATION SCORES', '테마송 평가 개인 순위')}
          </h2>
          <p style={{ fontSize: 12, opacity: 0.85, textAlign: 'center', margin: '0 0 10px' }}>
            {tr(
              'Penilaian individu: penampilan + mentor + voting penonton. Peringkat 1 tiap grup maju ke duel center.',
              'Individual score: performance + mentor + audience votes. #1 from each group advances to the Center Duel.',
              '개인 평가: 무대 점수 + 멘토 점수 + 관객 투표. 각 그룹 1위가 센터 결정전에 진출합니다.'
            )}
          </p>
          <button type="button" onClick={() => setStep('duel')} style={{ display: 'block', margin: '0 auto 14px', padding: '12px 24px', borderRadius: 999, border: 0, fontWeight: 900, background: '#ffd54a', cursor: 'pointer' }}>
            {tr('Lanjut ke Duel Center', 'Proceed to Center Duel', '센터 결정전으로 이동')}
          </button>
          {regions.map(({ c, list }) => (
            <div key={c} style={{ background: '#ffffff12', borderRadius: 14, padding: 10, marginBottom: 10 }}>
              <b style={{ color: '#ffd54a', fontSize: 13 }}>{regionLabel[c]}</b>
              {list.map((t, i) => {
                const b = board[t.id];
                return (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderTop: '1px solid #ffffff18', background: t.id === biasId ? '#ffd54a22' : undefined }}>
                    <b style={{ width: 18 }}>{i + 1}</b>
                    <img src={`/portraits/${t.id}.jpg`} alt="" loading="lazy" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top' }} />
                    <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 700 }}>
                      {t.name}{i === 0 ? ' 👑' : ''}
                      <br />
                      <small style={{ opacity: 0.7 }}>
                        {tr(
                          `Tampil ${b.perf} · Mentor ${b.mentor} · Vote ${b.vote}`,
                          `Stage ${b.perf} · Mentor ${b.mentor} · Vote ${b.vote}`,
                          `무대 ${b.perf} · 멘토 ${b.mentor} · 투표 ${b.vote}`
                        )}
                      </small>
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
      <h2 style={{ fontWeight: 900, margin: '8px 0' }}>
        {tr('BATTLE CENTER THEME SONG', 'THEME SONG CENTER BATTLE', '테마송 센터 결정전')}
      </h2>
      <p style={{ fontSize: 13, opacity: 0.85, margin: '0 0 14px' }}>
        {tr(
          'Skor tertinggi tiap grup bertarung gunting-batu-kertas. Menang: Center +1.000 poin. Kalah: +500 poin.',
          'Top scorers from each group duel in Rock-Paper-Scissors. Winner: Center +1,000 pts. Finalists: +500 pts.',
          '각 그룹 1위가 가위바위보로 대결합니다. 승자: 센터 +1,000점, 패자: +500점.'
        )}
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        {contenders.map((c) => {
          const out = !alive.includes(c.id);
          return (
            <div key={c.id} style={{ flex: 1, maxWidth: 120, opacity: out ? 0.4 : 1, border: c.id === biasId ? '2px solid #ffd54a' : '1px solid #ffffff44', borderRadius: 12, padding: 8, background: '#ffffff10' }}>
              <img src={`/portraits/${c.id}.jpg`} alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ fontWeight: 800, fontSize: 13 }}>{c.name}</div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>
                {regionLabel[c.cat]}
                {c.id === biasId ? tr(' · BIAS', ' · BIAS', ' · 내 최애') : ''}
              </div>
              <div style={{ fontSize: 34, minHeight: 44 }}>{moves?.[c.id] ? MOVE_ICON[moves[c.id]] : '❔'}</div>
            </div>
          );
        })}
      </div>
      <p style={{ minHeight: 24, fontWeight: 800, color: '#ffd54a', margin: '14px 0' }}>{note}</p>

      {!done && playerIn && (
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          {MOVES.map((m) => (
            <button key={m} type="button" onClick={() => play(m)} style={{ fontSize: 30, padding: '10px 16px', borderRadius: 14, border: 0, background: '#fff', cursor: 'pointer', color: '#24103A' }}>
              {MOVE_ICON[m]}<div style={{ fontSize: 11, fontWeight: 800 }}>{localizeRpsMove(m, lang).toUpperCase()}</div>
            </button>
          ))}
        </div>
      )}
      {!done && !playerIn && (
        <button type="button" onClick={() => play()} style={{ padding: '12px 24px', borderRadius: 999, border: 0, fontWeight: 900, background: '#ffd54a', cursor: 'pointer', color: '#24103A' }}>
          {tr('Mulai Ronde', 'Start Round', '라운드 시작', 'ラウンド開始')}
        </button>
      )}
      {done && (
        <button type="button" onClick={() => onDone(alive[0], losers)} style={{ padding: '12px 24px', borderRadius: 999, border: 0, fontWeight: 900, background: '#ffd54a', cursor: 'pointer', color: '#24103A' }}>
          {tr('Lanjut', 'Continue', '계속하기', '続ける')}
        </button>
      )}
    </div>
  );
};
