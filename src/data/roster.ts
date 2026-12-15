import { Archetype, Grade, RegionCode, Trainee, TraineeAppearance } from '../types/game';
import { GRADE_BASE_POP } from './episodes';

type RawRow = [string, string, number, RegionCode, string, string, Grade, Archetype, string];

export const RAW_ROSTER: RawRow[] = [
  ['K01', 'Kang Ri-an', 22, 'K', 'Korea', 'All-Rounder', 'A', 'Ace', 'Visual memukau, tajam di dance & vokal.'],
  ['K02', 'Kim Min Ji', 20, 'K', 'Korea', 'Visual/All-Rounder', 'A', 'Leader', 'Aura klasik, tenang, jadi panutan tim.'],
  ['K03', 'Park Ji-woo', 18, 'K', 'Korea', 'Dance', 'A', 'Perfectionist', 'Juara kompetisi street dance.'],
  ['K04', 'Choi Yoo-na', 20, 'K', 'Korea', 'Vocal', 'A', 'Shy Genius', 'Suara emas, demam panggung di balik layar.'],
  ['K05', 'Jung Ye-jin', 21, 'K', 'Korea', 'Rap', 'A', 'Ice Princess', 'Rapper tajam, tatapan dingin tapi perhatian.'],
  ['K06', 'Han Chae-won', 19, 'K', 'Korea', 'Visual/Dance', 'B', 'Perfectionist', 'Langganan model iklan remaja.'],
  ['K07', 'Kim Min-seo', 20, 'K', 'Korea', 'Vocal', 'B', 'Ice Princess', 'Aura elegan, jago lagu ballad.'],
  ['K08', 'Yoon Da-hye', 24, 'K', 'Korea', 'All-Rounder', 'B', 'Veteran', 'Mantan member girlgrup yang bubar.'],
  ['K09', 'Jang Ha-rin', 16, 'K', 'Korea', 'Dance', 'B', 'Sunshine', 'Maknae imut dengan energi tak terbatas.'],
  ['K10', 'Seo Eun-bi', 21, 'K', 'Korea', 'Dance', 'B', 'Leader', 'Jago bikin koreografi sendiri.'],
  ['K11', 'Lim Hye-rin', 18, 'K', 'Korea', 'Vocal', 'B', 'Shy Genius', 'Pemalu, baru keluar dari ruang latihan.'],
  ['K12', 'Shin Bo-ram', 22, 'K', 'Korea', 'Vocal', 'B', 'Veteran', 'Pernah gagal di 2 acara survival.'],
  ['K13', 'Kwon Na-young', 23, 'K', 'Korea', 'All-Rounder', 'B', 'Leader', 'Kakak tertua yang sangat ngemong.'],
  ['K14', 'Baek Su-jin', 19, 'K', 'Korea', 'Visual/Vocal', 'B', 'Ace', 'Visual klasik favorit penonton Korea.'],
  ['K15', 'Cho Ga-eul', 18, 'K', 'Korea', 'Dance', 'B', 'Sunshine', 'Senyumnya selalu bikin tim semangat.'],
  ['K16', 'Song Ah-reum', 20, 'K', 'Korea', 'Dance', 'C', 'Sunshine', 'Spesialis konsep cute & energetic.'],
  ['K17', 'Ahn Ye-seo', 17, 'K', 'Korea', 'Rap', 'C', 'Quirky', 'Tingkahnya kocak, sering viral jadi meme.'],
  ['K18', 'Moon Seul-gi', 21, 'K', 'Korea', 'Rap', 'C', 'Underdog', 'Penulis lirik rap berbakat agensi kecil.'],
  ['K19', 'Ryu Tae-yeon', 23, 'K', 'Korea', 'Vocal', 'C', 'Veteran', 'Mantan aktris teater musikal.'],
  ['K20', 'Oh Ha-na', 19, 'K', 'Korea', 'Vocal', 'C', 'Underdog', 'Suara unik serak-serak basah.'],
  ['K21', 'Jeon So-young', 18, 'K', 'Korea', 'All-Rounder', 'C', 'Perfectionist', 'Sangat keras pada diri sendiri.'],
  ['K22', 'Nam Ji-hye', 22, 'K', 'Korea', 'Dance', 'C', 'Leader', 'Jago mengatur jadwal latihan tim.'],
  ['K23', 'Cha Yu-ri', 17, 'K', 'Korea', 'Dance', 'D', 'Quirky', 'Pecinta kucing dengan reaksi ekspresif.'],
  ['K24', 'Hong Dan-bi', 20, 'K', 'Korea', 'Vocal', 'D', 'Shy Genius', 'Jago main gitar & bikin lagu.'],
  ['K25', 'Hwang Mi-rae', 19, 'K', 'Korea', 'Dance', 'D', 'Underdog', 'Latihan 14 jam sehari demi kejar ketertinggalan.'],
  ['K26', 'Ko Eun-chae', 16, 'K', 'Korea', 'Visual/Vocal', 'F', 'Quirky', 'Ceria meski sering lupa lirik saat gugup.'],
  ['K27', 'Heo Jin-joo', 18, 'K', 'Korea', 'Vocal', 'D', 'Shy Genius', 'Suara lembut, butuh dorongan percaya diri.'],
  ['K28', 'Do Kyung-min', 20, 'K', 'Korea', 'Rap', 'F', 'Ice Princess', 'Gaya tomboy, canggung dengan kamera & tempo.'],
  ['K29', 'Yang Se-ri', 17, 'K', 'Korea', 'Dance', 'F', 'Sunshine', 'Mantan pemandu sorak, vokal masih dasar.'],
  ['K30', 'Pyo Jin-sol', 21, 'K', 'Korea', 'All-Rounder', 'F', 'Underdog', 'Trainee independen tanpa agensi.'],
  ['K31', 'Bae Hyun-ji', 18, 'K', 'Korea', 'Dance', 'F', 'Underdog', 'Baru trainee 3 bulan, tekadnya gila.'],
  ['K32', 'Gu Yeon-woo', 19, 'K', 'Korea', 'Visual', 'F', 'Quirky', 'Visual memukau, tapi tariannya masih kaku.'],
  ['J01', 'Minyak Wangi Sakura', 24, 'J', 'Jepang', 'Visual/All-Rounder', 'A', 'Veteran', 'Idol senior dengan mental baja & fanbase raksasa.'],
  ['J02', 'Kuroda Rin', 24, 'J', 'Jepang', 'Dance/All-Rounder', 'A', 'Ace', 'Energi panggung eksplosif, kompetitif & karismatik.'],
  ['J03', 'Tsukino Mio', 23, 'J', 'Jepang', 'Vocal', 'A', 'Perfectionist', 'Idol klasik dengan vokal stabil & standar tinggi.'],
  ['J04', 'Hanazono Yuzu', 21, 'J', 'Jepang', 'Visual/Dance', 'A', 'Sunshine', 'Center populer dengan tarian bersih & senyum ikonik.'],
  ['J05', 'Ueno Ritsuki', 17, 'J', 'Jepang', 'All-Rounder', 'C', 'Quirky', 'Berdarah Jepang-Indonesia, jago menghibur & cepat akrab.'],
  ['J06', 'Watanabe Yui', 18, 'J', 'Jepang', 'Vocal', 'B', 'Shy Genius', 'Suara bening, fans berat K-Pop.'],
  ['J07', 'Nakamura Sora', 20, 'J', 'Jepang', 'Rap', 'B', 'Quirky', 'Bisa nge-rap cepat bahasa Jepang & Korea.'],
  ['J08', 'Kato Reina', 19, 'J', 'Jepang', 'Visual/Dance', 'B', 'Ice Princess', 'Mantan model majalah fashion.'],
  ['J09', 'Yoshida Nanami', 23, 'J', 'Jepang', 'Vocal', 'B', 'Leader', 'Kapten tim idol, sangat disiplin.'],
  ['J10', 'Matsumoto Riko', 21, 'J', 'Jepang', 'Vocal', 'B', 'Perfectionist', 'Latihan vokal klasik sejak kecil.'],
  ['J11', 'Inoue Tsubasa', 19, 'J', 'Jepang', 'All-Rounder', 'B', 'Ace', 'Jago akrobatik dan stage presence.'],
  ['J12', 'Hashimoto Kanon', 17, 'J', 'Jepang', 'Dance', 'B', 'Sunshine', 'Ending fairy terbaik dari Jepang.'],
  ['J13', 'Ito Kokoro', 18, 'J', 'Jepang', 'Vocal', 'C', 'Sunshine', 'Ratu fan service, disukai penonton.'],
  ['J14', 'Sasaki Mei', 17, 'J', 'Jepang', 'Dance', 'C', 'Quirky', 'Ekspresi wajahnya bikin ngakak sekaligus gemas.'],
  ['J15', 'Yamaguchi Hana', 22, 'J', 'Jepang', 'Vocal', 'C', 'Veteran', 'Idol teater yang menantang pasar global.'],
  ['J16', 'Hayashi Natsuki', 20, 'J', 'Jepang', 'Rap', 'C', 'Leader', 'Selalu bawa kamus saku Korea-Jepang.'],
  ['J17', 'Shimizu Kotone', 18, 'J', 'Jepang', 'Vocal', 'C', 'Shy Genius', 'Pendiam, tapi jago nada tinggi.'],
  ['J18', 'Mori Yurika', 21, 'J', 'Jepang', 'Visual', 'C', 'Ice Princess', 'Dijuluki Putri Salju dari Hokkaido.'],
  ['J19', 'Ikeda Chihiro', 19, 'J', 'Jepang', 'Vocal', 'D', 'Underdog', 'Berusaha ubah gaya nyanyi J-Pop ke K-Pop.'],
  ['J20', 'Murakami Nao', 20, 'J', 'Jepang', 'Dance', 'C', 'Perfectionist', 'Penghafal koreo tercepat di grup J.'],
  ['J21', 'Fujita Akari', 22, 'J', 'Jepang', 'Dance', 'C', 'Leader', 'Penengah kalau tim J dan K salah paham.'],
  ['J22', 'Sakamoto Yuna', 18, 'J', 'Jepang', 'All-Rounder', 'D', 'Sunshine', 'Selalu menyapa staf dengan ramah.'],
  ['J23', 'Nishimura Runa', 19, 'J', 'Jepang', 'Rap', 'D', 'Quirky', 'Gaya busana harajuku yang nyentrik.'],
  ['J24', 'Kimura Ayaka', 17, 'J', 'Jepang', 'Dance', 'F', 'Sunshine', 'Belum bisa bahasa Korea, pakai bahasa tubuh.'],
  ['J25', 'Abe Momoka', 16, 'J', 'Jepang', 'Vocal', 'D', 'Sunshine', 'Adik kesayangan semua peserta.'],
  ['J26', 'Ishikawa Mana', 19, 'J', 'Jepang', 'Dance', 'F', 'Underdog', 'Keteteran koreo K-Pop cepat, tapi pantang menyerah.'],
  ['J27', 'Ogawa Suzu', 18, 'J', 'Jepang', 'Visual', 'F', 'Quirky', 'Sering salah paham instruksi pelatih.'],
  ['J28', 'Goto Misaki', 23, 'J', 'Jepang', 'Vocal', 'D', 'Veteran', 'Datang untuk kesempatan terakhirnya.'],
  ['J29', 'Kondo Shiori', 20, 'J', 'Jepang', 'Vocal', 'F', 'Shy Genius', 'Demam panggung berat saat audisi solo.'],
  ['J30', 'Aoki Koharu', 16, 'J', 'Jepang', 'Dance', 'F', 'Shy Genius', 'Masih polos, baru belajar koreo K-Pop.'],
  ['J31', 'Kobayashi Hina', 17, 'J', 'Jepang', 'Dance', 'F', 'Underdog', 'Perkembangan tariannya paling pesat.'],
  ['J32', 'Okada Himari', 18, 'J', 'Jepang', 'Vocal', 'F', 'Underdog', 'Nol pengalaman dance, mulai dari nol.'],
  ['G01', 'Carissa Dewi', 19, 'G', 'Indonesia', 'Vocal/All-Rounder', 'A', 'Sunshine', 'Asal Bali, jago nyanyi, rap & instrumen musik.'],
  ['G02', 'Praewa Sirin', 22, 'G', 'Thailand', 'Dance/All-Rounder', 'A', 'Leader', 'Kapten karismatik asal Bangkok, lincah & tegas.'],
  ['G03', 'Pyona Pyo', 21, 'G', 'Filipina', 'Vocal', 'A', 'Leader', 'Vokalis powerhouse berjiwa pemimpin kelas dunia.'],
  ['G04', 'Lin Xiao-mei', 21, 'G', 'Tiongkok', 'Dance', 'A', 'Ice Princess', 'Mantan penari balet tradisional & modern.'],
  ['G05', 'Chen Zi-yan', 20, 'G', 'Tiongkok', 'Vocal', 'A', 'Ace', 'Nada tingginya bikin juri merinding.'],
  ['G06', 'Maya Jenkins', 19, 'G', 'USA', 'Vocal', 'A', 'Ace', 'Gaya R&B dan ad-lib level diva.'],
  ['G07', 'Skylar Brooks', 21, 'G', 'USA', 'Rap', 'A', 'Perfectionist', 'Rapper underground dengan flow mematikan.'],
  ['G08', 'Camila Silva', 22, 'G', 'Brasil', 'Dance', 'A', 'Veteran', 'Energi panggung eksplosif, jago hip-hop & samba.'],
  ['G09', 'Ci Gre', 24, 'G', 'Indonesia', 'All-Rounder', 'A', 'Leader', 'Kapten hangat asal Jakarta, menjaga kekompakan tim.'],
  ['G10', 'Maeng Laengthea', 20, 'G', 'Indonesia', 'Visual/Dance', 'B', 'Ice Princess', 'Visual bak karakter anime, memikat di panggung.'],
  ['G11', 'Freia Nurdana', 20, 'G', 'Indonesia', 'Vocal/All-Rounder', 'B', 'Sunshine', 'Karisma lembut, senyum manis, kesayangan penonton.'],
  ['G12', 'Yi Shyan', 21, 'G', 'Malaysia', 'All-Rounder', 'B', 'Leader', 'Kapten manis asal Malaysia yang menjaga harmoni tim.'],
  ['G13', 'Nelli Mutaf', 20, 'G', 'Indonesia', 'Vocal', 'B', 'Perfectionist', 'Tekun berlatih, warna vokal unik pemikat juri.'],
  ['G14', "Nattaya 'Mint'", 18, 'G', 'Thailand', 'Vocal', 'B', 'Shy Genius', 'Suara manis, jago bikin harmoni.'],
  ['G15', 'Kyla Santos', 19, 'G', 'Filipina', 'Dance', 'B', 'Sunshine', 'Selalu bikin suasana latihan pecah.'],
  ['G16', 'Linh Nguyen', 20, 'G', 'Vietnam', 'All-Rounder', 'B', 'Underdog', 'Datang dengan modal nekat & latihan otodidak.'],
  ['G17', 'Chloe Lim', 21, 'G', 'Singapura', 'Rap', 'B', 'Ice Princess', 'Rapper dwibahasa Inggris-Mandarin elegan.'],
  ['G18', 'Zhao Yu-tong', 23, 'G', 'Tiongkok', 'All-Rounder', 'B', 'Veteran', 'Pernah debut di C-Pop sebelum acara ini.'],
  ['G19', 'Huang Pei-shan', 18, 'G', 'Taiwan', 'Dance', 'B', 'Sunshine', 'Imut dengan gerakan tari yang bersih.'],
  ['G20', 'Chloe Dubois', 20, 'G', 'Prancis', 'Visual/All-Rounder', 'B', 'Ice Princess', 'Mantan model Paris berselera fashion tinggi.'],
  ['G21', 'Wing-yan Cheung', 22, 'G', 'Hong Kong', 'All-Rounder', 'C', 'Leader', 'Cepat belajar bahasa Korea, penerjemah tim.'],
  ['G22', 'Elena Morales', 19, 'G', 'USA/Meksiko', 'Dance', 'C', 'Sunshine', 'Karismatik dan sangat ekspresif.'],
  ['G23', 'Hannah Choi-Miller', 20, 'G', 'Kanada', 'All-Rounder', 'C', 'Leader', 'Keturunan Korea-Kanada, jembatan budaya.'],
  ['G24', 'Sienna Patel', 18, 'G', 'UK', 'Vocal', 'C', 'Shy Genius', 'Suara soulful dengan aksen British unik.'],
  ['G25', 'Mila Novak', 19, 'G', 'Australia', 'Rap', 'D', 'Underdog', 'Semangat tinggi dan penuh kejutan.'],
  ['G26', 'Alina Kim', 20, 'G', 'Kazakhstan', 'Dance', 'D', 'Perfectionist', 'Penari kontemporer yang sangat lentur.'],
  ['G27', 'Daria Volkov', 19, 'G', 'Rusia', 'Dance', 'F', 'Ice Princess', 'Tinggi semampai, gerakan masih agak kaku.'],
  ['G28', 'Baimai Chanthara', 18, 'G', 'Thailand', 'Rap', 'F', 'Quirky', 'Sering bikin tawa pecah, pitch masih goyang.'],
  ['G29', 'Beatriz Costa', 18, 'G', 'Brasil', 'Vocal', 'F', 'Underdog', 'Latihan otodidak dari kamar, baru masuk agensi.'],
  ['G30', 'Ruby Anderson', 17, 'G', 'Australia', 'Vocal', 'F', 'Sunshine', 'Maknae ceria, napas masih pendek saat menari.'],
  ['G31', 'Chou Ting-wei', 18, 'G', 'Taiwan', 'Visual', 'F', 'Underdog', 'Ikut audisi setelah viral di TikTok.'],
  ['G32', 'Olivia Wright', 19, 'G', 'UK', 'Dance', 'F', 'Quirky', 'Koreo masih berantakan, tapi super menghibur.'],
];

const HAIR_PALETTES = [
  ['#16121E', '#3A3052'], // Midnight Raven
  ['#2A1B18', '#52342D'], // Espresso Chestnut
  ['#3B2632', '#6C3D52'], // Rosewood Plum
  ['#61432A', '#9A6F46'], // Honey Caramel
  ['#B89356', '#E4C483'], // Champagne Blonde
  ['#2A2E3F', '#586485'], // Midnight Slate Blue
  ['#4A2033', '#8B3253'], // Velvet Cherry
  ['#50465E', '#8C7BA6'], // Ash Lavender
];

const OUTFIT_ACCENTS: Record<RegionCode, string[]> = {
  K: ['#3B82F6', '#6366F1', '#818CF8', '#2563EB'],
  J: ['#E11D74', '#F472B6', '#EC4899', '#BE185D'],
  G: ['#10B981', '#14B8A6', '#E5C158', '#0D9488'],
};

const ACCESSORIES: TraineeAppearance['accessory'][] = [
  'none', 'pearl', 'star', 'ribbon', 'beret', 'glasses', 'crown',
];

function hashCode(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getSkinTone(country: string, h: number): string {
  const warmCountries = ['Indonesia', 'Thailand', 'Filipina', 'Brasil', 'USA/Meksiko', 'Vietnam', 'Malaysia', 'UK'];
  if (country === 'USA') {
    return h % 2 === 0 ? '#D9A17C' : '#F3CFC0';
  }
  if (warmCountries.includes(country)) {
    const tones = ['#F1C7AD', '#E8B89A', '#DFA888', '#D69B78'];
    return tones[h % tones.length];
  }
  const fairTones = ['#FCE1D4', '#F9D6C5', '#F4C9B6', '#EFBFA9'];
  return fairTones[h % fairTones.length];
}

export function buildAppearance(id: string, country: string, cat: RegionCode, arch: Archetype, grade: Grade): TraineeAppearance {
  const h = hashCode(id + country);
  const hairIdx = (h + (cat === 'J' ? 2 : cat === 'G' ? 4 : 0)) % HAIR_PALETTES.length;
  const [hairColor, hairHighlight] = HAIR_PALETTES[hairIdx];
  const outfitList = OUTFIT_ACCENTS[cat];
  const outfitAccent = outfitList[h % outfitList.length];

  let accessory: TraineeAppearance['accessory'] = ACCESSORIES[h % 6];
  if (grade === 'A' && arch === 'Ace') accessory = 'crown';
  else if (arch === 'Shy Genius' && h % 2 === 0) accessory = 'glasses';
  else if (arch === 'Sunshine') accessory = h % 2 === 0 ? 'ribbon' : 'star';
  else if (arch === 'Ice Princess') accessory = 'pearl';

  const lipTones = ['#D96B82', '#E07A8C', '#C85A72', '#DF8383'];
  const eyeColors = ['#1D1529', '#2A1D3D', '#352620', '#232F44'];

  return {
    skinTone: getSkinTone(country, h),
    hairColor,
    hairHighlight,
    hairStyle: h % 8,
    eyeColor: eyeColors[h % eyeColors.length],
    outfitAccent,
    accessory,
    lipTone: lipTones[h % lipTones.length],
  };
}

/** Fisher-Yates dengan rng yang diberikan (in-place). */
function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Kelas awal diacak tiap permainan baru. Komposisi kelas tiap grup (K/J/G) tetap sama seperti
 * di roster (jadi keseimbangan grup terjaga), hanya siapa yang mendapat kelas apa yang berubah.
 * Dengan begitu trainee favorit tidak selalu berkelas sama. `fixedGrades` mematikan pengacakan
 * (dipakai tes yang butuh roster tetap).
 */
export function createInitialTrainees(
  rng: () => number = Math.random,
  opts: { fixedGrades?: boolean } = {}
): Trainee[] {
  const gradeById = new Map<string, Grade>();
  for (const [id, , , , , , grade] of RAW_ROSTER) gradeById.set(id, grade);
  if (!opts.fixedGrades) {
    for (const region of ['K', 'J', 'G'] as const) {
      const rows = RAW_ROSTER.filter((r) => r[3] === region);
      const pool = shuffleInPlace(
        rows.map((r) => r[6]),
        rng
      );
      rows.forEach((r, i) => gradeById.set(r[0], pool[i]));
    }
  }
  return RAW_ROSTER.map(([id, name, age, cat, country, pos, , arch, bio]) => {
    const grade = gradeById.get(id) as Grade;
    return {
      id,
      name,
      age,
      cat,
      country,
      pos,
      grade,
      oldGrade: grade,
      gradeShift: 0,
      arch,
      bio,
      points: Math.round(GRADE_BASE_POP[grade] * (0.7 + rng() * 0.6)),
      playerPoints: 0,
      prevRank: null,
      lastEvent: '',
      eliminated: false,
      appearance: buildAppearance(id, country, cat, arch, grade),
    };
  });
}
