import { tr } from '../i18n';
import { Trainee, RegionCode } from '../types/game';
import { TraineeGlobalStat, GlobalLeaderboardEntry } from './globalStats';
import { HallOfFameEntry, ProducerRecords } from './achievements';

export interface TopCenterEntry {
  rank: number;
  traineeId: string;
  name: string;
  cat: RegionCode;
  country: string;
  centerCount: number;
  debutCount: number;
  trainee: Trainee;
}

export interface GlobalDebutTraineeEntry {
  rank: number;
  traineeId: string;
  name: string;
  cat: RegionCode;
  country: string;
  debutCount: number;
  centerCount: number;
  pickCount: number;
  trainee: Trainee;
}

export interface RecentDebutGroup {
  id: string;
  debutName: string;
  producerName: string;
  centerName: string;
  centerId: string;
  biasName: string;
  biasId: string;
  biasRank: number;
  score: number;
  createdAt: string;
  members: { id: string; name: string; grade?: string }[];
  isLocal: boolean;
}

/**
 * Bangun daftar Top 5 Member yang paling sering menjadi Center #1 di seluruh dunia.
 */
export function buildTopCenterMembers(
  traineeStats: TraineeGlobalStat[],
  roster: Trainee[]
): TopCenterEntry[] {
  const statMap = new Map<string, TraineeGlobalStat>();
  for (const s of traineeStats) {
    statMap.set(s.traineeId, s);
  }

  const items = roster.map((t) => {
    const s = statMap.get(t.id);
    const centerCount = Number(s?.centerCount ?? 0);
    const debutCount = Number(s?.debutCount ?? 0);

    return {
      traineeId: t.id,
      name: t.name,
      cat: t.cat,
      country: t.country,
      centerCount,
      debutCount,
      trainee: t,
    };
  });

  items.sort((a, b) => {
    if (b.centerCount !== a.centerCount) return b.centerCount - a.centerCount;
    if (b.debutCount !== a.debutCount) return b.debutCount - a.debutCount;
    return a.traineeId.localeCompare(b.traineeId);
  });

  return items.filter((i) => i.centerCount > 0).slice(0, 5).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

/**
 * Bangun peringkat global seluruh member berdasarkan frekuensi debut (Top 11).
 */
export function buildGlobalDebutRankings(
  traineeStats: TraineeGlobalStat[],
  roster: Trainee[],
  catFilter: 'ALL' | 'K' | 'J' | 'G' = 'ALL'
): GlobalDebutTraineeEntry[] {
  const statMap = new Map<string, TraineeGlobalStat>();
  for (const s of traineeStats) {
    statMap.set(s.traineeId, s);
  }

  const filteredRoster = catFilter === 'ALL' ? roster : roster.filter((t) => t.cat === catFilter);

  const items = filteredRoster.map((t) => {
    const s = statMap.get(t.id);
    const debutCount = Number(s?.debutCount ?? 0);
    const centerCount = Number(s?.centerCount ?? 0);
    const pickCount = Number(s?.pickCount ?? 0);

    return {
      traineeId: t.id,
      name: t.name,
      cat: t.cat,
      country: t.country,
      debutCount,
      centerCount,
      pickCount,
      trainee: t,
    };
  });

  items.sort((a, b) => {
    if (b.debutCount !== a.debutCount) return b.debutCount - a.debutCount;
    if (b.centerCount !== a.centerCount) return b.centerCount - a.centerCount;
    if (b.pickCount !== a.pickCount) return b.pickCount - a.pickCount;
    return a.traineeId.localeCompare(b.traineeId);
  });

  // Hanya member yang benar-benar pernah debut di data global
  return items.filter((i) => i.debutCount > 0).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

/**
 * Bangun peringkat global berdasarkan frekuensi dipilih sebagai 1-Pick (Episode 1).
 */
export function buildGlobalPickRankings(
  traineeStats: TraineeGlobalStat[],
  roster: Trainee[],
  catFilter: 'ALL' | 'K' | 'J' | 'G' = 'ALL'
): GlobalDebutTraineeEntry[] {
  const statMap = new Map<string, TraineeGlobalStat>();
  for (const s of traineeStats) {
    statMap.set(s.traineeId, s);
  }

  const filteredRoster = catFilter === 'ALL' ? roster : roster.filter((t) => t.cat === catFilter);

  const items = filteredRoster.map((t) => {
    const s = statMap.get(t.id);
    const pickCount = Number(s?.pickCount ?? 0);
    const debutCount = Number(s?.debutCount ?? 0);
    const centerCount = Number(s?.centerCount ?? 0);

    return {
      traineeId: t.id,
      name: t.name,
      cat: t.cat,
      country: t.country,
      debutCount,
      centerCount,
      pickCount,
      trainee: t,
    };
  });

  items.sort((a, b) => {
    if (b.pickCount !== a.pickCount) return b.pickCount - a.pickCount;
    if (b.debutCount !== a.debutCount) return b.debutCount - a.debutCount;
    return a.traineeId.localeCompare(b.traineeId);
  });

  return items.filter((i) => i.pickCount > 0).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

/**
 * Bangun daftar grup debut terbaru dari entri cloud leaderboard dan riwayat lokal pemain.
 */
export function buildRecentDebutGroups(
  leaderboard: GlobalLeaderboardEntry[],
  localRecords?: ProducerRecords,
  roster: Trainee[] = []
): RecentDebutGroup[] {
  const rosterMap = new Map(roster.map((t) => [t.id, t]));
  const list: RecentDebutGroup[] = [];
  const seenIds = new Set<string>();
  // Grup yang sama bisa punya id berbeda di lokal vs cloud: samakan lewat nama grup + skor
  const seenKeys = new Set<string>();
  const keyOf = (name: string, score: number) => `${name.trim().toLowerCase()}|${score}`;

  // 1. Tambahkan grup lokal pemain terlebih dahulu (karena baru saja selesai dimainkan pemain)
  if (localRecords?.debutGroups) {
    for (const g of localRecords.debutGroups) {
      if (!seenIds.has(g.id)) {
        seenIds.add(g.id);
        seenKeys.add(keyOf(g.debutName, g.totalVotes));
        list.push({
          id: g.id,
          debutName: g.debutName,
          producerName: tr('Kamu (Produser)', 'You (Producer)', '나 (프로듀서)', 'あなた（プロデューサー）'),
          centerName: g.centerName,
          centerId: g.centerId,
          biasName: g.biasName,
          biasId: g.biasId,
          biasRank: g.biasRank,
          score: g.totalVotes,
          createdAt: g.createdAt,
          members: g.members,
          isLocal: true,
        });
      }
    }
  }

  // 2. Tambahkan entri dari cloud leaderboard mode SEASON
  const seasonRuns = leaderboard.filter((e) => e.mode === 'SEASON');
  for (const entry of seasonRuns) {
    if (!seenIds.has(entry.id) && entry.debutName && !seenKeys.has(keyOf(entry.debutName, entry.score))) {
      seenIds.add(entry.id);
      seenKeys.add(keyOf(entry.debutName, entry.score));
      const lineup = (entry.lineup ?? []).map((id) => rosterMap.get(id)).filter((t): t is Trainee => Boolean(t));
      const biasTrainee = rosterMap.get(entry.biasId);
      const biasRank = entry.rankOrAcc || 1;
      const centerTrainee = lineup[0] ?? (biasRank === 1 ? biasTrainee : undefined);
      list.push({
        id: entry.id,
        debutName: entry.debutName,
        producerName: entry.producerName || 'National Producer',
        centerName: centerTrainee?.name ?? (biasRank === 1 ? entry.biasName : ''),
        centerId: centerTrainee?.id ?? (biasRank === 1 ? entry.biasId : ''),
        biasName: entry.biasName,
        biasId: entry.biasId,
        biasRank,
        score: entry.score,
        createdAt: entry.updatedAtMs ? new Date(entry.updatedAtMs).toISOString() : '',
        members: lineup.length
          ? lineup.map((t) => ({ id: t.id, name: t.name, grade: t.grade }))
          : biasTrainee
            ? [{ id: biasTrainee.id, name: biasTrainee.name, grade: biasTrainee.grade }]
            : [],
        isLocal: false,
      });
    }
  }

  return list.slice(0, 20);
}
