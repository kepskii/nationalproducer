import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { rescueCandidates, revive, simulateStage } from './secondChance';

test('special comeback: 2 terbaik dari 5 bergabung menjadi 24 peserta', () => {
  const base = createInitialTrainees().map((t, i) => ({ ...t, points: 20000 - i * 10, eliminated: i >= 22 }));
  const five = rescueCandidates(base).slice(0, 5).map((t) => t.id);
  const scores = simulateStage(base, five);
  assert.equal(scores.length, 5);
  assert.ok(scores[0].score >= scores[1].score && scores[1].score >= scores[4].score);
  const res = revive(base, scores.slice(0, 2).map((s) => s.id));
  assert.equal(res.length, 96);
  assert.equal(res.filter((t) => !t.eliminated).length, 24);
});
