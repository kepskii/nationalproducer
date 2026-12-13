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

test('getActiveStagePerformers centers bias first and uses ep1AuditionIds in audition', () => {
  const trainees = createInitialTrainees();
  const state = createDefaultState(1);
  state.biasId = 'G01';
  state.phase = 'AUDITION';
  state.ep1AuditionIds = ['G01', 'G02', 'G03', 'G04'];

  const audPerformers = getActiveStagePerformers(trainees, state);
  assert.equal(audPerformers.length, 4);
  assert.equal(audPerformers[0].id, 'G01');

  state.phase = 'THEME';
  const themePerformers = getActiveStagePerformers(trainees, state);
  assert.equal(themePerformers.length, 1);
  assert.equal(themePerformers[0].id, 'G01');

  state.phase = 'BATTLE';
  state.ep2SupportIds = ['K01', 'J01', 'K02', 'J02', 'G05'];
  const battlePerformers = getActiveStagePerformers(trainees, state);
  assert.equal(battlePerformers.length, 6);
  assert.equal(battlePerformers[0].id, 'G01');
  assert.ok(battlePerformers.some((p) => p.id === 'K01'));
});
