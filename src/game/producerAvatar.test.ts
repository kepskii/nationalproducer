import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeSquareCropBox,
  estimateDataUrlBytes,
  isCustomProducerAvatar,
  MAX_STORED_DATA_URL_LEN,
} from './producerAvatarUtils';

test('computeSquareCropBox center-crops landscape photo to <=256px square', () => {
  const crop = computeSquareCropBox(1920, 1080, 256);
  assert.deepEqual(crop, {
    sx: 420,
    sy: 0,
    sSize: 1080,
    outSize: 256,
  });
});

test('computeSquareCropBox center-crops portrait photo and caps small images cleanly', () => {
  const tall = computeSquareCropBox(900, 1600, 256);
  assert.deepEqual(tall, {
    sx: 0,
    sy: 350,
    sSize: 900,
    outSize: 256,
  });

  const small = computeSquareCropBox(120, 160, 256);
  assert.deepEqual(small, {
    sx: 0,
    sy: 20,
    sSize: 120,
    outSize: 120,
  });
});

test('isCustomProducerAvatar accepts compact image data URLs and rejects oversized or invalid strings', () => {
  assert.equal(isCustomProducerAvatar('data:image/webp;base64,AAAA'), true);
  assert.equal(isCustomProducerAvatar('male'), false);
  assert.equal(isCustomProducerAvatar('https://example.com/photo.jpg'), false);
  assert.equal(
    isCustomProducerAvatar('data:image/jpeg;base64,' + 'A'.repeat(MAX_STORED_DATA_URL_LEN)),
    false
  );
});

test('estimateDataUrlBytes estimates decoded payload size accurately', () => {
  const b64 = 'A'.repeat(40_000);
  const bytes = estimateDataUrlBytes(`data:image/jpeg;base64,${b64}`);
  assert.equal(bytes, 30_000);
});
