import { soundEngine } from './audio';
import { tr } from '../i18n';

export const ASSET_CACHE_NAME = 'npxi-media-v2';

const LABEL_TXT: Record<string, [string, string, string]> = {
  'Poster Utama': ['Main poster', '메인 포스터', 'メインポスター'],
  'Video Pembuka Panggung': ['Stage opening video', '무대 오프닝 영상', 'ステージオープニング映像'],
  'Video Penampilan Panggung PICK THE XI': ['PICK THE XI stage performance video', 'PICK THE XI 무대 퍼포먼스 영상', 'PICK THE XI ステージパフォーマンス映像'],
  'Audio Panggung Umum': ['General stage audio', '일반 무대 오디오', '一般ステージ音声'],
  'Audio Mini Game Puzzle': ['Puzzle minigame audio', '퍼즐 미니게임 오디오', 'パズルミニゲーム音声'],
  'Audio Mini Game Sequence': ['Sequence minigame audio', '시퀀스 미니게임 오디오', 'シーケンスミニゲーム音声'],
  'Audio Mini Game Studio': ['Studio minigame audio', '스튜디오 미니게임 오디오', 'スタジオミニゲーム音声'],
  'Audio Ending Fairy': ['Ending Fairy audio', '엔딩 요정 오디오', 'エンディングフェアリー音声'],
  'Audio Mini Game Bonus': ['Bonus minigame audio', '보너스 미니게임 오디오', 'ボーナスミニゲーム音声'],
};

/** Label unduhan mengikuti bahasa pemain; yang tak terdaftar dipakai apa adanya. */
function labelOf(label: string): string {
  const m = label.match(/^Audio (Audisi|Theme Song|Group Battle|Position|Concept|Final Night) (Ep \d)( \(v2\))?$/);
  if (m) {
    return tr(label, label.replace('Audio', 'Audio:'), label.replace('Audio', '오디오'), label.replace('Audio', '音声'));
  }
  const t = LABEL_TXT[label];
  return t ? tr(label, t[0], t[1], t[2]) : label;
}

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
    currentLabel: tr('Memeriksa ukuran data game & musik...', 'Checking game & music data size...', '게임 및 음악 데이터 크기 확인 중...', 'ゲームと音楽データのサイズを確認中...'),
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
      currentLabel: tr('Semua data sudah tersimpan di perangkat.', 'All data is already saved on this device.', '모든 데이터가 이미 기기에 저장되어 있습니다.', 'すべてのデータはすでに端末に保存されています。'),
      fromCache: true,
    });
    return true;
  }

  // Unduh paralel (3 sekaligus) supaya pemakaian jaringan HP lebih penuh daripada satu per satu.
  const received = new Map<string, number>();
  let latestLabel = '';
  let failure: Error | null = null;
  let nextIdx = 0;

  const emitProgress = () => {
    let inflight = 0;
    for (const item of toDownload) {
      const r = received.get(item.url);
      if (r !== undefined) inflight += Math.min(item.bytes, r);
    }
    onProgress({
      phase: 'downloading',
      totalBytes: Math.max(totalBytes, loadedBytes + inflight),
      loadedBytes: loadedBytes + inflight,
      audioCount,
      totalFiles,
      completedFiles,
      currentLabel: latestLabel,
      fromCache: false,
    });
  };

  const downloadOne = async (item: DiscoveredAsset): Promise<void> => {
    latestLabel = labelOf(item.label);
    received.set(item.url, 0);
    emitProgress();

    const res = await fetch(item.url, { signal });
    if (!res.ok) {
      received.delete(item.url);
      return;
    }

    let itemReceived = 0;
    const chunks: Uint8Array<ArrayBuffer>[] = [];

    if (res.body) {
      const reader = res.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (signal?.aborted || failure) return;
        if (value) {
          chunks.push(new Uint8Array(value));
          itemReceived += value.byteLength;
          received.set(item.url, itemReceived);
          emitProgress();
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

    received.delete(item.url);
    loadedBytes += Math.max(item.bytes, itemReceived);
    completedFiles++;
  };

  const worker = async () => {
    while (!failure && !signal?.aborted) {
      const item = toDownload[nextIdx++];
      if (!item) return;
      try {
        await downloadOne(item);
      } catch (err) {
        if (signal?.aborted) return;
        failure = err instanceof Error ? err : new Error('Koneksi terputus saat mengunduh data.');
        latestLabel = labelOf(item.label);
        return;
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(3, toDownload.length) }, () => worker()));

  if (signal?.aborted) return false;
  if (failure) {
    onProgress({
      phase: 'error',
      totalBytes,
      loadedBytes,
      audioCount,
      totalFiles,
      completedFiles,
      currentLabel: latestLabel,
      fromCache: false,
      errorMessage: (failure as Error).message || 'Koneksi terputus saat mengunduh data.',
    });
    return false;
  }

  onProgress({
    phase: 'ready',
    totalBytes: Math.max(totalBytes, loadedBytes),
    loadedBytes: Math.max(totalBytes, loadedBytes),
    audioCount,
    totalFiles,
    completedFiles: totalFiles,
    currentLabel: tr('Unduhan data selesai!', 'Download complete!', '다운로드 완료!', 'ダウンロード完了！'),
    fromCache: false,
  });
  return true;
}
