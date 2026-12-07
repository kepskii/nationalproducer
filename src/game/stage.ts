import { GameState, Trainee } from '../types/game';

export interface TraineeStatProfile {
  vocal: number;
  dance: number;
  rap: number;
  charm: number;
  stamina: number;
}

const GRADE_BASE_STAT: Record<string, number> = {
  A: 84,
  B: 74,
  C: 64,
  D: 54,
  F: 44,
};

export function getTraineeStatProfile(trainee: Trainee): TraineeStatProfile {
  const base = GRADE_BASE_STAT[trainee.grade] ?? 62;
  const posLower = trainee.pos.toLowerCase();

  const vocal = Math.min(
    99,
    base +
      (posLower.includes('vocal') ? 11 : 0) +
      (posLower.includes('all-rounder') ? 7 : 0) +
      (trainee.arch === 'Ace' || trainee.arch === 'Veteran' ? 6 : 0)
  );
  const dance = Math.min(
    99,
    base +
      (posLower.includes('dance') ? 11 : 0) +
      (posLower.includes('all-rounder') ? 7 : 0) +
      (trainee.arch === 'Perfectionist' || trainee.arch === 'Ace' ? 6 : 0)
  );
  const rap = Math.min(
    99,
    base -
      4 +
      (posLower.includes('rap') ? 15 : 0) +
      (posLower.includes('all-rounder') ? 6 : 0) +
      (trainee.arch === 'Quirky' || trainee.arch === 'Shy Genius' ? 7 : 0)
  );
  const charm = Math.min(
    99,
    base +
      4 +
      (posLower.includes('visual') ? 11 : 0) +
      (trainee.arch === 'Sunshine' || trainee.arch === 'Ice Princess' ? 7 : 0)
  );
  const stamina = Math.min(
    99,
    Math.max(52, Math.round((vocal + dance) / 2) + (trainee.arch === 'Leader' ? 8 : 2))
  );

  return { vocal, dance, rap, charm, stamina };
}

export function getActiveStagePerformers(
  trainees: Trainee[],
  state: GameState
): Trainee[] {
  const bias = trainees.find((t) => t.id === state.biasId);
  if (!bias) {
    return trainees.slice(0, 5);
  }

  let teammateIds: string[] = [];
  if (state.phase === 'THEME') {
    teammateIds = state.ep1SupportIds;
  } else if (state.phase === 'EP2_BATTLE') {
    teammateIds = state.ep2SupportIds;
  } else if (state.phase === 'EP3_POSITION') {
    const myTeam = state.ep3Teams.find((t) => t.isPlayer);
    teammateIds = myTeam ? myTeam.members : state.ep3SupportIds;
  } else if (state.phase === 'EP4_CONCEPT') {
    const myTeam = state.ep4Teams.find((t) => t.isPlayer);
    teammateIds = myTeam ? myTeam.members : state.ep4SupportIds;
  } else if (state.phase === 'EP5_FINAL') {
    const myTeam = state.ep5Teams.find((t) => t.isPlayer);
    teammateIds = myTeam ? myTeam.members : state.ep5SupportIds;
  } else if (state.supportIds.length > 0) {
    teammateIds = state.supportIds;
  }

  const teammates = teammateIds
    .filter((id) => id !== bias.id)
    .map((id) => trainees.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t));

  // For Ep 1 Audition before teammates are chosen, fill stage backdrop with top peers
  if (teammates.length === 0) {
    const peers = trainees.filter((t) => t.id !== bias.id && !t.eliminated).slice(0, 4);
    return [bias, ...peers].slice(0, 5);
  }

  return [bias, ...teammates].slice(0, 5);
}
