import { Trainee } from '../types/game';

export interface RankedTraineeEntry {
  trainee: Trainee;
  rank: number;
}

export interface PyramidTiers {
  peak: RankedTraineeEntry | null;
  row2: RankedTraineeEntry[]; // Ranks 2-5
  row3: RankedTraineeEntry[]; // Ranks 6-11
}

export function buildPyramidTiers(trainees: Trainee[]): PyramidTiers {
  const top11 = trainees
    .slice(0, 11)
    .map((trainee, idx) => ({ trainee, rank: idx + 1 }));

  return {
    peak: top11[0] ?? null,
    row2: top11.slice(1, 5),
    row3: top11.slice(5, 11),
  };
}

export function buildSparklineCoordinates(
  trainee: Trainee,
  currentRank: number,
  episode: number
): string {
  const prev = trainee.prevRank && trainee.prevRank > 0 ? trainee.prevRank : currentRank;
  const seed = trainee.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const startRank = Math.max(1, Math.min(96, prev + ((seed % 7) - 3)));
  const midRank = Math.max(
    1,
    Math.min(96, Math.round((startRank + prev) / 2) + ((seed % 5) - 2))
  );

  const rawRanks =
    episode <= 1
      ? [startRank, Math.round((startRank + currentRank) / 2), currentRank]
      : [startRank, midRank, prev, currentRank];

  const width = 58;
  const height = 18;
  const stepX = width / Math.max(1, rawRanks.length - 1);

  return rawRanks
    .map((r, i) => {
      const x = Math.round(i * stepX);
      const norm = Math.max(0, Math.min(1, (r - 1) / 95));
      const y = Math.round(2 + norm * (height - 4));
      return `${x},${y}`;
    })
    .join(' ');
}
