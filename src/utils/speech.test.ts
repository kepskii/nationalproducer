import test from 'node:test';
import assert from 'node:assert/strict';
import { speechLangTag, typedLength } from './speech';

test('speechLangTag maps game languages to BCP-47 tags', () => {
  assert.equal(speechLangTag('id'), 'id-ID');
  assert.equal(speechLangTag('ja'), 'ja-JP');
  assert.equal(speechLangTag('ko'), 'ko-KR');
  assert.equal(speechLangTag('xx'), 'en-US');
});

test('typedLength grows monotonically, finishes within the cap, and never exceeds total', () => {
  const total = 120;
  let prev = 0;
  for (let t = 0; t <= 3000; t += 50) {
    const n = typedLength(t, total);
    assert.ok(n >= prev && n <= total);
    prev = n;
  }
  assert.equal(typedLength(1600, total), total);
  assert.equal(typedLength(0, total), 0);
  assert.equal(typedLength(500, 0), 0);
  assert.equal(typedLength(240, 10), 10);
});
