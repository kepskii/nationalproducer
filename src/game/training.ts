import { GameState } from '../types/game';

export type SkillId = 'vocal' | 'dance' | 'rap';
export const SKILL_IDS: SkillId[] = ['vocal', 'dance', 'rap'];
export const SKILL_MAX = 3;
/** Biaya TP untuk naik ke level 1, 2, 3. */
export const SKILL_COST = [20, 35, 55];
/** Bonus poin evaluasi per level skill (semua skill) dan bonus tambahan untuk skill posisi Ep4. */
export const SKILL_POINTS_PER_LEVEL = 1500;
export const SKILL_POSITION_EXTRA = 3000;
/** Bonus skor "perf" evaluasi class Ep2 per level. */
export const SKILL_PERF_PER_LEVEL = 25;

const POS_TO_SKILL: Record<string, SkillId> = { Vocal: 'vocal', Dance: 'dance', Rap: 'rap' };

/** Poin Latihan (TP) dari satu penampilan rhythm. */
export function trainingGain(score: number, acc: number): number {
  const raw = Math.round(score / 4000) + Math.round(acc * 10);
  return Math.max(5, Math.min(40, raw));
}

export const skillLevel = (state: Pick<GameState, 'skills'>, id: SkillId): number =>
  Math.max(0, Math.min(SKILL_MAX, state.skills?.[id] ?? 0));

export const totalSkillLevels = (state: Pick<GameState, 'skills'>): number =>
  SKILL_IDS.reduce((n, id) => n + skillLevel(state, id), 0);

/** Biaya naik level berikutnya, atau null kalau sudah maksimal. */
export function nextSkillCost(state: Pick<GameState, 'skills'>, id: SkillId): number | null {
  const lv = skillLevel(state, id);
  return lv >= SKILL_MAX ? null : SKILL_COST[lv];
}

export function canAffordAny(state: Pick<GameState, 'skills' | 'trainingPoints'>): boolean {
  const tp = state.trainingPoints ?? 0;
  return SKILL_IDS.some((id) => {
    const c = nextSkillCost(state, id);
    return c !== null && tp >= c;
  });
}

/** Beli satu level skill. Mengembalikan patch state, atau null kalau TP kurang / sudah maksimal. */
export function buySkill(
  state: Pick<GameState, 'skills' | 'trainingPoints'>,
  id: SkillId
): Pick<GameState, 'skills' | 'trainingPoints'> | null {
  const cost = nextSkillCost(state, id);
  const tp = state.trainingPoints ?? 0;
  if (cost === null || tp < cost) return null;
  return {
    trainingPoints: tp - cost,
    skills: { ...(state.skills ?? {}), [id]: skillLevel(state, id) + 1 },
  };
}

/** Bonus poin bias pada evaluasi Ep3–Ep7 dari skill yang dibeli. */
export function skillBonusPoints(
  state: Pick<GameState, 'skills' | 'ep3Pos'>,
  kind: 'BATTLE' | 'POSITION' | 'CONCEPT' | 'FINAL'
): number {
  let pts = totalSkillLevels(state) * SKILL_POINTS_PER_LEVEL;
  if (kind === 'POSITION') {
    const sk = POS_TO_SKILL[state.ep3Pos];
    if (sk) pts += skillLevel(state, sk) * SKILL_POSITION_EXTRA;
  }
  return pts;
}

export const skillPerfBonus = (state: Pick<GameState, 'skills'>): number =>
  totalSkillLevels(state) * SKILL_PERF_PER_LEVEL;
