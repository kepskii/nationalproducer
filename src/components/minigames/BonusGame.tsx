import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n';
import { Trainee } from '../../types/game';
import { soundEngine } from '../../utils/audio';
import { GrandStage } from '../GrandStage';
import { Chibi } from '../RoomScene';

export type BonusKind = 'fancam' | 'koreo' | 'stylist';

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
  const { tr } = useLanguage();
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
  }, [total, onEnd]);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    cam.current = ((e.clientX - box.left) / box.width) * 100;
  };
  const ok = Math.abs(view.idol - view.cam) < 13;
  return (
    <>
      <b>
        {tr(
          `● REC · ${view.left} dtk · Fokus ${view.pct}%`,
          `● REC · ${view.left}s · Focus ${view.pct}%`,
          `● REC · ${view.left}초 · 포커스 ${view.pct}%`
        )}
      </b>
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
  const { tr } = useLanguage();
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
  }, [move.n, total, score, onEnd]);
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
  const dirLabels = [
    tr('Atas', 'Up', '위'),
    tr('Kiri', 'Left', '왼쪽'),
    tr('Bawah', 'Down', '아래'),
    tr('Kanan', 'Right', '오른쪽'),
  ];
  const btn = (d: number) => {
    const isPressed = pressedDir === d;
    return (
      <button
        type="button"
        className="bg-opt"
        aria-label={dirLabels[d]}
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
      <b>
        {tr(
          `Gerakan ${move.n}/${total} · Tepat ${score}`,
          `Move ${move.n}/${total} · Hits ${score}`,
          `동작 ${move.n}/${total} · 성공 ${score}`
        )}
      </b>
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

const OUTFITS: [string, string, string, string][] = [
  ['Ungu', 'Purple', '퍼플', '#7b3fb0'],
  ['Merah', 'Red', '레드', '#d23b4e'],
  ['Biru', 'Blue', '블루', '#2f7ad6'],
  ['Emas', 'Gold', '골드', '#d9a520'],
];
const HAIRS: [string, string, string, string][] = [
  ['Hitam', 'Black', '블랙', '#1d1a24'],
  ['Cokelat', 'Brown', '브라운', '#7a4a2a'],
  ['Pirang', 'Blonde', '금발', '#d8b367'],
  ['Pink', 'Pink', '핑크', '#d9709f'],
];
const ITEMS: [string, string, string, string][] = [
  ['Mahkota', 'Crown', '왕관', '👑'],
  ['Pita', 'Ribbon', '리본', '🎀'],
  ['Bintang', 'Star', '별', '⭐'],
  ['Bunga', 'Flower', '꽃', '🌸'],
];
const rand = () => Math.floor(Math.random() * 4);

const Stylist: React.FC<Play> = ({ bias, long, onEnd }) => {
  const { tr } = useLanguage();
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
  });
  const dressed: Trainee = {
    ...bias,
    id: `${bias.id}-style`,
    appearance: {
      ...bias.appearance,
      outfitAccent: pick[0] >= 0 ? OUTFITS[pick[0]][3] : '#cfc8d8',
      hairColor: pick[1] >= 0 ? HAIRS[pick[1]][3] : bias.appearance.hairColor,
    },
  };
  return (
    <>
      <b>
        {tr(
          `Look ${round + 1}/${rounds} · ${left} dtk`,
          `Look ${round + 1}/${rounds} · ${left}s`,
          `스타일링 ${round + 1}/${rounds} · ${left}초`
        )}
      </b>
      <div style={{ background: '#fff', color: '#471c62', borderRadius: 12, padding: '8px 14px', fontWeight: 900 }}>
        {tr(
          `Gaun ${OUTFITS[want[0]][0]} · Rambut ${HAIRS[want[1]][0]} · ${ITEMS[want[2]][0]}`,
          `${OUTFITS[want[0]][1]} Dress · ${HAIRS[want[1]][1]} Hair · ${ITEMS[want[2]][1]}`,
          `${OUTFITS[want[0]][2]} 의상 · ${HAIRS[want[1]][2]} 헤어 · ${ITEMS[want[2]][2]}`
        )}
      </div>
      <div style={{ position: 'relative' }}>
        <Chibi t={dressed} size={110} />
        <div style={{ position: 'absolute', top: -8, left: 36, fontSize: 34 }}>{pick[2] >= 0 ? ITEMS[pick[2]][3] : ''}</div>
      </div>
      {[OUTFITS, HAIRS, ITEMS].map((list, row) => (
        <div key={row} style={{ display: 'flex', gap: 6 }}>
          {list.map(([idName, enName, koName, value], i) => (
            <button
              key={idName}
              type="button"
              className="bg-opt"
              aria-label={tr(idName, enName, koName)}
              style={{ width: 62, height: 44, fontSize: 20, background: row < 2 ? value : '#ffffff1f', borderColor: undefined, outline: pick[row] === i ? '3px solid #ffd54a' : 'none' }}
              onClick={() => setPick(pick.map((v, r) => (r === row ? i : v)))}
            >
              {row === 2 ? value : ''}
            </button>
          ))}
        </div>
      ))}
      <button type="button" className="bg-cta" onClick={submit}>
        {tr('Selesai', 'Done', '완료')}
      </button>
    </>
  );
};

export const BonusGame: React.FC<{ kind: BonusKind; bias: Trainee; long?: boolean; onFinish: (bonus: number) => void }> = ({ kind, bias, long = false, onFinish }) => {
  const { tr } = useLanguage();
  const [started, setStarted] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  const bonus = Math.round((ratio ?? 0) * (long ? 900 : 500));
  const Game = { fancam: Fancam, koreo: Koreo, stylist: Stylist }[kind];

  const info: Record<BonusKind, [string, string]> = {
    fancam: [
      tr('Fancam Director', 'Fancam Director', '직캠 디렉터'),
      tr(
        'Geser jarimu: jaga bias tetap di dalam bingkai kamera.',
        'Drag to keep your bias centered inside the camera frame.',
        '드래그해서 최애를 카메라 프레임 안에 계속 담아두세요.'
      ),
    ],
    koreo: [
      tr('Ikuti Koreografi', 'Follow the Choreo', '안무 따라잡기'),
      tr(
        'Tekan arah yang sama dengan panah sebelum waktunya habis.',
        'Tap the matching arrow direction before time runs out.',
        '시간이 끝나기 전에 화살표와 같은 방향을 누르세요.'
      ),
    ],
    stylist: [
      tr('Stylist Kilat', 'Flash Stylist', '스피드 스타일리스트'),
      tr(
        'Dandani bias persis seperti permintaan sutradara.',
        'Style your bias to match the director’s exact request.',
        '디렉터의 요청과 똑같이 최애를 스타일링하세요.'
      ),
    ],
  };

  return (
    <div className="bg">
      <style>{CSS}</style>
      <div>
        <div style={{ fontSize: 12, letterSpacing: 3 }}>
          {tr('MISI BONUS', 'BONUS MISSION', '보너스 미션')}
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 900, margin: '4px 0' }}>{info[kind][0]}</h1>
        <p style={{ fontSize: 14, margin: 0 }}>{info[kind][1]}</p>
      </div>
      {ratio !== null ? (
        <>
          <Chibi t={bias} size={110} />
          <b style={{ fontSize: 22 }}>
            {tr(`Bonus +${bonus}`, `Bonus +${bonus}`, `보너스 +${bonus}`)}
          </b>
          <button type="button" className="bg-cta" onClick={() => onFinish(bonus)}>
            {tr('Lanjut', 'Continue', '계속하기')}
          </button>
        </>
      ) : started ? (
        <Game bias={bias} long={long} onEnd={setRatio} />
      ) : (
        <>
          <Chibi t={bias} size={110} />
          <button type="button" className="bg-cta" onClick={() => setStarted(true)}>
            {tr('Mulai', 'Start', '시작')}
          </button>
          <button type="button" style={{ background: 'none', color: '#fff', opacity: 0.7 }} onClick={() => onFinish(0)}>
            {tr('Lewati', 'Skip', '건너뛰기')}
          </button>
        </>
      )}
    </div>
  );
};
