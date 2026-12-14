import test from 'node:test';
import assert from 'node:assert/strict';
import { assistBiasPlacement, normalAssistMaxRank, createDefaultState } from './engine';
import { createInitialTrainees } from '../data/roster';

const setup = (biasIdx: number, cut: number, episode: 3 | 4 | 5 | 7) => {
  const ts = createInitialTrainees().map((t, i) => ({ ...t, points: 100000 - i * 500, eliminated: i >= cut, eliminatedEp: i >= cut ? episode : undefined }));
  const state: any = { ...createDefaultState(1), biasId: ts[biasIdx].id, episode, difficulty: 'NORMAL' };
  return { ts, state, bias: ts[biasIdx] };
};

test('Normal: bias yang tersingkir diselamatkan dan jumlah lolos tetap sama', () => {
  const { ts, state, bias } = setup(80, 66, 3);
  const r = assistBiasPlacement(ts, state, 66, normalAssistMaxRank('BATTLE'));
  assert.equal(r.changed, true);
  const b = r.trainees.find((t) => t.id === bias.id)!;
  assert.equal(b.eliminated, false);
  assert.equal(r.trainees.filter((t) => !t.eliminated).length, 66);
  const alive = r.trainees.filter((t) => !t.eliminated).sort((a, c) => c.points - a.points);
  assert.equal(alive.findIndex((t) => t.id === bias.id) + 1, 30);
});

test('Normal: bias yang sudah aman tidak diubah', () => {
  const { ts, state } = setup(4, 33, 4);
  const r = assistBiasPlacement(ts, state, 33, normalAssistMaxRank('POSITION'));
  assert.equal(r.changed, false);
});

test('Normal final: peringkat 1-3 mengikuti akurasi final', () => {
  assert.equal(normalAssistMaxRank('FINAL', 0.9), 1);
  assert.equal(normalAssistMaxRank('FINAL', 0.7), 2);
  assert.equal(normalAssistMaxRank('FINAL', 0.3), 3);
  const { ts, state, bias } = setup(20, 11, 7);
  const r = assistBiasPlacement(ts, state, 11, 3);
  assert.equal(r.trainees.findIndex((t) => t.id === bias.id) + 1, 3);
  assert.equal(r.trainees.slice(0, 11).filter((t) => !t.eliminated).length, 11);
});
