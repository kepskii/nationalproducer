import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LATEST_RELEASE,
  RELEASE_NOTES,
  getSeenReleaseId,
  hasUnseenRelease,
  markReleaseSeen,
} from '../data/changelog';

test('changelog: LATEST_RELEASE adalah entri pertama dan memiliki item perubahan valid', () => {
  assert.ok(RELEASE_NOTES.length >= 1);
  assert.equal(LATEST_RELEASE, RELEASE_NOTES[0]);
  assert.ok(LATEST_RELEASE.id.length > 0);
  assert.ok(LATEST_RELEASE.version.length > 0);
  assert.ok(LATEST_RELEASE.items.length >= 1);
  for (const item of LATEST_RELEASE.items) {
    assert.ok(['NEW', 'IMPROVED', 'FIX'].includes(item.kind));
    assert.ok(item.id.length > 0 && item.en.length > 0);
  }
});

test('changelog: markReleaseSeen menandai rilis terbaru sudah dibaca di storage', () => {
  const store = new Map<string, string>();
  const prevStorage = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage?: Storage }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };

  try {
    assert.equal(hasUnseenRelease(), true);
    markReleaseSeen();
    assert.equal(getSeenReleaseId(), LATEST_RELEASE.id);
    assert.equal(hasUnseenRelease(), false);
  } finally {
    (globalThis as { localStorage?: Storage }).localStorage = prevStorage;
  }
});
