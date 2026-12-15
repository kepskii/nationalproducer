/** Utilitas efek visual. Murni logika agar mudah dites. */

export const reducedMotion = (): boolean => {
  try {
    return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/** Getar ringan di HP (diabaikan bila perangkat tidak mendukung / pengguna kurangi animasi). */
export const haptic = (pattern: number | number[]): void => {
  try {
    if (reducedMotion()) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch {
    /* tidak didukung */
  }
};

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vr: number;
  color: string;
  life: number;
  maxLife: number;
}

export const CONFETTI_COLORS = ['#ffd54a', '#fff0b8', '#e2b556', '#c9a5ff', '#ff8fb8', '#ffffff'];

/** Buat partikel confetti: setengah dari kiri-bawah, setengah dari kanan-bawah, menyembur ke atas. */
export function makeParticles(count: number, w: number, h: number, rand: () => number = Math.random): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const left = i % 2 === 0;
    const angle = (left ? -Math.PI / 2 + 0.55 : -Math.PI / 2 - 0.55) + (rand() - 0.5) * 0.7;
    const speed = Math.max(6, h / 55) * (0.7 + rand() * 0.9);
    out.push({
      x: left ? w * 0.12 : w * 0.88,
      y: h * 0.92,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + rand() * 6,
      rot: rand() * Math.PI * 2,
      vr: (rand() - 0.5) * 0.35,
      color: CONFETTI_COLORS[Math.floor(rand() * CONFETTI_COLORS.length)],
      life: 0,
      maxLife: 110 + Math.floor(rand() * 60),
    });
  }
  return out;
}

/** Satu langkah fisika (satuan: frame ~60fps). Mengembalikan false bila partikel sudah habis. */
export function stepParticle(p: Particle, gravity = 0.32, drag = 0.992): boolean {
  p.vx *= drag;
  p.vy = p.vy * drag + gravity;
  p.x += p.vx;
  p.y += p.vy;
  p.rot += p.vr;
  p.life += 1;
  return p.life < p.maxLife;
}

/** Nilai animasi hitung-naik dengan easing keluar (cubic). t di [0,1]. */
export function countUpValue(from: number, to: number, t: number): number {
  const k = Math.min(1, Math.max(0, t));
  const eased = 1 - Math.pow(1 - k, 3);
  return Math.round(from + (to - from) * eased);
}
