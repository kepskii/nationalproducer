import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { buildPyramidTiers, buildSparklineCoordinates } from './ranking';

test('buildPyramidTiers splits top 11 into 1-4-6 pyramid rows', () => {
  const trainees = createInitialTrainees();
  const tiers = buildPyramidTiers(trainees);

  assert.equal(tiers.peak?.rank, 1);
  assert.equal(tiers.row2.length, 4);
  assert.deepEqual(
    tiers.row2.map((e) => e.rank),
    [2, 3, 4, 5]
  );
  assert.equal(tiers.row3.length, 6);
  assert.deepEqual(
    tiers.row3.map((e) => e.rank),
    [6, 7, 8, 9, 10, 11]
  );
});

test('buildSparklineCoordinates outputs valid SVG polyline point pairs', () => {
  const t = createInitialTrainees()[0];
  const pts = buildSparklineCoordinates(t, 3, 2);
  const pairs = pts.split(' ');
  assert.equal(pairs.length, 4);
  for (const pair of pairs) {
    const [x, y] = pair.split(',').map(Number);
    assert.ok(Number.isFinite(x) && x >= 0 && x <= 58);
    assert.ok(Number.isFinite(y) && y >= 2 && y <= 16);
  }
});
