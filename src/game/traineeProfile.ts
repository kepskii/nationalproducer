import { Archetype, Grade, Trainee } from '../types/game';

/**
 * Profil tampilan trainee (skill & pengalaman) untuk layar pilih bias.
 * Diturunkan secara deterministik dari kelas, posisi, arketipe, dan ID, jadi selalu sama
 * untuk trainee yang sama. Murni informasi tampilan; tidak memengaruhi perhitungan skor.
 */
export interface TraineeSkills {
  dance: number;
  vocal: number;
  rap: number;
  stage: number;
}

export interface TraineeProfile {
  skills: TraineeSkills;
  /** Lama berlatih sebagai trainee (tahun). */
  years: number;
  /** Rata-rata keempat skill. */
  overall: number;
}

const GRADE_BASE: Record<Grade, number> = { A: 80, B: 70, C: 60, D: 51, F: 43 };

type Delta = Partial<TraineeSkills>;

const ARCH_DELTA: Record<Archetype, Delta> = {
  Ace: { dance: 3, vocal: 3, rap: 2, stage: 5 },
  Leader: { dance: 2, vocal: 2, rap: 2, stage: 3 },
  Perfectionist: { dance: 5, vocal: 4, stage: -2 },
  'Shy Genius': { vocal: 6, stage: -6 },
  'Ice Princess': { rap: 5, vocal: 2, stage: 2 },
  Sunshine: { dance: 2, stage: 6 },
  Quirky: { rap: 3, stage: 5, vocal: -2 },
  Veteran: { stage: 7, vocal: 3, dance: 1 },
  Underdog: { dance: 1, vocal: 1, rap: 1, stage: -2 },
};

/** Hash string → 32-bit tak bertanda (FNV-1a). */
export function hash32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Noise stabil di rentang [-4, +4] untuk satu (id, skill). */
const noise = (id: string, key: string) => (hash32(`${id}:${key}`) % 9) - 4;

export function traineeProfile(t: Pick<Trainee, 'id' | 'age' | 'grade' | 'pos' | 'arch'>): TraineeProfile {
  const base = GRADE_BASE[t.grade] ?? 55;
  const pos = t.pos.toLowerCase();
  const all = pos.includes('all-rounder');
  const focus = {
    dance: pos.includes('dance'),
    vocal: pos.includes('vocal'),
    rap: pos.includes('rap'),
    stage: pos.includes('visual') || all,
  };
  const a = ARCH_DELTA[t.arch] ?? {};

  const build = (key: keyof TraineeSkills): number => {
    let v = base;
    if (all) v += 4;
    else v += focus[key] ? 13 : -7;
    // visual dihitung sebagai daya tarik panggung, jadi tetap menambah stage
    if (key === 'stage' && !all && focus.stage) v += 3;
    v += a[key] ?? 0;
    v += noise(t.id, key);
    return clamp(Math.round(v), 20, 99);
  };

  const skills: TraineeSkills = { dance: build('dance'), vocal: build('vocal'), rap: build('rap'), stage: build('stage') };
  const overall = Math.round((skills.dance + skills.vocal + skills.rap + skills.stage) / 4);

  // Pengalaman: mulai berlatih sekitar usia 14-15; veteran lebih lama, kelas bawah lebih singkat.
  let years = t.age - 14 - (hash32(`${t.id}:yrs`) % 3);
  if (t.arch === 'Veteran') years += 2;
  if (t.arch === 'Underdog') years -= 1;
  if (t.grade === 'F') years -= 1;
  years = clamp(years, 1, 10);

  return { skills, years, overall };
}

/** Kunci skill dalam urutan tampil. */
export const SKILL_ORDER: (keyof TraineeSkills)[] = ['dance', 'vocal', 'rap', 'stage'];
