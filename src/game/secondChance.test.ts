import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { drawRescued, rescueCandidates, resolveSecondChance } from './secondChance';

test('second chance: 3 diselamatkan, tetap 22 finalis, bias aman', () => {
  const base = createInitialTrainees().map((t, i) => ({ ...t, points: 20000 - i * 10, eliminated: i >= 22 }));
  const bias = base[21].id;
  for (let n = 0; n < 300; n++) {
    const pool = rescueCandidates(base);
    assert.equal(pool.length, 11);
    const saved = drawRescued(pool, pool[0].id);
    assert.equal(new Set(saved).size, 3);
    const res = resolveSecondChance(base, saved, bias, 0);
    assert.equal(res.trainees.length, 96);
    assert.equal(res.trainees.filter((t) => !t.eliminated).length, 22);
    assert.equal(res.outIds.length, 3);
    assert.equal(res.trainees.find((t) => t.id === bias)!.eliminated, false);
  }
});
