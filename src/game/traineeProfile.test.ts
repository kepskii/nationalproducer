import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialTrainees } from '../data/roster';
import { SKILL_ORDER, traineeProfile } from './traineeProfile';

const roster = createInitialTrainees(() => 0.5);

test('profil deterministik: dua kali panggil hasilnya sama', () => {
  for (const t of roster) assert.deepEqual(traineeProfile(t), traineeProfile(t));
});

test('semua skill 20-99 dan pengalaman 1-10 untuk seluruh roster', () => {
  for (const t of roster) {
    const p = traineeProfile(t);
    for (const k of SKILL_ORDER) assert.ok(p.skills[k] >= 20 && p.skills[k] <= 99, `${t.id} ${k}=${p.skills[k]}`);
    assert.ok(p.years >= 1 && p.years <= 10, `${t.id} years=${p.years}`);
  }
});

test('skill tidak membocorkan kelas: selisih rata-rata A vs F kecil', () => {
  const avg = (g: string) => {
    const xs = roster.filter((t) => t.grade === g).map((t) => traineeProfile(t).overall);
    return xs.reduce((a, b) => a + b, 0) / xs.length;
  };
  assert.ok(Math.abs(avg('A') - avg('F')) < 5, `A=${avg('A')} F=${avg('F')}`);
  assert.ok(Math.abs(avg('A') - avg('C')) < 5);
});

test('hasil tidak berubah bila kelas diubah (kelas bukan masukan)', () => {
  const t = roster[0];
  assert.deepEqual(traineeProfile({ ...t, grade: 'A' } as typeof t), traineeProfile({ ...t, grade: 'F' } as typeof t));
});

test('posisi spesialis unggul di bidangnya (rata-rata)', () => {
  const mean = (pos: string, key: 'dance' | 'vocal' | 'rap') => {
    const xs = roster.filter((t) => t.pos === pos).map((t) => traineeProfile(t).skills[key]);
    return xs.reduce((a, b) => a + b, 0) / xs.length;
  };
  assert.ok(mean('Dance', 'dance') > mean('Dance', 'vocal'));
  assert.ok(mean('Vocal', 'vocal') > mean('Vocal', 'rap'));
  assert.ok(mean('Rap', 'rap') > mean('Rap', 'dance'));
});

test('veteran berpengalaman lebih lama dari rata-rata seumur', () => {
  const vet = roster.filter((t) => t.arch === 'Veteran');
  assert.ok(vet.length > 0);
  const vy = vet.reduce((s, t) => s + traineeProfile(t).years / t.age, 0) / vet.length;
  const oy = roster.filter((t) => t.arch !== 'Veteran').reduce((s, t) => s + traineeProfile(t).years / t.age, 0) / (roster.length - vet.length);
  assert.ok(vy > oy);
});
