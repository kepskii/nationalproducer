import { GameState, StoryLine, Trainee } from '../types/game';

/** Naik-turun peringkat. Hanya mengacak di antara yang LOLOS, jadi jumlah eliminasi tetap. */
export function shakeRanking(
  trainees: Trainee[],
  biasId: string | null,
  episode: number,
  rng: () => number = Math.random
): Trainee[] {
  const alive = trainees.filter((t) => !t.eliminated);
  const out = trainees.filter((t) => t.eliminated);
  const points = alive.map((t) => t.points).sort((a, b) => b - a);
  const big = Math.max(5, Math.round(alive.length * 0.35));

  const order = alive
    .map((t, i) => {
      const roll = rng();
      const move =
        roll < 0.12 ? -big * (0.5 + rng()) // melesat
        : roll < 0.24 ? big * (0.5 + rng()) // terjun
        : (rng() - 0.5) * 4;
      return { t, key: i + move };
    })
    .sort((a, b) => a.key - b.key)
    .map((x) => x.t);

  // Bias tidak selalu #1: 65% digeser ke #2-#6.
  if (order[0]?.id === biasId && rng() < 0.65) {
    const to = 1 + Math.floor(rng() * Math.min(5, order.length - 1));
    order.splice(to, 0, order.shift()!);
  }

  const ranked = order.map((t, i) => ({
    ...t,
    points: points[i],
    prevRank: episode === 1 ? i + 1 : t.prevRank,
    history: [...(t.history ?? []).slice(0, episode - 1), i + 1],
  }));
  return [...ranked, ...out];
}

type Topic = { speaker: string; text: (b: string, m: string) => string; a: string; z: string };

const TOPICS: Topic[] = [
  { speaker: 'Obrolan Kamar', text: (b, m) => `${m} nggak bisa tidur dan ngaku kangen rumah. ${b} masih terjaga di ranjang sebelah.`, a: 'Temani ngobrol sampai tenang', z: 'Ajak tidur biar besok fit' },
  { speaker: 'Rebutan Kostum', text: (b, m) => `Kostum yang paling bagus cuma satu, dan ${b} serta ${m} sama-sama mengincarnya.`, a: 'Mengalah demi tim', z: 'Suit saja biar adil' },
  { speaker: 'Rumor Komunitas', text: (b, m) => `Beredar potongan video yang bikin ${b} terlihat jutek ke ${m}.`, a: 'Klarifikasi bareng lewat VLOG', z: 'Diamkan, buktikan di panggung' },
  { speaker: 'Kantin Asrama', text: (b, m) => `Jatah ayam goreng tinggal satu. ${m} menatap piring ${b} penuh harap.`, a: 'Bagi dua', z: 'Janji traktir setelah debut' },
  { speaker: 'Ponsel Selundupan', text: (b, m) => `${m} ketahuan menyimpan ponsel dan menawari ${b} mengintip hasil voting.`, a: 'Tolak, fokus latihan', z: 'Ingatkan buat dikembalikan' },
  { speaker: 'Cedera Ringan', text: (b, m) => `Pergelangan kaki ${m} bengkak, tapi dia memaksa tetap ikut koreo penuh.`, a: 'Ubah formasi untuknya', z: 'Siapkan pengganti di bagian berat' },
  { speaker: 'Screen Time', text: (b, m) => `${m} sedih karena hampir tidak muncul di tayangan minggu lalu.`, a: 'Tarik dia ke momen kamera', z: 'Bantu cari ciri khas panggungnya' },
  { speaker: 'Bahasa Campur', text: (b, m) => `Instruksi ${b} disalahartikan ${m}, dan seisi ruang latihan jadi canggung.`, a: 'Pakai isyarat dan tawa', z: 'Tulis kamus mini bareng' },
  { speaker: 'Latihan Subuh', text: (b, m) => `${b} memergoki ${m} berlatih sendirian jam 3 pagi sambil menangis.`, a: 'Ikut menemani latihan', z: 'Ajak istirahat dan cerita' },
  { speaker: 'Hari Ulang Tahun', text: (b, m) => `Hari ini ulang tahun ${m}, tapi jadwal latihan padat sekali.`, a: 'Bikin kejutan kecil', z: 'Nyanyikan di sela latihan' },
  { speaker: 'Mentor Marah', text: (b, m) => `Mentor menyebut tim ini "tanpa jiwa". ${m} langsung ingin menyerah.`, a: 'Biarkan bias angkat bicara', z: 'Ulang dari nol bersama' },
  { speaker: 'Surat dari Fans', text: (b, m) => `Surat fans dibagikan. ${b} dapat banyak, ${m} hanya satu.`, a: 'Baca satu surat itu keras-keras', z: 'Simpan dulu, hibur diam-diam' },
];

let deck: Topic[] = [];

/** Panggil saat mulai game baru supaya bahasan diacak ulang. */
export function resetTopics() {
  deck = [];
}

/** Sisipkan satu obrolan acak sebelum baris penutup. */
export function withTopic(
  lines: StoryLine[],
  bias: Trainee,
  trainees: Trainee[],
  chemKey: 'ep2Chem' | 'ep3Chem' | 'ep4Chem' | 'ep5Chem' | null,
  teamIds: string[],
  rng: () => number = Math.random
): StoryLine[] {
  if (!deck.length) {
    deck = TOPICS.map((t) => ({ t, k: rng() })).sort((a, b) => a.k - b.k).map((x) => x.t);
  }
  const topic = deck.pop()!;
  const others = trainees.filter((t) => t.id !== bias.id && !t.eliminated);
  const team = others.filter((t) => teamIds.includes(t.id));
  const pool = team.length ? team : others;
  const mate = pool[Math.floor(rng() * pool.length)].name;
  const choice = (label: string, bonus: number) => ({
    label,
    effectHint: chemKey ? `+${bonus} Chemistry` : 'Momen asrama',
    action: (s: GameState): Partial<GameState> => (chemKey ? { [chemKey]: s[chemKey] + bonus } : {}),
  });
  const line: StoryLine = {
    speaker: topic.speaker,
    text: topic.text(bias.name, mate),
    choices: [choice(topic.a, 10), choice(topic.z, 6)],
  };
  return [...lines.slice(0, -1), line, ...lines.slice(-1)];
}

const OPEN = [
  'National Producer… aku benar-benar nggak menyangka nama ini dipanggil.',
  'Tanganku masih gemetar. Terima kasih sudah memilihku.',
  'Aku sempat yakin malam ini bakal pulang sendirian.',
  'Ibu, Ayah, anak kalian akan debut!',
  'Boleh aku tarik napas dulu? …Terima kasih banyak.',
  'Waktu pertama masuk asrama, aku bahkan takut bicara.',
  'Aku sudah janji nggak akan nangis… ternyata gagal.',
  'Tadi aku sampai lupa cara berdiri waktu dengar namaku.',
  'Bertahun-tahun jadi trainee, baru malam ini rasanya nyata.',
  'Halo semuanya! Aku masih di sini, dan aku debut!',
  'Jujur, aku sudah menyiapkan speech perpisahan, bukan yang ini.',
  'Kalau ini mimpi, tolong jangan bangunkan aku dulu.',
  'Sebelum apa pun, aku mau membungkuk untuk kalian.',
  'Lampunya terang sekali, tapi aku cuma mencari kalian.',
];
const CLOSE = [
  'Aku akan membalas setiap suara di panggung.',
  'Buat teman-teman yang belum terpanggil, kalian tetap hebat.',
  'Tolong awasi aku terus, aku masih mau berkembang.',
  'Ayo kita jalan bareng sepuluh anggota lainnya.',
  'Mulai besok aku latihan lebih keras lagi.',
  'Terima kasih untuk mentor yang nggak pernah berhenti percaya.',
  'Aku mau jadi alasan kalian tersenyum sepulang kerja.',
  'Teman sekamarku, makasih sudah bangunin aku tiap latihan subuh.',
  'Nenek, nonton kan? Aku menepati janjiku!',
  'Sampai jumpa di panggung debut, jangan telat ya!',
  'Aku nggak akan lupa dari mana aku mulai.',
  'Nama grup ini akan kubawa dengan bangga.',
  'Kalian sudah mimpi bareng aku, sekarang kita wujudkan.',
  'Aku sayang kalian. Itu saja, nanti aku nangis lagi.',
];

export function buildSpeech(t: Trainee, rank: number, isBias: boolean, season = 0): string {
  const history = t.history ?? [];
  const before = history[history.length - 2] ?? t.prevRank ?? rank;
  const low = history.length ? Math.max(...history) : rank;
  const middle =
    rank === 1 ? 'Posisi Center ini milik kalian juga.'
    : before - rank >= 3 ? `Dari peringkat ${before} ke ${rank}… kalian yang mengangkatku.`
    : rank - before >= 3 ? `Peringkatku sempat turun dari ${before}, tapi kalian nggak melepasku.`
    : low - rank >= 20 ? `Aku pernah ada di peringkat ${low}, dan lihat kita sekarang.`
    : [
        `Peringkat ${rank} ini hadiah paling mahal yang pernah kuterima.`,
        'Setiap malam aku baca komentar dukungan kalian supaya kuat.',
        'Aku bukan yang paling jago, tapi kalian lihat usahaku.',
        'Panggung demi panggung, kalian nggak pernah absen.',
        'Waktu suaraku pecah, kalian malah menyemangati.',
        `Angka ${rank} akan jadi angka keberuntunganku.`,
        'Ada hari aku ingin menyerah, lalu aku ingat kalian.',
        'Kalian percaya sebelum aku percaya diri sendiri.',
        'Koreo yang dulu bikin aku nangis sekarang jadi favoritku.',
        'Terima kasih sudah sabar menunggu aku bersinar.',
        'Dukungan kalian sampai ke asrama, aku merasakannya.',
      ][(rank + season) % 11];
  const at = (rank + season) % 14;
  return `${OPEN[at]} ${middle} ${isBias ? 'Dan untuk Producer-ku, aku tahu kamu selalu ada. ' : ''}${CLOSE[(at * 3 + season) % 14]}`;
}
