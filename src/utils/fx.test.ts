import test from 'node:test';
import assert from 'node:assert/strict';
import { countUpValue, makeParticles, stepParticle } from './fx';

test('countUpValue: mulai di from, berakhir di to, naik monoton (juga turun)', () => {
  assert.equal(countUpValue(10, 50, 0), 10);
  assert.equal(countUpValue(10, 50, 1), 50);
  assert.equal(countUpValue(10, 50, 2), 50);
  assert.ok(countUpValue(10, 50, 0.5) > 10 && countUpValue(10, 50, 0.5) < 50);
  assert.equal(countUpValue(43, 1, 1), 1);
  assert.ok(countUpValue(43, 1, 0.4) < 43);
});

test('makeParticles/stepParticle: jumlah benar, jatuh karena gravitasi, akhirnya habis', () => {
  let n = 0;
  const rand = () => ((n = (n + 0.137) % 1), n);
  const ps = makeParticles(40, 400, 800, rand);
  assert.equal(ps.length, 40);
  assert.ok(ps.every((p) => p.vy < 0), 'semua menyembur ke atas');
  const p = ps[0];
  const vy0 = p.vy;
  stepParticle(p);
  assert.ok(p.vy > vy0, 'gravitasi menambah vy');
  let alive = true;
  for (let i = 0; i < 400 && alive; i++) alive = stepParticle(p);
  assert.equal(alive, false);
});
