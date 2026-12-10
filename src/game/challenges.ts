import { GameState, Trainee } from '../types/game';
import { BadgeDef, BadgeId, BADGE_CATALOG, ProducerRecords, unlockBadges } from './achievements';

export type RunChallengeId = 'no_ticket' | 'double_center' | 'comeback_hero' | 'song_king';

export interface ChallengeDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  badge: BadgeId;
}

export const RUN_CHALLENGES: ChallengeDef[] = [
  { id: 'no_ticket', title: 'Tanpa Tiket', icon: '🎟️', badge: 'ch_no_ticket', desc: 'Debutkan biasmu tanpa memakai satu tiket vote pun.' },
  { id: 'double_center', title: 'Center Ganda', icon: '💠', badge: 'ch_double_center', desc: 'Menang duel center PICK THE XI, lalu jadi center debut (#1).' },
  { id: 'comeback_hero', title: 'Pahlawan Kebangkitan', icon: '🦋', badge: 'ch_comeback_hero', desc: 'Biasmu harus gugur dulu, kembali lewat Special Comeback, lalu debut.' },
  { id: 'song_king', title: 'Raja Lagu', icon: '🎼', badge: 'ch_song_king', desc: 'Lagu timmu peringkat 1 live voting dan biasmu vote tertinggi di lagunya.' },
];

export const CAREER_CHALLENGES: ChallengeDef[] = [
  { id: 'trio_bias', title: 'Tiga Bias Berbeda', icon: '🌈', badge: 'ch_trio_bias', desc: 'Debutkan 3 bias yang berbeda.' },
  { id: 'three_regions', title: 'Tiga Wilayah', icon: '🌏', badge: 'ch_three_regions', desc: 'Debutkan bias dari K-Group, J-Group, dan G-Group.' },
];

export const challengeById = (id?: string | null): ChallengeDef | undefined =>
  RUN_CHALLENGES.find((c) => c.id === id);

/** Peringkat final bias (1..), 96 bila tidak ditemukan. */
function biasRankOf(trainees: Trainee[], biasId: string | null): number {
  const i = trainees.findIndex((t) => t.id === biasId);
  return i >= 0 ? i + 1 : 96;
}

/** Apakah tantangan musim ini berhasil? `trainees` urut peringkat final. */
export function evaluateRunChallenge(id: string, trainees: Trainee[], state: GameState): boolean {
  const rank = biasRankOf(trainees, state.biasId);
  const bias = trainees.find((t) => t.id === state.biasId);
  const debuted = rank <= 11;
  switch (id) {
    case 'no_ticket':
      return debuted && (state.ticketsSpent ?? 0) === 0;
    case 'double_center':
      return rank === 1 && !!state.biasId && state.ep2CenterId === state.biasId;
    case 'comeback_hero':
      return debuted && !!bias?.revived;
    case 'song_king': {
      const mine = state.ep5Teams.find((t) => t.isPlayer);
      return !!mine?.liveBoard && mine.liveBoard.rank === 1 && mine.liveBoard.topMemberId === state.biasId;
    }
    default:
      return false;
  }
}

/** Kemajuan tantangan karier dari riwayat grup debut. */
export function careerProgress(records: ProducerRecords): {
  biases: string[];
  regions: string[];
} {
  const debuted = records.debutGroups.filter((g) => g.biasRank <= 11);
  return {
    biases: Array.from(new Set(debuted.map((g) => g.biasId))),
    regions: Array.from(new Set(debuted.map((g) => g.biasId.charAt(0)).filter((c) => 'KJG'.includes(c)))),
  };
}

export interface ChallengeOutcome {
  next: ProducerRecords;
  /** tantangan musim ini (bila ada) dan hasilnya */
  run?: { def: ChallengeDef; success: boolean };
  /** lencana tantangan yang baru terbuka (musim + karier) */
  newlyUnlocked: BadgeDef[];
}

/** Panggil setelah recordDebutFinish (riwayat sudah memuat musim ini). */
export function applyChallengeResults(
  records: ProducerRecords,
  trainees: Trainee[],
  state: GameState
): ChallengeOutcome {
  const earned: BadgeId[] = [];
  let run: ChallengeOutcome['run'];

  const def = challengeById(state.challengeId);
  if (def) {
    const success = evaluateRunChallenge(def.id, trainees, state);
    run = { def, success };
    if (success) earned.push(def.badge);
  }
  const prog = careerProgress(records);
  if (prog.biases.length >= 3) earned.push('ch_trio_bias');
  if (prog.regions.length >= 3) earned.push('ch_three_regions');

  const res = unlockBadges(records, earned);
  return { next: res.next, run, newlyUnlocked: res.newlyUnlocked };
}

export const CHALLENGE_BADGES: BadgeId[] = BADGE_CATALOG.filter((b) => b.id.startsWith('ch_')).map((b) => b.id);
