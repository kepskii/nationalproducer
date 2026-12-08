import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { createDefaultState } from './engine';
import { pickRelations, relationEpilogue, withRelation } from './relations';

test('sahabat dan rival muncul di tiap episode dan menambah ikatan', () => {
  const t = createInitialTrainees();
  const bias = t[0];
  const state = { ...createDefaultState(1), biasId: bias.id, ...pickRelations(t, bias.id) };
  assert.notEqual(state.friendId, state.rivalId);
  const base = [{ speaker: 'a', text: 'a' }, { speaker: 'b', text: 'b' }];
  for (let ep = 1; ep <= 5; ep++) {
    const lines = withRelation(base, ep, bias, t, state);
    assert.equal(lines.length, 3);
    assert.equal(Object.values(lines[1].choices![0].action(state))[0], 1);
  }
  assert.equal(relationEpilogue(t, state).length, 2);
});
