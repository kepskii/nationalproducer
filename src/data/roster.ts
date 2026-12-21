import { Archetype, Grade, RegionCode, Trainee, TraineeAppearance } from '../types/game';
import { GRADE_BASE_POP } from './episodes';

type RawRow = [string, string, number, RegionCode, string, string, Grade, Archetype, string];

export const RAW_ROSTER: RawRow[] = [
  ['K01', 'Kang Ri-an', 22, 'K', 'Korea', 'All-Rounder', 'A', 'Ace', 'Playlist hujan, kopi hangat, dan kamu. Itu resep hari sempurnaku. Halo, aku Ri-an!'],
  ['K02', 'Kim Min Ji', 20, 'K', 'Korea', 'Visual/All-Rounder', 'A', 'Leader', 'Tenang itu menular, jadi aku bagi-bagi ke semua orang. Min Ji, teman setimmu!'],
  ['K03', 'Park Ji-woo', 18, 'K', 'Korea', 'Dance', 'A', 'Perfectionist', 'Rapi itu gaya hidupku: meja, jadwal, sampai playlist. Berantakan? Panggil aku, Ji-woo!'],
  ['K04', 'Choi Yoo-na', 20, 'K', 'Korea', 'Vocal', 'A', 'Shy Genius', 'Aku pemalu, tapi buku catatanku penuh cerita tentangmu. Pelan-pelan ya, aku Yoo-na.'],
  ['K05', 'Jung Ye-jin', 21, 'K', 'Korea', 'Rap', 'A', 'Ice Princess', 'Kelihatannya dingin, padahal hangat seperti teh baru diseduh. Aku Ye-jin, dekati pelan-pelan ya!'],
  ['K06', 'Han Chae-won', 19, 'K', 'Korea', 'Visual/Dance', 'B', 'Perfectionist', 'Kamera boleh mati, senyumku tetap menyala. Halo, Chae-won di sini!'],
  ['K07', 'Kim Min-seo', 20, 'K', 'Korea', 'Vocal', 'B', 'Ice Princess', 'Suka hening, suka hujan, suka kamu yang mau duduk diam bersamaku. Aku Min-seo.'],
  ['K08', 'Yoon Da-hye', 24, 'K', 'Korea', 'All-Rounder', 'B', 'Veteran', 'Sudah jatuh bangun, tapi hatiku tetap berdebar tiap lampu panggung menyala. Da-hye, kakakmu!'],
  ['K09', 'Jang Ha-rin', 16, 'K', 'Korea', 'Dance', 'B', 'Sunshine', 'Baterai aku nggak pernah habis, soalnya di-charge pakai semangatmu! Maknae Ha-rin!'],
  ['K10', 'Seo Eun-bi', 21, 'K', 'Korea', 'Dance', 'B', 'Leader', 'Aku suka merangkai sesuatu dari nol: rencana, ide, dan tawa bareng. Ayo mulai, Eun-bi!'],
  ['K11', 'Lim Hye-rin', 18, 'K', 'Korea', 'Vocal', 'B', 'Shy Genius', 'Dunia terasa luas, jadi aku sembunyi di pojok ruang latihan. Tapi kamu boleh nyapa, kok. Hye-rin.'],
  ['K12', 'Shin Bo-ram', 22, 'K', 'Korea', 'Vocal', 'B', 'Veteran', 'Jatuh dua kali, bangkit tiga kali. Hitunganku aneh? Biarin! Bo-ram, belum menyerah!'],
  ['K13', 'Kwon Na-young', 23, 'K', 'Korea', 'All-Rounder', 'B', 'Leader', 'Sudah makan belum? Itu kalimat pertamaku ke semua orang. Kakak tertua, Na-young!'],
  ['K14', 'Baek Su-jin', 19, 'K', 'Korea', 'Visual/Vocal', 'B', 'Ace', 'Katanya aku mirip lukisan klasik. Padahal aslinya suka ngemil tengah malam. Su-jin!'],
  ['K15', 'Cho Ga-eul', 18, 'K', 'Korea', 'Dance', 'B', 'Sunshine', 'Tersenyum itu gratis, jadi aku bagi-bagi sampai kamu bosan. Ga-eul, penyebar senyum!'],
  ['K16', 'Song Ah-reum', 20, 'K', 'Korea', 'Dance', 'C', 'Sunshine', 'Pita, permen, dan pipi merona, itulah duniaku. Masuk yuk, Ah-reum menunggumu!'],
  ['K17', 'Ahn Ye-seo', 17, 'K', 'Korea', 'Rap', 'C', 'Quirky', 'Ekspresiku sering jadi meme, tapi aku bangga! Ketawa aja, aku Ye-seo!'],
  ['K18', 'Moon Seul-gi', 21, 'K', 'Korea', 'Rap', 'C', 'Underdog', 'Kata-kata kutulis di tengah malam, dan semuanya tentang mimpi. Seul-gi, penulis diam-diam.'],
  ['K19', 'Ryu Tae-yeon', 23, 'K', 'Korea', 'Vocal', 'C', 'Veteran', 'Hidup itu panggung, dan aku suka semua babaknya. Tirai naik! Aku Tae-yeon.'],
  ['K20', 'Oh Ha-na', 19, 'K', 'Korea', 'Vocal', 'C', 'Underdog', 'Aku suka hujan, buku tua, dan bau kopi. Pelan tapi pasti, aku Ha-na!'],
  ['K21', 'Jeon So-young', 18, 'K', 'Korea', 'All-Rounder', 'C', 'Perfectionist', 'Aku keras pada diri sendiri, tapi lembut pada kamu. Janji! So-young.'],
  ['K22', 'Nam Ji-hye', 22, 'K', 'Korea', 'Dance', 'C', 'Leader', 'Jadwal rapi, hati tenang, camilan lengkap. Percayakan padaku, Ji-hye!'],
  ['K23', 'Cha Yu-ri', 17, 'K', 'Korea', 'Dance', 'D', 'Quirky', 'Kucingku bilang aku lucu. Kamu setuju? Meong... eh, aku Yu-ri!'],
  ['K24', 'Hong Dan-bi', 20, 'K', 'Korea', 'Vocal', 'D', 'Shy Genius', 'Tiga kunci gitar, satu lagu kecil, dan satu hati yang gugup. Aku Dan-bi.'],
  ['K25', 'Hwang Mi-rae', 19, 'K', 'Korea', 'Dance', 'D', 'Underdog', 'Mimpiku besar, jadi tidurku sedikit. Yuk berjuang bareng, Mi-rae!'],
  ['K26', 'Ko Eun-chae', 16, 'K', 'Korea', 'Visual/Vocal', 'F', 'Quirky', 'Sering lupa bawa payung, tapi nggak pernah lupa senyum. Eun-chae!'],
  ['K27', 'Heo Jin-joo', 18, 'K', 'Korea', 'Vocal', 'D', 'Shy Genius', 'Aku butuh sedikit dorongan, kamu mau jadi anginnya? Aku Jin-joo.'],
  ['K28', 'Do Kyung-min', 20, 'K', 'Korea', 'Rap', 'F', 'Ice Princess', 'Gayaku cuek, tapi aku hafal ulang tahunmu. Kyung-min, diam-diam peduli.'],
  ['K29', 'Yang Se-ri', 17, 'K', 'Korea', 'Dance', 'F', 'Sunshine', 'Semangat! Satu, dua, tiga, kamu pasti bisa! Se-ri, tim hore-hore pribadimu!'],
  ['K30', 'Pyo Jin-sol', 21, 'K', 'Korea', 'All-Rounder', 'F', 'Underdog', 'Jalan sendirian itu sepi, tapi pemandangannya milikku. Jin-sol, petualang mandiri!'],
  ['K31', 'Bae Hyun-ji', 18, 'K', 'Korea', 'Dance', 'F', 'Underdog', 'Baru tiga bulan, tapi nyaliku segede gunung. Hyun-ji, pemula nekat!'],
  ['K32', 'Gu Yeon-woo', 19, 'K', 'Korea', 'Visual', 'F', 'Quirky', 'Katanya aku mirip boneka, padahal suka banget tidur siang. Yeon-woo, si pengantuk!'],
  ['J01', 'Minyak Wangi Sakura', 24, 'J', 'Jepang', 'Visual/All-Rounder', 'A', 'Veteran', 'Harum bunga sakura ikut ke mana pun aku melangkah. Halo, aku Sakura!'],
  ['J02', 'Kuroda Rin', 24, 'J', 'Jepang', 'Dance/All-Rounder', 'A', 'Ace', 'Panas, berani, dan nggak mau kalah makan ramen paling pedas. Aku Rin!'],
  ['J03', 'Tsukino Mio', 23, 'J', 'Jepang', 'Vocal', 'A', 'Perfectionist', 'Teh hijau pagi dan jadwal rapi, itu ritualku. Mari berteman, Mio!'],
  ['J04', 'Hanazono Yuzu', 21, 'J', 'Jepang', 'Visual/Dance', 'A', 'Sunshine', 'Sesegar jeruk yuzu, secerah mentari pagi! Halo, aku Yuzu!'],
  ['J05', 'Ueno Ritsuki', 17, 'J', 'Jepang', 'All-Rounder', 'C', 'Quirky', 'Konnichiwa dan halo, dua-duanya aku bisa! Ritsuki, si penghibur dua negara!'],
  ['J06', 'Watanabe Yui', 18, 'J', 'Jepang', 'Vocal', 'B', 'Shy Genius', 'Diam-diam aku hafal semua lagu K-Pop favoritmu. Rahasia ya? Aku Yui.'],
  ['J07', 'Nakamura Sora', 20, 'J', 'Jepang', 'Rap', 'B', 'Quirky', 'Dua bahasa, tiga logat, seribu candaan! Aku Sora, si ramai!'],
  ['J08', 'Kato Reina', 19, 'J', 'Jepang', 'Visual/Dance', 'B', 'Ice Princess', 'Fashion adalah bahasaku. Mau ngobrol soal tren? Aku Reina.'],
  ['J09', 'Yoshida Nanami', 23, 'J', 'Jepang', 'Vocal', 'B', 'Leader', 'Disiplin itu caraku menyayangi. Ayo saling jaga! Nanami, kapten kalian.'],
  ['J10', 'Matsumoto Riko', 21, 'J', 'Jepang', 'Vocal', 'B', 'Perfectionist', 'Sejak kecil aku suka hal-hal klasik: piano tua, buku lama. Aku Riko.'],
  ['J11', 'Inoue Tsubasa', 19, 'J', 'Jepang', 'All-Rounder', 'B', 'Ace', 'Lompat dulu, mikir belakangan! Aku Tsubasa, si pemburu petualangan!'],
  ['J12', 'Hashimoto Kanon', 17, 'J', 'Jepang', 'Dance', 'B', 'Sunshine', 'Kalau bersamaku, semua hari terasa seperti festival musim panas! Kanon!'],
  ['J13', 'Ito Kokoro', 18, 'J', 'Jepang', 'Vocal', 'C', 'Sunshine', 'Hatiku penuh untukmu. Kokoro artinya hati, lho! Halo, Kokoro!'],
  ['J14', 'Sasaki Mei', 17, 'J', 'Jepang', 'Dance', 'C', 'Quirky', 'Wajahku punya seribu ekspresi, dan semuanya lucu menurutku. Mei!'],
  ['J15', 'Yamaguchi Hana', 22, 'J', 'Jepang', 'Vocal', 'C', 'Veteran', 'Mekar kapan pun, di mana pun. Hana artinya bunga, ingat ya!'],
  ['J16', 'Hayashi Natsuki', 20, 'J', 'Jepang', 'Rap', 'C', 'Leader', 'Kamus saku di tas, semangat di dada. Ayo belajar bareng, Natsuki!'],
  ['J17', 'Shimizu Kotone', 18, 'J', 'Jepang', 'Vocal', 'C', 'Shy Genius', 'Aku pendiam, tapi hatiku berisik sekali. Dengarkan pelan-pelan, Kotone.'],
  ['J18', 'Mori Yurika', 21, 'J', 'Jepang', 'Visual', 'C', 'Ice Princess', 'Dari Hokkaido yang bersalju, aku membawa dingin dan hangat sekaligus. Yurika.'],
  ['J19', 'Ikeda Chihiro', 19, 'J', 'Jepang', 'Vocal', 'D', 'Underdog', 'Lagi belajar gaya baru, pelan tapi pasti. Dukung aku ya, Chihiro!'],
  ['J20', 'Murakami Nao', 20, 'J', 'Jepang', 'Dance', 'C', 'Perfectionist', 'Rak bukuku rapi, lemariku rapi, tapi perutku selalu kosong. Traktir onigiri ya! Nao!'],
  ['J21', 'Fujita Akari', 22, 'J', 'Jepang', 'Dance', 'C', 'Leader', 'Kalau ada salah paham, panggil aku. Teh hangat dan obrolan selalu siap! Akari.'],
  ['J22', 'Sakamoto Yuna', 18, 'J', 'Jepang', 'All-Rounder', 'D', 'Sunshine', 'Selamat pagi, siang, malam, semuanya kusapa! Yuna!'],
  ['J23', 'Nishimura Runa', 19, 'J', 'Jepang', 'Rap', 'D', 'Quirky', 'Warna-warni, bertumpuk-tumpuk, itulah gaya Harajuku-ku! Runa, nyentrik tapi sayang!'],
  ['J24', 'Kimura Ayaka', 17, 'J', 'Jepang', 'Dance', 'F', 'Sunshine', 'Bahasa Koreaku belum lancar, tapi senyum itu universal! Ayaka!'],
  ['J25', 'Abe Momoka', 16, 'J', 'Jepang', 'Vocal', 'D', 'Sunshine', 'Peluk dulu, kenalan belakangan! Adik kecil kalian, Momoka!'],
  ['J26', 'Ishikawa Mana', 19, 'J', 'Jepang', 'Dance', 'F', 'Underdog', 'Jatuh tujuh kali, bangun delapan kali. Pantang menyerah, aku Mana!'],
  ['J27', 'Ogawa Suzu', 18, 'J', 'Jepang', 'Visual', 'F', 'Quirky', 'Kadang salah dengar, tapi selalu ketawa dulu! Suzu, si lucu salah paham!'],
  ['J28', 'Goto Misaki', 23, 'J', 'Jepang', 'Vocal', 'D', 'Veteran', 'Ini kesempatan terakhirku, jadi setiap hari kuanggap istimewa. Misaki!'],
  ['J29', 'Kondo Shiori', 20, 'J', 'Jepang', 'Vocal', 'F', 'Shy Genius', 'Jantungku sering dag-dig-dug, tapi aku tetap melangkah. Shiori.'],
  ['J30', 'Aoki Koharu', 16, 'J', 'Jepang', 'Dance', 'F', 'Shy Genius', 'Semua hal baru itu menakutkan sekaligus seru. Pegang tanganku? Koharu.'],
  ['J31', 'Kobayashi Hina', 17, 'J', 'Jepang', 'Dance', 'F', 'Underdog', 'Lebih baik dari kemarin, itu targetku. Hina, si pelan-pelan maju!'],
  ['J32', 'Okada Himari', 18, 'J', 'Jepang', 'Vocal', 'F', 'Underdog', 'Mulai dari nol itu seru, soalnya semuanya serba baru! Himari!'],
  ['G01', 'Carissa Dewi', 19, 'G', 'Indonesia', 'Vocal/All-Rounder', 'A', 'Sunshine', 'Dari pulau dewata dengan sepenuh hati. Om swastiastu, aku Carissa!'],
  ['G02', 'Praewa Sirin', 22, 'G', 'Thailand', 'Dance/All-Rounder', 'A', 'Leader', 'Sawasdee! Dari Bangkok dengan semangat pedas manis. Aku Praewa!'],
  ['G03', 'Pyona Pyo', 21, 'G', 'Filipina', 'Vocal', 'A', 'Leader', 'Mabuhay! Hatiku besar, cintaku lebih besar. Aku Pyona!'],
  ['G04', 'Lin Xiao-mei', 21, 'G', 'Tiongkok', 'Dance', 'A', 'Ice Princess', 'Selembut kelopak teratai, setenang air telaga. Aku Xiao-mei.'],
  ['G05', 'Chen Zi-yan', 20, 'G', 'Tiongkok', 'Vocal', 'A', 'Ace', 'Teh melati, malam berbintang, dan kamu. Ni hao, aku Zi-yan!'],
  ['G06', 'Maya Jenkins', 19, 'G', 'USA', 'Vocal', 'A', 'Ace', 'Hai hai! Dari Amerika dengan sepenuh jiwa. Maya, siap kenalan!'],
  ['G07', 'Skylar Brooks', 21, 'G', 'USA', 'Rap', 'A', 'Perfectionist', 'Buku catatanku penuh kata-kata, dan kamu masuk di halaman terbaru. Skylar.'],
  ['G08', 'Camila Silva', 22, 'G', 'Brasil', 'Dance', 'A', 'Veteran', 'Oi! Dari Brasil, aku membawa matahari ke mana-mana. Camila, bahagia terus!'],
  ['G09', 'Ci Gre', 24, 'G', 'Indonesia', 'All-Rounder', 'A', 'Leader', 'Halo semuanya, makan dulu yuk! Dari Jakarta dengan peluk hangat, aku Ci Gre!'],
  ['G10', 'Maeng Laengthea', 20, 'G', 'Indonesia', 'Visual/Dance', 'B', 'Ice Princess', 'Katanya aku mirip tokoh anime, padahal aslinya suka tidur. Aku Maeng.'],
  ['G11', 'Freia Nurdana', 20, 'G', 'Indonesia', 'Vocal/All-Rounder', 'B', 'Sunshine', 'Senyum dulu, baru cerita. Aku Freia, kita mulai harinya!'],
  ['G12', 'Yi Shyan', 21, 'G', 'Malaysia', 'All-Rounder', 'B', 'Leader', 'Dari Malaysia dengan teh tarik dan senyum. Harmoni itu penting! Yi Shyan.'],
  ['G13', 'Nelli Mutaf', 20, 'G', 'Indonesia', 'Vocal', 'B', 'Perfectionist', 'Rajin itu kebiasaan, bukan beban. Ayo semangat bareng, aku Nelli!'],
  ['G14', "Nattaya 'Mint'", 18, 'G', 'Thailand', 'Vocal', 'B', 'Shy Genius', 'Sa-wat-dee... aku Mint, segar tapi pemalu. Ajak ngobrol pelan-pelan ya.'],
  ['G15', 'Kyla Santos', 19, 'G', 'Filipina', 'Dance', 'B', 'Sunshine', 'Pesta dimulai di mana pun aku berada! Mabuhay, aku Kyla!'],
  ['G16', 'Linh Nguyen', 20, 'G', 'Vietnam', 'All-Rounder', 'B', 'Underdog', 'Modalku nekat, bekalku semangat. Xin chao, aku Linh!'],
  ['G17', 'Chloe Lim', 21, 'G', 'Singapura', 'Rap', 'B', 'Ice Princess', 'Dua bahasa, satu hati. Singapura menyapa! Aku Chloe.'],
  ['G18', 'Zhao Yu-tong', 23, 'G', 'Tiongkok', 'All-Rounder', 'B', 'Veteran', 'Panggung sudah akrab, tapi hatiku tetap berdebar. Pelan-pelan kenalan, Yu-tong.'],
  ['G19', 'Huang Pei-shan', 18, 'G', 'Taiwan', 'Dance', 'B', 'Sunshine', 'Bubble tea di tangan, senyum di wajah! Dari Taiwan, aku Pei-shan!'],
  ['G20', 'Chloe Dubois', 20, 'G', 'Prancis', 'Visual/All-Rounder', 'B', 'Ice Princess', 'Bonjour! Croissant di pagi hari, jalan-jalan di sore hari. Chloe, pecinta gaya.'],
  ['G21', 'Wing-yan Cheung', 22, 'G', 'Hong Kong', 'All-Rounder', 'C', 'Leader', 'Dim sum, bahasa baru, dan teman-teman baru. Wing-yan, jembatan tim!'],
  ['G22', 'Elena Morales', 19, 'G', 'USA/Meksiko', 'Dance', 'C', 'Sunshine', 'Hola! Dua negara dalam satu hati, dua-duanya hangat. Elena!'],
  ['G23', 'Hannah Choi-Miller', 20, 'G', 'Kanada', 'All-Rounder', 'C', 'Leader', 'Korea di hati, Kanada di rumah. Yuk jadi satu keluarga, Hannah!'],
  ['G24', 'Sienna Patel', 18, 'G', 'UK', 'Vocal', 'C', 'Shy Genius', 'Cheerio! Katanya logatku lucu. Pelan-pelan ya, aku Sienna.'],
  ['G25', 'Mila Novak', 19, 'G', 'Australia', 'Rap', 'D', 'Underdog', 'G\'day! Penuh kejutan seperti kanguru. Siap-siap, aku Mila!'],
  ['G26', 'Alina Kim', 20, 'G', 'Kazakhstan', 'Dance', 'D', 'Perfectionist', 'Dari padang rumput Kazakhstan, aku mengalir seperti angin. Alina.'],
  ['G27', 'Daria Volkov', 19, 'G', 'Rusia', 'Dance', 'F', 'Ice Princess', 'Tinggiku sering jadi bahan candaan, tapi hatiku sehangat borscht! Daria.'],
  ['G28', 'Baimai Chanthara', 18, 'G', 'Thailand', 'Rap', 'F', 'Quirky', 'Aku bercanda sampai perutmu sakit! Sawasdee, aku Baimai!'],
  ['G29', 'Beatriz Costa', 18, 'G', 'Brasil', 'Vocal', 'F', 'Underdog', 'Kamarku jadi panggung pertamaku. Ola, aku Beatriz!'],
  ['G30', 'Ruby Anderson', 17, 'G', 'Australia', 'Vocal', 'F', 'Sunshine', 'Maknae termuda dari Australia! Ruby, si permata ceria!'],
  ['G31', 'Chou Ting-wei', 18, 'G', 'Taiwan', 'Visual', 'F', 'Underdog', 'Dulu aku cuma bikin video di kamar, sekarang di sini! Ting-wei!'],
  ['G32', 'Olivia Wright', 19, 'G', 'UK', 'Dance', 'F', 'Quirky', 'Berantakan tapi bahagia, itu mottoku! Olivia, si pembuat tawa!'],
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
