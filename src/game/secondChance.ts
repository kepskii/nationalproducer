import { Trainee } from '../types/game';

/** 11 peserta gugur dengan poin tertinggi boleh ikut Special Comeback. */
export function rescueCandidates(trainees: Trainee[]): Trainee[] {
  return trainees.filter((t) => t.eliminated).sort((a, b) => b.points - a.points).slice(0, 11);
}

export interface StageScore {
  id: string;
  score: number; // 0-100
}

/** Simulasi penampilan 5 kandidat, diurutkan dari skor tertinggi. */
export function simulateStage(trainees: Trainee[], ids: string[], rng: () => number = Math.random): StageScore[] {
  const gradeBase: Record<string, number> = { A: 72, B: 68, C: 64, D: 60, F: 56 };
  return ids
    .map((id) => {
      const t = trainees.find((x) => x.id === id)!;
      return { id, score: Math.min(100, Math.round(gradeBase[t.grade] + rng() * 30)) };
    })
    .sort((a, b) => b.score - a.score);
}

/** Dua peserta comeback bergabung dengan 22 finalis (total 24). */
export function revive(trainees: Trainee[], ids: string[]): Trainee[] {
  const alive = trainees.filter((t) => !t.eliminated);
  const floor = alive.length ? Math.min(...alive.map((t) => t.points)) : 0;
  const back = trainees
    .filter((t) => ids.includes(t.id))
    .map((t) => ({ ...t, eliminated: false, lastEvent: 'COMEBACK', points: Math.max(t.points, floor) }));
  const rest = trainees.filter((t) => t.eliminated && !ids.includes(t.id));
  return [...[...alive, ...back].sort((a, b) => b.points - a.points), ...rest];
}
