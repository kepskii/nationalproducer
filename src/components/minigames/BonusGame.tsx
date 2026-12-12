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
.bg .bg-hold{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.bg-cta{background:#fff;color:#471c62;padding:12px 28px;font-size:16px}
.bg-stage{position:relative;width:100%;max-width:420px;height:300px;border-radius:18px;overflow:hidden;border:3px solid #fff;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.bg-opt{padding:10px 14px;background:#ffffff1f;color:#fff;border:2px solid transparent!important}
`;

type Play = { bias: Trainee; performers?: Trainee[]; long: boolean; onEnd: (ratio: number) => void };

const getMates = (bias: Trainee, performers?: Trainee[]) =>
  (performers ?? []).filter((p) => p.id !== bias.id).slice(0, 4);

const MATE_SLOTS: Record<number, number[]> = {
  1: [24],
  2: [22, 78],
  3: [18, 33, 80],
  4: [15, 29, 71, 85],
};

/** Kamera mengikuti bias yang bergerak di panggung bersama rekan segrup. */
const Fancam: React.FC<Play> = ({ bias, performers, long, onEnd }) => {
  const { tr } = useLanguage();
  const mates = getMates(bias, performers);
  const mateSlots = MATE_SLOTS[mates.length] ?? [];
  const total = long ? 25 : 15;
  const [view, setView] = useState({ idol: 50, cam: 50, left: total, pct: 0, tick: 0 });
  const cam = useRef(50);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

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
      setView({ idol, cam: cam.current, left: Math.max(0, Math.ceil(total - s)), pct: Math.round((inside / frames) * 100), tick: s });
      if (s >= total) return onEndRef.current(Math.min(1, inside / frames / 0.85));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [total]);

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
      <div
        className="bg-stage"
        onPointerDown={move}
        onPointerMove={move}
        onContextMenu={(e) => e.preventDefault()}
      >
        <GrandStage title="FANCAM" />
        {mates.map((mate, idx) => (
          <div
            key={mate.id}
            style={{
              position: 'absolute',
              bottom: 34,
              left: `${mateSlots[idx] + Math.sin(view.tick * 2.4 + idx) * 4}%`,
              transform: `translateX(-50%) translateY(${Math.sin(view.tick * 5 + idx) * 3}px)`,
              opacity: 0.9,
              pointerEvents: 'none',
            }}
          >
            <Chibi t={mate} size={58} />
          </div>
        ))}
        <div style={{ position: 'absolute', bottom: 16, left: `${view.idol}%`, transform: 'translateX(-50%)', pointerEvents: 'none' }}>
          <Chibi t={bias} size={84} />
        </div>
        <div style={{ position: 'absolute', bottom: 8, left: `${view.cam}%`, transform: 'translateX(-50%)', width: '30%', height: 150, border: `4px solid ${ok ? '#6dffa8' : '#ff5a6e'}`, borderRadius: 10, pointerEvents: 'none' }} />
      </div>
    </>
  );
};

const TARGET_CENTER = 80;
const PERFECT_MIN = 71;
const PERFECT_MAX = 89;
const GREAT_MIN = 62;
const GREAT_MAX = 97;
const OK_MIN = 48;
const OVER_LIMIT = 107;

type DropJudge = {
  kind: 'PERFECT' | 'GREAT' | 'OK' | 'EARLY' | 'OVER';
  label: string;
  color: string;
};

const DanceDrop: React.FC<Play> = ({ bias, performers, long, onEnd }) => {
  const { tr } = useLanguage();
  const mates = getMates(bias, performers);
  const mateSlots = MATE_SLOTS[mates.length] ?? [];
  const total = long ? 6 : 4;
  const [round, setRound] = useState(1);
  const [charge, setCharge] = useState(0);
  const [holding, setHolding] = useState(false);
  const [judge, setJudge] = useState<DropJudge | null>(null);
  const [hits, setHits] = useState(0);
  const [streak, setStreak] = useState(0);

  const rafRef = useRef(0);
  const holdingRef = useRef(false);
  const lockedRef = useRef(false);
  const chargeRef = useRef(0);
  const pointsRef = useRef(0);
  const roundRef = useRef(1);
  const activePointerIdRef = useRef<number | null>(null);
  const cueRef = useRef({ mid: false, gold: false });
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const stopChargeLoop = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  };

  const resolveDrop = (val: number) => {
    if (lockedRef.current) return;
    lockedRef.current = true;
    holdingRef.current = false;
    activePointerIdRef.current = null;
    setHolding(false);
    stopChargeLoop();

    let gain = 0;
    let res: DropJudge;
    if (val >= PERFECT_MIN && val <= PERFECT_MAX) {
      gain = 1;
      res = { kind: 'PERFECT', label: tr('✨ PERFECT DROP!', '✨ PERFECT DROP!', '✨ 퍼펙트 드롭!', '✨ パーフェクト！'), color: '#ffd54a' };
      setHits((h) => h + 1);
      setStreak((s) => s + 1);
      soundEngine.playTone(587.33, 0.09, 'triangle', 0.16);
      setTimeout(() => soundEngine.playTone(783.99, 0.12, 'triangle', 0.16), 60);
      setTimeout(() => soundEngine.playTone(1046.5, 0.18, 'triangle', 0.18), 120);
    } else if (val >= GREAT_MIN && val <= GREAT_MAX) {
      gain = 0.7;
      res = { kind: 'GREAT', label: tr('🔥 GREAT!', '🔥 GREAT!', '🔥 그레이트!', '🔥 グレート！'), color: '#6dffa8' };
      setHits((h) => h + 1);
      setStreak((s) => s + 1);
      soundEngine.playTone(659.25, 0.12, 'triangle', 0.15);
      setTimeout(() => soundEngine.playTone(880, 0.14, 'triangle', 0.15), 70);
    } else if (val >= OK_MIN && val < OVER_LIMIT) {
      gain = 0.35;
      res = { kind: 'OK', label: tr('👍 LUMAYAN', '👍 GOOD', '👍 좋아요', '👍 まあまあ'), color: '#9be7ff' };
      setStreak(0);
      soundEngine.playTone(523.25, 0.12, 'sine', 0.13);
    } else if (val >= OVER_LIMIT) {
      res = { kind: 'OVER', label: tr('💥 LEWAT BEAT!', '💥 OVERCHARGED!', '💥 타이밍 초과!', '💥 オーバー！'), color: '#ff5a6e' };
      setStreak(0);
      soundEngine.playTone(196, 0.16, 'sawtooth', 0.11);
    } else {
      res = { kind: 'EARLY', label: tr('⚡ TERLALU CEPAT!', '⚡ TOO EARLY!', '⚡ 너무 빨라요!', '⚡ 早すぎ！'), color: '#fda4af' };
      setStreak(0);
      soundEngine.playTone(220, 0.14, 'sawtooth', 0.1);
    }

    pointsRef.current += gain;
    setJudge(res);

    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = setTimeout(() => {
      if (roundRef.current >= total) {
        onEndRef.current(Math.min(1, pointsRef.current / (total * 0.85)));
        return;
      }
      roundRef.current += 1;
      setRound(roundRef.current);
      chargeRef.current = 0;
      setCharge(0);
      setJudge(null);
      cueRef.current = { mid: false, gold: false };
      lockedRef.current = false;
    }, 680);
  };

  const startHold = (pointerId?: number) => {
    if (lockedRef.current || holdingRef.current) return;
    holdingRef.current = true;
    activePointerIdRef.current = pointerId ?? null;
    setHolding(true);
    cueRef.current = { mid: false, gold: false };
    soundEngine.playTone(349.23, 0.08, 'sine', 0.12);

    const speedPerSec = 46 + (roundRef.current - 1) * 7;
    let lastTs = performance.now();
    const tick = (now: number) => {
      if (!holdingRef.current || lockedRef.current) return;
      const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
      lastTs = now;
      const next = chargeRef.current + speedPerSec * dt;
      chargeRef.current = next;
      setCharge(next);

      if (!cueRef.current.mid && next >= 42) {
        cueRef.current.mid = true;
        soundEngine.playTone(440, 0.06, 'sine', 0.1);
      }
      if (!cueRef.current.gold && next >= PERFECT_MIN) {
        cueRef.current.gold = true;
        soundEngine.playTone(659.25, 0.07, 'triangle', 0.12);
      }
      if (next >= OVER_LIMIT) {
        resolveDrop(next);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const releaseHold = (pointerId?: number) => {
    if (!holdingRef.current || lockedRef.current) return;
    if (pointerId !== undefined && activePointerIdRef.current !== null && pointerId !== activePointerIdRef.current) {
      return;
    }
    resolveDrop(chargeRef.current);
  };

  const startHoldRef = useRef(startHold);
  startHoldRef.current = startHold;
  const releaseHoldRef = useRef(releaseHold);
  releaseHoldRef.current = releaseHold;

  useEffect(() => {
    const onPointerRelease = (e: PointerEvent) => releaseHoldRef.current(e.pointerId);
    const onBlur = () => releaseHoldRef.current();
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        e.preventDefault();
        startHoldRef.current();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        releaseHoldRef.current();
      }
    };
    window.addEventListener('pointerup', onPointerRelease);
    window.addEventListener('pointercancel', onPointerRelease);
    window.addEventListener('blur', onBlur);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('pointerup', onPointerRelease);
      window.removeEventListener('pointercancel', onPointerRelease);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      stopChargeLoop();
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const inPerfect = charge >= PERFECT_MIN && charge <= PERFECT_MAX;
  const inWarmup = charge >= GREAT_MIN && charge < PERFECT_MIN;
  const inGreatHigh = charge > PERFECT_MAX && charge <= GREAT_MAX;
  const inDanger = charge > GREAT_MAX;
  const ringColor = inDanger
    ? '#ff5a6e'
    : inPerfect
    ? '#ffd54a'
    : inGreatHigh
    ? '#6dffa8'
    : inWarmup
    ? '#fbbf24'
    : '#e879f9';
  const stageSize = 188;
  const targetPx = (stageSize * TARGET_CENTER) / 100;
  const chargePx = Math.max(28, (stageSize * Math.min(charge, OVER_LIMIT)) / 100);

  const chibiTransform = judge
    ? judge.kind === 'PERFECT' || judge.kind === 'GREAT'
      ? 'translate(-50%, -16px) scale(1.14) rotate(-4deg)'
      : judge.kind === 'OK'
      ? 'translate(-50%, -6px) scale(1.04)'
      : 'translate(-50%, 4px) rotate(8deg)'
    : holding
    ? `translate(-50%, 5px) scale(${inPerfect ? 1.08 : 1.04}, ${inPerfect ? 0.94 : 0.93}) rotate(${Math.sin(charge * 0.25) * 4}deg)`
    : 'translate(-50%, 0)';

  const mateTransform = (idx: number) => {
    const dir = idx % 2 === 0 ? -1 : 1;
    if (judge) {
      return judge.kind === 'PERFECT' || judge.kind === 'GREAT'
        ? `translate(-50%, -12px) scale(1.1) rotate(${dir * 4}deg)`
        : 'translate(-50%, 0)';
    }
    if (holding) {
      return `translate(-50%, 4px) scale(1.04, 0.94) rotate(${Math.sin(charge * 0.25 + idx) * 3.5}deg)`;
    }
    return 'translate(-50%, 0)';
  };

  return (
    <>
      <b>
        {tr(
          `Drop ${round}/${total} · Sukses ${hits}${streak >= 2 ? ` · 🔥 ${streak}x` : ''}`,
          `Drop ${round}/${total} · Hits ${hits}${streak >= 2 ? ` · 🔥 ${streak}x` : ''}`,
          `드롭 ${round}/${total} · 성공 ${hits}${streak >= 2 ? ` · 🔥 ${streak}x` : ''}`,
          `ドロップ ${round}/${total} · 成功 ${hits}${streak >= 2 ? ` · 🔥 ${streak}x` : ''}`
        )}
      </b>

      {/* Indikator status / hasil drop ditempatkan di luar marquee panggung agar tidak menutupi tulisan DANCE DROP */}
      <div
        aria-live="polite"
        style={{
          padding: '6px 16px',
          borderRadius: 999,
          background: inPerfect && holding ? 'rgba(255, 213, 74, 0.2)' : 'rgba(20, 6, 36, 0.9)',
          border: `1.5px solid ${judge ? judge.color : inPerfect ? '#ffd54a' : 'rgba(255,255,255,0.28)'}`,
          color: judge ? judge.color : inPerfect ? '#ffd54a' : '#fff',
          fontSize: 13,
          fontWeight: 900,
          whiteSpace: 'nowrap',
          boxShadow: inPerfect && holding ? '0 0 18px rgba(255, 213, 74, 0.55)' : 'none',
        }}
      >
        {judge
          ? judge.label
          : holding
          ? inPerfect
            ? tr('✨ EMAS! LEPAS SEKARANG!', '✨ GOLD RING! RELEASE NOW!', '✨ 골드! 지금 떼세요!', '✨ ゴールド！今すぐ離して！')
            : tr('⚡ Mengisi energi… tunggu emas', '⚡ Charging drop… wait for gold', '⚡ 에너지 모으는 중… 골드 대기', '⚡ チャージ中…金色まで待機')
          : tr('👇 Tahan tombol & lepas di ring emas', '👇 Hold & release on gold ring', '👇 꾹 눌렀다 골드 링에서 떼세요', '👇 長押しして金色リングで離そう')}
      </div>

      <div
        className="bg-stage bg-hold"
        style={{ height: 274, cursor: 'pointer' }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.preventDefault();
          startHold(e.pointerId);
        }}
      >
        <GrandStage title="DANCE DROP" confetti={judge?.kind === 'PERFECT'} />

        {/* Lingkaran target emas & energi charge di tengah panggung */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '59%',
            width: stageSize,
            height: stageSize,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Batas maksimal (overcharge) */}
          <div
            style={{
              position: 'absolute',
              width: stageSize,
              height: stageSize,
              borderRadius: '50%',
              border: '2px dashed rgba(255,255,255,0.28)',
            }}
          />
          {/* Zona Target Emas */}
          <div
            style={{
              position: 'absolute',
              width: targetPx,
              height: targetPx,
              borderRadius: '50%',
              border: `10px solid ${inPerfect ? '#ffd54a' : 'rgba(255, 213, 74, 0.45)'}`,
              background: inPerfect ? 'rgba(255, 213, 74, 0.22)' : 'transparent',
              boxShadow: inPerfect
                ? '0 0 32px rgba(255, 213, 74, 0.95), inset 0 0 22px rgba(255, 213, 74, 0.4)'
                : '0 0 14px rgba(255, 213, 74, 0.35)',
              transition: 'border-color 0.06s, box-shadow 0.06s, background 0.06s',
            }}
          />
          {/* Lingkaran Charge yang membesar saat ditahan */}
          {charge > 0 && (
            <div
              style={{
                position: 'absolute',
                width: chargePx,
                height: chargePx,
                borderRadius: '50%',
                border: `${inPerfect ? 6 : 4}px solid ${ringColor}`,
                background: inPerfect ? 'rgba(255, 213, 74, 0.24)' : 'rgba(232, 121, 249, 0.12)',
                boxShadow: `0 0 ${inPerfect ? 26 : 16}px ${ringColor}`,
              }}
            />
          )}
        </div>

        {/* Rekan unit di kiri & kanan panggung agar tidak tampil sendirian */}
        {mates.map((mate, idx) => (
          <div
            key={mate.id}
            style={{
              position: 'absolute',
              bottom: 36,
              left: `${mateSlots[idx]}%`,
              transform: mateTransform(idx),
              transition: holding ? 'none' : 'transform 0.18s cubic-bezier(.2,.8,.2,1)',
              pointerEvents: 'none',
            }}
          >
            <Chibi t={mate} size={64} />
          </div>
        ))}

        {/* Chibi Bias di pusat */}
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: '50%',
            transform: chibiTransform,
            transition: holding ? 'none' : 'transform 0.18s cubic-bezier(.2,.8,.2,1)',
            pointerEvents: 'none',
            filter: inPerfect && holding ? 'drop-shadow(0 0 14px rgba(255, 213, 74, 0.95))' : 'none',
          }}
        >
          <Chibi t={bias} size={90} />
        </div>
      </div>

      <button
        type="button"
        className="bg-cta bg-hold"
        style={{
          width: '100%',
          maxWidth: 340,
          padding: '15px 24px',
          fontSize: 16,
          background: holding
            ? inPerfect
              ? 'linear-gradient(135deg, #fff4b8, #ffd54a)'
              : 'linear-gradient(135deg, #f0abfc, #c084fc)'
            : '#fff',
          color: '#2b0f45',
          transform: holding ? 'scale(0.96)' : 'scale(1)',
          boxShadow: holding && inPerfect ? '0 0 24px #ffd54a' : '0 6px 18px rgba(0,0,0,0.35)',
          transition: 'transform 0.1s, box-shadow 0.1s',
        }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.preventDefault();
          startHold(e.pointerId);
        }}
      >
        {holding
          ? inPerfect
            ? tr('✨ LEPAS SEKARANG!', '✨ RELEASE NOW!', '✨ 지금 떼세요!', '✨ 今すぐ離して！')
            : tr('⏳ TAHAN… TUNGGU EMAS', '⏳ HOLD… WAIT FOR GOLD', '⏳ 유지… 골드 대기', '⏳ そのまま…金色まで待機')
          : tr('💃 TAHAN UNTUK DANCE DROP', '💃 HOLD FOR DANCE DROP', '💃 꾹 눌러서 댄스 드롭', '💃 長押しでダンスドロップ')}
      </button>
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

const Stylist: React.FC<Play> = ({ bias, performers, long, onEnd }) => {
  const { tr } = useLanguage();
  const mates = getMates(bias, performers);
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
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10 }}>
        {mates.slice(0, 2).map((m) => (
          <div key={m.id} style={{ opacity: 0.85 }}>
            <Chibi t={m} size={60} />
          </div>
        ))}
        <div style={{ position: 'relative' }}>
          <Chibi t={dressed} size={110} />
          <div style={{ position: 'absolute', top: -8, left: 36, fontSize: 34 }}>{pick[2] >= 0 ? ITEMS[pick[2]][3] : ''}</div>
        </div>
        {mates.slice(2, 4).map((m) => (
          <div key={m.id} style={{ opacity: 0.85 }}>
            <Chibi t={m} size={60} />
          </div>
        ))}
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

const UnitLineup: React.FC<{ bias: Trainee; mates: Trainee[] }> = ({ bias, mates }) => {
  if (mates.length === 0) return <Chibi t={bias} size={110} />;
  const leftMates = mates.slice(0, Math.ceil(mates.length / 2));
  const rightMates = mates.slice(Math.ceil(mates.length / 2));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 8 }}>
        {leftMates.map((m) => (
          <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Chibi t={m} size={68} />
          </div>
        ))}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Chibi t={bias} size={102} />
        </div>
        {rightMates.map((m) => (
          <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Chibi t={m} size={68} />
          </div>
        ))}
      </div>
      <div style={{ fontSize: 12, fontWeight: 800, color: '#f5d0fe', maxWidth: 340 }}>
        {[bias.name, ...mates.map((m) => m.name)].join(' · ')}
      </div>
    </div>
  );
};

export const BonusGame: React.FC<{
  kind: BonusKind;
  bias: Trainee;
  performers?: Trainee[];
  long?: boolean;
  onFinish: (bonus: number) => void;
}> = ({ kind, bias, performers, long = false, onFinish }) => {
  const { tr } = useLanguage();
  const [started, setStarted] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  const mates = getMates(bias, performers);
  const bonus = Math.round((ratio ?? 0) * (long ? 900 : 500));
  const Game = { fancam: Fancam, koreo: DanceDrop, stylist: Stylist }[kind];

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
      tr('Dance Drop', 'Dance Drop', '댄스 드롭', 'ダンスドロップ'),
      tr(
        'Tahan tombol saat energi naik, lalu lepas tepat di lingkaran emas untuk pose killing part!',
        'Hold to build energy, then release right on the gold ring to hit the killing part!',
        '버튼을 꾹 눌러 에너지를 모았다가 골드 링에 딱 맞춰 떼세요!',
        '長押しでエネルギーを溜め、ゴールドリングに重なる瞬間に離してキリングパートを決めよう！'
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
          <UnitLineup bias={bias} mates={mates} />
          <b style={{ fontSize: 22 }}>
            {tr(`Bonus +${bonus}`, `Bonus +${bonus}`, `보너스 +${bonus}`)}
          </b>
          <button type="button" className="bg-cta" onClick={() => onFinish(bonus)}>
            {tr('Lanjut', 'Continue', '계속하기')}
          </button>
        </>
      ) : started ? (
        <Game bias={bias} performers={performers} long={long} onEnd={setRatio} />
      ) : (
        <>
          <UnitLineup bias={bias} mates={mates} />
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
