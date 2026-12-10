import { Trainee } from '../types/game';

/** Semua member yang sudah tereliminasi berhak ikut Special Comeback Episode 6. */
export function rescueCandidates(trainees: Trainee[]): Trainee[] {
  return trainees
    .filter((t) => t.eliminated).sort((a, b) => b.points - a.points);
}

export interface StageScore {
  id: string;
  score: number; // 0-100
  comment: string;
}

function makeMentorComment(t: Trainee, score: number): string {
  if (score >= 92) {
    return `"Penampilan ${t.name} luar biasa! Kontrol ${t.pos.toLowerCase()} dan tatapan panggungnya layak langsung kembali ke babak final."`;
  }
  if (score >= 82) {
    return `"${t.name} menunjukkan perkembangan pesat sejak tereliminasi. Energinya sangat terasa dan penuh percaya diri!"`;
  }
  if (score >= 72) {
    return `"Usaha keras ${t.name} patut diapresiasi. Harmoni tim cukup stabil, hanya perlu sedikit penajaman di klimaks."`;
  }
  return `"${t.name} sudah berjuang maksimal, namun tekanan comeback kali ini membuat napas dan temponya sedikit goyah."`;
}

/** Simulasi penampilan 5 kandidat beserta komentar khusus dari mentor untuk masing-masing peserta. */
export function simulateStage(trainees: Trainee[], ids: string[], rng: () => number = Math.random): StageScore[] {
  const gradeBase: Record<string, number> = { A: 72, B: 68, C: 64, D: 60, F: 56 };
  return ids
    .map((id) => {
      const t = trainees.find((x) => x.id === id)!;
      const score = Math.min(100, Math.round((gradeBase[t.grade] ?? 62) + rng() * 32));
      return { id, score, comment: makeMentorComment(t, score) };
    })
    .sort((a, b) => b.score - a.score);
}

/** Poin dukungan mentor untuk tiap peserta comeback. */
export const MENTOR_BONUS = 2500;

/** Dua peserta comeback bergabung dengan 22 finalis (total 24). */
export function revive(trainees: Trainee[], ids: string[]): Trainee[] {
  const alive = trainees.filter((t) => !t.eliminated);
  const floor = alive.length ? Math.min(...alive.map((t) => t.points)) : 0;
  const back = trainees
    .filter((t) => ids.includes(t.id))
    .map((t) => ({
      ...t,
      eliminated: false,
      eliminatedEp: undefined,
      revived: true,
      lastEvent: 'SPECIAL COMEBACK (+2.500 mentor)',
      bonusPoints: (t.bonusPoints ?? 0) + MENTOR_BONUS,
      points: Math.max(t.points, floor + 150) + MENTOR_BONUS,
    }));
  const rest = trainees.filter((t) => t.eliminated && !ids.includes(t.id));
  return [...[...alive, ...back].sort((a, b) => b.points - a.points), ...rest];
}
