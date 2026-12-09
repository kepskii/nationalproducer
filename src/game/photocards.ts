import { Trainee } from '../types/game';

export type Rarity = 'N' | 'R' | 'SR' | 'SSR' | 'UR';
export interface Photocard { id: string; rarity: Rarity; bestRank: number; debut?: boolean }
export type Album = Record<string, Photocard>;

export const ALBUM_KEY = 'npxi_album_v1';
const ORDER: Rarity[] = ['N', 'R', 'SR', 'SSR', 'UR'];

export function rarityFor(t: Trainee, rank: number, debut: boolean): Rarity {
  if (debut && rank === 1) return 'UR';
  if (t.oldGrade === 'F' && rank <= 11) return 'UR'; // kisah Kelas F
  if (debut) return 'SSR';
  if (rank <= 3) return 'SSR';
  return t.grade === 'A' ? 'SR' : t.grade === 'B' || t.grade === 'C' ? 'R' : 'N';
}

export function loadAlbum(): Album {
  try {
    return JSON.parse(localStorage.getItem(ALBUM_KEY) ?? '{}') as Album;
  } catch {
    return {};
  }
}

export function saveAlbum(a: Album) {
  try {
    localStorage.setItem(ALBUM_KEY, JSON.stringify(a));
  } catch {
    // abaikan
  }
}

/** Buka kartu untuk Top 11. Mengembalikan album baru dan jumlah kartu baru/naik rarity. */
export function unlockTop11(album: Album, ranked: Trainee[], debut = false): { next: Album; fresh: string[] } {
  const next = { ...album };
  const fresh: string[] = [];
  ranked.filter((t) => !t.eliminated).slice(0, 11).forEach((t, i) => {
    const rank = i + 1;
    const rarity = rarityFor(t, rank, debut);
    const old = next[t.id];
    if (!old || ORDER.indexOf(rarity) > ORDER.indexOf(old.rarity)) fresh.push(t.id);
    next[t.id] = {
      id: t.id,
      rarity: old && ORDER.indexOf(old.rarity) > ORDER.indexOf(rarity) ? old.rarity : rarity,
      bestRank: Math.min(old?.bestRank ?? 99, rank),
      debut: old?.debut || debut || undefined,
    };
  });
  return { next, fresh };
}

/** Tagline kartu bagikan sesuai hasil bias. */
export function endingTagline(rank: number, oldGrade: string): string {
  if (rank === 1) return 'CENTER NASIONAL · Puncak Piramida';
  if (rank <= 5) return 'TOP 5 · Hampir Menggenggam Mahkota';
  if (rank <= 11 && oldGrade === 'F') return 'KEAJAIBAN KELAS F · Dari Dasar ke Debut';
  if (rank <= 11) return 'DEBUT · Satu dari Sebelas';
  return 'Belum Waktunya · Perjalanan Belum Selesai';
}
