import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMb, isValidMediaContentType, ASSET_CATALOG } from './assetLoader';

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

test('ASSET_CATALOG includes both opening intro video and stage performance video', () => {
  const opening = ASSET_CATALOG.find((a) => a.url.includes('gemini_generated_video'));
  const stage = ASSET_CATALOG.find((a) => a.url.includes('IMG_4011_2c299be3'));
  assert.ok(opening, 'Opening intro video must be cataloged');
  assert.ok(stage, 'Stage performance video must be cataloged');
  assert.equal(opening.kind, 'video');
  assert.equal(stage.kind, 'video');
});
