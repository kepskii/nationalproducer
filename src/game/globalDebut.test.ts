import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTopCenterMembers,
  buildGlobalDebutRankings,
  buildRecentDebutGroups,
} from './globalDebut';
import { createInitialTrainees } from '../data/roster';
import { TraineeGlobalStat } from './globalStats';

test('buildTopCenterMembers menghasilkan tepat 5 member center teratas', () => {
  const roster = createInitialTrainees();
  const mockStats: TraineeGlobalStat[] = [
    { traineeId: 'K01', name: 'Kang Ri-an', cat: 'K', pickCount: 100, debutCount: 50, centerCount: 30 },
    { traineeId: 'G01', name: 'Carissa Dewi', cat: 'G', pickCount: 90, debutCount: 45, centerCount: 28 },
    { traineeId: 'J01', name: 'Minyak Wangi Sakura', cat: 'J', pickCount: 85, debutCount: 40, centerCount: 25 },
    { traineeId: 'J02', name: 'Kuroda Rin', cat: 'J', pickCount: 80, debutCount: 38, centerCount: 22 },
    { traineeId: 'K02', name: 'Kim Min Ji', cat: 'K', pickCount: 75, debutCount: 35, centerCount: 20 },
    { traineeId: 'K03', name: 'Park Ji-woo', cat: 'K', pickCount: 70, debutCount: 30, centerCount: 15 },
  ];

  const top5 = buildTopCenterMembers(mockStats, roster);
  assert.equal(top5.length, 5);
  assert.equal(top5[0].traineeId, 'K01');
  assert.equal(top5[0].rank, 1);
  assert.equal(top5[0].centerCount, 30);
  assert.equal(top5[1].traineeId, 'G01');
  assert.equal(top5[1].rank, 2);
  assert.equal(top5[4].traineeId, 'K02');
  assert.equal(top5[4].rank, 5);
});

test('buildGlobalDebutRankings menyaring per kategori dan mengurutkan berdasarkan debutCount', () => {
  const roster = createInitialTrainees();
  const allRankings = buildGlobalDebutRankings([], roster, 'ALL');
  assert.equal(allRankings.length, 96);
  assert.equal(allRankings[0].rank, 1);
  assert.ok(allRankings[0].debutCount >= allRankings[1].debutCount);

  const kRankings = buildGlobalDebutRankings([], roster, 'K');
  assert.equal(kRankings.length, 32);
  assert.ok(kRankings.every((r) => r.cat === 'K'));
});

test('buildRecentDebutGroups menggabungkan grup debut lokal dan seed dengan urutan yang benar', () => {
  const roster = createInitialTrainees();
  const localRecords = {
    debutGroups: [
      {
        id: 'local_group_1',
        debutName: 'SUPER XI',
        createdAt: '2026-12-11T19:00:00.000Z',
        centerId: 'K01',
        centerName: 'Kang Ri-an',
        biasId: 'K01',
        biasName: 'Kang Ri-an',
        biasRank: 1,
        totalVotes: 950000,
        members: [{ id: 'K01', name: 'Kang Ri-an', grade: 'A' }],
      },
    ],
    unlockedBadges: {},
    arcadeScores: {},
  };

  const groups = buildRecentDebutGroups([], localRecords, roster);
  assert.ok(groups.length >= 2);
  assert.equal(groups[0].debutName, 'SUPER XI');
  assert.equal(groups[0].isLocal, true);
  assert.equal(groups[1].debutName, 'AURORA XI');
});
