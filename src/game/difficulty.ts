import { Difficulty } from '../types/game';

export interface DifficultyDef {
  id: Difficulty;
  title: string;
  icon: string;
  desc: string;
  /** pengali poin yang didapat bias dari skor minigame */
  biasMult: number;
  /** tambahan skor tim saingan di malam debut */
  rivalBonus: number;
  /** tambahan skor individu saingan di Position Evaluation (rebutan juara kategori) */
  indBonus: number;
  /** tambahan (bisa negatif) skor tim saingan khusus malam debut */
  finalBonus: number;
}

export const DIFFICULTIES: DifficultyDef[] = [
  { id: 'NORMAL', title: 'Normal', icon: '🌟', biasMult: 0.55, rivalBonus: 150, indBonus: 60, finalBonus: -330, desc: 'Skor minigame cukup besar memengaruhi vote. Biasmu punya peluang debut yang realistis.' },
  { id: 'HARD', title: 'Sulit', icon: '🔥', biasMult: 0.45, rivalBonus: 600, indBonus: 220, finalBonus: 0, desc: 'Skor minigame jauh lebih kecil pengaruhnya. Butuh tiket dan permainan hampir sempurna.' },
  { id: 'NIGHTMARE', title: 'Neraka', icon: '💀', biasMult: 0.35, rivalBonus: 1100, indBonus: 420, finalBonus: 500, desc: 'Hampir mustahil. Sad ending sangat mungkin. Debut di sini adalah legenda.' },
];

export const difficultyOf = (d?: Difficulty | null): DifficultyDef =>
  DIFFICULTIES.find((x) => x.id === d) ?? DIFFICULTIES[0];

/** Pengali bias untuk state musim ini. */
export const biasMult = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).biasMult;

export const rivalBonus = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).rivalBonus;
export const indBonus = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).indBonus;
export const finalBonus = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).finalBonus;
