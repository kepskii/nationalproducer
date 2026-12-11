import test from 'node:test';
import assert from 'node:assert/strict';
import { applyChallengeResults, careerProgress, evaluateRunChallenge } from './challenges';
import { createEmptyRecords } from './achievements';
import { createDefaultState } from './engine';
import { createInitialTrainees } from '../data/roster';

function ranked() {
  return createInitialTrainees();
}

test('tanpa tiket: gagal bila memakai tiket, berhasil bila 0', () => {
  const t = ranked();
  const s = { ...createDefaultState(1), biasId: t[3].id, ticketsSpent: 0 };
  assert.equal(evaluateRunChallenge('no_ticket', t, s), true);
  assert.equal(evaluateRunChallenge('no_ticket', t, { ...s, ticketsSpent: 2 }), false);
  assert.equal(evaluateRunChallenge('no_ticket', t, { ...s, biasId: t[20].id }), false);
});

test('center ganda butuh menang center dan peringkat 1', () => {
  const t = ranked();
  const s = { ...createDefaultState(1), biasId: t[0].id, ep2CenterId: t[0].id };
  assert.equal(evaluateRunChallenge('double_center', t, s), true);
  assert.equal(evaluateRunChallenge('double_center', t, { ...s, ep2CenterId: t[1].id }), false);
});

test('pahlawan kebangkitan membutuhkan flag revived', () => {
  const t = ranked();
  const s = { ...createDefaultState(1), biasId: t[2].id };
  assert.equal(evaluateRunChallenge('comeback_hero', t, s), false);
  t[2].revived = true;
  assert.equal(evaluateRunChallenge('comeback_hero', t, s), true);
});

test('tantangan karier: tiga bias dan tiga wilayah dari riwayat debut', () => {
  const rec = createEmptyRecords();
  const mk = (id: string, rank: number) => ({ id: id + rank, debutName: 'X', createdAt: '', centerId: id, centerName: '', biasId: id, biasName: '', biasRank: rank, totalVotes: 0, members: [] });
  rec.debutGroups = [mk('K01', 3), mk('J02', 5), mk('G03', 20)];
  let p = careerProgress(rec);
  assert.equal(p.biases.length, 2); // G03 tidak debut
  assert.deepEqual(p.regions.sort(), ['J', 'K']);
  rec.debutGroups.push(mk('G04', 1));
  p = careerProgress(rec);
  assert.equal(p.biases.length, 3);
  const t = ranked();
  const out = applyChallengeResults(rec, t, createDefaultState(1));
  assert.ok(out.newlyUnlocked.some((b) => b.id === 'ch_trio_bias'));
  assert.ok(out.newlyUnlocked.some((b) => b.id === 'ch_three_regions'));
});

test('tingkat kesulitan: Neraka lebih berat dari Normal', async () => {
  const { difficultyOf } = await import('./difficulty');
  assert.ok(difficultyOf('NIGHTMARE').rivalBonus > difficultyOf('HARD').rivalBonus);
  assert.ok(difficultyOf('HARD').rivalBonus > difficultyOf('NORMAL').rivalBonus);
  assert.equal(difficultyOf(undefined).id, 'NORMAL');
});
