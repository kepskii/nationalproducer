import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { createDefaultState } from './engine';
import { getActiveStagePerformers, getTraineeStatProfile } from './stage';

test('getTraineeStatProfile elevates primary skill and keeps stats within 0-99', () => {
  const trainees = createInitialTrainees();
  const sample = trainees[0];
  const stats = getTraineeStatProfile(sample);

  assert.ok(stats.vocal >= 40 && stats.vocal <= 99);
  assert.ok(stats.dance >= 40 && stats.dance <= 99);
  assert.ok(stats.rap >= 35 && stats.rap <= 99);
  assert.ok(stats.charm >= 40 && stats.charm <= 99);
  assert.ok(stats.stamina >= 50 && stats.stamina <= 99);
});

test('getActiveStagePerformers centers bias first and includes up to 5 idols', () => {
  const trainees = createInitialTrainees();
  const state = createDefaultState(1);
  state.biasId = 'G01';
  state.phase = 'THEME';
  state.ep1SupportIds = ['K01', 'J01', 'K02', 'J02'];

  const performers = getActiveStagePerformers(trainees, state);
  assert.equal(performers.length, 5);
  assert.equal(performers[0].id, 'G01');
  assert.ok(performers.some((p) => p.id === 'K01'));
});
