export const MAX_STORED_DATA_URL_LEN = 180_000;

export function isCustomProducerAvatar(val?: string | null): boolean {
  return (
    typeof val === 'string' &&
    val.startsWith('data:image/') &&
    val.length <= MAX_STORED_DATA_URL_LEN
  );
}

export function computeSquareCropBox(
  naturalWidth: number,
  naturalHeight: number,
  maxDimension = 256
): { sx: number; sy: number; sSize: number; outSize: number } {
  const w = Math.max(1, Math.round(naturalWidth));
  const h = Math.max(1, Math.round(naturalHeight));
  const sSize = Math.min(w, h);
  const sx = Math.floor((w - sSize) / 2);
  const sy = Math.floor((h - sSize) / 2);
  const outSize = Math.max(64, Math.min(maxDimension, sSize));
  return { sx, sy, sSize, outSize };
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(',');
  if (comma === -1) return dataUrl.length;
  const b64 = dataUrl.slice(comma + 1);
  return Math.floor((b64.length * 3) / 4);
}
