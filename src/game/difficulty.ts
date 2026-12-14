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
  /** berapa kali bias diselamatkan dari eliminasi (Planet Pass) sepanjang musim */
  savePasses: number;
  /** peluang "vote upset" per evaluasi (Ep3–5): bias yang aman tiba-tiba jatuh di bawah garis eliminasi */
  upsetChance: number;
}

export const DIFFICULTIES: DifficultyDef[] = [
  { id: 'NORMAL', title: 'Normal', icon: '🌟', biasMult: 0.55, rivalBonus: 150, indBonus: 60, finalBonus: -330, savePasses: 1, upsetChance: 0, desc: 'Skor minigame cukup besar memengaruhi vote. Biasmu punya peluang debut yang realistis. 1× Planet Pass menyelamatkan bias dari eliminasi.' },
  { id: 'HARD', title: 'Sulit', icon: '🔥', biasMult: 0.5, rivalBonus: 450, indBonus: 170, finalBonus: 0, savePasses: 0, upsetChance: 0.08, desc: 'Skor minigame jauh lebih kecil pengaruhnya. Butuh tiket dan permainan hampir sempurna. Bias bisa tersingkir tanpa penyelamat.' },
  { id: 'NIGHTMARE', title: 'Neraka', icon: '💀', biasMult: 0.42, rivalBonus: 800, indBonus: 320, finalBonus: 350, savePasses: 0, upsetChance: 0.15, desc: 'Hampir mustahil. Sad ending sangat mungkin. Debut di sini adalah legenda.' },
];

export const difficultyOf = (d?: Difficulty | null): DifficultyDef =>
  DIFFICULTIES.find((x) => x.id === d) ?? DIFFICULTIES[0];

/** Pengali bias untuk state musim ini. */
export const biasMult = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).biasMult;

export const rivalBonus = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).rivalBonus;
export const indBonus = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).indBonus;
export const finalBonus = (state: { difficulty?: Difficulty }): number => difficultyOf(state.difficulty).finalBonus;

export const savePassesLeft = (state: { difficulty?: Difficulty; savePassesUsed?: number }): number =>
  Math.max(0, difficultyOf(state.difficulty).savePasses - (state.savePassesUsed ?? 0));
