import test from 'node:test';
import assert from 'node:assert/strict';
import { interimOrder, interimRankOf } from '../components/InterimRank';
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
