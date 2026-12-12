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

// Baseline mock seeds jika database Firestore masih kosong
const SEED_CENTERS: Record<string, { centers: number; debuts: number }> = {
  K01: { centers: 18, debuts: 42 }, // Kang Ri-an
  G01: { centers: 15, debuts: 39 }, // Carissa Dewi
  J01: { centers: 14, debuts: 38 }, // Minyak Wangi Sakura
  J02: { centers: 12, debuts: 35 }, // Kuroda Rin
  K02: { centers: 11, debuts: 37 }, // Kim Min Ji
  K03: { centers: 9, debuts: 33 },  // Park Ji-woo
  K04: { centers: 8, debuts: 31 },  // Choi Yoo-na
  G02: { centers: 8, debuts: 29 },  // Praewa Sirin
  J04: { centers: 7, debuts: 28 },  // Hanazono Yuzu
  G03: { centers: 7, debuts: 26 },  // Pyona Pyo
};

const SEED_DEBUT_GROUPS: RecentDebutGroup[] = [
  {
    id: 'seed_aurora',
    debutName: 'AURORA XI',
    producerName: 'Starlight Producer',
    centerName: 'Kang Ri-an',
    centerId: 'K01',
    biasName: 'Kang Ri-an',
    biasId: 'K01',
    biasRank: 1,
    score: 864200,
    createdAt: '2026-12-11T12:00:00.000Z',
    members: [
      { id: 'K01', name: 'Kang Ri-an', grade: 'A' },
      { id: 'G01', name: 'Carissa Dewi', grade: 'A' },
      { id: 'J01', name: 'Minyak Wangi Sakura', grade: 'A' },
      { id: 'K02', name: 'Kim Min Ji', grade: 'A' },
      { id: 'J02', name: 'Kuroda Rin', grade: 'A' },
      { id: 'K03', name: 'Park Ji-woo', grade: 'A' },
      { id: 'K04', name: 'Choi Yoo-na', grade: 'A' },
      { id: 'G02', name: 'Praewa Sirin', grade: 'A' },
      { id: 'J04', name: 'Hanazono Yuzu', grade: 'A' },
      { id: 'G03', name: 'Pyona Pyo', grade: 'A' },
      { id: 'G06', name: 'Maya Jenkins', grade: 'A' },
    ],
    isLocal: false,
  },
  {
    id: 'seed_stellar',
    debutName: 'STELLAR XI',
    producerName: 'Cosmo XI',
    centerName: 'Carissa Dewi',
    centerId: 'G01',
    biasName: 'Carissa Dewi',
    biasId: 'G01',
    biasRank: 1,
    score: 825100,
    createdAt: '2026-12-10T18:30:00.000Z',
    members: [
      { id: 'G01', name: 'Carissa Dewi', grade: 'A' },
      { id: 'K01', name: 'Kang Ri-an', grade: 'A' },
      { id: 'J02', name: 'Kuroda Rin', grade: 'A' },
      { id: 'K04', name: 'Choi Yoo-na', grade: 'A' },
      { id: 'J01', name: 'Minyak Wangi Sakura', grade: 'A' },
      { id: 'G06', name: 'Maya Jenkins', grade: 'A' },
      { id: 'K05', name: 'Jung Ye-jin', grade: 'A' },
      { id: 'J03', name: 'Tsukino Mio', grade: 'A' },
      { id: 'G10', name: 'Maeng Laengthea', grade: 'B' },
      { id: 'K07', name: 'Kim Min-seo', grade: 'B' },
      { id: 'J05', name: 'Ueno Ritsuki', grade: 'C' },
    ],
    isLocal: false,
  },
  {
    id: 'seed_lumina',
    debutName: 'LUMINA XI',
    producerName: 'Nova Producer',
    centerName: 'Minyak Wangi Sakura',
    centerId: 'J01',
    biasName: 'Minyak Wangi Sakura',
    biasId: 'J01',
    biasRank: 1,
    score: 798400,
    createdAt: '2026-12-09T21:15:00.000Z',
    members: [
      { id: 'J01', name: 'Minyak Wangi Sakura', grade: 'A' },
      { id: 'K02', name: 'Kim Min Ji', grade: 'A' },
      { id: 'G01', name: 'Carissa Dewi', grade: 'A' },
      { id: 'K01', name: 'Kang Ri-an', grade: 'A' },
      { id: 'K03', name: 'Park Ji-woo', grade: 'A' },
      { id: 'J04', name: 'Hanazono Yuzu', grade: 'A' },
      { id: 'G02', name: 'Praewa Sirin', grade: 'A' },
      { id: 'K09', name: 'Jang Ha-rin', grade: 'B' },
      { id: 'J07', name: 'Nakamura Sora', grade: 'B' },
      { id: 'G04', name: 'Lin Xiao-mei', grade: 'B' },
      { id: 'K14', name: 'Baek Su-jin', grade: 'B' },
    ],
    isLocal: false,
  },
];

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
    const seed = SEED_CENTERS[t.id];
    const liveCenters = Number(s?.centerCount ?? 0);
    const liveDebuts = Number(s?.debutCount ?? 0);
    const centerCount = liveCenters > 0 ? liveCenters : seed?.centers ?? 0;
    const debutCount = liveDebuts > 0 ? liveDebuts : Math.max(centerCount, seed?.debuts ?? 0);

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

  return items.slice(0, 5).map((item, idx) => ({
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
    const seed = SEED_CENTERS[t.id];
    const liveDebuts = Number(s?.debutCount ?? 0);
    const liveCenters = Number(s?.centerCount ?? 0);
    const debutCount = liveDebuts > 0 ? liveDebuts : seed?.debuts ?? (t.grade === 'A' ? 12 : t.grade === 'B' ? 6 : t.grade === 'C' ? 3 : 1);
    const centerCount = liveCenters > 0 ? liveCenters : seed?.centers ?? (t.grade === 'A' ? 2 : 0);

    return {
      traineeId: t.id,
      name: t.name,
      cat: t.cat,
      country: t.country,
      debutCount,
      centerCount,
      trainee: t,
    };
  });

  items.sort((a, b) => {
    if (b.debutCount !== a.debutCount) return b.debutCount - a.debutCount;
    if (b.centerCount !== a.centerCount) return b.centerCount - a.centerCount;
    return a.traineeId.localeCompare(b.traineeId);
  });

  return items.map((item, idx) => ({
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

  // 1. Tambahkan grup lokal pemain terlebih dahulu (karena baru saja selesai dimainkan pemain)
  if (localRecords?.debutGroups) {
    for (const g of localRecords.debutGroups) {
      if (!seenIds.has(g.id)) {
        seenIds.add(g.id);
        list.push({
          id: g.id,
          debutName: g.debutName,
          producerName: 'Kamu (Produser)',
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
    if (!seenIds.has(entry.id) && entry.debutName) {
      seenIds.add(entry.id);
      const centerTrainee = rosterMap.get(entry.biasId);
      list.push({
        id: entry.id,
        debutName: entry.debutName,
        producerName: entry.producerName || 'National Producer',
        centerName: entry.biasName,
        centerId: entry.biasId,
        biasName: entry.biasName,
        biasId: entry.biasId,
        biasRank: entry.rankOrAcc || 1,
        score: entry.score,
        createdAt: new Date().toISOString(),
        members: centerTrainee ? [{ id: centerTrainee.id, name: centerTrainee.name, grade: centerTrainee.grade }] : [],
        isLocal: false,
      });
    }
  }

  // 3. Jika masih kurang dari 3 grup, gabungkan seed grup default
  for (const seed of SEED_DEBUT_GROUPS) {
    if (!seenIds.has(seed.id)) {
      seenIds.add(seed.id);
      list.push(seed);
    }
  }

  return list.slice(0, 20);
}
