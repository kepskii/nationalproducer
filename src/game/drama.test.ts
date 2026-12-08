import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { shakeRanking } from './drama';

test('shakeRanking menjaga yang lolos, dan bias tidak selalu #1', () => {
  const base = createInitialTrainees().map((t, i) => ({ ...t, points: 10000 - i, eliminated: i >= 22 }));
  const id = base[0].id;
  let first = 0;
  for (let n = 0; n < 500; n++) {
    const res = shakeRanking(base, id, 1);
    assert.deepEqual(
      res.slice(0, 22).map((t) => t.id).sort(),
      base.slice(0, 22).map((t) => t.id).sort()
    );
    if (res[0].id === id) first++;
  }
  assert.ok(first > 20 && first < 300, String(first));
});
