import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import {
  calculateEpisode1Results,
  calculateEpisode2Results,
  calculateEpisode3Results,
  calculateEpisode4Results,
  calculateEpisode5Results,
  createDefaultState,
  drawEp3RandomSupportAndBracket,
  evaluateAuditionGrade,
  generateEp2Bracket,
  generateEp4TeamsAndBracket,
  generateEp5TeamsAndBracket,
  getEp2QuotaStatus,
  performReEvaluation,
  simulateQuickJump,
} from './engine';

function makeSeededRng(seed = 123456) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('roster contains 96 unique characters with 32 K, 32 J, 32 G and 19 Grade F', () => {
  const rng = makeSeededRng(42);
  const trainees = createInitialTrainees(rng);
  assert.equal(trainees.length, 96);
  assert.equal(new Set(trainees.map((t) => t.id)).size, 96);
  assert.equal(trainees.filter((t) => t.cat === 'K').length, 32);
  assert.equal(trainees.filter((t) => t.cat === 'J').length, 32);
  assert.equal(trainees.filter((t) => t.cat === 'G').length, 32);
  assert.equal(trainees.filter((t) => t.grade === 'F').length, 19);
});

test('audition evaluation upgrades grade on high accuracy', () => {
  const rng = makeSeededRng(7);
  const trainees = createInitialTrainees(rng);
  const res = evaluateAuditionGrade(trainees, 'J05', 1800, 0.9, rng);
  assert.equal(res.newGrade, 'B'); // Ueno Ritsuki starts C -> B
});

test('episode 2 quota enforces 2A, 2BCD, 1F and excludes Ep 1 supports & Bias', () => {
  const rng = makeSeededRng(10);
  const trainees = createInitialTrainees(rng);
  const biasId = 'K01';
  const ep1SupportIds = ['K02', 'K06', 'K16', 'K26'];

  const invalid = getEp2QuotaStatus(trainees, biasId, ep1SupportIds, [
    'J01',
    'J02',
    'J03',
    'K07',
    'K28',
  ]);
  assert.equal(invalid.ok, false);

  const valid = getEp2QuotaStatus(trainees, biasId, ep1SupportIds, [
    'J01',
    'J02',
    'K07',
    'K08',
    'K28',
  ]);
  assert.equal(valid.ok, true);
  assert.equal(valid.totalReq, 5);
});

test('full 5-episode progression cuts down 96 -> 66 -> 33 -> 22 -> 11', () => {
  const rng = makeSeededRng(99);
  let trainees = createInitialTrainees(rng);
  let state = createDefaultState(1);
  const biasId = 'G01'; // Carmen
  state.biasId = biasId;
  state.ep1SupportIds = ['K02', 'J01', 'G02', 'K26'];
  state.auditionScore = 1500;
  state.themeScore = 1900;
  state.themeAcc = 0.88;

  // Ep 1
  const r1 = calculateEpisode1Results(trainees, state, rng);
  trainees = r1.trainees;
  state = r1.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 96);

  // Ep 2: Pick 5 supports (2A, 2BCD, 1F) + 18 groups across 9 songs
  state.episode = 2;
  state.ep2SupportIds = ['K03', 'J02', 'G10', 'G11', 'K28'];
  state.ep2SongIdx = 0;
  const br2 = generateEp2Bracket(trainees, biasId, state.ep2SupportIds, 0, 'Aurora XI', rng);
  assert.equal(br2.bracket.length, 9);
  const totalAssignedEp2 = br2.bracket.reduce(
    (sum, m) => sum + m.teamA.members.length + m.teamB.members.length,
    0
  );
  assert.equal(totalAssignedEp2, 96);

  state.ep2Bracket = br2.bracket;
  state.ep2RivalGroupName = br2.rivalGroupName;
  state.ep2PuzzleScore = 500;
  state.ep2RhythmScore = 1800;
  state.ep2RhythmAcc = 0.85;
  state.ep2OsuScore = 880;
  const r2 = calculateEpisode2Results(trainees, state, rng);
  trainees = r2.trainees;
  state = r2.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 66);

  // Ep 3: Re-eval + Position Battle (11 units) -> 33 survivors
  const re = performReEvaluation(trainees, state, rng);
  trainees = re.trainees;
  state = re.state;
  const draw3 = drawEp3RandomSupportAndBracket(trainees, biasId, 0, 'Starlight Unit', rng);
  assert.equal(draw3.ep3SupportIds.length, 5);
  assert.equal(draw3.teams.length, 11);
  assert.equal(
    draw3.teams.reduce((s, t) => s + t.members.length, 0),
    66
  );

  state.ep3SupportIds = draw3.ep3SupportIds;
  state.ep3Teams = draw3.teams;
  state.ep3SeqScore = 800;
  state.ep3RhythmScore = 1900;
  state.ep3OsuScore = 880;
  const r3 = calculateEpisode3Results(trainees, state, rng);
  trainees = r3.trainees;
  state = r3.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 33);

  // Ep 4: Concept Evaluation (6 teams, 2 manual + 3 random) -> 22 finalists
  state.episode = 4;
  const surv4Ids = trainees.filter((t) => !t.eliminated && t.id !== biasId).map((t) => t.id);
  state.ep4ManualIds = surv4Ids.slice(0, 2);
  const draw4 = generateEp4TeamsAndBracket(trainees, biasId, state.ep4ManualIds, 1, 'XI Mirage', rng);
  assert.equal(draw4.randomIds.length, 3);
  assert.equal(draw4.teams.length, 6);
  assert.equal(
    draw4.teams.reduce((s, t) => s + t.members.length, 0),
    33
  );

  state.ep4RandomIds = draw4.randomIds;
  state.ep4SupportIds = draw4.ep4SupportIds;
  state.ep4Teams = draw4.teams;
  state.ep4StudioScore = 1100;
  state.ep4RhythmScore = 2000;
  state.ep4OsuScore = 1100;
  const r4 = calculateEpisode4Results(trainees, state, rng);
  trainees = r4.trainees;
  state = r4.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 22);

  // Ep 5: Final Debut Night (11 vs 11) -> 11 Debut
  state.episode = 5;
  trainees.filter((t) => t.eliminated).slice(0, 2).forEach((t) => (t.eliminated = false)); // comeback
  const surv5Ids = trainees.filter((t) => !t.eliminated && t.id !== biasId).map((t) => t.id);
  state.ep5SupportIds = surv5Ids.slice(0, 3);
  const draw5 = generateEp5TeamsAndBracket(trainees, biasId, state.ep5SupportIds, 0, 'AURORA XI', rng);
  assert.equal(draw5.teams.length, 3);
  draw5.teams.forEach((t) => assert.equal(t.members.length, 8));
  assert.equal(new Set(draw5.teams.flatMap((t) => t.members)).size, 24);

  state.ep5Teams = draw5.teams;
  state.ep5RhythmScore = 2200;
  state.ep5OsuScore = 1100;
  const r5 = calculateEpisode5Results(trainees, state, rng);
  trainees = r5.trainees;
  state = r5.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 11);
  assert.equal(state.finalFinished, true);
});

test('quick jump simulations produce exact survivor counts for Ep 2, 3, 4, and 5', () => {
  const rng = makeSeededRng(2026);
  for (const ep of [2, 3, 4, 5] as const) {
    const trainees = createInitialTrainees(rng);
    const state = createDefaultState(ep);
    state.biasId = 'K01';
    const res = simulateQuickJump(trainees, state, ep, rng);
    const alive = res.trainees.filter((t) => !t.eliminated).length;
    const expected = ep === 2 ? 96 : ep === 3 ? 66 : ep === 4 ? 33 : 22;
    assert.equal(alive, expected);
    assert.equal(res.trainees.find((t) => t.id === 'K01')?.eliminated, false);
  }
});
