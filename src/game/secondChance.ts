import { Trainee } from '../types/game';

/** 11 peserta gugur dengan poin tertinggi masuk amplop undian mentor. */
export function rescueCandidates(trainees: Trainee[]): Trainee[] {
  return trainees.filter((t) => t.eliminated).sort((a, b) => b.points - a.points).slice(0, 11);
}

/** Pilih 3 nama. Pilihan "Suara Produser" punya peluang dua kali lipat. */
export function drawRescued(pool: Trainee[], boostedId: string | null, rng: () => number = Math.random): string[] {
  const left = [...pool];
  const picked: string[] = [];
  while (picked.length < 3 && left.length) {
    const weights = left.map((t) => (t.id === boostedId ? 2 : 1));
    let roll = rng() * weights.reduce((a, b) => a + b, 0);
    let i = 0;
    while (roll >= weights[i]) roll -= weights[i++];
    picked.push(left.splice(i, 1)[0].id);
  }
  return picked;
}

/** 22 finalis + 3 comeback tampil di Second Chance, lalu disaring lagi menjadi 22. */
export function resolveSecondChance(
  trainees: Trainee[],
  rescued: string[],
  biasId: string | null,
  bonus: number,
  rng: () => number = Math.random
): { trainees: Trainee[]; outIds: string[] } {
  const pool = trainees
    .filter((t) => !t.eliminated || rescued.includes(t.id))
    .map((t) => ({
      ...t,
      eliminated: false,
      lastEvent: rescued.includes(t.id) ? 'COMEBACK' : '',
      points:
        t.points +
        Math.round(rng() * 1500) +
        (rescued.includes(t.id) ? Math.round(rng() * 1800) : 0) +
        (t.id === biasId ? bonus : 0),
    }))
    .sort((a, b) => b.points - a.points);

  // Bias tidak ikut gugur di babak tambahan ini.
  const out = pool.filter((t) => t.id !== biasId).slice(-(pool.length - 22));
  const outIds = pool.length > 22 ? out.map((t) => t.id) : [];
  const alive = pool.filter((t) => !outIds.includes(t.id));
  const gone = pool.filter((t) => outIds.includes(t.id)).map((t) => ({ ...t, eliminated: true }));
  const rest = trainees.filter((t) => t.eliminated && !rescued.includes(t.id));
  return { trainees: [...alive, ...gone, ...rest], outIds };
}
