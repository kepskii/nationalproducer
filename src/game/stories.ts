import { EP2_SONGS, GRADES_ORDER } from '../data/episodes';
import { GameState, RegionCode, StoryLine, Trainee } from '../types/game';

const REGION_LABEL: Record<RegionCode, string> = {
  K: 'Korea (K-Group)',
  J: 'Jepang (J-Group)',
  G: 'Global (G-Group)',
};

export function buildAuditionStory(
  bias: Trainee,
  auditionMates: Trainee[]
): StoryLine[] {
  const matesText = auditionMates.map((m) => m.name).join(', ');
  const groupLabel = REGION_LABEL[bias.cat];

  return [
    {
      speaker: 'MC Kenny',
      text: `Selamat datang di National Producer : XI! Malam ini kita membuka audisi perdana. Kamu memilih mendukung ${groupLabel} dengan Bias pilihanmu: ${bias.name}!`,
    },
    {
      speaker: 'Narator',
      text: `Saat ini belum ada peringkat maupun voting penonton. Untuk audisi evaluasi awal, ${bias.name} diacak satu grup bersama ${matesText} (${auditionMates.length + 1} anggota ${groupLabel}).`,
    },
    {
      speaker: bias.name,
      text: `"Aku gugup sekaligus bersemangat tampil bareng ${matesText}! Tolong percaya dan dukung tim ${groupLabel} kami, National Producer!"`,
    },
    {
      speaker: 'Mentor Utama',
      text: `Tunjukkan kemampuan grup ${bias.cat} kalian. Mainkan panggung audisi sekarang untuk menentukan penempatan Kelas A, B, C, D, atau F!`,
    },
  ];
}

export function buildThemeSongStory(
  bias: Trainee,
  auditionMates: Trainee[]
): StoryLine[] {
  const matesText = auditionMates.length
    ? auditionMates.map((m) => `${m.name} (${m.grade})`).join(', ')
    : `${bias.name}`;

  return [
    {
      speaker: 'MC Kenny',
      text: 'Selamat datang di Episode 2: Evaluasi Theme Song "PICK THE XI"! Di misi ini seluruh 96 peserta akan dinilai ulang dan kelas A–F akan diatur kembali.',
    },
    {
      speaker: 'Mentor Vokal & Dance',
      text: `Peserta dengan skor evaluasi tertinggi pada Theme Song "PICK THE XI" akan dinobatkan menjadi CENTER resmi dan menerima benefit +1.000 poin!`,
    },
    {
      speaker: 'Asrama Latihan K-J-G',
      text: `${bias.name} (Kelas ${bias.grade}) berlatih keras bersama rekan segrupnya (${matesText}) demi merebut posisi Center PICK THE XI.`,
    },
  ];
}

export function buildEp3BattleDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const song = EP2_SONGS[state.ep2SongIdx ?? 0];
  const team = [
    bias,
    ...trainees.filter((t) => state.ep2SupportIds.includes(t.id)),
  ];

  const fM = team.find((m) => m.grade === 'F') || team[team.length - 1];
  const lC =
    team.find((m) => m.id !== bias.id && m.arch === 'Leader') ||
    team.find((m) => m.id !== bias.id) ||
    bias;
  const vC =
    team
      .slice()
      .sort(
        (a, b) =>
          GRADES_ORDER.indexOf(a.grade) - GRADES_ORDER.indexOf(b.grade)
      )
      .find((m) => m.id !== bias.id) ||
    team[1] ||
    bias;
  const multi = new Set(team.map((m) => m.cat)).size > 1;

  const initPatch: Partial<GameState> = {
    phase: 'BATTLE',
    ep2Chem: 55 + song.chem,
    ep2StageBonus: song.bonus,
    ep2UnderdogViral: false,
    ep2BiasSpotlight: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: `MC Kenny · Group Battle`,
      text: `Episode 3 Group Battle dimulai! Voting penonton studio & online resmi dibuka. Member dengan vote penonton terbanyak akan mendongkrak skor tim "${state.ep2GroupName}"!`,
    },
    {
      speaker: multi ? 'Kendala Bahasa K-J-G' : 'Diskusi Ruang Latihan',
      text: multi
        ? `Latihan sempat tersendat karena perbedaan bahasa antar anggota. Siapa yang ditunjuk sebagai Leader grup ${state.ep2GroupName}?`
        : `Tekanan duel memuncak! Siapa yang memimpin sebagai Leader grup ${state.ep2GroupName}?`,
      choices: [
        {
          label: `Tunjuk ${lC.name} sebagai Leader utama`,
          effectHint: 'Menenangkan ketegangan tim (+15 Chemistry)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, leader: lC.name },
            ep2Chem: s.ep2Chem + 15,
          }),
        },
        {
          label: `Jadikan ${bias.name} (Bias) sebagai Leader`,
          effectHint: 'Bias Spotlight aktif (+5 Chemistry)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, leader: bias.name },
            ep2Chem: s.ep2Chem + 5,
            ep2BiasSpotlight: true,
          }),
        },
        {
          label: 'Terapkan sistem Co-Leader lintas negara K-J-G',
          effectHint: 'Komunikasi antar-region mulus (+20 Chemistry)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, leader: 'Co-Leader Tim' },
            ep2Chem: s.ep2Chem + 20,
          }),
        },
      ],
    },
    {
      speaker: 'Penentuan Main Vocal',
      text: `${fM.name} (Kelas ${fM.grade}) ingin mencoba bagian nada tinggi utama, sementara ${vC.name} (Kelas ${vC.grade}) juga mengincarnya.`,
      choices: [
        {
          label: `Percayakan pada ${vC.name} (Kelas ${vC.grade})`,
          effectHint: 'Stabilitas vokal tinggi (+260 Skor Grup)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, mainVocal: vC.name },
            ep2StageBonus: s.ep2StageBonus + 260,
          }),
        },
        {
          label: `Beri kesempatan underdog ${fM.name} (Kelas ${fM.grade})`,
          effectHint: 'Peluang momen viral Dark Horse (+8 Chemistry)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, mainVocal: fM.name },
            ep2UnderdogViral: true,
            ep2Chem: s.ep2Chem + 8,
          }),
        },
        {
          label: `Dorong ${bias.name} (Bias) mengambil nada tinggi`,
          effectHint: 'Bias Spotlight aktif (+150 Skor Grup)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, mainVocal: bias.name },
            ep2StageBonus: s.ep2StageBonus + 150,
            ep2BiasSpotlight: true,
          }),
        },
      ],
    },
    {
      speaker: 'Perebutan Posisi Center',
      text: `Siapa yang berdiri di posisi Center untuk grup ${state.ep2GroupName}?`,
      choices: [
        {
          label: 'Voting adil bersama seluruh anggota',
          effectHint: 'Harmoni tim meningkat (+15 Chemistry · +200 Skor)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, center: 'Pilihan Tim' },
            ep2Chem: s.ep2Chem + 15,
            ep2StageBonus: s.ep2StageBonus + 200,
          }),
        },
        {
          label: `Tetapkan ${bias.name} (Bias) sebagai Center mutlak`,
          effectHint: '+300 potensi sorotan Bias (-8 Chemistry)',
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, center: bias.name },
            ep2Chem: Math.max(20, s.ep2Chem - 8),
            ep2BiasSpotlight: true,
          }),
        },
      ],
    },
    {
      speaker: 'Pelatih Koreografi',
      text: 'Formasi duel telah terkunci. Selesaikan latihan mencocokkan koreo & bahasa sebelum naik panggung duel.',
    },
  ];

  return { lines, initPatch };
}

export function buildEp4PositionDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const myT = state.ep3Teams.find((t) => t.isPlayer)!;
  const teamObjs = myT.members
    .map((id) => trainees.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t));
  const matchCount = teamObjs.filter(
    (t) => t.pos.includes(state.ep3Pos) || t.pos.includes('All-Rounder')
  ).length;

  const rMate = teamObjs.find((t) => t.id !== bias.id) || teamObjs[1] || bias;
  const uMate =
    teamObjs.find(
      (t) => t.id !== bias.id && ['C', 'D', 'F'].includes(t.grade)
    ) || rMate;

  const initPatch: Partial<GameState> = {
    phase: 'POSITION',
    ep3Chem: 55 + matchCount * 5,
    ep3StageBonus: matchCount * 90,
    ep3BiasSpotlight: false,
    ep3AngelEdit: false,
    ep3EvilEdit: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: `MC Kenny · Position Evaluation`,
      text: `Di Episode 4 ini, Peringkat #1 tiap grup meraih bonus +5.000 poin, dan Peringkat #1 keseluruhan tiap kategori (${state.ep3Pos}/Vocal/Dance/Rap) meraih bonus raksasa +100.000 poin!`,
    },
    {
      speaker: `Drama Killing Part (${state.ep3Pos})`,
      text: `Pelatih meminta penentuan Killing Part di "${myT.name}". ${rMate.name} menawarkan ide aransemen baru, sementara ${bias.name} juga mengincar bagian klimaks.`,
      choices: [
        {
          label: `Kolaborasi penuh: ${bias.name} & ${rMate.name} berbagi sorotan`,
          effectHint: '+20 Chemistry · +220 Skor Unit',
          action: (s) => ({
            ep3Chem: s.ep3Chem + 20,
            ep3StageBonus: s.ep3StageBonus + 220,
          }),
        },
        {
          label: `Jadikan ${bias.name} (Bias) pengambil Killing Part tunggal`,
          effectHint: 'Bias Spotlight aktif · +150 Skor (-5 Chemistry)',
          action: (s) => ({
            ep3BiasSpotlight: true,
            ep3Chem: Math.max(20, s.ep3Chem - 5),
            ep3StageBonus: s.ep3StageBonus + 150,
          }),
        },
        {
          label: `Beri panggung ke ${uMate.name} (Kelas ${uMate.grade}) untuk kejutan emosional`,
          effectHint: '+15 Chemistry · +180 Skor Unit',
          action: (s) => ({
            ep3Chem: s.ep3Chem + 15,
            ep3StageBonus: s.ep3StageBonus + 180,
          }),
        },
      ],
    },
    {
      speaker: 'Dilema Siaran Reality Show (Angel Edit vs Evil Edit)',
      text: `Saat latihan larut malam, ${uMate.name} menangis kelelahan karena koreo sulit. Kamera produksi mendekat dan merekam respon ${bias.name}. Bagaimana strategi siaranmu?`,
      choices: [
        {
          label: '😇 Tampilkan empati & bimbing privat semalaman (Angel Edit)',
          effectHint: '+25 Chemistry · Memicu simpati besar netizen (+550 Poin Angel Edit)',
          action: (s) => ({
            ep3AngelEdit: true,
            ep3Chem: s.ep3Chem + 25,
            ep3StageBonus: s.ep3StageBonus + 120,
          }),
        },
        {
          label: '😈 Bersikap tegas & dingin demi hasil panggung sempurna (Evil Edit)',
          effectHint: 'Viral di medsos! +380 Skor Panggung tapi risiko polemik (-8 Chemistry)',
          action: (s) => ({
            ep3StageBonus: s.ep3StageBonus + 380,
            ep3Chem: Math.max(20, s.ep3Chem - 8),
            ep3BiasSpotlight: true,
            ep3EvilEdit: true,
          }),
        },
        {
          label: '⚖️ Alihkan kamera & diskusikan istirahat bersama (Netral)',
          effectHint: '+15 Chemistry · Suasana tim tenang',
          action: (s) => ({
            ep3Chem: s.ep3Chem + 15,
            ep3StageBonus: s.ep3StageBonus + 160,
          }),
        },
      ],
    },
    {
      speaker: 'Mentor Position',
      text: `Persiapan selesai. Sebelum tampil membawakan "${myT.title}", uji kekompakan formasi tim pada tantangan Beat Sequence 3×3.`,
    },
  ];

  return { lines, initPatch };
}

export function buildEp5ConceptDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const myT = state.ep4Teams.find((t) => t.isPlayer)!;
  const teamObjs = myT.members
    .map((id) => trainees.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t));
  const fitCount = teamObjs.filter((t) => myT.fit.includes(t.arch)).length;

  const mate1 = teamObjs.find((t) => t.id !== bias.id) || teamObjs[1] || bias;
  const mismatchMate =
    teamObjs.find((t) => t.id !== bias.id && !myT.fit.includes(t.arch)) ||
    mate1;

  const initPatch: Partial<GameState> = {
    phase: 'CONCEPT',
    ep4Chem: 58 + fitCount * 6,
    ep4StageBonus: fitCount * 130,
    ep4BiasSpotlight: false,
    ep4ViralClip: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: `MC Kenny · Concept Evaluation`,
      text: `Selamat datang di Episode 5! Tim Peringkat #1 di Concept Evaluation ini akan memboyong total 130.000 poin (50.000 untuk #1 & 20.000 untuk tiap anggota lainnya)!`,
    },
    {
      speaker: 'Drama Adaptasi Konsep',
      text: `${mismatchMate.name} (arketipe ${mismatchMate.arch}) kesulitan menangkap nuansa ${myT.concept} untuk lagu "${myT.title}".`,
      choices: [
        {
          label: 'Latih ekspresi bersama di depan cermin ruang latihan',
          effectHint: '+20 Chemistry · Memicu Klip Latihan Viral',
          action: (s) => ({
            ep4Chem: s.ep4Chem + 20,
            ep4ViralClip: true,
          }),
        },
        {
          label: `Ubah aransemen agar ${bias.name} mengambil part klimaks paling sulit`,
          effectHint: 'Bias Spotlight aktif · +260 Skor Konsep',
          action: (s) => ({
            ep4BiasSpotlight: true,
            ep4StageBonus: s.ep4StageBonus + 260,
          }),
        },
      ],
    },
    {
      speaker: 'Tawaran Transfer Tim Sebelah',
      text: `Tim konsep lain kekurangan anggota dan meminta ${mate1.name} pindah. Jika bertahan, kalian harus berlatih lebih keras.`,
      choices: [
        {
          label: 'Pertahankan formasi utuh bersama tim',
          effectHint: '+18 Chemistry · +240 Skor Konsep',
          action: (s) => ({
            ep4Chem: s.ep4Chem + 18,
            ep4StageBonus: s.ep4StageBonus + 240,
          }),
        },
        {
          label: 'Latihan intensif mengejar Juara #1 demi Benefit 130.000 pts',
          effectHint: '+380 Skor Konsep (-6 Chemistry)',
          action: (s) => ({
            ep4StageBonus: s.ep4StageBonus + 380,
            ep4Chem: Math.max(25, s.ep4Chem - 6),
          }),
        },
      ],
    },
    {
      speaker: 'Produser Studio',
      text: `Saatnya masuk ruang rekaman! Rekam 5 Take vokal untuk lagu "${myT.title}".`,
    },
  ];

  return { lines, initPatch };
}

export function buildEp7FinalDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const myT = state.ep5Teams.find((t) => t.isPlayer)!;
  const teamObjs = myT.members
    .map((id) => trainees.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t));
  const fitCount = teamObjs.filter((t) => myT.fit.includes(t.arch)).length;

  const rivalA =
    teamObjs.find((t) => t.id !== bias.id && t.grade === 'A') ||
    teamObjs[1] ||
    bias;

  const initPatch: Partial<GameState> = {
    phase: 'FINAL',
    ep5Chem: 65 + fitCount * 4,
    ep5StageBonus: fitCount * 100,
    ep5BiasCenter: false,
    ep5HeartfeltSpeech: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: 'MC Kenny (Siaran Langsung Episode 7)',
      text: `Malam Final Penentuan ${state.ep5DebutName} telah tiba! 24 finalis (termasuk 2 peserta Special Comeback) siap memperebutkan 11 kursi debut resmi!`,
    },
    {
      speaker: `Perebutan Center "${myT.title}"`,
      text: `Untuk lagu final beranggotakan 8 orang ini, ${bias.name} dan ${rivalA.name} bersaing menjadi Center Killing Part.`,
      choices: [
        {
          label: `Dorong ${bias.name} (Bias) sebagai Center Final mutlak`,
          effectHint: 'Bias Center Spotlight aktif · +300 Skor',
          action: (s) => ({
            ep5BiasCenter: true,
            ep5StageBonus: s.ep5StageBonus + 300,
          }),
        },
        {
          label: `Dual Center ${bias.name} & ${rivalA.name} demi harmoni tim`,
          effectHint: '+20 Chemistry · +350 Skor Tim',
          action: (s) => ({
            ep5Chem: s.ep5Chem + 20,
            ep5StageBonus: s.ep5StageBonus + 350,
          }),
        },
      ],
    },
    {
      speaker: 'Surat Terakhir untuk National Producer',
      text: 'Kamera menyorot ruang tunggu 24 finalis yang mengenang perjalanan panjang sejak Audisi Episode 1.',
      choices: [
        {
          label: `${bias.name} membacakan surat terima kasih untuk fans K-J-G`,
          effectHint: 'Momen Viral Final · +15 Chemistry',
          action: (s) => ({
            ep5HeartfeltSpeech: true,
            ep5Chem: s.ep5Chem + 15,
          }),
        },
        {
          label: `${bias.name} membakar semangat tim di detik terakhir`,
          effectHint: '+400 Skor Panggung Final',
          action: (s) => ({
            ep5StageBonus: s.ep5StageBonus + 400,
          }),
        },
      ],
    },
    {
      speaker: 'Sutradara Final Live',
      text: `Lampu panggung utama menyala. Pimpin ${bias.name} di penampilan live terakhir musim ini!`,
    },
  ];

  return { lines, initPatch };
}
