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
  category?: 'UNIFORM' | 'DEBUT_NIGHT' | 'GROUP' | 'SPECIAL';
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
    category: 'UNIFORM',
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
    category: 'UNIFORM',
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
    category: 'UNIFORM',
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
    category: 'UNIFORM',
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
    category: 'UNIFORM',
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
    category: 'UNIFORM',
  },
  {
    id: 'FB_GALA_02',
    traineeId: 'K05',
    name: 'Jung Ye-jin',
    serial: 'NPXI-FB-007',
    edition: 'Final Debut Gala XI · II',
    uniformName: 'Pearl White & Plum Epaulettes Gala II',
    rarity: 'UR',
    image: '/src/assets/images/fullbody_gala_1_1797046431822.jpg',
    quote: 'Gaun malam penobatan berenda emas dan putih mutiara di bawah sorotan lampu megah.',
    category: 'UNIFORM',
  },
  {
    id: 'FB_GALA_03',
    traineeId: 'J03',
    name: 'Tsukino Mio',
    serial: 'NPXI-FB-008',
    edition: 'Final Debut Gala XI · III',
    uniformName: 'Pearl White & Plum Epaulettes Gala III',
    rarity: 'UR',
    image: '/src/assets/images/fullbody_gala_2_1797046432041.jpg',
    quote: 'Senyuman penuh syukur setelah perjalanan panjang menuju panggung debut.',
    category: 'UNIFORM',
  },
  {
    id: 'FB_GALA_04',
    traineeId: 'G06',
    name: 'Maya Jenkins',
    serial: 'NPXI-FB-009',
    edition: 'Final Debut Gala XI · IV',
    uniformName: 'Pearl White & Plum Epaulettes Gala IV',
    rarity: 'UR',
    image: '/src/assets/images/fullbody_maya_gala_1797046677834.jpg',
    quote: 'Malam puncak penobatan The Final XI yang diabadikan dalam balutan busana resmi gala.',
    category: 'UNIFORM',
  },
];

export const DEBUT_NIGHT_PHOTOCARDS: FullBodyUniformCard[] = [
  {
    id: 'DN_CROWN_K03',
    traineeId: 'K03',
    name: 'Park Ji-woo',
    serial: 'NPXI-DN-001',
    edition: 'Debut Night · Crown Ignition',
    uniformName: 'Royal Purple Velvet & Gold Epaulettes · Main Dancer Stage',
    rarity: 'UR',
    image: '/src/assets/images/debut_crown_jiwoo_1797000226821.jpg',
    quote: 'Setiap ketukan kaki di panggung Crown Ignition membuktikan siapa yang pantas memegang mahkota.',
    category: 'DEBUT_NIGHT',
  },
  {
    id: 'DN_CROWN_J02',
    traineeId: 'J02',
    name: 'Kuroda Rin',
    serial: 'NPXI-DN-002',
    edition: 'Debut Night · Crown Ignition',
    uniformName: 'Plum & Black Leather Studded Stage · Ending Fairy',
    rarity: 'UR',
    image: '/src/assets/images/debut_crown_rin_1797000227720.jpg',
    quote: 'Sorotan lampu emas dan kilatan kembang api malam debut—momen ending fairy yang tak terlupakan.',
    category: 'DEBUT_NIGHT',
  },
  {
    id: 'DN_STAR_K04',
    traineeId: 'K04',
    name: 'Choi Yoo-na',
    serial: 'NPXI-DN-003',
    edition: 'Debut Night · Starlight Symphony',
    uniformName: 'Pearl Chiffon & Silver Star Dress · High-Note Solo',
    rarity: 'SSR',
    image: '/src/assets/images/debut_starlight_yoona_1797000228927.jpg',
    quote: 'Rasa gugup berubah menjadi suara terindah di tengah lautan cahaya bintang National Producer.',
    category: 'DEBUT_NIGHT',
  },
  {
    id: 'DN_STAR_G02',
    traineeId: 'G02',
    name: 'Praewa Sirin',
    serial: 'NPXI-DN-004',
    edition: 'Debut Night · Starlight Symphony',
    uniformName: 'Celestial Ivory Satin & Pearl Chain · Spotlight Stage',
    rarity: 'SSR',
    image: '/src/assets/images/debut_starlight_praewa_1797000230142.jpg',
    quote: 'Dari Bangkok ke panggung final Kenny TV—sinar Starlight Symphony milik kita bersama.',
    category: 'DEBUT_NIGHT',
  },
  {
    id: 'DN_MOON_J04',
    traineeId: 'J04',
    name: 'Hanazono Yuzu',
    serial: 'NPXI-DN-005',
    edition: 'Debut Night · Moonlit Promise',
    uniformName: 'Lilac & Champagne Gold Blazer · Crescent Center',
    rarity: 'UR',
    image: '/src/assets/images/debut_moonlit_yuzu_1797000228471.jpg',
    quote: 'Di bawah bulan sabit Moonlit Promise, aku berjanji akan selalu membalas dukungan 1-Pick kalian.',
    category: 'DEBUT_NIGHT',
  },
  {
    id: 'DN_MOON_G09',
    traineeId: 'G09',
    name: 'Ci Gre',
    serial: 'NPXI-DN-006',
    edition: 'Debut Night · Moonlit Promise',
    uniformName: 'Lavender & Gold Satin Gala · Final Debut Waltz',
    rarity: 'UR',
    image: '/src/assets/images/debut_moonlit_cigre_1797000228815.jpg',
    quote: 'Konfeti emas turun di malam debut—terima kasih sudah berjalan bersama hingga titik ini!',
    category: 'DEBUT_NIGHT',
  },
];

export const GROUP_PHOTOCARDS: FullBodyUniformCard[] = [
  {
    id: 'GRP_K',
    traineeId: 'K_GROUP',
    name: 'K-Group All Members I',
    serial: 'NPXI-GRP-K',
    edition: 'Foto Grup Resmi · Korea (Unit I)',
    uniformName: 'Royal Navy & Silver Blazer · K-Group Lineup I',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_k_1797000848937.jpg',
    quote: 'Harmoni vokal dan ketajaman koreografi perwakilan awal K-Group dalam bingkai resmi pertama.',
    category: 'GROUP',
  },
  {
    id: 'GRP_K2',
    traineeId: 'K_GROUP_2',
    name: 'K-Group All Members II',
    serial: 'NPXI-GRP-K2',
    edition: 'Foto Grup Resmi · Korea (Unit II)',
    uniformName: 'Royal Navy & Silver Blazer · K-Group Lineup II',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_k2_1797001125327.jpg',
    quote: 'Sepuluh trainee berbakat K-Group Unit II tampil memukau dengan pesona dan energi kompak.',
    category: 'GROUP',
  },
  {
    id: 'GRP_K3',
    traineeId: 'K_GROUP_3',
    name: 'K-Group All Members III',
    serial: 'NPXI-GRP-K3',
    edition: 'Foto Grup Resmi · Korea (Unit III)',
    uniformName: 'Royal Navy & Silver Blazer · K-Group Lineup III',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_k3_1797001128387.jpg',
    quote: 'Melengkapi seluruh 32 member K-Group—dua belas bintang penuh tekad siap menaklukkan panggung!',
    category: 'GROUP',
  },
  {
    id: 'GRP_J',
    traineeId: 'J_GROUP',
    name: 'J-Group All Members I',
    serial: 'NPXI-GRP-J',
    edition: 'Foto Grup Resmi · Jepang (Unit I)',
    uniformName: 'Burgundy & Rose Piping Blazer · J-Group Lineup I',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_j_1797000847255.jpg',
    quote: 'Pesona panggung ikonik dan kekompakan ceria J-Group Unit I bersatu menyapa National Producer.',
    category: 'GROUP',
  },
  {
    id: 'GRP_J2',
    traineeId: 'J_GROUP_2',
    name: 'J-Group All Members II',
    serial: 'NPXI-GRP-J2',
    edition: 'Foto Grup Resmi · Jepang (Unit II)',
    uniformName: 'Burgundy & Rose Piping Blazer · J-Group Lineup II',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_j2_1797001130931.jpg',
    quote: 'Sepuluh wajah penuh semangat dari J-Group Unit II siap mencuri sorotan panggung global.',
    category: 'GROUP',
  },
  {
    id: 'GRP_J3',
    traineeId: 'J_GROUP_3',
    name: 'J-Group All Members III',
    serial: 'NPXI-GRP-J3',
    edition: 'Foto Grup Resmi · Jepang (Unit III)',
    uniformName: 'Burgundy & Rose Piping Blazer · J-Group Lineup III',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_j3_1797001129916.jpg',
    quote: 'Melengkapi seluruh 32 member J-Group—kebersamaan hangat dan ambisi debut yang tak tergoyahkan!',
    category: 'GROUP',
  },
  {
    id: 'GRP_G',
    traineeId: 'G_GROUP',
    name: 'G-Group All Members I',
    serial: 'NPXI-GRP-G',
    edition: 'Foto Grup Resmi · Global (Unit I)',
    uniformName: 'Emerald Green & Gold Crest · G-Group Lineup I',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_g_1797000848983.jpg',
    quote: 'Beragam budaya dari seluruh dunia berpadu membawa warna baru di panggung National Producer : XI.',
    category: 'GROUP',
  },
  {
    id: 'GRP_G2',
    traineeId: 'G_GROUP_2',
    name: 'G-Group All Members II',
    serial: 'NPXI-GRP-G2',
    edition: 'Foto Grup Resmi · Global (Unit II)',
    uniformName: 'Emerald Green & Gold Crest · G-Group Lineup II',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_g2_1797001129858.jpg',
    quote: 'Barisan talenta Asia Tenggara, Asia Timur, hingga Eropa dalam G-Group All Member II yang memikat.',
    category: 'GROUP',
  },
  {
    id: 'GRP_G3',
    traineeId: 'G_GROUP_3',
    name: 'G-Group All Members III',
    serial: 'NPXI-GRP-G3',
    edition: 'Foto Grup Resmi · Global (Unit III)',
    uniformName: 'Emerald Green & Gold Crest · G-Group Lineup III',
    rarity: 'UR',
    image: '/src/assets/images/group_photocard_g3_1797001132563.jpg',
    quote: 'Melengkapi seluruh 32 member G-Group—harmoni global dari 5 benua bersatu dalam satu mimpi debut!',
    category: 'GROUP',
  },
  {
    id: 'GRP_K_ALL32',
    traineeId: 'K_ALL32',
    name: '32 Trainees of K-Group',
    serial: 'NPXI-GRP-K32',
    edition: 'Foto Grup Resmi · 32 Trainee K-Group',
    uniformName: 'Royal Navy & White Piping · All 32 K-Group Trainees',
    rarity: 'UR',
    image: '/assets/aistudio/1797099071343_264bf10a.jpg',
    quote: 'Seluruh 32 trainee K-Group tampil kompak dalam formasi piramida resmi National Producer : XI.',
    category: 'GROUP',
  },
  {
    id: 'GRP_J_ALL32',
    traineeId: 'J_ALL32',
    name: '32 Trainees of J-Group',
    serial: 'NPXI-GRP-J32',
    edition: 'Foto Grup Resmi · 32 Trainee J-Group',
    uniformName: 'Burgundy & Gold Crest · All 32 J-Group Trainees',
    rarity: 'UR',
    image: '/assets/aistudio/1797099108424_5a148f74.jpg',
    quote: 'Seluruh 32 trainee J-Group bersatu dalam balutan seragam maroon ikonik National Producer : XI.',
    category: 'GROUP',
  },
  {
    id: 'GRP_G_ALL32',
    traineeId: 'G_ALL32',
    name: '32 Trainees of G-Group',
    serial: 'NPXI-GRP-G32',
    edition: 'Foto Grup Resmi · 32 Trainee G-Group',
    uniformName: 'Emerald Green & Gold Crest · All 32 G-Group Trainees',
    rarity: 'UR',
    image: '/assets/aistudio/1797099117107_2d1b4c17.jpg',
    quote: 'Seluruh 32 trainee G-Group dari berbagai penjuru dunia siap bersinar bersama di panggung global.',
    category: 'GROUP',
  },
  {
    id: 'GRP_ALL_96',
    traineeId: 'ALL_96',
    name: '96 Trainees of National Producer : XI',
    serial: 'NPXI-GRP-96',
    edition: 'Foto Kolosal · Seluruh 96 Trainee XI',
    uniformName: 'Grand Stage Pyramid · K, J & G-Group (96 Trainees)',
    rarity: 'UR',
    image: '/assets/aistudio/1797099829578_581012c3.jpg',
    quote: '96 impian dari Korea, Jepang, dan seluruh dunia berdiri di satu panggung megah National Producer : XI!',
    category: 'GROUP',
  },
];

export const SPECIAL_EDITION_PHOTOCARDS: FullBodyUniformCard[] = [
  {
    id: 'SP_BACKSTAGE_K05',
    traineeId: 'K05',
    name: 'Jung Ye-jin',
    serial: 'NPXI-SP-001',
    edition: 'Backstage · Waiting Room',
    uniformName: 'K-Group Navy Blazer · Backstage Cue Card',
    rarity: 'SSR',
    image: '/src/assets/images/special_backstage_yejin_1797001667785.jpg',
    quote: 'Di balik tirai panggung, satu kartu skrip dan tatapan fokus sebelum giliran tampil.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_RECORDING_J03',
    traineeId: 'J03',
    name: 'Tsukino Mio',
    serial: 'NPXI-SP-002',
    edition: 'Studio · Midnight Recording',
    uniformName: 'J-Group Burgundy Blazer · Vocal Booth',
    rarity: 'SSR',
    image: '/src/assets/images/special_recording_mio_1797001668429.jpg',
    quote: 'Mikrofon kondensor dan rekaman vokal hingga larut malam demi harmonisasi sempurna.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_PRESS_G06',
    traineeId: 'G06',
    name: 'Maya Jenkins',
    serial: 'NPXI-SP-003',
    edition: 'Kenny TV · Press Spotlight',
    uniformName: 'G-Group Emerald Blazer · Gala Press',
    rarity: 'UR',
    image: '/src/assets/images/special_press_maya_1797001669892.jpg',
    quote: 'Menyapa media global dengan senyum percaya diri di karpet ungu Kenny TV!',
    category: 'SPECIAL',
  },
  {
    id: 'SP_PRACTICE_K09',
    traineeId: 'K09',
    name: 'Jang Ha-rin',
    serial: 'NPXI-SP-004',
    edition: 'Behind The Scenes · Practice Room',
    uniformName: 'Royal Violet Tracksuit · Studio Mirror',
    rarity: 'SR',
    image: '/src/assets/images/special_practice_harin_1797001669079.jpg',
    quote: 'Latihan berjam-jam tetap terasa seru kalau dijalani bareng senyum semangat maknae!',
    category: 'SPECIAL',
  },
  {
    id: 'SP_CONCEPT_G04',
    traineeId: 'G04',
    name: 'Lin Xiao-mei',
    serial: 'NPXI-SP-005',
    edition: 'Unit Concept · Swan Velvet',
    uniformName: 'Pearl Silk & Crystal Costume · Concept Stage',
    rarity: 'UR',
    image: '/src/assets/images/special_concept_xiaomei_1797001670615.jpg',
    quote: 'Gerakan balet klasik menyatu dengan gemerlap panggung K-Pop di bawah sorotan perak.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_ENCORE_J02',
    traineeId: 'J02',
    name: 'Kuroda Rin',
    serial: 'NPXI-SP-006',
    edition: 'Final Encore · 1st Debut Trophy',
    uniformName: 'Ivory & Gold Epaulettes Gala · Winner Encore',
    rarity: 'UR',
    image: '/src/assets/images/special_encore_rin_1797001671667.jpg',
    quote: 'Piala kemenangan perdana di tengah hujan konfeti emas—hadiah terindah untuk semua fans!',
    category: 'SPECIAL',
  },
  {
    id: 'SP_CAFE_G11',
    traineeId: 'G11',
    name: 'Freia Nurdana',
    serial: 'NPXI-SP-007',
    edition: 'Fan Cafe · Latte Break',
    uniformName: 'Cream Knit & Emerald Collar · Seoul Cafe',
    rarity: 'SR',
    image: '/src/assets/images/special_cafe_freia_1797002493206.jpg',
    quote: 'Istirahat sejenak dengan segelas es latte sebelum kembali menyapa para penggemar.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_ACOUSTIC_K07',
    traineeId: 'K07',
    name: 'Kim Min-seo',
    serial: 'NPXI-SP-008',
    edition: 'Acoustic Lounge · Ballad Night',
    uniformName: 'K-Group Navy Velvet Blazer · Guitar Session',
    rarity: 'SSR',
    image: '/src/assets/images/special_acoustic_minseo_1797002494761.jpg',
    quote: 'Petikan gitar akustik di ruangan hangat menjadi teman terbaik menyiapkan lagu ballad.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_VARIETY_J05',
    traineeId: 'J05',
    name: 'Ueno Ritsuki',
    serial: 'NPXI-SP-009',
    edition: 'Variety Special · Studio Laughs',
    uniformName: 'J-Group Burgundy Blazer · TV Broadcast',
    rarity: 'SR',
    image: '/src/assets/images/special_variety_ritsuki_1797002495438.jpg',
    quote: 'Tawa pecah di studio variety Kenny TV—energi ceria untuk seluruh National Producer!',
    category: 'SPECIAL',
  },
  {
    id: 'SP_DANCE_G08',
    traineeId: 'G08',
    name: 'Camila Silva',
    serial: 'NPXI-SP-010',
    edition: 'Dance Break · Arena Hype',
    uniformName: 'Emerald & Gold Stage Jacket · Live Concert',
    rarity: 'SSR',
    image: '/src/assets/images/special_dance_camila_1797002495282.jpg',
    quote: 'Dentuman musik dan sorakan ribuan penonton membakar semangat di tengah panggung!',
    category: 'SPECIAL',
  },
  {
    id: 'SP_CAMPUS_K14',
    traineeId: 'K14',
    name: 'Baek Su-jin',
    serial: 'NPXI-SP-011',
    edition: 'Academy Spring · Sakura Courtyard',
    uniformName: 'K-Group Navy & Silver Uniform · Golden Hour',
    rarity: 'SSR',
    image: '/src/assets/images/special_campus_sujin_1797002496155.jpg',
    quote: 'Musim semi di halaman akademi, tempat awal seluruh mimpi besar kami dimulai.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_FANCON_G12',
    traineeId: 'G12',
    name: 'Yi Shyan',
    serial: 'NPXI-SP-012',
    edition: 'Global Fancon · Lightstick Ocean',
    uniformName: 'Emerald Velvet & Gold Crest · Encore Wave',
    rarity: 'UR',
    image: '/src/assets/images/special_fancon_yishyan_1797002496725.jpg',
    quote: 'Melihat lautan cahaya lightstick ungu dan emas dari atas panggung adalah keajaiban sejati.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_PRACTICE_DUO_K03',
    traineeId: 'K03',
    name: 'Ri-an & Yoo-na',
    serial: 'NPXI-SP-013',
    edition: 'Duo Practice · Mirror Harmony',
    uniformName: 'Starlight Trainee Crop Hoodie · Practice Room',
    rarity: 'SSR',
    image: '/src/assets/images/special_practice_duo_photo_1797044705748.jpg',
    quote: 'Latihan koreografi berdua di depan cermin besar—menyocokkan setiap langkah hingga seirama.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_TEAM_VOCAL_TEAM',
    traineeId: 'K02',
    name: 'Vocal Team All Stars',
    serial: 'NPXI-SP-014',
    edition: 'Vocal Room 3 · Piano Session',
    uniformName: 'Academy Practice Uniforms · Live Mic & Piano',
    rarity: 'UR',
    image: '/src/assets/images/special_team_vocal_photo_1797044703515.jpg',
    quote: 'Harmoni vokal satu tim mengelilingi piano latihan, menyatukan nada demi memukau para mentor.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_MIDNIGHT_PRACTICE_ALL',
    traineeId: 'G01',
    name: 'Group B Midnight Grind',
    serial: 'NPXI-SP-015',
    edition: 'Late Night · Full Team Sweat',
    uniformName: 'Midnight Practice Tracksuits · Spotlight Arena',
    rarity: 'UR',
    image: '/src/assets/images/special_midnight_practice_photo_1797044705296.jpg',
    quote: 'Tengah malam di ruang latihan—kerja keras tanpa henti dan keringat perjuangan menuju debut.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_FINAL_GALA_XI',
    traineeId: 'G03',
    name: 'Final Debut Gala XI',
    serial: 'NPXI-SP-016',
    edition: 'Final Debut Gala · Golden Stage',
    uniformName: 'Pearl White & Gold Gala Dress · Stage Finale',
    rarity: 'UR',
    image: '/src/assets/images/final_debut_gala_photo_1797044981131.jpg',
    quote: 'Panggung kemegahan malam penobatan Final Debut Gala XI di bawah hujan konfeti emas.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_EXECUTIVE_ACE_K01',
    traineeId: 'K01',
    name: 'Kang Ri-an',
    serial: 'NPXI-SP-017',
    edition: 'Executive Ace Edition I',
    uniformName: 'Deep Plum Velvet & Gold Embroidery Blazer',
    rarity: 'UR',
    image: '/src/assets/images/executive_ace_rian_photo_1797045371966.jpg',
    quote: 'Edisi eksekutif spesial dengan balutan velvet plum dan sulaman emas mewah.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_EXECUTIVE_ACE_K02',
    traineeId: 'K02',
    name: 'Kim Min Ji',
    serial: 'NPXI-SP-019',
    edition: 'Executive Ace Edition II',
    uniformName: 'Emerald Velvet & Gold Filigree Suit',
    rarity: 'UR',
    image: '/src/assets/images/executive_ace_minji_photo_1797045371558.jpg',
    quote: 'Karisma ace panggung dalam balutan jas velvet hijau zamrud berhias ornamen emas.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_EXECUTIVE_ACE_K04',
    traineeId: 'K04',
    name: 'Choi Yoo-na',
    serial: 'NPXI-SP-020',
    edition: 'Executive Ace Edition III',
    uniformName: 'Imperial Plum & Gold Gala Dress',
    rarity: 'UR',
    image: '/src/assets/images/executive_ace_yoona_photo_1797045370879.jpg',
    quote: 'Pancaran bintang utama National Producer : XI di puncak kejayaan panggung.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_DEBUT_TROPHY_GALA',
    traineeId: 'J02',
    name: '1st Place Victory Trophy',
    serial: 'NPXI-SP-018',
    edition: 'Final Encore · Winner Trophy',
    uniformName: 'Ivory & Gold Gala Dress · 1st Place Winner',
    rarity: 'UR',
    image: '/src/assets/images/final_debut_trophy_photo_1797044981283.jpg',
    quote: 'Menggenggam piala kemenangan peringkat pertama di hadapan lautan sorak penonton.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_DEBUT_STAGE_1',
    traineeId: 'K03',
    name: 'Crown Ignition Live Stage',
    serial: 'NPXI-SP-021',
    edition: 'Debut Night · Crown Ignition',
    uniformName: 'Crown Ignition Group Performance & Laser Lights',
    rarity: 'UR',
    image: '/src/assets/images/debut_girlgroup_stage_1_1797047153285.jpg',
    quote: 'Penampilan spektakuler Crown Ignition di malam debut dengan tata panggung dan piroteknik megah.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_DEBUT_STAGE_2',
    traineeId: 'K04',
    name: 'Starlight Symphony Live',
    serial: 'NPXI-SP-022',
    edition: 'Debut Night · Starlight Symphony',
    uniformName: 'Starlight Symphony Group Vocal & Star Lights',
    rarity: 'UR',
    image: '/src/assets/images/debut_girlgroup_stage_2_1797047152187.jpg',
    quote: 'Harmoni emosional Starlight Symphony di bawah lautan cahaya lightstick penggemar.',
    category: 'SPECIAL',
  },
  {
    id: 'SP_DEBUT_STAGE_3',
    traineeId: 'J04',
    name: 'Moonlit Promise Arena',
    serial: 'NPXI-SP-023',
    edition: 'Debut Night · Moonlit Promise',
    uniformName: 'Moonlit Promise Grand Arena & Fireworks',
    rarity: 'UR',
    image: '/src/assets/images/debut_girlgroup_stage_3_1797047152375.jpg',
    quote: 'Puncak kemegahan Moonlit Promise dengan kembang api megah di arena utama konser.',
    category: 'SPECIAL',
  },
];

export const COLLECTOR_PHOTOCARDS: FullBodyUniformCard[] = [
  ...FULL_BODY_UNIFORM_CARDS,
  ...DEBUT_NIGHT_PHOTOCARDS,
  ...GROUP_PHOTOCARDS,
  ...SPECIAL_EDITION_PHOTOCARDS,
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
export const COLLECTOR_CARDS_KEY = 'npxi_collector_cards_v1';
const ORDER: Rarity[] = ['N', 'R', 'SR', 'SSR', 'UR'];
const COLLECTOR_ID_SET = new Set(COLLECTOR_PHOTOCARDS.map((c) => c.id));

/** Pilih hingga `count` kartu kolektor yang belum terbuka secara acak. */
export function grantCollectorCards(
  currentIds: string[],
  count = 3,
  rng: () => number = Math.random
): { next: string[]; newlyUnlocked: FullBodyUniformCard[] } {
  const owned = new Set(currentIds.filter((id) => COLLECTOR_ID_SET.has(id)));
  const pool = COLLECTOR_PHOTOCARDS.filter((c) => !owned.has(c.id));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, Math.max(0, count));
  return {
    next: [...owned, ...picked.map((c) => c.id)],
    newlyUnlocked: picked,
  };
}

export function saveUnlockedCollectorIds(ids: string[]) {
  if (typeof localStorage === 'undefined') return;
  try {
    const clean = Array.from(new Set(ids.filter((id) => COLLECTOR_ID_SET.has(id))));
    localStorage.setItem(COLLECTOR_CARDS_KEY, JSON.stringify(clean));
  } catch {
    // abaikan
  }
}

export function loadUnlockedCollectorIds(
  debutGroupCount = 0,
  rng: () => number = Math.random
): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(COLLECTOR_CARDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return Array.from(
          new Set(parsed.filter((id): id is string => typeof id === 'string' && COLLECTOR_ID_SET.has(id)))
        );
      }
    }
    if (debutGroupCount > 0) {
      const seeded = grantCollectorCards(
        [],
        Math.min(COLLECTOR_PHOTOCARDS.length, debutGroupCount * 3),
        rng
      ).next;
      saveUnlockedCollectorIds(seeded);
      return seeded;
    }
    return [];
  } catch {
    return [];
  }
}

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
