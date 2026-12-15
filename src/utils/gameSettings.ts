/**
 * Pengaturan pemain (kalibrasi rhythm) + backup/impor save.
 * Murni logika, tanpa React, supaya mudah dites.
 */

export const SETTINGS_KEY = 'npxi_settings_v1';

export interface GameSettings {
  /** Delay audio perangkat (ms). Positif = suara terdengar telat (mis. Bluetooth). */
  audioOffsetMs: number;
  /** Pengali kecepatan jatuh note (0.8 – 1.25). Tidak mengubah waktu penilaian. */
  noteSpeed: number;
}

export const OFFSET_MIN = -100;
export const OFFSET_MAX = 300;
export const SPEED_MIN = 0.8;
export const SPEED_MAX = 1.25;

export const DEFAULT_SETTINGS: GameSettings = { audioOffsetMs: 0, noteSpeed: 1 };

export const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

export function sanitizeSettings(raw: unknown): GameSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const off = Number(r.audioOffsetMs);
  const spd = Number(r.noteSpeed);
  return {
    audioOffsetMs: Number.isFinite(off) ? Math.round(clamp(off, OFFSET_MIN, OFFSET_MAX)) : 0,
    noteSpeed: Number.isFinite(spd) ? Math.round(clamp(spd, SPEED_MIN, SPEED_MAX) * 20) / 20 : 1,
  };
}

export function loadSettings(): GameSettings {
  try {
    const v = localStorage.getItem(SETTINGS_KEY);
    return v ? sanitizeSettings(JSON.parse(v)) : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: GameSettings): GameSettings {
  const clean = sanitizeSettings(s);
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
  } catch {
    /* penyimpanan diblokir: pengaturan hanya berlaku selama sesi */
  }
  return clean;
}

/**
 * Hitung saran offset dari ketukan kalibrasi.
 * `ticks` = waktu bunyi tik dijadwalkan, `taps` = waktu pemain mengetuk (ms, jam yang sama).
 * Tiap ketukan dipasangkan ke tik terdekat; hasil = median selisih (tahan terhadap ketukan meleset).
 * Mengembalikan null bila ketukan valid kurang dari `minTaps`.
 */
export function suggestOffset(ticks: number[], taps: number[], minTaps = 4): number | null {
  const diffs: number[] = [];
  for (const t of taps) {
    let best = Infinity;
    let bestTick = 0;
    for (const k of ticks) {
      const d = Math.abs(t - k);
      if (d < best) {
        best = d;
        bestTick = k;
      }
    }
    // ketukan yang meleset > 400ms dari tik mana pun dianggap asal-asalan
    if (best <= 400) diffs.push(t - bestTick);
  }
  if (diffs.length < minTaps) return null;
  diffs.sort((a, b) => a - b);
  const mid = Math.floor(diffs.length / 2);
  const med = diffs.length % 2 ? diffs[mid] : (diffs[mid - 1] + diffs[mid]) / 2;
  return Math.round(clamp(med, OFFSET_MIN, OFFSET_MAX));
}

// ───────────────────────── Backup save ─────────────────────────

const BACKUP_APP = 'national-producer-xi';
const BACKUP_VERSION = 1;
const KEY_PREFIX = 'npxi_';
/** Kunci yang tidak ikut backup: bersifat perangkat/akun, bukan progres. */
const BACKUP_SKIP = new Set(['npxi_last_uid_v1', 'npxi_seen_release_v1']);
const BACKUP_MAX_CHARS = 4_000_000;

export interface SaveBackup {
  app: string;
  v: number;
  at: number;
  data: Record<string, string>;
}

export function collectBackup(storage: Pick<Storage, 'length' | 'key' | 'getItem'>, now = Date.now()): SaveBackup {
  const data: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (!k || !k.startsWith(KEY_PREFIX) || BACKUP_SKIP.has(k)) continue;
    const v = storage.getItem(k);
    if (typeof v === 'string') data[k] = v;
  }
  return { app: BACKUP_APP, v: BACKUP_VERSION, at: now, data };
}

/** Kode backup: JSON → UTF-8 → base64 (aman ditempel lewat chat). */
export function encodeBackup(b: SaveBackup): string {
  const bytes = new TextEncoder().encode(JSON.stringify(b));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return 'NPXI1.' + btoa(bin);
}

export type ParseResult = { ok: true; backup: SaveBackup } | { ok: false; reason: 'empty' | 'format' | 'toolarge' | 'foreign' };

export function parseBackup(input: string): ParseResult {
  const text = (input ?? '').trim();
  if (!text) return { ok: false, reason: 'empty' };
  if (text.length > BACKUP_MAX_CHARS) return { ok: false, reason: 'toolarge' };
  try {
    let json = text;
    if (text.startsWith('NPXI1.')) {
      const bin = atob(text.slice(6).replace(/\s+/g, ''));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      json = new TextDecoder().decode(bytes);
    }
    const obj = JSON.parse(json) as Partial<SaveBackup>;
    if (!obj || typeof obj !== 'object') return { ok: false, reason: 'format' };
    if (obj.app !== BACKUP_APP) return { ok: false, reason: 'foreign' };
    if (!obj.data || typeof obj.data !== 'object') return { ok: false, reason: 'format' };
    const data: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj.data)) {
      // hanya kunci milik game ini; nilai harus string
      if (k.startsWith(KEY_PREFIX) && !BACKUP_SKIP.has(k) && typeof v === 'string') data[k] = v;
    }
    if (Object.keys(data).length === 0) return { ok: false, reason: 'format' };
    return { ok: true, backup: { app: BACKUP_APP, v: BACKUP_VERSION, at: Number(obj.at) || 0, data } };
  } catch {
    return { ok: false, reason: 'format' };
  }
}

/** Menulis backup ke storage (menimpa kunci yang sama). Mengembalikan jumlah kunci tertulis. */
export function applyBackup(b: SaveBackup, storage: Pick<Storage, 'setItem'>): number {
  let n = 0;
  for (const [k, v] of Object.entries(b.data)) {
    storage.setItem(k, v);
    n++;
  }
  return n;
}
