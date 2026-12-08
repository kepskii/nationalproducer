import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeRhythmEnvelope } from './beatMap';

test('analyzeRhythmEnvelope detects ~125 BPM synthetic beat pulse accurately', () => {
  const sampleRate = 8000;
  const bpm = 125; // 480ms per beat
  const durationSec = 10;
  const samples = new Float32Array(sampleRate * durationSec);
  const offsetSec = 0.06;
  const beatSec = 60 / bpm;

  for (let t = offsetSec; t < durationSec; t += beatSec) {
    const start = Math.floor(t * sampleRate);
    for (let i = 0; i < 400 && start + i < samples.length; i++) {
      const env = Math.exp(-i / 90);
      samples[start + i] = Math.sin((2 * Math.PI * 110 * i) / sampleRate) * env;
    }
  }

  const map = analyzeRhythmEnvelope(samples, sampleRate);
  assert.ok(Math.abs(map.bpm - 125) <= 1.5, `Expected ~125 BPM, got ${map.bpm}`);
  assert.ok(map.beats.length >= 18);
  assert.ok(Math.abs(map.offsetMs - 60) <= 20, `Expected ~60ms offset, got ${map.offsetMs}`);
});

test('analyzeRhythmEnvelope analyzes mid-song slice accurately relative to startMs', () => {
  const sampleRate = 8000;
  const bpm = 100; // 600ms per beat
  const totalSec = 14;
  const samples = new Float32Array(sampleRate * totalSec);
  const startSec = 4;
  const localOffsetSec = 0.25;
  const beatSec = 60 / bpm;

  for (let t = startSec + localOffsetSec; t < totalSec; t += beatSec) {
    const start = Math.floor(t * sampleRate);
    for (let i = 0; i < 400 && start + i < samples.length; i++) {
      const env = Math.exp(-i / 90);
      samples[start + i] = Math.sin((2 * Math.PI * 110 * i) / sampleRate) * env;
    }
  }

  const map = analyzeRhythmEnvelope(samples, sampleRate, startSec * 1000);
  assert.ok(Math.abs(map.bpm - 100) <= 1.5, `Expected ~100 BPM, got ${map.bpm}`);
  assert.ok(Math.abs(map.offsetMs - 250) <= 20, `Expected ~250ms offset, got ${map.offsetMs}`);
  assert.equal(map.durationMs, (totalSec - startSec) * 1000);
});
