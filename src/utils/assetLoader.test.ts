import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMb, isValidMediaContentType, ASSET_CATALOG } from './assetLoader';

test('formatMb formats bytes cleanly in MB', () => {
  assert.equal(formatMb(0), '0.0 MB');
  assert.equal(formatMb(1024 * 1024 * 12.14), '12.1 MB');
});

test('isValidMediaContentType rejects HTML SPA fallback and accepts real media', () => {
  assert.equal(isValidMediaContentType('text/html; charset=utf-8', 'audio'), false);
  assert.equal(isValidMediaContentType(null, 'audio'), false);
  assert.equal(isValidMediaContentType('audio/mpeg', 'audio'), true);
  assert.equal(isValidMediaContentType('video/mp4', 'video'), true);
  assert.equal(isValidMediaContentType('image/png', 'image'), true);
});

test('ASSET_CATALOG includes both opening intro video and stage performance video', () => {
  const opening = ASSET_CATALOG.find((a) => a.url.includes('gemini_generated_video'));
  const stage = ASSET_CATALOG.find((a) => a.url.includes('IMG_4011_2c299be3'));
  assert.ok(opening, 'Opening intro video must be cataloged');
  assert.ok(stage, 'Stage performance video must be cataloged');
  assert.equal(opening.kind, 'video');
  assert.equal(stage.kind, 'video');
});

test('discoverAndPreloadAssets mengunduh paralel, progres naik dan selesai ready', async () => {
  const { discoverAndPreloadAssets, ASSET_CATALOG } = await import('./assetLoader');
  const original = globalThis.fetch;
  let active = 0;
  let maxActive = 0;
  const sizes = new Map<string, number>();
  ASSET_CATALOG.forEach((e, i) => sizes.set(e.url, 1000 + i * 10));
  const typeFor = (u: string) => (u.endsWith('.mp3') ? 'audio/mpeg' : /mp4/i.test(u) ? 'video/mp4' : 'image/png');
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const size = sizes.get(url) ?? 100;
    const headers = new Headers({ 'content-type': typeFor(url), 'content-length': String(size) });
    if (init?.method === 'HEAD') return new Response(null, { status: 200, headers });
    active++;
    maxActive = Math.max(maxActive, active);
    await new Promise((r) => setTimeout(r, 15));
    active--;
    return new Response(new Uint8Array(size), { status: 200, headers });
  }) as typeof fetch;
  try {
    const seen: number[] = [];
    let last: { phase: string; completedFiles: number; totalFiles: number } | null = null;
    const ok = await discoverAndPreloadAssets((p) => {
      if (p.phase === 'downloading') seen.push(p.loadedBytes);
      last = p;
    });
    assert.equal(ok, true);
    assert.equal(last!.phase, 'ready');
    assert.equal(last!.completedFiles, last!.totalFiles);
    assert.ok(maxActive >= 2 && maxActive <= 3, `maxActive=${maxActive}`);
    assert.ok(seen.length > 0);
  } finally {
    globalThis.fetch = original;
  }
});

test('discoverAndPreloadAssets melaporkan error saat unduhan gagal', async () => {
  const { discoverAndPreloadAssets } = await import('./assetLoader');
  const original = globalThis.fetch;
  globalThis.fetch = (async (_url: string, init?: RequestInit) => {
    const headers = new Headers({ 'content-type': 'image/png', 'content-length': '500' });
    if (init?.method === 'HEAD') return new Response(null, { status: 200, headers });
    throw new Error('offline');
  }) as typeof fetch;
  try {
    let phase = '';
    const ok = await discoverAndPreloadAssets((p) => {
      phase = p.phase;
    });
    assert.equal(ok, false);
    assert.equal(phase, 'error');
  } finally {
    globalThis.fetch = original;
  }
});
