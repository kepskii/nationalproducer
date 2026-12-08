import React, { useEffect, useRef, useState } from 'react';

export type BonusKind = 'memory' | 'lightstick' | 'center';

const INFO: Record<BonusKind, [string, string]> = {
  memory: ['Cocokkan Photocard', 'Temukan 6 pasang kartu sebelum waktu habis.'],
  lightstick: ['Tangkap Lightstick', 'Tap lightstick pink. Hindari yang abu-abu.'],
  center: ['Posisi Center', 'Hentikan penanda tepat di tengah, 5 kali.'],
};

const CSS = `
.bg{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;background:linear-gradient(180deg,#2a0b3f,#4e205e);color:#fff;text-align:center}
.bg button{border:0;border-radius:12px;font-weight:900;cursor:pointer;touch-action:manipulation}
.bg-cta{background:#9127b7;color:#fff;padding:12px 28px;font-size:16px}
.bg-grid{display:grid;gap:8px;width:100%;max-width:340px}
.bg-card{aspect-ratio:1;font-size:30px;background:#f2dafb;color:#57196c}
.bg-bar{position:relative;width:100%;max-width:340px;height:36px;border-radius:99px;background:#fff;overflow:hidden}
`;

const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

/** Memanggil onEnd(0..1) saat selesai. */
const Memory: React.FC<{ onEnd: (r: number) => void }> = ({ onEnd }) => {
  const [cards] = useState(() => shuffle(['🎤', '👑', '💖', '⭐', '🎀', '🎧'].flatMap((c) => [c, c])));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [left, setLeft] = useState(35);
  useEffect(() => {
    if (found.length === 6 || left <= 0) return onEnd(found.length / 6);
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, found.length]);
  useEffect(() => {
    if (open.length < 2) return;
    const id = setTimeout(() => {
      if (cards[open[0]] === cards[open[1]]) setFound((f) => [...f, cards[open[0]]]);
      setOpen([]);
    }, 550);
    return () => clearTimeout(id);
  }, [open]);
  return (
    <>
      <b>Sisa {left} detik</b>
      <div className="bg-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {cards.map((c, i) => {
          const shown = open.includes(i) || found.includes(c);
          return (
            <button key={i} type="button" className="bg-card" aria-label={`Kartu ${i + 1}`} onClick={() => !shown && open.length < 2 && setOpen([...open, i])}>
              {shown ? c : '?'}
            </button>
          );
        })}
      </div>
    </>
  );
};

const Lightstick: React.FC<{ onEnd: (r: number) => void }> = ({ onEnd }) => {
  const [tick, setTick] = useState(0);
  const [score, setScore] = useState(0);
  const [spot, setSpot] = useState({ i: 4, good: true, hit: false });
  useEffect(() => {
    if (tick >= 20) return onEnd(Math.min(1, score / 12));
    const id = setTimeout(() => {
      setTick(tick + 1);
      setSpot({ i: Math.floor(Math.random() * 9), good: Math.random() > 0.28, hit: false });
    }, 850);
    return () => clearTimeout(id);
  }, [tick]);
  return (
    <>
      <b>Skor {score} · Sisa {20 - tick}</b>
      <div className="bg-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        {Array.from({ length: 9 }, (_, i) => {
          const on = i === spot.i && !spot.hit;
          return (
            <button
              key={i}
              type="button"
              className="bg-card"
              aria-label={`Kotak ${i + 1}`}
              style={{ background: on ? (spot.good ? '#9127b7' : '#8b8794') : 'rgba(255,255,255,.12)' }}
              onClick={() => {
                if (!on) return;
                setScore((s) => Math.max(0, s + (spot.good ? 1 : -2)));
                setSpot({ ...spot, hit: true });
              }}
            >
              {on ? '🪄' : ''}
            </button>
          );
        })}
      </div>
    </>
  );
};

const Center: React.FC<{ onEnd: (r: number) => void }> = ({ onEnd }) => {
  const [results, setResults] = useState<number[]>([]);
  const marker = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  useEffect(() => {
    let raf = 0;
    const loop = (now: number) => {
      pos.current = (Math.sin(now / (320 - results.length * 30)) + 1) / 2;
      if (marker.current) marker.current.style.left = `${pos.current * 96}%`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [results.length]);
  const stop = () => {
    const next = [...results, Math.max(0, 1 - Math.abs(pos.current - 0.5) * 3)];
    setResults(next);
    if (next.length === 5) onEnd(next.reduce((a, b) => a + b, 0) / 5);
  };
  return (
    <>
      <b>Percobaan {Math.min(5, results.length + 1)}/5</b>
      <div className="bg-bar">
        <div style={{ position: 'absolute', left: '38%', width: '24%', height: '100%', background: '#ffd54a' }} />
        <div ref={marker} style={{ position: 'absolute', width: '4%', height: '100%', background: '#57196c' }} />
      </div>
      <button type="button" className="bg-cta" onClick={stop}>STOP</button>
    </>
  );
};

export const BonusGame: React.FC<{ kind: BonusKind; onFinish: (bonus: number) => void }> = ({ kind, onFinish }) => {
  const [started, setStarted] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  const bonus = Math.round((ratio ?? 0) * 500);
  const Game = { memory: Memory, lightstick: Lightstick, center: Center }[kind];
  return (
    <div className="bg">
      <style>{CSS}</style>
      <div>
        <div style={{ fontSize: 12, letterSpacing: 3 }}>MISI BONUS</div>
        <h1 style={{ fontSize: 26, fontWeight: 900, margin: '4px 0' }}>{INFO[kind][0]}</h1>
        <p style={{ fontSize: 14 }}>{INFO[kind][1]}</p>
      </div>
      {ratio !== null ? (
        <>
          <b style={{ fontSize: 22 }}>Bonus +{bonus}</b>
          <button type="button" className="bg-cta" onClick={() => onFinish(bonus)}>Lanjut</button>
        </>
      ) : started ? (
        <Game onEnd={setRatio} />
      ) : (
        <>
          <button type="button" className="bg-cta" onClick={() => setStarted(true)}>Mulai</button>
          <button type="button" style={{ background: 'none', color: '#fff', opacity: 0.7 }} onClick={() => onFinish(0)}>Lewati</button>
        </>
      )}
    </div>
  );
};
