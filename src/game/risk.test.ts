import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { applyPreEval, resolveRisk, ticketValue, withRisk } from './risk';
import {
  COLLECTOR_PHOTOCARDS,
  DEBUT_NIGHT_PHOTOCARDS,
  FULL_BODY_UNIFORM_CARDS,
  grantCollectorCards,
  GROUP_PHOTOCARDS,
  rarityFor,
  SPECIAL_EDITION_PHOTOCARDS,
  unlockTop11,
} from './photocards';
import { chatLine, tickerItems } from './live';
import { createDefaultState } from './engine';

const base = () => createInitialTrainees().map((t, i) => ({ ...t, points: 40000 - i * 300 }));

test('tiket vote menambah poin peserta yang dipilih saja', () => {
  const list = base();
  const v = ticketValue('BATTLE');
  assert.equal(v, 300);
  assert.equal(ticketValue('FINAL'), 1000);
  const out = applyPreEval(list, list[0].id, [], null, { [list[5].id]: 2 }, v);
  assert.equal(out[5].points, list[5].points + 2 * v);
  assert.equal(out[6].points, list[6].points);
});

test('taruhan: aman tidak mengubah poin, berani naik atau turun sesuai hasil', () => {
  const st = createDefaultState(1);
  assert.equal(resolveRisk(st, 3000), null);
  assert.equal(resolveRisk({ ...st, riskPick: 'safe' }, 3000)!.delta, 0);
  const win = resolveRisk({ ...st, riskPick: 'bold' }, 3000, () => 0.1)!;
  const lose = resolveRisk({ ...st, riskPick: 'bold' }, 3000, () => 0.9)!;
  assert.equal(win.delta, 9000);
  assert.equal(lose.delta, -6000);
  const list = base();
  const team = [list[3].id];
  const up = applyPreEval(list, list[0].id, team, win, {}, 3000);
  assert.equal(up[0].points, list[0].points + 9000);
  assert.equal(up[3].points, list[3].points + 9000);
  const down = applyPreEval(list, list[0].id, team, lose, {}, 3000);
  assert.equal(down[0].points, list[0].points - 6000);
  assert.equal(down[3].points, list[3].points);
});

test('withRisk menyisipkan pilihan sebelum baris terakhir', () => {
  const lines = withRisk([{ speaker: 'a', text: '1' }, { speaker: 'b', text: '2' }, { speaker: 'c', text: '3' }], 3);
  assert.equal(lines.length, 4);
  assert.equal(lines[2].isGamble, true);
  assert.equal(lines[2].choices!.length, 2);
  assert.equal(lines[2].choices![0].isRisky, false);
  assert.equal(lines[2].choices![1].isRisky, true);
  assert.deepEqual(lines[2].choices![1].action(createDefaultState(1)), { riskPick: 'bold' });
  assert.equal(lines[3].text, '3');
});

test('photocard: kartu terbuka untuk Top 11 dan tidak turun rarity', () => {
  const list = base();
  const r1 = unlockTop11({}, list, false);
  assert.equal(Object.keys(r1.next).length, 11);
  const f = { ...list[20], oldGrade: 'F' as const };
  assert.equal(rarityFor(f, 8, false), 'UR');
  const r2 = unlockTop11(r1.next, list, true);
  assert.equal(r2.next[list[0].id].rarity, 'UR');
  const r3 = unlockTop11(r2.next, list, false);
  assert.equal(r3.next[list[0].id].rarity, 'UR');
  assert.equal(r3.fresh.length, 0);
});

test('Koleksi photocard lengkap mencakup seragam resmi, debut night, grup, dan edisi spesial', () => {
  assert.equal(FULL_BODY_UNIFORM_CARDS.length, 9);
  assert.equal(FULL_BODY_UNIFORM_CARDS[0].serial, 'NPXI-FB-001');
  assert.equal(FULL_BODY_UNIFORM_CARDS[0].name, 'Kang Ri-an');
  assert.equal(FULL_BODY_UNIFORM_CARDS[1].serial, 'NPXI-FB-002');
  assert.equal(FULL_BODY_UNIFORM_CARDS[1].name, 'Minyak Wangi Sakura');
  assert.equal(FULL_BODY_UNIFORM_CARDS[2].serial, 'NPXI-FB-003');
  assert.equal(FULL_BODY_UNIFORM_CARDS[2].name, 'Carissa Dewi');
  assert.equal(FULL_BODY_UNIFORM_CARDS[3].serial, 'NPXI-FB-004');
  assert.equal(FULL_BODY_UNIFORM_CARDS[3].name, 'Kim Min Ji');
  assert.equal(FULL_BODY_UNIFORM_CARDS[4].serial, 'NPXI-FB-005');
  assert.equal(FULL_BODY_UNIFORM_CARDS[5].serial, 'NPXI-FB-006');

  assert.equal(DEBUT_NIGHT_PHOTOCARDS.length, 6);
  assert.equal(DEBUT_NIGHT_PHOTOCARDS[0].serial, 'NPXI-DN-001');
  assert.equal(DEBUT_NIGHT_PHOTOCARDS[5].serial, 'NPXI-DN-006');
  assert.equal(GROUP_PHOTOCARDS.length, 13);
  assert.equal(GROUP_PHOTOCARDS[0].serial, 'NPXI-GRP-K');
  assert.equal(GROUP_PHOTOCARDS[1].serial, 'NPXI-GRP-K2');
  assert.equal(GROUP_PHOTOCARDS[2].serial, 'NPXI-GRP-K3');
  assert.equal(GROUP_PHOTOCARDS[6].serial, 'NPXI-GRP-G');
  assert.equal(GROUP_PHOTOCARDS[7].serial, 'NPXI-GRP-G2');
  assert.equal(GROUP_PHOTOCARDS[8].serial, 'NPXI-GRP-G3');
  assert.equal(GROUP_PHOTOCARDS[9].serial, 'NPXI-GRP-K32');
  assert.equal(GROUP_PHOTOCARDS[10].serial, 'NPXI-GRP-J32');
  assert.equal(GROUP_PHOTOCARDS[11].serial, 'NPXI-GRP-G32');
  assert.equal(GROUP_PHOTOCARDS[12].serial, 'NPXI-GRP-96');
  assert.equal(SPECIAL_EDITION_PHOTOCARDS.length, 23);
  assert.equal(SPECIAL_EDITION_PHOTOCARDS[0].serial, 'NPXI-SP-001');
  assert.equal(SPECIAL_EDITION_PHOTOCARDS[11].serial, 'NPXI-SP-012');
  assert.equal(COLLECTOR_PHOTOCARDS.length, 51);
  const run1 = grantCollectorCards([], 3, () => 0.25);
  assert.equal(run1.newlyUnlocked.length, 3);
  assert.equal(run1.next.length, 3);
  const run2 = grantCollectorCards(run1.next, 3, () => 0.75);
  assert.equal(run2.newlyUnlocked.length, 3);
  assert.equal(new Set(run2.next).size, 6);
});

test('chat dan ticker menghasilkan teks berisi nama', () => {
  const list = base();
  const c = chatLine([list[0].name], () => 0.3);
  assert.ok(c.text.includes(list[0].name) && c.handle.startsWith('@'));
  assert.ok(tickerItems(list, list[1].id)[0].includes(list[1].name));
});
