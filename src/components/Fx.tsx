import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n';
import { countUpValue, makeParticles, reducedMotion, stepParticle } from '../utils/fx';

/** Confetti emas-ungu satu kali semburan. Tidak menghalangi sentuhan. */
export const Confetti: React.FC<{ count?: number; delayMs?: number }> = ({ count = 130, delayMs = 0 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [done, setDone] = useState(() => reducedMotion());

  useEffect(() => {
    if (done) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);

    let raf = 0;
    let particles = makeParticles(count, w, h);
    const start = window.setTimeout(function loop() {
      ctx.clearRect(0, 0, w, h);
      particles = particles.filter((p) => stepParticle(p));
      for (const p of particles) {
        const fade = Math.min(1, (p.maxLife - p.life) / 30);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      if (particles.length > 0) raf = requestAnimationFrame(loop);
      else setDone(true);
    }, delayMs);

    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
    };
  }, [done, count, delayMs]);

  if (done) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 200 }}
    />
  );
};

/** Angka yang menghitung naik/turun dari `from` ke `to`. */
export const CountUp: React.FC<{
  from: number;
  to: number;
  durationMs?: number;
  format?: (n: number) => string;
}> = ({ from, to, durationMs = 1400, format }) => {
  const [v, setV] = useState(() => (reducedMotion() ? to : from));
  useEffect(() => {
    if (reducedMotion()) {
      setV(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / durationMs;
      setV(countUpValue(from, to, t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to, durationMs]);
  return <>{format ? format(v) : v}</>;
};

const CURTAIN_CSS = `
.cu{position:fixed;inset:0;z-index:300;pointer-events:none;overflow:hidden}
.cu-fade{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 40%,#2b0f4d,#12041f 70%);animation:cu-fade .65s ease-out both}
.cu-sweep{position:absolute;top:0;bottom:0;width:38%;left:-45%;background:linear-gradient(100deg,transparent,rgba(255,224,130,.55),transparent);animation:cu-sweep .6s ease-out both}
@keyframes cu-fade{0%{opacity:1}35%{opacity:1}100%{opacity:0}}
@keyframes cu-sweep{from{left:-45%}to{left:115%}}
.cu-card{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:radial-gradient(120% 90% at 50% 40%,#3a1766,#0f0420 75%);animation:cu-card 1.35s ease-in-out both}
.cu-card small{letter-spacing:8px;font-size:12px;color:var(--ep-a,#ffd54a);font-weight:800}
.cu-card b{font-size:44px;font-weight:900;line-height:1;background:linear-gradient(#fff4d1,var(--ep-a,#e0b85c));-webkit-background-clip:text;color:transparent;animation:cu-pop .7s cubic-bezier(.2,1.4,.4,1) both}
.cu-card i{display:block;width:120px;height:2px;margin-top:8px;background:linear-gradient(90deg,transparent,var(--ep-a,#ffd54a),transparent);animation:cu-line 1s ease-out both}
@keyframes cu-card{0%{opacity:0}18%{opacity:1}78%{opacity:1}100%{opacity:0}}
@keyframes cu-pop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
@keyframes cu-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.cu{display:none}}
`;

/** Tirai transisi: memudar dari ungu gelap + kilau emas tiap ganti layar; kartu "EPISODE n" tiap episode baru. */
export const ScreenCurtain: React.FC<{ screenKey: string; episode: number; enabled: boolean; inGame: boolean }> = ({
  screenKey,
  episode,
  enabled,
  inGame,
}) => {
  const { tr } = useLanguage();
  const prevKey = useRef(screenKey);
  const prevEp = useRef(episode);
  const [fx, setFx] = useState<{ n: number; card: number | null } | null>(null);

  useEffect(() => {
    const changed = prevKey.current !== screenKey;
    const epUp = episode > prevEp.current;
    prevKey.current = screenKey;
    prevEp.current = episode;
    if (!changed || !enabled || reducedMotion()) return;
    setFx((cur) => ({ n: (cur?.n ?? 0) + 1, card: epUp && inGame ? episode : null }));
  }, [screenKey, episode, enabled, inGame]);

  useEffect(() => {
    if (!fx) return;
    const id = window.setTimeout(() => setFx(null), fx.card ? 1400 : 700);
    return () => window.clearTimeout(id);
  }, [fx]);

  if (!fx) return null;
  return (
    <div className="cu" key={fx.n} aria-hidden="true">
      <style>{CURTAIN_CSS}</style>
      {fx.card ? (
        <div className="cu-card">
          <small>{tr('EPISODE', 'EPISODE', '에피소드', 'EPISODE')}</small>
          <b>{fx.card}</b>
          <i />
        </div>
      ) : (
        <>
          <div className="cu-fade" />
          <div className="cu-sweep" />
        </>
      )}
    </div>
  );
};
