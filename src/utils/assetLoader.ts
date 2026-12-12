import { soundEngine } from './audio';

export const ASSET_CACHE_NAME = 'npxi-media-v2';

export interface AssetCatalogEntry {
  url: string;
  label: string;
  kind: 'video' | 'image' | 'audio';
}

export interface DiscoveredAsset extends AssetCatalogEntry {
  bytes: number;
  cached: boolean;
}

export interface AssetDownloadProgress {
  phase: 'checking' | 'downloading' | 'ready' | 'error';
  totalBytes: number;
  loadedBytes: number;
  audioCount: number;
  totalFiles: number;
  completedFiles: number;
  currentLabel: string;
  fromCache: boolean;
  errorMessage?: string;
}

export const ASSET_CATALOG: AssetCatalogEntry[] = [
  { url: '/logo-np.png?v=2', label: 'Logo National Producer XI', kind: 'image' },
  { url: '/assets/landing-bg.webp', label: 'Poster Utama', kind: 'image' },
  {
    url: '/assets/aistudio/gemini_generated_video_b968a9d6_18cb6323.mp4',
    label: 'Video Pembuka Panggung',
    kind: 'video',
  },
  {
    url: '/assets/aistudio/IMG_4011_2c299be3.MP4',
    label: 'Video Penampilan Panggung PICK THE XI',
    kind: 'video',
  },
  { url: '/music/rhythm-audisi.mp3', label: 'Audio Audisi Ep 1', kind: 'audio' },
  { url: '/music/rhythm-audisi-2.mp3', label: 'Audio Audisi Ep 1 (v2)', kind: 'audio' },
  { url: '/music/rhythm-themesong.mp3', label: 'Audio Theme Song Ep 2', kind: 'audio' },
  { url: '/music/rhythm-battle.mp3', label: 'Audio Group Battle Ep 3', kind: 'audio' },
  { url: '/music/rhythm-position.mp3', label: 'Audio Position Ep 4', kind: 'audio' },
  { url: '/music/rhythm-concept.mp3', label: 'Audio Concept Ep 5', kind: 'audio' },
  { url: '/music/rhythm-final.mp3', label: 'Audio Final Night Ep 7', kind: 'audio' },
  { url: '/music/rhythm.mp3', label: 'Audio Panggung Umum', kind: 'audio' },
  { url: '/music/puzzle.mp3', label: 'Audio Mini Game Puzzle', kind: 'audio' },
  { url: '/music/sequence.mp3', label: 'Audio Mini Game Sequence', kind: 'audio' },
  { url: '/music/studio.mp3', label: 'Audio Mini Game Studio', kind: 'audio' },
  { url: '/music/ending-fairy.mp3', label: 'Audio Ending Fairy', kind: 'audio' },
  { url: '/music/bonus.mp3', label: 'Audio Mini Game Bonus', kind: 'audio' },
];

export function isValidMediaContentType(
  contentType: string | null,
  kind: AssetCatalogEntry['kind']
): boolean {
  const ct = (contentType || '').toLowerCase();
  if (!ct || ct.includes('text/html')) return false;
  if (kind === 'audio') return ct.startsWith('audio/') || ct === 'application/octet-stream';
  if (kind === 'video') return ct.startsWith('video/') || ct === 'application/octet-stream';
  return ct.startsWith('image/');
}

export function formatMb(bytes: number): string {
  const mb = Math.max(0, bytes) / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function estimateFallbackBytes(kind: AssetCatalogEntry['kind']): number {
  if (kind === 'video') return 6 * 1024 * 1024;
  if (kind === 'audio') return 1.5 * 1024 * 1024;
  return 512 * 1024;
}

export async function discoverAndPreloadAssets(
  onProgress: (state: AssetDownloadProgress) => void,
  signal?: AbortSignal
): Promise<boolean> {
  let cache: Cache | null = null;
  if (typeof caches !== 'undefined') {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((k) => {
          if (k !== ASSET_CACHE_NAME) {
            return caches.delete(k);
          }
        })
      );
      cache = await caches.open(ASSET_CACHE_NAME);
    } catch {
      cache = null;
    }
  }

  onProgress({
    phase: 'checking',
    totalBytes: 0,
    loadedBytes: 0,
    audioCount: 0,
    totalFiles: 0,
    completedFiles: 0,
    currentLabel: 'Memeriksa ukuran data game & musik...',
    fromCache: false,
  });

  const discovered: DiscoveredAsset[] = [];

  await Promise.all(
    ASSET_CATALOG.map(async (entry) => {
      try {
        const res = await fetch(entry.url, { method: 'HEAD', signal });
        if (!res.ok) {
          if (entry.kind === 'audio') soundEngine.markTrackAvailable(entry.url, false);
          return;
        }
        const ct = res.headers.get('content-type');
        if (!isValidMediaContentType(ct, entry.kind)) {
          if (entry.kind === 'audio') soundEngine.markTrackAvailable(entry.url, false);
          return;
        }
        if (entry.kind === 'audio') soundEngine.markTrackAvailable(entry.url, true);

        const lenHeader = Number(res.headers.get('content-length') || '0');
        const bytes = lenHeader > 0 ? lenHeader : estimateFallbackBytes(entry.kind);

        let isCached = false;
        if (cache) {
          const cachedRes = await cache.match(entry.url);
          if (cachedRes) {
            const cachedLen = Number(cachedRes.headers.get('content-length') || '0');
            if (lenHeader <= 0 || cachedLen === lenHeader) {
              isCached = true;
            }
          }
        }

        discovered.push({ ...entry, bytes, cached: isCached });
      } catch {
        // Ignore abort / missing asset
      }
    })
  );

  if (signal?.aborted) return false;

  // Keep consistent deterministic catalog order
  const order = new Map(ASSET_CATALOG.map((e, i) => [e.url, i]));
  discovered.sort((a, b) => (order.get(a.url) ?? 99) - (order.get(b.url) ?? 99));

  const totalBytes = discovered.reduce((sum, item) => sum + item.bytes, 0);
  const audioCount = discovered.filter((d) => d.kind === 'audio').length;
  const totalFiles = discovered.length;

  const alreadyCached = discovered.filter((d) => d.cached);
  const toDownload = discovered.filter((d) => !d.cached);

  let loadedBytes = alreadyCached.reduce((sum, item) => sum + item.bytes, 0);
  let completedFiles = alreadyCached.length;

  if (toDownload.length === 0) {
    onProgress({
      phase: 'ready',
      totalBytes,
      loadedBytes: totalBytes,
      audioCount,
      totalFiles,
      completedFiles: totalFiles,
      currentLabel: 'Semua data sudah tersimpan di perangkat.',
      fromCache: true,
    });
    return true;
  }

  for (const item of toDownload) {
    if (signal?.aborted) return false;

    onProgress({
      phase: 'downloading',
      totalBytes: Math.max(totalBytes, loadedBytes),
      loadedBytes,
      audioCount,
      totalFiles,
      completedFiles,
      currentLabel: item.label,
      fromCache: false,
    });

    try {
      const res = await fetch(item.url, { signal });
      if (!res.ok) continue;

      let itemReceived = 0;
      const chunks: Uint8Array<ArrayBuffer>[] = [];

      if (res.body) {
        const reader = res.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (signal?.aborted) return false;
          if (value) {
            chunks.push(new Uint8Array(value));
            itemReceived += value.byteLength;
            onProgress({
              phase: 'downloading',
              totalBytes: Math.max(totalBytes, loadedBytes + itemReceived),
              loadedBytes: loadedBytes + Math.min(item.bytes, itemReceived),
              audioCount,
              totalFiles,
              completedFiles,
              currentLabel: item.label,
              fromCache: false,
            });
          }
        }
      } else {
        const buf = await res.arrayBuffer();
        itemReceived = buf.byteLength;
        chunks.push(new Uint8Array(buf));
      }

      if (cache && chunks.length > 0) {
        const headers = new Headers();
        const ct = res.headers.get('content-type');
        if (ct) headers.set('content-type', ct);
        headers.set('content-length', String(itemReceived));
        const blob = new Blob(chunks, { type: ct || 'application/octet-stream' });
        await cache.put(item.url, new Response(blob, { status: 200, headers }));
      }

      loadedBytes += Math.max(item.bytes, itemReceived);
      completedFiles++;
    } catch (err) {
      if (signal?.aborted) return false;
      onProgress({
        phase: 'error',
        totalBytes,
        loadedBytes,
        audioCount,
        totalFiles,
        completedFiles,
        currentLabel: item.label,
        fromCache: false,
        errorMessage:
          err instanceof Error ? err.message : 'Koneksi terputus saat mengunduh data.',
      });
      return false;
    }
  }

  onProgress({
    phase: 'ready',
    totalBytes: Math.max(totalBytes, loadedBytes),
    loadedBytes: Math.max(totalBytes, loadedBytes),
    audioCount,
    totalFiles,
    completedFiles: totalFiles,
    currentLabel: 'Unduhan data selesai!',
    fromCache: false,
  });
  return true;
}
