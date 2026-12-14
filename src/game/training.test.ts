import test from 'node:test';
import assert from 'node:assert/strict';
import { buySkill, canAffordAny, nextSkillCost, skillBonusPoints, skillLevel, trainingGain, SKILL_COST } from './training';

test('TP dari penampilan dibatasi 5..40 dan naik seiring skor/akurasi', () => {
  assert.equal(trainingGain(0, 0), 5);
  assert.ok(trainingGain(30000, 0.8) > trainingGain(8000, 0.5));
  assert.equal(trainingGain(500000, 1), 40);
});

test('beli skill: TP berkurang, level naik, berhenti di level 3', () => {
  let s: any = { trainingPoints: 200, skills: {} };
  assert.equal(canAffordAny(s), true);
  for (let i = 0; i < 3; i++) {
    const p = buySkill(s, 'vocal');
    assert.ok(p);
    s = { ...s, ...p };
  }
  assert.equal(skillLevel(s, 'vocal'), 3);
  assert.equal(s.trainingPoints, 200 - SKILL_COST[0] - SKILL_COST[1] - SKILL_COST[2]);
  assert.equal(buySkill(s, 'vocal'), null);
  assert.equal(nextSkillCost(s, 'vocal'), null);
});

test('TP kurang tidak bisa membeli', () => {
  const s: any = { trainingPoints: 10, skills: {} };
  assert.equal(canAffordAny(s), false);
  assert.equal(buySkill(s, 'rap'), null);
});

test('bonus poin: semua skill + ekstra untuk posisi Ep4 yang cocok', () => {
  const s: any = { skills: { vocal: 2, dance: 1 }, ep3Pos: 'Vocal' };
  assert.equal(skillBonusPoints(s, 'BATTLE'), 3 * 1500);
  assert.equal(skillBonusPoints(s, 'POSITION'), 3 * 1500 + 2 * 3000);
  assert.equal(skillBonusPoints({ ...s, ep3Pos: 'Rap' }, 'POSITION'), 3 * 1500);
});
