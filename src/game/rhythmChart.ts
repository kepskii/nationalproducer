import { EpisodePhase } from '../types/game';
import type { BeatMap } from '../utils/beatMap';

export const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 880.0, 783.99];

export type Tier = 'NORMAL' | 'HARD' | 'NIGHTMARE';

export interface NoteItem {
  lane: number;
  targetTime: number;
  hit: boolean;
  missed: boolean;
  freq: number;
  /** note panjang: durasi tahan (ms) */
  holdMs?: number;
  holding?: boolean;
  holdDone?: boolean;
}

export interface TierRules {
  speedAdd: number;
  minSpacing: number;
  halfBeats: boolean;
  holdChance: number;
  doubleChance: number;
  hitWindow: number;
  perfectWindow: number;
}

export const TIER_RULES: Record<Tier, TierRules> = {
  NORMAL: { speedAdd: -0.07, minSpacing: 0, halfBeats: false, holdChance: 0, doubleChance: 0, hitWindow: 260, perfectWindow: 130 },
  HARD: { speedAdd: 0.03, minSpacing: 205, halfBeats: true, holdChance: 0.08, doubleChance: 0.08, hitWindow: 220, perfectWindow: 110 },
  NIGHTMARE: { speedAdd: 0.05, minSpacing: 185, halfBeats: true, holdChance: 0.13, doubleChance: 0.14, hitWindow: 200, perfectWindow: 100 },
};


export function buildBeatSyncedNotes(
  phase: EpisodePhase,
  beatMap: BeatMap | null,
  startElapsedMs: number,
  songDurationMs: number,
  difficulty: 'NORMAL' | 'HARD' = 'NORMAL',
  tier: Tier = 'NORMAL'
): { notes: NoteItem[]; beatIntervalMs: number; offsetMs: number } {
  const minTarget = Math.max(1150, Math.round(startElapsedMs + 950));
  const maxTarget = songDurationMs - 750;

  let rawTimes: number[] = [];
  let beatIntervalMs =
    phase === 'AUDITION'
      ? 540
      : phase === 'THEME'
        ? 450
        : phase === 'BATTLE'
          ? 410
          : phase === 'POSITION'
            ? 380
            : phase === 'CONCEPT'
              ? 360
              : 335;
  let offsetMs = 0;

  if (beatMap && beatMap.beats.length > 0) {
    beatIntervalMs = beatMap.beatMs;
    offsetMs = beatMap.offsetMs;
    // Normal: hanya ketukan utama (mudah). Sulit/Neraka: ketukan setengah ikut dimainkan.
    const includeHalfBeats = difficulty === 'HARD' || TIER_RULES[tier].halfBeats;

    const combined = includeHalfBeats
      ? [...beatMap.beats, ...beatMap.halfBeats].sort((a, b) => a - b)
      : beatMap.beats;

    // If track is shorter than songDuration, repeat beat grid cyclically
    const loopLen = Math.max(1000, beatMap.durationMs);
    const expanded: number[] = [];
    for (let cycle = 0; cycle * loopLen <= maxTarget; cycle++) {
      for (const t of combined) {
        expanded.push(cycle * loopLen + t);
      }
    }

    const baseSpacing = phase === 'AUDITION' ? 320 : phase === 'THEME' ? 270 : 210;
    const tierSpacing = TIER_RULES[tier].minSpacing;
    const minSpacing = difficulty === 'HARD' ? Math.min(185, baseSpacing, tierSpacing || 185) : tierSpacing ? Math.min(tierSpacing, baseSpacing) : baseSpacing;
    for (const t of expanded) {
      if (t < minTarget || t > maxTarget) continue;
      if (rawTimes.length === 0 || t - rawTimes[rawTimes.length - 1] >= minSpacing) {
        rawTimes.push(t);
      }
    }
  }

  if (rawTimes.length < 8) {
    rawTimes = [];
    const count = Math.floor((maxTarget - minTarget) / beatIntervalMs);
    for (let i = 0; i <= count; i++) {
      rawTimes.push(minTarget + i * beatIntervalMs);
    }
  }

  // Musical 4-lane phrasing rather than chaotic jumps
  const motifs = [
    [0, 1, 2, 3],
    [3, 2, 1, 0],
    [0, 2, 1, 3],
    [1, 2, 0, 3],
  ];
  let currentMotif = motifs[0];
  let lastLane = 0;

  const rules = TIER_RULES[tier];
  const laneBusyUntil = [0, 0, 0, 0];
  const notes: NoteItem[] = [];
  const pickFreeLane = (t: number, avoid: number[]): number => {
    const free = [0, 1, 2, 3].filter((l) => !avoid.includes(l) && laneBusyUntil[l] < t - 60);
    return free.length ? free[Math.floor(Math.random() * free.length)] : -1;
  };
  let lastWasDouble = false;
  // Ramah layar sentuh: maksimal 2 jari bersamaan. Saat ada note panjang ditahan (1 jari),
  // hanya boleh 1 note tap lain (bukan dobel, bukan note panjang kedua).
  let holdStart = -1;
  let holdEnd = -1;
  let lastDoubleTime = -99999;
  rawTimes.forEach((targetTime, i) => {
    if (i % 4 === 0) {
      currentMotif = motifs[Math.floor(Math.random() * motifs.length)];
    }
    const holdActive = targetTime < holdEnd + 60;
    // beri ruang: jangan ada tap tepat setelah note panjang mulai / tepat saat dilepas
    if (holdActive && (targetTime < holdStart + 260 || targetTime > holdEnd - 150)) return;
    // beri napas setelah dobel
    if (targetTime - lastDoubleTime < 300) return;
    let lane = currentMotif[i % 4];
    if (Math.random() < 0.25) {
      lane = (lastLane + 1 + Math.floor(Math.random() * 3)) % 4;
    }
    if (laneBusyUntil[lane] >= targetTime - 60) {
      lane = pickFreeLane(targetTime, []);
      if (lane < 0) return; // semua jalur sedang ditahan
    }
    lastLane = lane;

    const canSpecial = i >= 8;
    const roll = Math.random();
    let holdMs: number | undefined;
    if (canSpecial && !holdActive && roll < rules.holdChance) {
      const beats = Math.random() < 0.5 ? 1 : 2;
      holdMs = Math.max(420, Math.min(1100, Math.round(beatIntervalMs * beats)));
      laneBusyUntil[lane] = targetTime + holdMs;
      holdStart = targetTime;
      holdEnd = targetTime + holdMs;
    } else {
      laneBusyUntil[lane] = targetTime;
    }
    notes.push({ lane, targetTime, hit: false, missed: false, freq: MELODY[i % MELODY.length], holdMs });

    // Dua tombol sekaligus (chord): tidak saat note panjang ditahan, dan jalurnya tidak
    // bersebelahan supaya muat untuk dua jempol.
    if (canSpecial && !holdActive && !lastWasDouble && !holdMs && Math.random() < rules.doubleChance) {
      const second = pickFreeLane(targetTime, [lane, lane - 1, lane + 1]);
      if (second >= 0) {
        lastDoubleTime = targetTime;
        laneBusyUntil[second] = targetTime;
        notes.push({ lane: second, targetTime, hit: false, missed: false, freq: MELODY[(i + 2) % MELODY.length] });
        lastWasDouble = true;
        return;
      }
    }
    lastWasDouble = false;
  });
  notes.sort((a, b) => a.targetTime - b.targetTime);

  return { notes, beatIntervalMs, offsetMs };
}

