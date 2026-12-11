import { EpisodePhase, GameState, Trainee } from '../types/game';
import { BADGE_CATALOG, BadgeId, ProducerRecords } from './achievements';
import { COLLECTOR_PHOTOCARDS } from './photocards';

export const DEVELOPER_EMAIL = 'kevinsetyawanvevo@gmail.com';
export const DEV_OPT_OUT_KEY = 'npxi_dev_opt_out_v1';

export interface AuthUserLike {
  uid?: string | null;
  email?: string | null;
  emailVerified?: boolean;
  displayName?: string | null;
}

export function isDeveloperUser(user: AuthUserLike | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === DEVELOPER_EMAIL;
}

export function getAllCollectorCardIds(): string[] {
  return COLLECTOR_PHOTOCARDS.map((c) => c.id);
}

export function getAllBadgeIds(): BadgeId[] {
  return BADGE_CATALOG.map((b) => b.id);
}

export function unlockAllBadgesInRecords(
  records: ProducerRecords,
  nowIso = new Date().toISOString()
): ProducerRecords {
  const unlockedBadges = { ...records.unlockedBadges };
  for (const b of BADGE_CATALOG) {
    if (!unlockedBadges[b.id]) {
      unlockedBadges[b.id] = { unlockedAt: nowIso };
    }
  }
  return {
    ...records,
    unlockedBadges,
  };
}

export function isDevAutoUnlockOptedOut(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(DEV_OPT_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function setDevAutoUnlockOptOut(optOut: boolean) {
  if (typeof localStorage === 'undefined') return;
  try {
    if (optOut) localStorage.setItem(DEV_OPT_OUT_KEY, '1');
    else localStorage.removeItem(DEV_OPT_OUT_KEY);
  } catch {
    // ignore storage failures
  }
}

export interface DevJumpResult {
  trainees: Trainee[];
  state: GameState;
  phase: EpisodePhase;
}

/**
 * Bangun state permainan yang aman agar Developer bisa melompat langsung
 * ke episode 1..7 tanpa error atau daftar peserta kosong.
 */
export function buildDevStageJump(
  targetEpisode: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  baseTrainees: Trainee[],
  prevState: GameState
): DevJumpResult {
  const biasId =
    prevState.biasId && baseTrainees.some((t) => t.id === prevState.biasId)
      ? prevState.biasId
      : baseTrainees[0]?.id ?? 'K01';
  const bias = baseTrainees.find((t) => t.id === biasId) ?? baseTrainees[0];

  const survivorCap =
    targetEpisode <= 3
      ? 96
      : targetEpisode === 4
      ? 66
      : targetEpisode === 5
      ? 33
      : 22;

  // Urutkan agar bias aman di papan atas, lalu pertahankan `survivorCap` peserta aktif.
  const ordered = [...baseTrainees].sort((a, b) => {
    if (a.id === bias.id) return -1;
    if (b.id === bias.id) return 1;
    return b.points - a.points;
  });

  const updatedTrainees = ordered.map((t, idx) => {
    const eliminated = targetEpisode === 6 ? idx >= 22 && idx < 96 : idx >= survivorCap;
    const basePts = Math.max(t.points, (96 - idx) * 1400 + (t.id === bias.id ? 12000 : 0));
    return {
      ...t,
      points: basePts,
      eliminated,
      eliminatedEp: eliminated ? Math.max(3, targetEpisode - 1) : undefined,
    };
  });

  const phaseMap: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, EpisodePhase> = {
    1: 'AUDITION',
    2: 'THEME',
    3: 'BATTLE',
    4: 'POSITION',
    5: 'CONCEPT',
    6: 'COMEBACK',
    7: 'FINAL',
  };

  const phase = phaseMap[targetEpisode];
  const ep1Mates = updatedTrainees
    .filter((t) => t.id !== bias.id && t.cat === bias.cat)
    .slice(0, 3)
    .map((t) => t.id);

  const nextState: GameState = {
    ...prevState,
    selectedRegion: bias.cat,
    biasId: bias.id,
    episode: targetEpisode,
    phase,
    gradesRevealed: targetEpisode > 1,
    votesRevealed: targetEpisode >= 2,
    ep1AuditionIds:
      prevState.ep1AuditionIds.length >= 2 ? prevState.ep1AuditionIds : [bias.id, ...ep1Mates],
    supportIds: [],
    comebackDone: targetEpisode > 6,
    ep5DebutName: prevState.ep5DebutName || 'STELLAR XI',
    ep7FandomName: prevState.ep7FandomName || 'STARLIGHT',
  };

  return {
    trainees: updatedTrainees,
    state: nextState,
    phase,
  };
}
