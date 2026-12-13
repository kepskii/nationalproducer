import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEp7FinalDrama } from './stories';
import { createInitialTrainees } from '../data/roster';
import { createDefaultState } from './engine';

test('Ep7 dibuka dengan adegan malam sebelum final (scene dorm → stage) sebelum MC Kenny', () => {
  const ts = createInitialTrainees();
  const bias = ts[5];
  const state: any = {
    ...createDefaultState(1),
    biasId: bias.id,
    ep5DebutName: 'AURORA XI',
    lostBiases: [{ id: ts[2].id, name: ts[2].name, ep: 4 }],
    ep5Teams: [{ isPlayer: true, title: 'XI: Test', members: [bias.id, ts[1].id, ts[2].id], fit: [], songId: 0 }],
  };
  const { lines } = buildEp7FinalDrama(bias, ts, state);
  assert.equal(lines[0].scene, 'dorm');
  assert.ok(lines[1].text.includes(ts[2].name), 'menyebut bias yang hilang');
  assert.ok(lines[2].choices && lines[2].choices.length === 2);
  assert.equal(lines[3].scene, 'stage');
  const patch = lines[2].choices![1].action!({ ...state, ep5StageBonus: 0 });
  assert.equal(patch.ep5StageBonus, 200);
  assert.ok(lines.findIndex((l) => /Kenny/.test(l.speaker)) > 3);
});
