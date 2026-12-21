import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from './roster';
import { localizeBio } from '../i18n/gameData';

test('every trainee has a short self-intro in id/en/ko/ja that is unique and not copied across languages', () => {
  const ts = createInitialTrainees(() => 0.5, { fixedGrades: true });
  assert.equal(ts.length, 96);
  const seen = new Set<string>();
  for (const t of ts) {
    const id = localizeBio(t, 'id');
    const en = localizeBio(t, 'en');
    const ko = localizeBio(t, 'ko');
    const ja = localizeBio(t, 'ja');
    for (const s of [id, en, ko, ja]) assert.ok(s.length >= 15 && s.length <= 120, `${t.id} length ${s.length}`);
    assert.notEqual(id, en, `${t.id} en missing`);
    assert.notEqual(id, ko, `${t.id} ko missing`);
    assert.notEqual(id, ja, `${t.id} ja missing`);
    assert.match(ja, /[\u3040-\u30ff]/, `${t.id} ja has no kana`);
    assert.ok(!seen.has(id), `${t.id} duplicate bio`);
    seen.add(id);
  }
});
