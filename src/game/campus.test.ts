import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultState } from './engine';
import { clampWalkPosition, getNextCampusMission } from './campus';

test('new game campus mission points to AGENCY when biasId is null', () => {
  const s = createDefaultState(1);
  const m = getNextCampusMission(s);
  assert.equal(m.targetBuilding, 'AGENCY');
  assert.equal(m.targetScreen, 'BIAS');
});

test('episode 1 post-audition mission routes to PRACTICE for support', () => {
  const s = { ...createDefaultState(1), biasId: 'K01', gradesRevealed: true };
  const m = getNextCampusMission(s);
  assert.equal(m.targetBuilding, 'PRACTICE');
  assert.equal(m.targetScreen, 'SUPPORT');
});

test('episode 5 progression routes FINAL -> SUPPORT -> STAGE -> PODIUM', () => {
  const base = { ...createDefaultState(5), episode: 5 as const, biasId: 'K01' };
  assert.equal(getNextCampusMission(base).targetScreen, 'FINAL');

  const withSong = { ...base, ep5SongId: 0 };
  assert.equal(getNextCampusMission(withSong).targetScreen, 'SUPPORT');

  const withSup = { ...withSong, ep5SupportIds: ['K02', 'J01', 'G01'] };
  assert.equal(getNextCampusMission(withSup).targetBuilding, 'STAGE');
  assert.equal(getNextCampusMission(withSup).targetScreen, 'BRACKET');

  const finished = { ...withSup, finalFinished: true };
  assert.equal(getNextCampusMission(finished).targetBuilding, 'PODIUM');
  assert.equal(getNextCampusMission(finished).targetScreen, 'FINAL_DEBUT');
});

test('clampWalkPosition keeps player sprite inside playable campus bounds', () => {
  const p = clampWalkPosition(-10, 120);
  assert.equal(p.x, 8);
  assert.equal(p.y, 86);
});
