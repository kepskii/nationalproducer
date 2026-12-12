import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { createDefaultState, maybeUpsetBias } from './engine';

const setup = () => {
  const t = createInitialTrainees();
  const sorted = [...t].sort((a, b) => b.points - a.points);
  sorted.forEach((x, i) => { x.points = 1000 - i * 5; x.eliminated = i >= 66; });
  return { t: sorted, bias: sorted[3] };
};

test('vote upset: bias aman jatuh tepat di bawah garis, peserta di batas masuk', () => {
  const { t, bias } = setup();
  const st = { ...createDefaultState(1), biasId: bias.id, difficulty: 'NIGHTMARE' as const, episode: 3 as const };
  const r = maybeUpsetBias(t, st, 66, () => 0); // rng 0 → selalu terjadi
  assert.equal(r.upset, true);
  assert.equal(r.trainees.find((x) => x.id === bias.id)!.eliminated, true);
  assert.equal(r.trainees.filter((x) => !x.eliminated).length, 66);
});

test('vote upset: tidak terjadi bila rng tinggi atau bias sudah tersingkir', () => {
  const { t, bias } = setup();
  const st = { ...createDefaultState(1), biasId: bias.id, difficulty: 'NORMAL' as const, episode: 3 as const };
  assert.equal(maybeUpsetBias(t, st, 66, () => 0.99).upset, false);
  t.find((x) => x.id === bias.id)!.eliminated = true;
  assert.equal(maybeUpsetBias(t, st, 66, () => 0).upset, false);
});
