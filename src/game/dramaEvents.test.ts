import test from 'node:test';
import assert from 'node:assert/strict';
import { __defsForTest, rollDrama, DRAMA_UNIT } from './dramaEvents';

test('rollDrama: safe good = 0, bold fail negative & bigger than win', () => {
  for (const d of __defsForTest()) {
    const g = rollDrama(d, 'safe', 'X', 1000, () => 0.99);
    assert.equal(g.delta, 0);
    const b = rollDrama(d, 'bold', 'X', 1000, () => 0.99);
    assert.equal(b.delta, -2500);
    const w = rollDrama(d, 'bold', 'X', 1000, () => 0);
    assert.equal(w.delta, 1500);
  }
  assert.ok(DRAMA_UNIT.NIGHTMARE > DRAMA_UNIT.NORMAL);
});
