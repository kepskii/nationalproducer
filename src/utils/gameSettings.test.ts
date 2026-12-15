import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyBackup,
  collectBackup,
  encodeBackup,
  parseBackup,
  sanitizeSettings,
  suggestOffset,
} from './gameSettings';

const fakeStorage = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    map: m,
  };
};

test('sanitizeSettings membatasi rentang dan menolak sampah', () => {
  assert.deepEqual(sanitizeSettings({ audioOffsetMs: 9999, noteSpeed: 9 }), { audioOffsetMs: 300, noteSpeed: 1.25 });
  assert.deepEqual(sanitizeSettings({ audioOffsetMs: -999, noteSpeed: 0.1 }), { audioOffsetMs: -100, noteSpeed: 0.8 });
  assert.deepEqual(sanitizeSettings('x'), { audioOffsetMs: 0, noteSpeed: 1 });
  assert.deepEqual(sanitizeSettings({ audioOffsetMs: 'abc', noteSpeed: NaN }), { audioOffsetMs: 0, noteSpeed: 1 });
});

test('suggestOffset memakai median dan mengabaikan ketukan asal', () => {
  const ticks = [1000, 2000, 3000, 4000, 5000, 6000];
  // pemain konsisten telat ~120ms, satu ketukan meleset jauh
  const taps = [1120, 2118, 3125, 4119, 5300 + 600, 6122];
  assert.equal(suggestOffset(ticks, taps), 120);
  assert.equal(suggestOffset(ticks, [1100, 2100]), null);
  assert.equal(suggestOffset(ticks, [1100, 2100, 3100, 9999]), null);
});

test('backup: kumpulkan, kode, parse, terapkan (round trip, termasuk unicode)', () => {
  const src = fakeStorage({
    npxi_save_v070: JSON.stringify({ name: 'Kévin 한국 🎤', ep: 4 }),
    npxi_records_v1: '[1,2,3]',
    npxi_last_uid_v1: 'uidA',
    other_site_key: 'jangan ikut',
  });
  const b = collectBackup(src, 123);
  assert.deepEqual(Object.keys(b.data).sort(), ['npxi_records_v1', 'npxi_save_v070']);

  const code = encodeBackup(b);
  assert.ok(code.startsWith('NPXI1.'));
  const parsed = parseBackup(code);
  assert.ok(parsed.ok);
  const dst = fakeStorage({});
  assert.equal(applyBackup(parsed.ok ? parsed.backup : (null as never), dst), 2);
  assert.equal(dst.map.get('npxi_save_v070'), src.map.get('npxi_save_v070'));
});

test('parseBackup menolak input buruk dan kunci asing', () => {
  assert.deepEqual(parseBackup('   '), { ok: false, reason: 'empty' });
  assert.deepEqual(parseBackup('bukan kode'), { ok: false, reason: 'format' });
  assert.deepEqual(parseBackup(JSON.stringify({ app: 'lain', v: 1, data: {} })), { ok: false, reason: 'foreign' });
  const evil = JSON.stringify({ app: 'national-producer-xi', v: 1, data: { npxi_ok: 'a', evil_key: 'b', npxi_num: 5 } });
  const r = parseBackup(evil);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(Object.keys(r.backup.data), ['npxi_ok']);
  assert.deepEqual(parseBackup('x'.repeat(5_000_000)), { ok: false, reason: 'toolarge' });
});
