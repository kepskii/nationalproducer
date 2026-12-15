import test from 'node:test';
import assert from 'node:assert/strict';
import { coverflowStyle } from '../utils/coverflow';

test('kartu tengah tegak, penuh, paling depan', () => {
  const s = coverflowStyle(0);
  assert.match(s.transform, /rotateY\(-?0deg\)/);
  assert.match(s.transform, /scale\(1\)/);
  assert.equal(s.opacity, 1);
  assert.equal(s.zIndex, 100);
});

test('tetangga mengecil, miring berlawanan arah, lebih redup, lebih belakang', () => {
  const l = coverflowStyle(-1);
  const r = coverflowStyle(1);
  const far = coverflowStyle(2);
  assert.ok(l.opacity < 1 && l.opacity > far.opacity);
  assert.ok(l.zIndex < 100 && far.zIndex < l.zIndex);
  assert.match(l.transform, /rotateY\(38deg\)/);
  assert.match(r.transform, /rotateY\(-38deg\)/);
  assert.match(l.transform, /scale\(0\.86\)/);
});

test('jauh sekali tetap terbatas (tidak negatif / tidak meledak)', () => {
  const s = coverflowStyle(50);
  assert.ok(s.opacity >= 0.28);
  assert.match(s.transform, /scale\(0\.72\)/);
});
