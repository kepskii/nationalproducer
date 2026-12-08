import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { buildSpeech } from './drama';

test('11 speech debut tidak ada kalimat yang berulang', () => {
  const t = createInitialTrainees();
  for (let season = 0; season < 154; season++) {
    const parts = t.slice(0, 11).flatMap((x, i) =>
      buildSpeech(x, i + 1, false, season).split(/(?<=[.!?…]) /)
    ).filter((s) => s.length > 25);
    assert.equal(new Set(parts).size, parts.length, `season ${season}`);
  }
});
