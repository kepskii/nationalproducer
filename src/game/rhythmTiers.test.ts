import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBeatSyncedNotes, TIER_RULES } from './rhythmChart';
import type { BeatMap } from '../utils/beatMap';

const bm = (): BeatMap => {
  const beatMs = 500;
  const beats: number[] = [];
  const halfBeats: number[] = [];
  for (let t = 0; t < 60000; t += beatMs) {
    beats.push(t);
    halfBeats.push(t + beatMs / 2);
  }
  return { bpm: 120, beatMs, offsetMs: 0, beats, halfBeats, durationMs: 60000 } as unknown as BeatMap;
};

const stats = (tier: 'NORMAL' | 'HARD' | 'NIGHTMARE') => {
  let holds = 0, doubles = 0, total = 0;
  for (let r = 0; r < 20; r++) {
    const { notes } = buildBeatSyncedNotes('BATTLE', bm(), 0, 60000, 'NORMAL', tier);
    total += notes.length;
    holds += notes.filter((n) => n.holdMs).length;
    const byTime = new Map<number, number>();
    notes.forEach((n) => byTime.set(n.targetTime, (byTime.get(n.targetTime) ?? 0) + 1));
    doubles += [...byTime.values()].filter((c) => c >= 2).length;
    // tidak ada dua note di jalur yang sama saat note panjang masih ditahan
    for (const h of notes.filter((n) => n.holdMs)) {
      const clash = notes.find((n) => n !== h && n.lane === h.lane && n.targetTime > h.targetTime - 1 && n.targetTime < h.targetTime + h.holdMs! + 59);
      assert.equal(clash, undefined);
    }
  }
  return { holds, doubles, total };
};

test('Normal tidak punya note panjang atau dobel', () => {
  const s = stats('NORMAL');
  assert.equal(s.holds, 0);
  assert.equal(s.doubles, 0);
});

test('Sulit & Neraka makin banyak note panjang + dobel', () => {
  const n = stats('NORMAL'), h = stats('HARD'), x = stats('NIGHTMARE');
  assert.ok(h.holds > 0 && h.doubles > 0);
  assert.ok(x.holds > h.holds);
  assert.ok(x.doubles > h.doubles);
  assert.ok(x.total > n.total);
  assert.ok(TIER_RULES.NIGHTMARE.hitWindow < TIER_RULES.HARD.hitWindow && TIER_RULES.HARD.hitWindow < TIER_RULES.NORMAL.hitWindow);
});
