import test from 'node:test';
import assert from 'node:assert/strict';
import { interimOrder, interimRankOf, visibleRange, zoneOf } from '../components/InterimRank';
import { createInitialTrainees } from '../data/roster';

test('posisi sementara diurutkan dari poin tertinggi dan mengabaikan yang tereliminasi', () => {
  const ts = createInitialTrainees().map((t, i) => ({ ...t, points: 1000 - i }));
  ts[0].eliminated = true;
  const order = interimOrder(ts);
  assert.equal(order[0].id, ts[1].id);
  assert.equal(interimRankOf(ts, ts[1].id), 1);
  assert.equal(interimRankOf(ts, ts[0].id), 0);
  ts[5].points = 5000;
  assert.equal(interimRankOf(ts, ts[5].id), 1);
});

test('zoneOf membagi Top 11 / Aman / Bahaya di batas yang benar', () => {
  assert.equal(zoneOf(1), 'TOP');
  assert.equal(zoneOf(11), 'TOP');
  assert.equal(zoneOf(12), 'SAFE');
  assert.equal(zoneOf(66), 'SAFE');
  assert.equal(zoneOf(67), 'DANGER');
});

test('visibleRange: jendela di sekitar bias, atau semua bila diperluas/pendek', () => {
  assert.deepEqual(visibleRange(10, 3, false), { start: 0, end: 10 });
  assert.deepEqual(visibleRange(55, -1, false), { start: 0, end: 12 });
  assert.deepEqual(visibleRange(55, 30, false), { start: 26, end: 38 });
  assert.deepEqual(visibleRange(55, 54, false), { start: 43, end: 55 });
  assert.deepEqual(visibleRange(55, 0, false), { start: 0, end: 12 });
  assert.deepEqual(visibleRange(55, 30, true), { start: 0, end: 55 });
});
