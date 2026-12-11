import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { createEmptyRecords } from './achievements';
import { createDefaultState } from './engine';
import {
  buildDevStageJump,
  DEVELOPER_EMAIL,
  getAllBadgeIds,
  getAllCollectorCardIds,
  isDeveloperUser,
  unlockAllBadgesInRecords,
} from './developer';

test('isDeveloperUser hanya mengizinkan email developer yang terverifikasi', () => {
  assert.equal(isDeveloperUser(null), false);
  assert.equal(
    isDeveloperUser({ email: DEVELOPER_EMAIL, emailVerified: false }),
    false
  );
  assert.equal(
    isDeveloperUser({ email: 'other@gmail.com', emailVerified: true }),
    false
  );
  assert.equal(
    isDeveloperUser({ email: 'KevinSetyawanVevo@gmail.com', emailVerified: true }),
    true
  );
});

test('unlockAllBadgesInRecords dan getAllCollectorCardIds membuka seluruh koleksi & lencana', () => {
  const allCards = getAllCollectorCardIds();
  assert.equal(allCards.length, 33);
  const allBadges = getAllBadgeIds();
  assert.equal(allBadges.length, 16);
  const unlocked = unlockAllBadgesInRecords(createEmptyRecords(), '2026-12-11T00:00:00.000Z');
  assert.equal(Object.keys(unlocked.unlockedBadges).length, 16);
});

test('buildDevStageJump mengatur survivor, phase, dan bias dengan aman di tiap episode', () => {
  const trainees = createInitialTrainees();
  const base = createDefaultState(1);

  const ep5 = buildDevStageJump(5, trainees, { ...base, biasId: 'G01' });
  assert.equal(ep5.state.episode, 5);
  assert.equal(ep5.phase, 'CONCEPT');
  assert.equal(ep5.trainees.filter((t) => !t.eliminated).length, 33);
  assert.equal(ep5.trainees.find((t) => t.id === 'G01')?.eliminated, false);

  const ep7 = buildDevStageJump(7, trainees, { ...base, biasId: 'K01' });
  assert.equal(ep7.state.episode, 7);
  assert.equal(ep7.phase, 'FINAL');
  assert.equal(ep7.trainees.filter((t) => !t.eliminated).length, 22);
});
