import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { drawSystemAB, getEp2QuotaStatus, generateEp4TeamsAndBracket, isLowClassBias } from './engine';
import { stageInfoFor } from '../components/ThemeStageInfo';

const setup = (grade: 'A' | 'C' | 'F') => {
  const t = createInitialTrainees();
  const bias = t.find((x) => x.grade === grade)!;
  return { t, bias };
};

test('bias kelas C/F: kuota = 3 rekan C-F, A/B tidak dihitung; sistem undi 1 A + 1 B', () => {
  for (const g of ['C', 'F'] as const) {
    const { t, bias } = setup(g);
    assert.ok(isLowClassBias(t, bias.id));
    const q = getEp2QuotaStatus(t, bias.id, [], []);
    assert.equal(q.lowBias, true);
    assert.equal(q.reqBCD, 3);
    assert.equal(q.reqA, 0);
    const cdf = t.filter((x) => x.id !== bias.id && ['C', 'D', 'F'].includes(x.grade)).slice(0, 3).map((x) => x.id);
    assert.equal(getEp2QuotaStatus(t, bias.id, [], cdf).ok, true);
    const a = t.find((x) => x.grade === 'A')!.id;
    assert.equal(getEp2QuotaStatus(t, bias.id, [], [...cdf.slice(0, 2), a]).ok, false);
    const ab = drawSystemAB(t, bias.id, cdf);
    assert.equal(ab.length, 2);
    assert.deepEqual(ab.map((id) => t.find((x) => x.id === id)!.grade), ['A', 'B']);
  }
});

test('bias kelas A memakai kuota lama; ep5 low-bias mendapat 1 A + 1 B acak', () => {
  const { t, bias } = setup('A');
  assert.equal(getEp2QuotaStatus(t, bias.id, [], []).lowBias, false);
  const low = setup('C');
  const draw = generateEp4TeamsAndBracket(low.t, low.bias.id, [], 0, 'X');
  assert.deepEqual(draw.randomIds.map((id) => low.t.find((x) => x.id === id)!.grade), ['A', 'B']);
});

test('stageInfoFor: tier 1 untuk A hingga tier 5 untuk F', () => {
  assert.equal(stageInfoFor('A').tier, 1);
  assert.equal(stageInfoFor('F').tier, 5);
  assert.ok(stageInfoFor('A').second <= 10);
});
