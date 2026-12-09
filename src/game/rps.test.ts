import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRound, simulateDuel } from './rps';

test('seri bila semua sama atau semua beda', () => {
  assert.deepEqual(resolveRound(['a', 'b', 'c'], { a: 'batu', b: 'batu', c: 'batu' }), ['a', 'b', 'c']);
  assert.deepEqual(resolveRound(['a', 'b', 'c'], { a: 'batu', b: 'gunting', c: 'kertas' }), ['a', 'b', 'c']);
});
test('batu kalahkan gunting, kertas kalahkan batu', () => {
  assert.deepEqual(resolveRound(['a', 'b', 'c'], { a: 'batu', b: 'batu', c: 'gunting' }), ['a', 'b']);
  assert.deepEqual(resolveRound(['a', 'b'], { a: 'batu', b: 'kertas' }), ['b']);
});
test('simulasi selalu menghasilkan 1 pemenang dan 2 kalah', () => {
  for (let i = 0; i < 100; i++) {
    const r = simulateDuel(['x', 'y', 'z']);
    assert.equal(r.losers.length, 2);
    assert.ok(!r.losers.includes(r.winner));
  }
});
