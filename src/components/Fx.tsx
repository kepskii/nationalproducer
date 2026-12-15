import React, { useEffect, useRef, useState } from 'react';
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
