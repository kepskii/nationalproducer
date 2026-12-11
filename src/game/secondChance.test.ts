import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { rescueCandidates, revive, simulateStage } from './secondChance';

test('special comeback: mengambil semua yang gugur, menampilkan komentar mentor, 2 terbaik bergabung menjadi 24 peserta', () => {
  const base = createInitialTrainees().map((t, i) => ({
    ...t,
    points: 20000 - i * 10,
    eliminated: i >= 22,
    eliminatedEp: i >= 33 && i < 66 ? 4 : i >= 22 ? 5 : undefined,
  }));
  const candidates = rescueCandidates(base);
  assert.ok(candidates.length > 0);
  assert.equal(candidates.length, 96 - 22);
  assert.ok(candidates.every((c) => c.eliminated));

  const five = candidates.slice(0, 5).map((t) => t.id);
  const scores = simulateStage(base, five);
  assert.equal(scores.length, 5);
  assert.ok(scores[0].score >= scores[1].score && scores[1].score >= scores[4].score);
  scores.forEach((s) => {
    assert.ok(typeof s.comment === 'string' && s.comment.length > 15);
  });

  const res = revive(base, scores.slice(0, 2).map((s) => s.id));
  assert.equal(res.length, 96);
  assert.equal(res.filter((t) => !t.eliminated).length, 24);
});

test('revive mencatat episode eliminasi awal peserta comeback', async () => {
  const { createInitialTrainees } = await import('../data/roster');
  const { revive } = await import('./secondChance');
  const ts = createInitialTrainees(() => 0.5);
  ts[40].eliminated = true;
  ts[40].eliminatedEp = 4;
  const out = revive(ts, [ts[40].id]);
  const back = out.find((t) => t.id === ts[40].id)!;
  assert.equal(back.revived, true);
  assert.equal(back.eliminatedFromEp, 4);
  assert.equal(back.eliminated, false);
});
