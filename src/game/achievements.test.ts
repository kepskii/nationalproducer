import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmptyRecords,
  recordArcadeResult,
  recordDebutFinish,
} from './achievements';
import { createInitialTrainees } from '../data/roster';
import { createDefaultState } from './engine';

test('recordDebutFinish archives debut group and unlocks center_debut & miracle_f badges', () => {
  const trainees = createInitialTrainees();
  const bias = trainees.find((t) => t.oldGrade === 'F')!;
  const ordered = [bias, ...trainees.filter((t) => t.id !== bias.id)];
  ordered[0] = { ...bias, points: 980000 };

  const state = {
    ...createDefaultState(7),
    biasId: bias.id,
    ep5DebutName: 'NOVA XI',
    comebackDone: true,
    ep2CenterId: bias.id,
  };

  const res = recordDebutFinish(createEmptyRecords(), ordered, state, '2026-12-08T00:00:00Z');
  assert.equal(res.next.debutGroups.length, 1);
  assert.equal(res.next.debutGroups[0].debutName, 'NOVA XI');
  assert.equal(res.next.debutGroups[0].biasRank, 1);

  const badgeIds = res.newlyUnlocked.map((b) => b.id);
  assert.ok(badgeIds.includes('center_debut'));
  assert.ok(badgeIds.includes('debut_xi'));
  assert.ok(badgeIds.includes('miracle_f'));
  assert.ok(badgeIds.includes('comeback_king'));
  assert.ok(badgeIds.includes('pick_center'));
});

test('recordArcadeResult saves high score and unlocks arcade_pro + perfect_stage + combo_master', () => {
  const r1 = recordArcadeResult(
    createEmptyRecords(),
    'battle',
    8500,
    0.96,
    28,
    'HARD',
    '2026-12-08T00:00:00Z'
  );
  assert.equal(r1.isNewHighScore, true);
  assert.equal(r1.next.arcadeScores.battle.bestScore, 8500);
  assert.equal(r1.next.arcadeScores.battle.bestAcc, 96);
  const badgeIds = r1.newlyUnlocked.map((b) => b.id);
  assert.ok(badgeIds.includes('perfect_stage'));
  assert.ok(badgeIds.includes('combo_master'));
  assert.ok(badgeIds.includes('arcade_pro'));
});
