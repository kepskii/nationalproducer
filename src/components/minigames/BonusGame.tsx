import React, { useEffect, useRef, useState } from 'react';
import { Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { GrandStage } from '../GrandStage';
import { Chibi } from '../RoomScene';

export type BonusKind = 'fancam' | 'koreo' | 'stylist';

const INFO: Record<BonusKind, [string, string]> = {
  fancam: ['Fancam Director', 'Geser jarimu: jaga bias tetap di dalam bingkai kamera.'],
  koreo: ['Ikuti Koreografi', 'Tekan arah yang sama dengan panah sebelum waktunya habis.'],
  stylist: ['Stylist Kilat', 'Dandani bias persis seperti permintaan sutradara.'],
};

const CSS = `
.bg{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;background:#1c0828;color:#fff;text-align:center}
.bg button{border:0;border-radius:14px;font-weight:900;cursor:pointer;touch-action:manipulation}
.bg-cta{background:#fff;color:#471c62;padding:12px 28px;font-size:16px}
.bg-stage{position:relative;width:100%;max-width:420px;height:300px;border-radius:18px;overflow:hidden;border:3px solid #fff;touch-action:none;user-select:none}
.bg-opt{padding:10px 14px;background:#ffffff1f;color:#fff;border:2px solid transparent!important}
`;

type Play = { bias: Trainee; long: boolean; onEnd: (ratio: number) => void };

/** Kamera mengikuti bias yang bergerak di panggung. */
const Fancam: React.FC<Play> = ({ bias, long, onEnd }) => {
  const total = long ? 25 : 15;
  const [view, setView] = useState({ idol: 50, cam: 50, left: total, pct: 0 });
  const cam = useRef(50);
  useEffect(() => {
    let raf = 0;
    let start = 0;
    let frames = 0;
    let inside = 0;
    const loop = (now: number) => {
      start = start || now;
      const s = (now - start) / 1000;
      const idol = 50 + Math.sin(s * 1.5) * 24 + Math.sin(s * 3.1) * 12;
      frames++;
      if (Math.abs(idol - cam.current) < 13) inside++;
      setView({ idol, cam: cam.current, left: Math.max(0, Math.ceil(total - s)), pct: Math.round((inside / frames) * 100) });
      if (s >= total) return onEnd(Math.min(1, inside / frames / 0.85));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    cam.current = ((e.clientX - box.left) / box.width) * 100;
  };
  const ok = Math.abs(view.idol - view.cam) < 13;
  return (
    <>
      <b>● REC · {view.left} dtk · Fokus {view.pct}%</b>
      <div className="bg-stage" onPointerDown={move} onPointerMove={move}>
        <GrandStage title="FANCAM" />
        <div style={{ position: 'absolute', bottom: 16, left: `${view.idol}%`, transform: 'translateX(-50%)' }}>
          <Chibi t={bias} size={84} />
        </div>
        <div style={{ position: 'absolute', bottom: 8, left: `${view.cam}%`, transform: 'translateX(-50%)', width: '30%', height: 150, border: `4px solid ${ok ? '#6dffa8' : '#ff5a6e'}`, borderRadius: 10 }} />
      </div>
    </>
  );
};

const DIRS = ['⬆', '⬅', '⬇', '➡'];

const Koreo: React.FC<Play> = ({ bias, long, onEnd }) => {
  const total = long ? 24 : 14;
  const [move, setMove] = useState({ n: 0, dir: 0 });
  const [score, setScore] = useState(0);
  const [pressedDir, setPressedDir] = useState<number | null>(null);
  const answered = useRef(false);
  useEffect(() => {
    if (!move.n) {
      setMove({ n: 1, dir: Math.floor(Math.random() * 4) });
      return;
    }
    answered.current = false;
    const id = setTimeout(() => {
      if (move.n >= total) onEnd(Math.min(1, score / (total * 0.85)));
      else setMove({ n: move.n + 1, dir: Math.floor(Math.random() * 4) });
    }, Math.max(750, 1400 - move.n * 35));
    return () => clearTimeout(id);
  }, [move.n]);
  const tap = (d: number) => {
    setPressedDir(d);
    setTimeout(() => setPressedDir(null), 150);
    if (answered.current) return;
    answered.current = true;
    if (d === move.dir) {
      setScore((s) => s + 1);
      soundEngine.playTone(440 + d * 110, 0.12);
    }
  };
  const lean = [[0, -24], [-34, 0], [0, 12], [34, 0]][move.dir];
  const btn = (d: number) => {
    const isPressed = pressedDir === d;
    return (
      <button
        type="button"
        className="bg-opt"
        aria-label={['Atas', 'Kiri', 'Bawah', 'Kanan'][d]}
        style={{
          fontSize: 28,
          width: 72,
          height: 58,
          backgroundColor: isPressed ? '#ffd54a' : undefined,
          color: isPressed ? '#1c0828' : undefined,
          transform: isPressed ? 'scale(0.88)' : 'scale(1)',
          boxShadow: isPressed ? '0 0 16px #ffd54a' : undefined,
          border: isPressed ? '2px solid #fff' : undefined,
          transition: 'all 0.08s ease',
        }}
        onPointerDown={() => tap(d)}
      >
        {DIRS[d]}
      </button>
    );
  };
  return (
    <>
      <b>Gerakan {move.n}/{total} · Tepat {score}</b>
      <div className="bg-stage" style={{ height: 240 }}>
        <GrandStage title="DANCE BREAK" confetti={false} />
        <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: `translate(calc(-50% + ${lean[0]}px), ${lean[1]}px)`, transition: 'transform .18s' }}>
          <Chibi t={bias} size={92} />
        </div>
        <div key={move.n} aria-live="polite" style={{ position: 'absolute', top: 14, right: 14, fontSize: 52, background: '#fff', color: '#471c62', borderRadius: 16, padding: '0 14px' }}>
          {DIRS[move.dir]}
        </div>
      </div>
      <div>{btn(0)}</div>
      <div style={{ display: 'flex', gap: 8 }}>{btn(1)}{btn(2)}{btn(3)}</div>
    </>
  );
};

const OUTFITS = [['Ungu', '#7b3fb0'], ['Merah', '#d23b4e'], ['Biru', '#2f7ad6'], ['Emas', '#d9a520']];
const HAIRS = [['Hitam', '#1d1a24'], ['Cokelat', '#7a4a2a'], ['Pirang', '#d8b367'], ['Pink', '#d9709f']];
const ITEMS = [['Mahkota', '👑'], ['Pita', '🎀'], ['Bintang', '⭐'], ['Bunga', '🌸']];
const rand = () => Math.floor(Math.random() * 4);

const Stylist: React.FC<Play> = ({ bias, long, onEnd }) => {
  const rounds = long ? 5 : 3;
  const [round, setRound] = useState(0);
  const [want, setWant] = useState(() => [rand(), rand(), rand()]);
  const [pick, setPick] = useState([-1, -1, -1]);
  const [left, setLeft] = useState(12);
  const points = useRef(0);
  const submit = () => {
    points.current += pick.filter((v, i) => v === want[i]).length;
    if (round + 1 >= rounds) return onEnd(points.current / (rounds * 3));
    setRound(round + 1);
    setWant([rand(), rand(), rand()]);
    setPick([-1, -1, -1]);
    setLeft(12);
  };
  useEffect(() => {
    if (left <= 0) return submit();
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, round]);
  const dressed: Trainee = {
    ...bias,
    id: `${bias.id}-style`,
    appearance: {
      ...bias.appearance,
      outfitAccent: pick[0] >= 0 ? OUTFITS[pick[0]][1] : '#cfc8d8',
      hairColor: pick[1] >= 0 ? HAIRS[pick[1]][1] : bias.appearance.hairColor,
    },
  };
  return (
    <>
      <b>Look {round + 1}/{rounds} · {left} dtk</b>
      <div style={{ background: '#fff', color: '#471c62', borderRadius: 12, padding: '8px 14px', fontWeight: 900 }}>
        Gaun {OUTFITS[want[0]][0]} · Rambut {HAIRS[want[1]][0]} · {ITEMS[want[2]][0]}
      </div>
      <div style={{ position: 'relative' }}>
        <Chibi t={dressed} size={110} />
        <div style={{ position: 'absolute', top: -8, left: 36, fontSize: 34 }}>{pick[2] >= 0 ? ITEMS[pick[2]][1] : ''}</div>
      </div>
      {[OUTFITS, HAIRS, ITEMS].map((list, row) => (
        <div key={row} style={{ display: 'flex', gap: 6 }}>
          {list.map(([name, value], i) => (
            <button
              key={name}
              type="button"
              className="bg-opt"
              aria-label={name}
              style={{ width: 62, height: 44, fontSize: 20, background: row < 2 ? value : '#ffffff1f', borderColor: undefined, outline: pick[row] === i ? '3px solid #ffd54a' : 'none' }}
              onClick={() => setPick(pick.map((v, r) => (r === row ? i : v)))}
            >
              {row === 2 ? value : ''}
            </button>
          ))}
        </div>
      ))}
      <button type="button" className="bg-cta" onClick={submit}>Selesai</button>
    </>
  );
};

export const BonusGame: React.FC<{ kind: BonusKind; bias: Trainee; long?: boolean; onFinish: (bonus: number) => void }> = ({ kind, bias, long = false, onFinish }) => {
  const [started, setStarted] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  const bonus = Math.round((ratio ?? 0) * (long ? 900 : 500));
  const Game = { fancam: Fancam, koreo: Koreo, stylist: Stylist }[kind];
  return (
    <div className="bg">
      <style>{CSS}</style>
      <div>
        <div style={{ fontSize: 12, letterSpacing: 3 }}>MISI BONUS</div>
        <h1 style={{ fontSize: 26, fontWeight: 900, margin: '4px 0' }}>{INFO[kind][0]}</h1>
        <p style={{ fontSize: 14, margin: 0 }}>{INFO[kind][1]}</p>
      </div>
      {ratio !== null ? (
        <>
          <Chibi t={bias} size={110} />
          <b style={{ fontSize: 22 }}>Bonus +{bonus}</b>
          <button type="button" className="bg-cta" onClick={() => onFinish(bonus)}>Lanjut</button>
        </>
      ) : started ? (
        <Game bias={bias} long={long} onEnd={setRatio} />
      ) : (
        <>
          <Chibi t={bias} size={110} />
          <button type="button" className="bg-cta" onClick={() => setStarted(true)}>Mulai</button>
          <button type="button" style={{ background: 'none', color: '#fff', opacity: 0.7 }} onClick={() => onFinish(0)}>Lewati</button>
        </>
      )}
    </div>
  );
};
