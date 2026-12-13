import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTopCenterMembers,
  buildGlobalDebutRankings,
  buildGlobalPickRankings,
  buildRecentDebutGroups,
  globalGroupDocId,
  isDebutGroupSynced,
  findMatchingCloudGroupIds,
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
  assert.equal(buildGlobalDebutRankings([], roster, 'ALL').length, 0, 'tanpa data online = kosong, tidak ada angka palsu');
  const stats: TraineeGlobalStat[] = [
    { traineeId: 'K01', name: 'Kang Ri-an', cat: 'K', pickCount: 9, debutCount: 5, centerCount: 2 },
    { traineeId: 'J01', name: 'J', cat: 'J', pickCount: 4, debutCount: 7, centerCount: 0 },
  ];
  const all = buildGlobalDebutRankings(stats, roster, 'ALL');
  assert.equal(all.length, 2);
  assert.equal(all[0].traineeId, 'J01');
  const k = buildGlobalDebutRankings(stats, roster, 'K');
  assert.equal(k.length, 1);
  assert.ok(k.every((r) => r.cat === 'K'));
});

test('buildRecentDebutGroups hanya berisi grup lokal dan cloud (tanpa seed palsu)', () => {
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
  assert.equal(groups.length, 1);
  assert.equal(groups[0].debutName, 'SUPER XI');
  assert.equal(groups[0].isLocal, true);
  assert.equal(buildRecentDebutGroups([], undefined, roster).length, 0);
});

test('buildRecentDebutGroups: grup lokal dan cloud yang sama (nama+skor) tidak muncul dobel', () => {
  const roster = createInitialTrainees();
  const local: any = { debutGroups: [{ id: 'local-1', debutName: 'GLOBALDOM', centerName: 'A', centerId: roster[0].id, biasName: 'B', biasId: roster[1].id, biasRank: 1, totalVotes: 180992, createdAt: '2026-12-12', members: [] }] };
  const cloud: any = [{ id: 'cloud-9', mode: 'SEASON', debutName: 'GLOBALDOM', producerName: 'X', biasName: 'B', biasId: roster[1].id, score: 180992, rankOrAcc: 1 }];
  const groups = buildRecentDebutGroups(cloud, local, roster);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].isLocal, true);
});

test('buildRecentDebutGroups: entri cloud dengan lineup menampilkan 11 member, center = #1', () => {
  const roster = createInitialTrainees();
  const ids = roster.slice(0, 11).map((t) => t.id);
  const cloud: any = [{ id: 'c1', mode: 'SEASON', debutName: 'X', producerName: 'P', biasName: roster[5].name, biasId: roster[5].id, score: 1, rankOrAcc: 6, lineup: ids }];
  const g = buildRecentDebutGroups(cloud, undefined, roster)[0];
  assert.equal(g.members.length, 11);
  assert.equal(g.centerId, ids[0]);
});

test('buildGlobalPickRankings mengurutkan berdasarkan pickCount dan menyertakan trainee yang belum debut', () => {
  const roster = createInitialTrainees();
  const stats: TraineeGlobalStat[] = [
    { traineeId: 'K02', name: 'Kim Min Ji', cat: 'K', pickCount: 15, debutCount: 0, centerCount: 0 },
    { traineeId: 'G01', name: 'Nelli Mutaf', cat: 'G', pickCount: 8, debutCount: 2, centerCount: 1 },
    { traineeId: 'J01', name: 'J', cat: 'J', pickCount: 0, debutCount: 3, centerCount: 0 },
  ];
  const pickRanks = buildGlobalPickRankings(stats, roster, 'ALL');
  assert.equal(pickRanks.length, 2);
  assert.equal(pickRanks[0].traineeId, 'K02');
  assert.equal(pickRanks[0].rank, 1);
  assert.equal(pickRanks[0].pickCount, 15);
  assert.equal(pickRanks[0].debutCount, 0);
  assert.equal(pickRanks[1].traineeId, 'G01');
  assert.equal(pickRanks[1].rank, 2);
});

test('buildRecentDebutGroups: entri cloud lama tanpa lineup dan biasRank > 1 tidak melabeli bias sebagai Center #1', () => {
  const roster = createInitialTrainees();
  const cloud: any = [{ id: 'c2', mode: 'SEASON', debutName: 'GLOBALDOM', producerName: 'Starship', biasName: roster[3].name, biasId: roster[3].id, score: 180992, rankOrAcc: 4 }];
  const g = buildRecentDebutGroups(cloud, undefined, roster)[0];
  assert.equal(g.members.length, 1);
  assert.equal(g.centerName, '');
  assert.equal(g.biasRank, 4);
});

test('globalGroupDocId menghasilkan ID aman Firestore dan isDebutGroupSynced mendeteksi grup lokal vs cloud', () => {
  const entry = {
    id: 'STARLIGHT XI-K01-850000',
    debutName: 'STARLIGHT XI',
    createdAt: '2026-12-12T10:00:00.000Z',
    centerId: 'K01',
    centerName: 'Kang Ri-an',
    biasId: 'K01',
    biasName: 'Kang Ri-an',
    biasRank: 1,
    totalVotes: 850000,
    members: [{ id: 'K01', name: 'Kang Ri-an', grade: 'A' }],
  };
  const docId = globalGroupDocId('user123', entry.id);
  assert.match(docId, /^[a-zA-Z0-9_-]{1,80}$/);
  assert.equal(isDebutGroupSynced(entry, [], 'user123'), false);
  assert.equal(
    isDebutGroupSynced(entry, [{ id: docId, mode: 'SEASON', debutName: 'OTHER', score: 100 } as any], 'user123'),
    true
  );
  assert.equal(
    isDebutGroupSynced(entry, [{ id: 'legacy', mode: 'SEASON', debutName: 'starlight xi', score: 850000 } as any], 'user123'),
    true
  );
});

test('findMatchingCloudGroupIds menemukan semua dokumen Global Hub milik produser untuk dihapus', () => {
  const entry = {
    id: 'AURORA XI-K01-740000',
    debutName: 'AURORA XI',
    createdAt: '2026-12-12T10:00:00.000Z',
    centerId: 'K01',
    centerName: 'Kang Ri-an',
    biasId: 'K01',
    biasName: 'Kang Ri-an',
    biasRank: 1,
    totalVotes: 740000,
    members: [{ id: 'K01', name: 'Kang Ri-an', grade: 'A' }],
  };
  const archiveId = globalGroupDocId('userA', entry.id);
  const rows: any[] = [
    { id: archiveId, ownerId: 'userA', mode: 'SEASON', debutName: 'AURORA XI', score: 740000 },
    { id: 'season_userA_NORMAL', ownerId: 'userA', mode: 'SEASON', debutName: 'aurora xi', score: 740000 },
    { id: 'season_other_NORMAL', ownerId: 'userB', mode: 'SEASON', debutName: 'AURORA XI', score: 740000 },
    { id: 'season_userA_HARD', ownerId: 'userA', mode: 'SEASON', debutName: 'OTHER GROUP', score: 900000 },
  ];
  assert.deepEqual(findMatchingCloudGroupIds(entry, rows, 'userA', false), [archiveId, 'season_userA_NORMAL']);
  assert.deepEqual(findMatchingCloudGroupIds(entry, rows, 'userA', true), [archiveId, 'season_userA_NORMAL', 'season_other_NORMAL']);
});
