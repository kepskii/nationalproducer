import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMb, isValidMediaContentType } from './assetLoader';

test('formatMb formats bytes cleanly in MB', () => {
  assert.equal(formatMb(0), '0.0 MB');
  assert.equal(formatMb(1024 * 1024 * 12.14), '12.1 MB');
});

test('isValidMediaContentType rejects HTML SPA fallback and accepts real media', () => {
  assert.equal(isValidMediaContentType('text/html; charset=utf-8', 'audio'), false);
  assert.equal(isValidMediaContentType(null, 'audio'), false);
  assert.equal(isValidMediaContentType('audio/mpeg', 'audio'), true);
  assert.equal(isValidMediaContentType('video/mp4', 'video'), true);
  assert.equal(isValidMediaContentType('image/png', 'image'), true);
});
