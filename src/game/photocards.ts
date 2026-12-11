import { tr } from '../i18n';
import { RegionCode, Trainee } from '../types/game';

export type Rarity = 'N' | 'R' | 'SR' | 'SSR' | 'UR';
export interface Photocard { id: string; rarity: Rarity; bestRank: number; debut?: boolean }
export type Album = Record<string, Photocard>;

export interface FullBodyUniformCard {
  id: string;
  traineeId: string;
  name: string;
  serial: string;
  edition: string;
  uniformName: string;
  rarity: Rarity;
  image: string;
  quote: string;
}

export const FULL_BODY_UNIFORM_CARDS: FullBodyUniformCard[] = [
  {
    id: 'FB_K01',
    traineeId: 'K01',
    name: 'Kang Ri-an',
    serial: 'NPXI-FB-001',
    edition: 'Seragam Resmi K-Group',
    uniformName: 'Royal Navy & Silver Blazer · K-Group',
    rarity: 'SR',
    image: '/assets/images/np_xi_fullbody_k01_1796822709871.jpg',
    quote: 'Dari ruang latihan K-Group hingga puncak panggung global, setiap langkah adalah bukti kerja keras.',
  },
  {
    id: 'FB_J01',
    traineeId: 'J01',
    name: 'Minyak Wangi Sakura',
    serial: 'NPXI-FB-002',
    edition: 'Seragam Resmi J-Group',
    uniformName: 'Burgundy & Rose Piping Blazer · J-Group',
    rarity: 'SR',
    image: '/assets/images/np_xi_fullbody_j01_1796822711255.jpg',
    quote: 'Pengalaman bukan alasan berhenti bermimpi—mari bersinar bersama di National Producer : XI!',
  },
  {
    id: 'FB_G01',
    traineeId: 'G01',
    name: 'Carissa Dewi',
    serial: 'NPXI-FB-003',
    edition: 'Seragam Resmi G-Group',
    uniformName: 'Emerald Green & Gold Crest · G-Group',
    rarity: 'UR',
    image: '/assets/images/np_xi_fullbody_g01_1796822711771.jpg',
    quote: 'Membawa semangat Nusantara dan seluruh dunia ke panggung debut XI!',
  },
  {
    id: 'FB_PICKXI',
    traineeId: 'K02',
    name: 'Kim Min Ji',
    serial: 'NPXI-FB-004',
    edition: 'Theme Song "PICK THE XI"',
    uniformName: 'Royal Violet & Champagne Gold Ribbon',
    rarity: 'UR',
    image: '/assets/images/np_xi_fullbody_pickxi_1796822712459.jpg',
    quote: 'Lagu tema PICK THE XI menyatukan 96 mimpi dalam satu irama panggung.',
  },
  {
    id: 'FB_DEBUT',
    traineeId: 'G03',
    name: 'Pyona Pyo',
    serial: 'NPXI-FB-005',
    edition: 'Final Debut Gala XI',
    uniformName: 'Pearl White & Plum Epaulettes Gala',
    rarity: 'UR',
    image: '/assets/images/np_xi_fullbody_debut_1796822712594.jpg',
    quote: 'Sebelas bintang terpilih, satu sejarah baru di malam penobatan The Final XI.',
  },
  {
    id: 'FB_EXEC',
    traineeId: 'G10',
    name: 'Maeng Laengthea',
    serial: 'NPXI-FB-006',
    edition: 'Executive Ace Edition',
    uniformName: 'Deep Plum Velvet & Gold Filigree',
    rarity: 'UR',
    image: '/assets/images/np_xi_fullbody_exec_1796822715280.jpg',
    quote: 'Edisi kolektor eksklusif National Producer : XI dengan bordir emas resmi.',
  },
];

export interface RegionUniformSpec {
  region: RegionCode;
  label: string;
  uniformName: string;
  accentColor: string;
}

export const UNIFORM_BY_REGION: Record<RegionCode, RegionUniformSpec> = {
  K: {
    region: 'K',
    label: 'K-Group',
    uniformName: 'Seragam K-Group · Biru Keunguan & Silver',
    accentColor: '#7c6ff6',
  },
  J: {
    region: 'J',
    label: 'J-Group',
    uniformName: 'Seragam J-Group · Maroon Merah Gelap & Gold',
    accentColor: '#be3460',
  },
  G: {
    region: 'G',
    label: 'G-Group',
    uniformName: 'Seragam G-Group · Dark Green & Gold',
    accentColor: '#15805d',
  },
};

export function photocardImageUrl(id: string, view: 'fullbody' | 'closeup' = 'fullbody'): string {
  return view === 'fullbody' ? `/fullbody/${id}.jpg` : `/portraits/${id}.jpg`;
}

export function defaultRarityFor(t: Trainee): Rarity {
  return t.grade === 'A' ? 'SR' : t.grade === 'B' || t.grade === 'C' ? 'R' : 'N';
}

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
  if (rank === 1) return tr('CENTER NASIONAL · Puncak Piramida', 'NATIONAL CENTER · Summit of the Pyramid', '내셔널 센터 · 피라미드의 정상', 'ナショナルセンター · ピラミッドの頂点');
  if (rank <= 5) return tr('TOP 5 · Hampir Menggenggam Mahkota', 'TOP 5 · Within Reach of the Crown', 'TOP 5 · 왕관을 코앞에 둔 주역', 'TOP 5 · 王冠に最も近い主人公');
  if (rank <= 11 && oldGrade === 'F') return tr('KEAJAIBAN KELAS F · Dari Dasar ke Debut', 'CLASS F MIRACLE · From Bottom to Debut', 'F클래스의 기적 · 최하위에서 데뷔까지', 'Fクラスの奇跡 · 最下位からデビューへ');
  if (rank <= 11) return tr('DEBUT · Satu dari Sebelas', 'DEBUT · One of the Final Eleven', '데뷔 확정 · 기적의 11인', 'デビュー決定 · 奇跡の11人');
  return tr('Belum Waktunya · Perjalanan Belum Selesai', 'Not Yet · The Journey Continues', '아쉬운 결말 · 여정은 계속된다', '惜しい別れ · 旅はまだ続く');
}
