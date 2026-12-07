import { EP2_SONGS, GRADES_ORDER } from '../data/episodes';
import { GameState, StoryLine, Trainee } from '../types/game';

export function buildAuditionStory(bias: Trainee): StoryLine[] {
  return [
    {
      speaker: 'MC Nasional',
      text: 'Selamat datang di National Producer : XI! 96 kontestan dari Korea, Jepang, dan Global bersaing merebut 11 kursi debut resmi.',
    },
    {
      speaker: 'Narator',
      text: `Kamu memilih mendukung ${bias.name} (${bias.country}). Di panggung siaran langsung nanti, setiap nada dan ketepatan koreografi menentukan nasibnya.`,
    },
    {
      speaker: bias.name,
      text: '"Aku gugup sekaligus bersemangat untuk Evaluasi Awal ini. Tolong percaya dan dukung aku, National Producer!"',
    },
    {
      speaker: 'Mentor Utama',
      text: `Tunjukkan kemampuanmu, ${bias.name}. Mainkan panggung Rhythm sekarang untuk menentukan Grade awalmu.`,
    },
  ];
}

export function buildThemeSongStory(
  bias: Trainee,
  trainees: Trainee[],
  ep1SupportIds: string[]
): StoryLine[] {
  const sups = trainees
    .filter((t) => ep1SupportIds.includes(t.id))
    .map((s) => s.name)
    .join(', ');

  return [
    {
      speaker: 'Narator',
      text: 'Grade A hingga F telah diumumkan. Banyak kontestan berbakat harus berjuang keras memulai langkahnya dari Kelas F.',
    },
    {
      speaker: 'Asrama K-J-G',
      text: `${bias.name} (Kelas ${bias.grade}) berlatih intensif bersama tim Support Episode 1: ${sups}.`,
    },
    {
      speaker: 'Sutradara Panggung',
      text: 'Tekanan panggung live bisa membuat Kelas A terpeleset, atau membuat Kelas F tampil luar biasa di luar dugaan.',
    },
  ];
}

export function buildEp2Drama(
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
    phase: 'EP2_BATTLE',
    ep2Chem: 55 + song.chem,
    ep2StageBonus: song.bonus,
    ep2UnderdogViral: false,
    ep2BiasSpotlight: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: `Ruang Latihan "${state.ep2GroupName}"`,
      text: `Grup ${state.ep2GroupName} (${team.length} anggota) bersiap membawakan "${song.title}" menghadapi ${state.ep2RivalGroupName}.`,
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
          effectHint: 'Peluang momen viral Dark Horse meningkat (+8 Chemistry)',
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

export function buildEp3Drama(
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
    phase: 'EP3_POSITION',
    ep3Chem: 55 + matchCount * 5,
    ep3StageBonus: matchCount * 90,
    ep3BiasSpotlight: false,
    ep3AngelEdit: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: `Ruang Latihan ${state.ep3Pos}: "${myT.name}"`,
      text: `Unit hasil undian acak (1 A, 1 B, 3 C/D/F) berkumpul membawakan "${myT.title}". Sinergi posisi yang cocok: ${matchCount}/6 anggota (+${matchCount * 90} bonus).`,
    },
    {
      speaker: `Drama Killing Part (${state.ep3Pos})`,
      text: `Pelatih meminta penentuan Killing Part. ${rMate.name} (Kelas ${rMate.grade}) menawarkan ide aransemen baru, sementara ${bias.name} juga mengincar bagian klimaks.`,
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
      speaker: 'Waspada Kamera Reality Show',
      text: `Saat latihan larut malam, ${uMate.name} kelelahan dan berdebat kecil. Kamera acara menyorot ekspresi ${bias.name}.`,
      choices: [
        {
          label: 'Rangkul & bantu latihan privat semalaman (Angel Edit)',
          effectHint: '+20 Chemistry · Memicu Angel Edit Viral',
          action: (s) => ({
            ep3AngelEdit: true,
            ep3Chem: s.ep3Chem + 20,
          }),
        },
        {
          label: 'Fokus mengejar kesempurnaan teknik demi Juara #1',
          effectHint: '+320 Skor Unit (-5 Chemistry)',
          action: (s) => ({
            ep3StageBonus: s.ep3StageBonus + 320,
            ep3Chem: Math.max(20, s.ep3Chem - 5),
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

export function buildEp4Drama(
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
    phase: 'EP4_CONCEPT',
    ep4Chem: 58 + fitCount * 6,
    ep4StageBonus: fitCount * 130,
    ep4BiasSpotlight: false,
    ep4ViralClip: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: `Produser Musik: "${myT.title}"`,
      text: `Selamat datang di Concept Evaluation. Lagu orisinal "${myT.title}" (${myT.concept}) mencatat kecocokan konsep tim ${fitCount}/6 anggota (+${fitCount * 130} bonus).`,
    },
    {
      speaker: 'Drama Adaptasi Konsep',
      text: `${mismatchMate.name} (arketipe ${mismatchMate.arch}) kesulitan menangkap nuansa ${myT.concept} saat evaluasi produser.`,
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
          label: 'Pertahankan formasi 6 anggota utuh bersama tim',
          effectHint: '+18 Chemistry · +240 Skor Konsep',
          action: (s) => ({
            ep4Chem: s.ep4Chem + 18,
            ep4StageBonus: s.ep4StageBonus + 240,
          }),
        },
        {
          label: 'Latihan intensif mengejar Juara #1 demi Benefit +1.100',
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

export function buildEp5Drama(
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
    phase: 'EP5_FINAL',
    ep5Chem: 65 + fitCount * 4,
    ep5StageBonus: fitCount * 100,
    ep5BiasCenter: false,
    ep5HeartfeltSpeech: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: 'MC Nasional (Siaran Langsung Final)',
      text: `Malam penentuan ${state.ep5DebutName} telah tiba! 22 finalis berdiri untuk terakhir kalinya sebelum 11 anggota debut resmi diumumkan.`,
    },
    {
      speaker: `Perebutan Center "${myT.title}"`,
      text: `Untuk lagu final beranggotakan 11 orang ini, ${bias.name} dan ${rivalA.name} bersaing menjadi Center Killing Part.`,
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
          label: `Dual Center ${bias.name} & ${rivalA.name} demi harmoni 11 orang`,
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
      text: 'Kamera menyorot ruang tunggu 22 finalis yang mengenang perjalanan panjang sejak Episode 1.',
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
      text: `Lampu panggung utama menyala. Pimpin ${bias.name} di penampilan live terakhir musim ini.`,
    },
  ];

  return { lines, initPatch };
}
