import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDebutHeadline, GAME_PUBLIC_LABEL, GAME_PUBLIC_URL } from './shareCard';

test('formatDebutHeadline renders clean English date phrasing', () => {
  const headline = formatDebutHeadline(new Date('2026-12-08T12:00:00Z'));
  assert.equal(headline, 'On December 8, 2026, debuted from National Producer XI');
  assert.equal(GAME_PUBLIC_LABEL, 'nationalproducer.ai.studio');
  assert.equal(GAME_PUBLIC_URL, 'https://nationalproducer.ai.studio');
});
