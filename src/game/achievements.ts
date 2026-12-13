import { GameState, Trainee } from '../types/game';

export type BadgeId =
  | 'center_debut'
  | 'debut_xi'
  | 'miracle_f'
  | 'comeback_king'
  | 'pick_center'
  | 'perfect_stage'
  | 'combo_master'
  | 'arcade_pro'
  | 'debut_hard'
  | 'debut_nightmare'
  | 'ch_no_ticket'
  | 'ch_double_center'
  | 'ch_comeback_hero'
  | 'ch_song_king'
  | 'ch_trio_bias'
  | 'ch_three_regions';

export interface BadgeDef {
  id: BadgeId;
  title: string;
  desc: string;
  icon: string;
}

export interface HallOfFameEntry {
  id: string;
  debutName: string;
  createdAt: string;
  centerId: string;
  centerName: string;
  biasId: string;
  biasName: string;
  biasRank: number;
  totalVotes: number;
  members: { id: string; name: string; grade: string }[];
}

export interface ArcadeHighScore {
  bestScore: number;
  bestAcc: number;
  difficulty: 'NORMAL' | 'HARD' | 'NIGHTMARE';
}

export interface ProducerRecords {
  debutGroups: HallOfFameEntry[];
  unlockedBadges: Partial<Record<BadgeId, { unlockedAt: string }>>;
  arcadeScores: Record<string, ArcadeHighScore>;
  /** tantangan yang dipilih untuk game baru berikutnya */
  activeChallenge?: string;
}

export const RECORDS_STORAGE_KEY = 'npxi_records_v1';

export const BADGE_CATALOG: BadgeDef[] = [
  {
    id: 'center_debut',
    title: 'Center Nasional #1',
    desc: 'Debutkan biasmu di peringkat #1 puncak piramida.',
    icon: '👑',
  },
  {
    id: 'debut_xi',
    title: 'Lineup The Final XI',
    desc: 'Bawa biasmu lolos ke 11 besar grup debut resmi.',
    icon: '🌟',
  },
  {
    id: 'miracle_f',
    title: 'Keajaiban Kelas F',
    desc: 'Debutkan peserta yang mengawali audisi dari Kelas F.',
    icon: '🔥',
  },
  {
    id: 'comeback_king',
    title: 'Kebangkitan Ep 6',
    desc: 'Tamatkan musim setelah melewati Special Comeback Episode 6.',
    icon: '💫',
  },
  {
    id: 'pick_center',
    title: 'Center PICK THE XI',
    desc: 'Rebut posisi Center pada Theme Song Episode 2.',
    icon: '💎',
  },
  {
    id: 'perfect_stage',
    title: 'Panggung Sempurna',
    desc: 'Raih akurasi 95%+ pada salah satu lagu Rhythm.',
    icon: '🎯',
  },
  {
    id: 'combo_master',
    title: 'Mesin Combo 25x',
    desc: 'Cetak 25x combo beruntun tanpa miss di panggung Rhythm.',
    icon: '⚡',
  },
  {
    id: 'arcade_pro',
    title: 'Bintang Panggung Bebas',
    desc: 'Selesaikan lagu Mode Hard di Panggung Bebas dengan akurasi ≥ 85%.',
    icon: '🏆',
  },
  { id: 'debut_hard', title: 'Debut Mode Sulit', desc: 'Debutkan biasmu di kesulitan Sulit atau Neraka.', icon: '🔥' },
  { id: 'debut_nightmare', title: 'Legenda Neraka', desc: 'Debutkan biasmu di kesulitan Neraka.', icon: '💀' },
  { id: 'ch_no_ticket', title: 'Tantangan: Tanpa Tiket', desc: 'Debutkan biasmu tanpa memakai satu tiket vote pun.', icon: '🎟️' },
  { id: 'ch_double_center', title: 'Tantangan: Center Ganda', desc: 'Menang duel center PICK THE XI dan jadi center debut (#1).', icon: '💠' },
  { id: 'ch_comeback_hero', title: 'Tantangan: Pahlawan Kebangkitan', desc: 'Biasmu gugur, kembali lewat Special Comeback, lalu debut.', icon: '🦋' },
  { id: 'ch_song_king', title: 'Tantangan: Raja Lagu', desc: 'Lagu timmu peringkat 1 live voting dan biasmu vote tertinggi di lagunya.', icon: '🎼' },
  { id: 'ch_trio_bias', title: 'Tiga Bias Berbeda', desc: 'Debutkan 3 bias yang berbeda dalam beberapa musim.', icon: '🌈' },
  { id: 'ch_three_regions', title: 'Tiga Wilayah', desc: 'Debutkan bias dari K-Group, J-Group, dan G-Group.', icon: '🌏' },
];

export function createEmptyRecords(): ProducerRecords {
  return {
    debutGroups: [],
    unlockedBadges: {},
    arcadeScores: {},
  };
}

export function loadProducerRecords(): ProducerRecords {
  if (typeof localStorage === 'undefined') return createEmptyRecords();
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return createEmptyRecords();
    const parsed = JSON.parse(raw) as Partial<ProducerRecords>;
    return {
      debutGroups: Array.isArray(parsed.debutGroups) ? parsed.debutGroups : [],
      unlockedBadges:
        parsed.unlockedBadges && typeof parsed.unlockedBadges === 'object'
          ? parsed.unlockedBadges
          : {},
      arcadeScores:
        parsed.arcadeScores && typeof parsed.arcadeScores === 'object'
          ? parsed.arcadeScores
          : {},
      activeChallenge: typeof parsed.activeChallenge === 'string' ? parsed.activeChallenge : undefined,
    };
  } catch {
    return createEmptyRecords();
  }
}

export function saveProducerRecords(records: ProducerRecords) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota errors
  }
}

export function unlockBadges(
  records: ProducerRecords,
  ids: BadgeId[],
  nowIso = new Date().toISOString()
): { next: ProducerRecords; newlyUnlocked: BadgeDef[] } {
  const nextBadges = { ...records.unlockedBadges };
  const newlyUnlocked: BadgeDef[] = [];

  for (const id of ids) {
    if (!nextBadges[id]) {
      nextBadges[id] = { unlockedAt: nowIso };
      const def = BADGE_CATALOG.find((b) => b.id === id);
      if (def) newlyUnlocked.push(def);
    }
  }

  return {
    next: { ...records, unlockedBadges: nextBadges },
    newlyUnlocked,
  };
}

export function recordDebutFinish(
  records: ProducerRecords,
  trainees: Trainee[],
  state: GameState,
  nowIso = new Date().toISOString()
): { next: ProducerRecords; newlyUnlocked: BadgeDef[] } {
  const center = trainees[0];
  const biasIdx = trainees.findIndex((t) => t.id === state.biasId);
  const bias = biasIdx >= 0 ? trainees[biasIdx] : center;
  const biasRank = biasIdx >= 0 ? biasIdx + 1 : 96;
  const top11 = trainees.slice(0, 11);

  const entryId = `${state.ep5DebutName}-${bias.id}-${center?.points ?? 0}`;
  const alreadySaved = records.debutGroups.some((g) => g.id === entryId);

  const nextGroups = alreadySaved
    ? records.debutGroups
    : [
        {
          id: entryId,
          debutName: state.ep5DebutName,
          createdAt: nowIso,
          centerId: center?.id ?? bias.id,
          centerName: center?.name ?? bias.name,
          biasId: bias.id,
          biasName: bias.name,
          biasRank,
          totalVotes: center?.points ?? 0,
          members: top11.map((m) => ({ id: m.id, name: m.name, grade: m.grade })),
        },
        ...records.debutGroups,
      ].slice(0, 30);

  const earned: BadgeId[] = [];
  if (biasRank === 1) earned.push('center_debut');
  if (biasRank <= 11) earned.push('debut_xi');
  if (biasRank <= 11 && (bias.gradeLog?.[0] ?? bias.oldGrade) === 'F') earned.push('miracle_f');
  if (biasRank <= 11 && (state.difficulty === 'HARD' || state.difficulty === 'NIGHTMARE')) earned.push('debut_hard');
  if (biasRank <= 11 && state.difficulty === 'NIGHTMARE') earned.push('debut_nightmare');
  if (state.comebackDone) earned.push('comeback_king');
  if (state.ep2CenterId && state.ep2CenterId === state.biasId) earned.push('pick_center');

  return unlockBadges({ ...records, debutGroups: nextGroups }, earned, nowIso);
}

export function recordArcadeResult(
  records: ProducerRecords,
  trackId: string,
  score: number,
  accuracy: number,
  maxCombo: number,
  difficulty: 'NORMAL' | 'HARD' | 'NIGHTMARE',
  nowIso = new Date().toISOString()
): { next: ProducerRecords; newlyUnlocked: BadgeDef[]; isNewHighScore: boolean } {
  const prev = records.arcadeScores[trackId];
  const accPct = Math.round(accuracy * 100);
  const isNewHighScore = !prev || score > prev.bestScore;

  const updatedScore: ArcadeHighScore = {
    bestScore: Math.max(score, prev?.bestScore ?? 0),
    bestAcc: Math.max(accPct, prev?.bestAcc ?? 0),
    difficulty:
      score >= (prev?.bestScore ?? 0) ? difficulty : prev?.difficulty ?? difficulty,
  };

  const earned: BadgeId[] = [];
  if (accuracy >= 0.95) earned.push('perfect_stage');
  if (maxCombo >= 25) earned.push('combo_master');
  if (difficulty !== 'NORMAL' && accuracy >= 0.85) earned.push('arcade_pro');

  const withScore: ProducerRecords = {
    ...records,
    arcadeScores: { ...records.arcadeScores, [trackId]: updatedScore },
  };

  const res = unlockBadges(withScore, earned, nowIso);
  return { ...res, isNewHighScore };
}
