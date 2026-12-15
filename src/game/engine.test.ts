import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import {
  calculateEpisode3BattleResults,
  calculateEpisode4PositionResults,
  calculateEpisode5ConceptResults,
  calculateEpisode7FinalResults,
  createDefaultState,
  drawEp1AuditionGroup,
  drawEp3RandomSupportAndBracket,
  evaluateAuditionGrade,
  evaluateThemeSongEp2,
  applyThemeCenter,
  generateEp2Bracket,
  generateEp4TeamsAndBracket,
  generateEp5TeamsAndBracket,
  getEp2QuotaStatus,
  performReEvaluation,
} from './engine';
import { rescueCandidates, revive, simulateStage } from './secondChance';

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

test('kelas awal diacak tiap permainan, komposisi tiap grup tetap', () => {
  const fixed = createInitialTrainees(makeSeededRng(1), { fixedGrades: true });
  const count = (list: typeof fixed, cat: string) => {
    const m: Record<string, number> = {};
    list.filter((t) => t.cat === cat).forEach((t) => (m[t.grade] = (m[t.grade] ?? 0) + 1));
    return m;
  };
  const seen = new Set<string>();
  for (let seed = 1; seed <= 30; seed++) {
    const t = createInitialTrainees(makeSeededRng(seed * 977));
    for (const cat of ['K', 'J', 'G']) assert.deepEqual(count(t, cat), count(fixed, cat), `seed ${seed} ${cat}`);
    t.forEach((x) => assert.equal(x.oldGrade, x.grade));
    seen.add(t.find((x) => x.id === 'K01')!.grade);
  }
  assert.ok(seen.size >= 3, `K01 hanya mendapat kelas: ${[...seen].join(',')}`);
});

test('episode 1 draws 3-4 members from same region and assigns audition classes A-F', () => {
  const rng = makeSeededRng(7);
  const trainees = createInitialTrainees(rng, { fixedGrades: true });
  const groupIds = drawEp1AuditionGroup(trainees, 'J05', rng);
  assert.ok(groupIds.length === 3 || groupIds.length === 4);
  assert.equal(groupIds[0], 'J05');
  groupIds.forEach((id) => {
    const member = trainees.find((t) => t.id === id);
    assert.equal(member?.cat, 'J');
  });

  const res = evaluateAuditionGrade(trainees, 'J05', 1800, 0.9, rng, groupIds);
  assert.equal(res.newGrade, 'B'); // Ueno Ritsuki starts C -> B
});

test('episode 3 quota enforces 2A, 2BCD, 1F and excludes Ep 1 supports & Bias', () => {
  const rng = makeSeededRng(10);
  const trainees = createInitialTrainees(rng, { fixedGrades: true });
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

test('full 7-episode progression covers Ep1 audition, Ep2 PICK THE XI +1000, Ep3 >5 drama & 66 cut, Ep4 position bonuses & 33 cut, Ep5 concept 130k & 22 cut, Ep6 comeback to 24, Ep7 debut 11', () => {
  const rng = makeSeededRng(99);
  let trainees = createInitialTrainees(rng);
  let state = createDefaultState(1);
  const biasId = 'G01'; // Carissa Dewi
  state.selectedRegion = 'G';
  state.biasId = biasId;
  state.votesRevealed = false;

  // Ep 1: Audition Group (3-4 same-region members) + Class Placement
  state.ep1AuditionIds = drawEp1AuditionGroup(trainees, biasId, rng);
  assert.ok(state.ep1AuditionIds.length >= 3 && state.ep1AuditionIds.length <= 4);
  const ep1Eval = evaluateAuditionGrade(trainees, biasId, 1600, 0.85, rng, state.ep1AuditionIds);
  trainees = ep1Eval.trainees;
  state.gradesRevealed = true;
  assert.equal(state.votesRevealed, false);
  assert.equal(trainees.filter((t) => !t.eliminated).length, 96);

  // Ep 2: Theme Song PICK THE XI evaluation -> rearrange classes + Center gets +1,000
  const ep2Theme = evaluateThemeSongEp2(trainees, state, 2100, 0.92, rng);
  assert.equal(ep2Theme.contenderIds.length, 3);
  assert.deepEqual(new Set(ep2Theme.contenderIds.map((id) => ep2Theme.trainees.find((t) => t.id === id)!.cat)), new Set(['K', 'J', 'G']));
  const losers = ep2Theme.contenderIds.slice(1);
  const centered = applyThemeCenter(ep2Theme.trainees, ep2Theme.state, ep2Theme.contenderIds[0], losers);
  trainees = centered.trainees;
  state = centered.state;
  const center = trainees.find((t) => t.id === ep2Theme.contenderIds[0]);
  assert.ok(center);
  assert.equal(center.bonusPoints, 1000);
  assert.equal(trainees.find((t) => t.id === losers[0])!.bonusPoints, 500);
  assert.equal(state.ep2CenterId, center.id);
  assert.equal(trainees.filter((t) => !t.eliminated).length, 96);

  // Ep 3: Group Battle Evaluation -> 18 teams across 9 songs, studio/online votes + >5 drama -> 66 survivors
  state.episode = 3;
  state.phase = 'BATTLE';
  state.ep1SupportIds = [...state.ep1AuditionIds];
  const ep3Pool = trainees.filter((t) => t.id !== biasId && !state.ep1SupportIds.includes(t.id));
  const picksA = ep3Pool.filter((t) => t.grade === 'A').slice(0, 2);
  const picksBCD = ep3Pool.filter((t) => ['B', 'C', 'D'].includes(t.grade)).slice(0, 2);
  const picksF = ep3Pool.filter((t) => t.grade === 'F').slice(0, 1);
  state.ep2SupportIds = [...picksA, ...picksBCD, ...picksF].map((t) => t.id);
  state.ep2SongIdx = 0;

  const br3 = generateEp2Bracket(trainees, biasId, state.ep2SupportIds, 0, 'Aurora XI', rng);
  assert.equal(br3.bracket.length, 9);
  assert.equal(
    br3.bracket.reduce((sum, m) => sum + m.teamA.members.length + m.teamB.members.length, 0),
    96
  );

  state.ep2Bracket = br3.bracket;
  state.ep2RivalGroupName = br3.rivalGroupName;
  state.ep2PuzzleScore = 500;
  state.ep2RhythmScore = 1800;
  state.ep2RhythmAcc = 0.85;
  state.ep2OsuScore = 880;
  const r3 = calculateEpisode3BattleResults(trainees, state, rng);
  trainees = r3.trainees;
  state = r3.state;
  assert.equal(state.votesRevealed, true);
  assert.ok(state.dramaEvents.length > 5);
  assert.ok(trainees.every((t) => (t.studioVotes ?? 0) > 0 && (t.onlineVotes ?? 0) > 0));
  assert.equal(trainees.filter((t) => !t.eliminated).length, 66);

  // Ep 4: Mentor Re-eval + Position Battle (11 units) -> +5k group #1 & +100k category #1 -> 33 survivors
  const re = performReEvaluation(trainees, state, rng);
  trainees = re.trainees;
  state = re.state;
  assert.equal(state.episode, 4);

  const draw4 = drawEp3RandomSupportAndBracket(trainees, biasId, 0, 'Starlight Unit', rng);
  assert.equal(draw4.ep3SupportIds.length, 5);
  assert.equal(draw4.teams.length, 11);
  assert.equal(
    draw4.teams.reduce((s, t) => s + t.members.length, 0),
    66
  );

  state.ep3SupportIds = draw4.ep3SupportIds;
  state.ep3Teams = draw4.teams;
  state.ep3SeqScore = 800;
  state.ep3RhythmScore = 1900;
  state.ep3OsuScore = 880;
  const r4 = calculateEpisode4PositionResults(trainees, state, rng);
  trainees = r4.trainees;
  state = r4.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 33);
  assert.equal(trainees.filter((t) => t.eliminatedEp === 4).length, 33);
  const catWinners = trainees.filter((t) => (t.bonusPoints ?? 0) >= 100000);
  assert.equal(catWinners.length, 3);
  catWinners.forEach((w) => {
    assert.ok(w.points >= 100000, `${w.name} must keep >= 100000 points, got ${w.points}`);
  });
  // Top 3 must be strictly the +100,000 category winners sorted descending by points
  assert.ok(trainees[0].points >= trainees[1].points && trainees[1].points >= trainees[2].points);
  assert.ok(trainees[0].points >= 100000 && trainees[1].points >= 100000 && trainees[2].points >= 100000);

  // Ep 5: Concept Evaluation (2 manual + 2 random = 5 members) -> 130,000 bonus split -> 22 finalists
  state.episode = 5;
  state.phase = 'CONCEPT';
  const surv5Ids = trainees.filter((t) => !t.eliminated && t.id !== biasId).map((t) => t.id);
  state.ep4ManualIds = surv5Ids.slice(0, 2);
  const draw5 = generateEp4TeamsAndBracket(trainees, biasId, state.ep4ManualIds, 1, 'XI Mirage', rng);
  assert.equal(draw5.randomIds.length, 2);
  assert.equal(draw5.ep4SupportIds.length, 4);
  assert.equal(draw5.teams.length, 6);
  assert.equal(
    draw5.teams.reduce((s, t) => s + t.members.length, 0),
    33
  );

  state.ep4RandomIds = draw5.randomIds;
  state.ep4SupportIds = draw5.ep4SupportIds;
  state.ep4Teams = draw5.teams;
  state.ep4StudioScore = 1100;
  state.ep4RhythmScore = 2000;
  state.ep4OsuScore = 1100;
  const r5 = calculateEpisode5ConceptResults(trainees, state, rng);
  trainees = r5.trainees;
  state = r5.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 22);

  // Ep 6: Special Comeback from all eliminated members -> 2 revived -> 24 finalists
  const ep4Pool = rescueCandidates(trainees);
  assert.equal(ep4Pool.length, 96 - 22);
  assert.ok(ep4Pool.every((t) => t.eliminated));
  const fiveIds = ep4Pool.slice(0, 5).map((t) => t.id);
  const cbScores = simulateStage(trainees, fiveIds, rng);
  assert.equal(cbScores.length, 5);
  assert.ok(cbScores.every((c) => c.comment.length > 10));
  trainees = revive(trainees, cbScores.slice(0, 2).map((c) => c.id));
  assert.equal(trainees.filter((t) => !t.eliminated).length, 24);

  // Ep 7: Final Debut Night (3 teams x 8 = 24) -> Top 11 Debut
  state.episode = 7;
  state.phase = 'FINAL';
  const surv7Ids = trainees.filter((t) => !t.eliminated && t.id !== biasId).map((t) => t.id);
  state.ep5SupportIds = surv7Ids.slice(0, 3);
  const draw7 = generateEp5TeamsAndBracket(trainees, biasId, state.ep5SupportIds, 0, 'AURORA XI', rng);
  assert.equal(draw7.teams.length, 3);
  draw7.teams.forEach((t) => assert.equal(t.members.length, 8));
  assert.equal(new Set(draw7.teams.flatMap((t) => t.members)).size, 24);

  state.ep5Teams = draw7.teams;
  state.ep5RhythmScore = 2200;
  state.ep5OsuScore = 1100;
  const r7 = calculateEpisode7FinalResults(trainees, state, rng);
  trainees = r7.trainees;
  state = r7.state;
  assert.equal(trainees.filter((t) => !t.eliminated).length, 11);
  // kelas tidak dipaksa jadi A di malam debut
  assert.ok(r7.trainees.some((t) => !t.eliminated && t.grade !== 'A'));
  assert.ok(r7.trainees.filter((t) => !t.eliminated || t.eliminatedEp === 7).every((t) => t.gradeShift === 0));
  assert.equal(state.finalFinished, true);
  const boards = state.ep5Teams.map((tm) => tm.liveBoard!);
  assert.ok(boards.every((b) => b && b.total === b.audience + b.streaming + b.online));
  assert.deepEqual(boards.map((b) => b.rank).sort(), [1, 2, 3]);
  assert.equal(state.ep5Teams.filter((tm) => tm.wonFinal).length, 1);
  const winner = state.ep5Teams.find((tm) => tm.wonFinal)!;
  assert.equal(winner.liveBoard!.rank, 1);

  // Verify realistic high rhythm scores don't create runaway blowouts and rivals can still win
  const totals = boards.map((b) => b.total);
  const ratio = Math.max(...totals) / Math.min(...totals);
  assert.ok(ratio < 1.6, `Final song scores too far apart: ${ratio}`);
});

test('Ep 7 debut song evaluation remains competitive even with high rhythm scores', () => {
  const baseTrainees = createInitialTrainees().map((t, idx) => ({
    ...t,
    eliminated: idx >= 24,
    points: 90000 - idx * 800,
  }));
  const biasId = baseTrainees[0].id;
  const draw7 = generateEp5TeamsAndBracket(
    baseTrainees,
    biasId,
    [baseTrainees[1].id, baseTrainees[2].id],
    0,
    'AURORA XI',
    makeSeededRng(99)
  );
  let rivalWins = 0;
  for (let s = 1; s <= 15; s++) {
    const st = createDefaultState(7);
    st.phase = 'FINAL';
    st.biasId = biasId;
    st.ep5SupportIds = [baseTrainees[1].id, baseTrainees[2].id];
    st.ep5Teams = draw7.teams;
    st.ep5RhythmScore = 18000;
    st.ep5RhythmAcc = 0.88;
    st.ep5OsuScore = 2200;
    const res = calculateEpisode7FinalResults(baseTrainees, st, makeSeededRng(s));
    const totals = res.state.ep5Teams.map((tm) => tm.liveBoard!.total);
    assert.ok(Math.max(...totals) / Math.min(...totals) < 1.65);
    if (!res.state.ep5Summary?.myWonFinal) rivalWins++;
  }
  assert.ok(rivalWins > 0, 'Expected rival teams to win at least once across 15 realistic runs');
});
