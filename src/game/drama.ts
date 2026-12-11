import { GameState, StoryLine, Trainee } from '../types/game';
import { tr } from '../i18n';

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

type Topic = { speaker: () => string; text: (b: string, m: string) => string; a: () => string; z: () => string };

const TOPICS: Topic[] = [
  {
    speaker: () => tr('Obrolan Kamar', 'Dorm Room Talk', '숙소 방 대화'),
    text: (b, m) => tr(`${m} nggak bisa tidur dan ngaku kangen rumah. ${b} masih terjaga di ranjang sebelah.`, `${m} can't sleep and admits feeling homesick. ${b} is still awake in the bunk beside her.`, `${m}님이 잠들지 못하고 집이 그립다고 털어놓습니다. 옆 침대의 ${b}님이 이야기를 들어줍니다.`),
    a: () => tr('Temani ngobrol sampai tenang', 'Stay up talking until calm', '마음이 놓일 때까지 이야기 들어주기'),
    z: () => tr('Ajak tidur biar besok fit', 'Encourage sleep for tomorrow', '내일을 위해 일찍 자자고 다독이기'),
  },
  {
    speaker: () => tr('Rebutan Kostum', 'Outfit Scramble', '의상 쟁탈전'),
    text: (b, m) => tr(`Kostum yang paling bagus cuma satu, dan ${b} serta ${m} sama-sama mengincarnya.`, `There is only one standout stage outfit, and both ${b} and ${m} have their eyes on it.`, `가장 돋보이는 무대 의상이 단 한 벌뿐인데, ${b}님과 ${m}님이 동시에 원합니다.`),
    a: () => tr('Mengalah demi tim', 'Yield for team harmony', '팀을 위해 양보하기'),
    z: () => tr('Suit saja biar adil', 'Settle it fairly with RPS', '공정하게 가위바위보로 정하기'),
  },
  {
    speaker: () => tr('Rumor Komunitas', 'Forum Rumor', '커뮤니티 루머'),
    text: (b, m) => tr(`Beredar potongan video yang bikin ${b} terlihat jutek ke ${m}.`, `An out-of-context clip makes ${b} look cold toward ${m}.`, `악의적 편집 영상 때문에 ${b}님이 ${m}님에게 차갑게 대하는 것처럼 퍼지고 있습니다.`),
    a: () => tr('Klarifikasi bareng lewat VLOG', 'Clear it up together via VLOG', '함께 브이로그를 찍어 오해 풀기'),
    z: () => tr('Diamkan, buktikan di panggung', 'Stay silent, prove it on stage', '묵묵히 무대 실력으로 증명하기'),
  },
  {
    speaker: () => tr('Kantin Asrama', 'Dorm Cafeteria', '합숙소 식당'),
    text: (b, m) => tr(`Jatah ayam goreng tinggal satu. ${m} menatap piring ${b} penuh harap.`, `Only one piece of fried chicken is left. ${m} eyes ${b}'s plate hopefully.`, `치킨이 단 한 조각 남았습니다. ${m}님이 ${b}님의 접시를 간절히 바라봅니다.`),
    a: () => tr('Bagi dua', 'Split it in half', '사이좋게 반으로 나눠 먹기'),
    z: () => tr('Janji traktir setelah debut', 'Promise a treat after debut', '데뷔 후에 크게 쏘겠다고 약속하기'),
  },
  {
    speaker: () => tr('Ponsel Selundupan', 'Hidden Phone', '몰래 가져온 휴대폰'),
    text: (b, m) => tr(`${m} ketahuan menyimpan ponsel dan menawari ${b} mengintip hasil voting.`, `${m} secretly kept a phone and offers ${b} a peek at online voting buzz.`, `${m}님이 몰래 챙겨온 폰으로 ${b}님에게 투표 반응을 몰래 보자고 제안합니다.`),
    a: () => tr('Tolak, fokus latihan', 'Refuse and focus on practice', '거절하고 연습에만 집중하기'),
    z: () => tr('Ingatkan buat dikembalikan', 'Remind her to turn it in', '규칙 위반이니 반납하자고 설득하기'),
  },
  {
    speaker: () => tr('Cedera Ringan', 'Minor Ankle Sprain', '가벼운 발목 부상'),
    text: (b, m) => tr(`Pergelangan kaki ${m} bengkak, tapi dia memaksa tetap ikut koreo penuh.`, `${m}'s ankle is swollen, yet she insists on performing the full choreography.`, `${m}님의 발목이 부었지만 끝까지 풀 안무를 소화하겠다고 버팁니다.`),
    a: () => tr('Ubah formasi untuknya', 'Adjust formation for her', '동선을 수정해 무리를 줄여주기'),
    z: () => tr('Siapkan pengganti di bagian berat', 'Cover her heavy sections', '격한 구간만 대역을 세워 배려하기'),
  },
  {
    speaker: () => tr('Screen Time', 'Screen Time Worry', '방송 분량 고민'),
    text: (b, m) => tr(`${m} sedih karena hampir tidak muncul di tayangan minggu lalu.`, `${m} feels down after barely appearing in last week's broadcast.`, `${m}님이 지난주 방송에 거의 나오지 못해 의기소침해 있습니다.`),
    a: () => tr('Tarik dia ke momen kamera', 'Pull her into camera moments', '카메라 앵글 안으로 끌어당겨 주기'),
    z: () => tr('Bantu cari ciri khas panggungnya', 'Help craft her signature moment', '무대 위 시그니처 포인트 찾아주기'),
  },
  {
    speaker: () => tr('Bahasa Campur', 'Mixed Languages', '언어 소통 해프닝'),
    text: (b, m) => tr(`Instruksi ${b} disalahartikan ${m}, dan seisi ruang latihan jadi canggung.`, `${m} mishears ${b}'s cue, turning the practice room awkwardly quiet.`, `${b}님의 지시를 ${m}님이 잘못 알아들어 연습실 분위기가 잠시 어색해졌습니다.`),
    a: () => tr('Pakai isyarat dan tawa', 'Break the ice with gestures & laughter', '유쾌한 바디랭귀지와 웃음으로 풀기'),
    z: () => tr('Tulis kamus mini bareng', 'Write a mini pocket glossary together', '함께 미니 단어장을 만들어 소통하기'),
  },
  {
    speaker: () => tr('Latihan Subuh', 'Dawn Rehearsal', '새벽 3시 연습실'),
    text: (b, m) => tr(`${b} memergoki ${m} berlatih sendirian jam 3 pagi sambil menangis.`, `${b} catches ${m} practicing alone at 3 AM in tears.`, `새벽 3시, ${b}님이 홀로 울며 연습하는 ${m}님을 발견합니다.`),
    a: () => tr('Ikut menemani latihan', 'Practice alongside her', '옆에서 함께 동작을 맞춰주며 응원하기'),
    z: () => tr('Ajak istirahat dan cerita', 'Take a break and talk it out', '잠시 쉬면서 속마음 들어주기'),
  },
  {
    speaker: () => tr('Hari Ulang Tahun', 'Surprise Birthday', '깜짝 생일'),
    text: (b, m) => tr(`Hari ini ulang tahun ${m}, tapi jadwal latihan padat sekali.`, `Today is ${m}'s birthday, despite the packed rehearsal schedule.`, `오늘은 ${m}님의 생일이지만 연습 일정이 쉴 틈 없이 빡빡합니다.`),
    a: () => tr('Bikin kejutan kecil', 'Plan a small surprise', '짧은 깜짝 파티 준비하기'),
    z: () => tr('Nyanyikan di sela latihan', 'Sing during break time', '쉬는 시간에 생일 축하 노래 불러주기'),
  },
  {
    speaker: () => tr('Mentor Marah', 'Strict Mentor Critique', '멘토의 혹평'),
    text: (b, m) => tr(`Mentor menyebut tim ini "tanpa jiwa". ${m} langsung ingin menyerah.`, `The mentor calls the unit "soulless." ${m} is ready to give up.`, `멘토가 팀 무대에 "영혼이 없다"고 혹평하자 ${m}님이 좌절합니다.`),
    a: () => tr('Biarkan bias angkat bicara', 'Let bias rally the team', '최애가 나서서 팀 분위기를 다잡기'),
    z: () => tr('Ulang dari nol bersama', 'Rebuild from zero together', '처음부터 다 함께 다시 맞춰보기'),
  },
  {
    speaker: () => tr('Surat dari Fans', 'Fan Letters', '팬레터 도착'),
    text: (b, m) => tr(`Surat fans dibagikan. ${b} dapat banyak, ${m} hanya satu.`, `Fan mail arrives. ${b} receives stacks, while ${m} gets just one.`, `팬레터가 도착했습니다. ${b}님은 수북이 받았고, ${m}님은 단 한 통을 받았습니다.`),
    a: () => tr('Baca satu surat itu keras-keras', 'Celebrate that special letter aloud', '소중한 한 통을 함께 읽으며 응원하기'),
    z: () => tr('Simpan dulu, hibur diam-diam', 'Comfort her quietly afterwards', '조용히 다가가 따뜻하게 위로하기'),
  },
  {
    speaker: () => tr('Suara Serak Mendadak', 'Sudden Voice Strain', '갑작스러운 목 상태 악화'),
    text: (b, m) => tr(`Tepat 2 jam sebelum syuting, suara ${m} serak parah dan terancam harus memotong part menyanyinya.`, `Just 2 hours before taping, ${m}'s voice cracks badly and she risks losing her vocal lines.`, `녹화 불과 2시간 전, ${m}님의 목이 심하게 잠겨 보컬 파트를 넘겨야 할 위기에 처했습니다.`),
    a: () => tr('Bantu atur ulang harmoni biar aman', 'Rearrange harmonies together to cover', '함께 화음을 재조정해 파트 지켜주기'),
    z: () => tr('Latihan pemanasan intensif berdua', 'Coach warm-up drills together backstage', '대기실에서 1:1 목 풀기 집중 돕기'),
  },
  {
    speaker: () => tr('Konflik Posisi Center', 'Center Spotlight Clash', '센터 파트 갈등'),
    text: (b, m) => tr(`Saat gladi bersih, ${m} merasa gerakan ${b} terlalu menutupi posisinya di kamera depan.`, `During camera rehearsal, ${m} snaps that ${b}'s blocking steals her center spotlight frame.`, `카메라 리허설 도중 ${m}님이 ${b}님의 동선이 자신의 원샷을 가린다며 예민하게 반응합니다.`),
    a: () => tr('Tukar sudut kamera demi keseimbangan', 'Adjust camera angles for balance', '동선을 조율해 모두가 돋보이게 하기'),
    z: () => tr('Diskusi terbuka sebelum naik panggung', 'Have an honest heart-to-heart talk', '무대 전 솔직한 대화로 앙금 풀기'),
  },
  {
    speaker: () => tr('Intipan Tim Rival', 'Rival Unit Spying', '라이벌 팀의 염탐'),
    text: (b, m) => tr(`${m} memergoki anggota tim lawan merekam diam-diam koreografi rahasia tim kalian di luar kaca studio.`, `${m} catches a rival unit member peeking and recording your secret choreography outside the glass door.`, `${m}님이 연습실 유리문 밖에서 몰래 안무를 지켜보는 라이벌 팀원을 발견했습니다.`),
    a: () => tr('Tutup tirai & fokus sempurnakan tim', 'Draw the blinds and lock in practice', '커튼을 치고 우리 팀 완성도에 집중하기'),
    z: () => tr('Tantang adu dance langsung di koridor', 'Challenge them to an impromptu dance battle', '복도에서 즉석 댄스 배틀로 기선 제압하기'),
  },
  {
    speaker: () => tr('Telepon Keluarga', 'Surprise Family Call', '깜짝 가족 전화'),
    text: (b, m) => tr(`Staf Kenny TV memberi kejutan telepon keluarga di ruang tunggu. ${m} langsung menangis tersedu mendengar suara ibunya.`, `Kenny TV staff surprises the dorm with a family call. ${m} breaks down sobbing upon hearing her mother's voice.`, `KENNY TV 제작진이 대기실 깜짝 가족 통화를 연결하자 ${m}님이 어머니 목소리에 오열합니다.`),
    a: () => tr('Peluk erat & siapkan tisu bersama', 'Hug her warmly and pass tissues', '다 함께 따뜻하게 안아주며 응원하기'),
    z: () => tr('Ubah rasa rindu jadi tekad panggung', 'Turn homesickness into stage fire', '그리움을 무대 위 에너지로 바꾸자고 격려하기'),
  },
  {
    speaker: () => tr('Krisis Mikrofon', 'Live Mic Glitch', '인이어·마이크 돌발 상황'),
    text: (b, m) => tr(`In-ear monitor ${m} putus sinyal di tengah latihan panggung utama, membuat temponya berantakan.`, `${m}'s in-ear monitor cuts out mid-rehearsal on the main stage, throwing off her tempo.`, `메인 무대 리허설 중 ${m}님의 인이어 신호가 끊겨 박자가 크게 어긋났습니다.`),
    a: () => tr('Beri kode ketukan tangan saat menari', 'Signal beat cues discretely mid-dance', '안무 중 손짓과 눈빛으로 박자 신호 주기'),
    z: () => tr('Minta teknisi cek ulang soundcheck', 'Demand an immediate stage soundcheck', '음향 팀에 즉시 재점검 요청하기'),
  },
  {
    speaker: () => tr('Janji Atap Asrama', 'Rooftop Midnight Pact', '합숙소 옥상의 약속'),
    text: (b, m) => tr(`Malam sebelum eliminasi, ${b} dan ${m} menatap lampu kota dari atap asrama Kenny TV.`, `On the eve of elimination, ${b} and ${m} gaze out at the city skyline from the Kenny TV dorm rooftop.`, `탈락 발표 전날 밤, ${b}님과 ${m}님이 합숙소 옥상에서 함께 야경을 바라봅니다.`),
    a: () => tr('Berjanji debut di panggung yang sama', 'Vow to debut together on the same stage', '꼭 같은 무대에서 함께 데뷔하자고 약속하기'),
    z: () => tr('Saling semangati apa pun hasil besok', 'Promise to cheer no matter tomorrow’s rank', '어떤 결과가 나와도 끝까지 응원하기로 다짐하기'),
  },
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
    effectHint: chemKey
      ? tr(`+${bonus} Chemistry`, `+${bonus} Chemistry`, `+${bonus} 케미`)
      : tr('Momen asrama', 'Dorm moment', '숙소 비하인드'),
    action: (s: GameState): Partial<GameState> => (chemKey ? { [chemKey]: s[chemKey] + bonus } : {}),
  });
  const line: StoryLine = {
    speaker: topic.speaker(),
    text: topic.text(bias.name, mate),
    choices: [choice(topic.a(), 10), choice(topic.z(), 6)],
  };
  return [...lines.slice(0, -1), line, ...lines.slice(-1)];
}

const OPEN: TripletList = [
  ['National Producer… aku benar-benar nggak menyangka nama ini dipanggil.', 'National Producer… I truly never expected to hear my name.', '국민 프로듀서님… 제 이름이 불릴 거라고는 정말 생각지도 못했어요.'],
  ['Tanganku masih gemetar. Terima kasih sudah memilihku.', 'My hands are still shaking. Thank you for choosing me.', '손이 아직도 떨려요. 저를 선택해 주셔서 감사합니다.'],
  ['Aku sempat yakin malam ini bakal pulang sendirian.', 'I was certain I would be heading home alone tonight.', '오늘 밤 혼자 짐 싸서 돌아갈 줄만 알았어요.'],
  ['Ibu, Ayah, anak kalian akan debut!', 'Mom, Dad—your daughter is debuting!', '엄마, 아빠! 저 드디어 데뷔해요!'],
  ['Boleh aku tarik napas dulu? …Terima kasih banyak.', 'Can I catch my breath for a second? …Thank you so much.', '잠깐 숨 좀 고를게요… 정말 정말 감사합니다.'],
  ['Waktu pertama masuk asrama, aku bahkan takut bicara.', 'When I first entered the dorms, I was too scared to speak.', '처음 합숙소에 들어왔을 땐 말 한마디 붙이기도 무서웠어요.'],
  ['Aku sudah janji nggak akan nangis… ternyata gagal.', 'I promised myself I wouldn’t cry… guess I failed.', '울지 않겠다고 약속했는데… 결국 눈물이 나네요.'],
  ['Tadi aku sampai lupa cara berdiri waktu dengar namaku.', 'I forgot how to even stand up when my name was called.', '제 이름이 불리는 순간 어떻게 일어서야 할지도 잊어버렸어요.'],
  ['Bertahun-tahun jadi trainee, baru malam ini rasanya nyata.', 'Years as a trainee, and tonight it finally feels real.', '수년간의 연습생 생활 끝에 오늘 밤 처음으로 꿈이 현실 같아졌어요.'],
  ['Halo semuanya! Aku masih di sini, dan aku debut!', 'Hello everyone! I am still here, and I am debuting!', '여러분 안녕하세요! 저 아직 여기 있어요, 그리고 데뷔합니다!'],
  ['Jujur, aku sudah menyiapkan speech perpisahan, bukan yang ini.', 'Honestly, I prepared a farewell speech, not this one.', '솔직히 데뷔 소감이 아니라 작별 인사만 준비해 왔었어요.'],
  ['Kalau ini mimpi, tolong jangan bangunkan aku dulu.', 'If this is a dream, please don’t wake me up yet.', '이게 꿈이라면 제발 아직 깨우지 말아 주세요.'],
  ['Sebelum apa pun, aku mau membungkuk untuk kalian.', 'Before anything else, I want to bow deeply to all of you.', '무엇보다 먼저 여러분께 깊이 감사 인사부터 드리고 싶어요.'],
  ['Lampunya terang sekali, tapi aku cuma mencari kalian.', 'The stage lights are blinding, yet all I looked for was you.', '조명이 정말 눈부시지만, 제 눈엔 오직 여러분만 보입니다.'],
];

type TripletList = [string, string, string][];

const CLOSE: TripletList = [
  ['Aku akan membalas setiap suara di panggung.', 'I will repay every single vote on stage.', '보내주신 소중한 한 표 한 표를 무대로 보답하겠습니다.'],
  ['Buat teman-teman yang belum terpanggil, kalian tetap hebat.', 'To friends whose names weren’t called yet, you were amazing.', '아쉽게 불리지 못한 동료들도 모두 정말 멋졌어요.'],
  ['Tolong awasi aku terus, aku masih mau berkembang.', 'Please keep watching over me—I still want to grow.', '앞으로도 지켜봐 주세요. 더 성장하는 모습 보여드릴게요.'],
  ['Ayo kita jalan bareng sepuluh anggota lainnya.', 'Let’s walk this road together with the other ten members.', '함께 데뷔할 열 명의 멤버들과 끝까지 같이 걸어갈게요.'],
  ['Mulai besok aku latihan lebih keras lagi.', 'Starting tomorrow, I’ll work even harder.', '내일부터 더 열심히 연습하고 달리겠습니다.'],
  ['Terima kasih untuk mentor yang nggak pernah berhenti percaya.', 'Thank you to the mentors who never stopped believing.', '끝까지 믿고 이끌어 주신 멘토님들께도 감사드립니다.'],
  ['Aku mau jadi alasan kalian tersenyum sepulang kerja.', 'I want to be the reason you smile at the end of the day.', '여러분이 하루를 마치고 웃을 수 있는 이유가 되고 싶어요.'],
  ['Teman sekamarku, makasih sudah bangunin aku tiap latihan subuh.', 'To my roommates, thanks for waking me up for dawn practice.', '새벽 연습 때마다 깨워준 룸메이트들 정말 고마워.'],
  ['Nenek, nonton kan? Aku menepati janjiku!', 'Grandma, are you watching? I kept my promise!', '할머니, 보고 계시죠? 저 약속 지켰어요!'],
  ['Sampai jumpa di panggung debut, jangan telat ya!', 'See you on the debut stage—don’t be late!', '데뷔 무대에서 다시 만나요, 꼭 와주셔야 해요!'],
  ['Aku nggak akan lupa dari mana aku mulai.', 'I will never forget where I started.', '제가 어디서 시작했는지 초심을 절대 잊지 않겠습니다.'],
  ['Nama grup ini akan kubawa dengan bangga.', 'I will carry this group’s name with pride.', '이 팀의 이름을 누구보다 자랑스럽게 빛내겠습니다.'],
  ['Kalian sudah mimpi bareng aku, sekarang kita wujudkan.', 'You dreamed alongside me—now let’s make it real.', '저와 함께 꿈꿔주셨으니, 이제 현실로 만들어 갈게요.'],
  ['Aku sayang kalian. Itu saja, nanti aku nangis lagi.', 'I love you all. That’s it before I cry again.', '정말 사랑합니다. 더 말하면 또 울 것 같아 이만 줄일게요.'],
];

export function buildSpeech(t: Trainee, rank: number, isBias: boolean, season = 0): string {
  const history = t.history ?? [];
  const before = history[history.length - 2] ?? t.prevRank ?? rank;
  const low = history.length ? Math.max(...history) : rank;
  const midList: TripletList = [
    [`Peringkat ${rank} ini hadiah paling mahal yang pernah kuterima.`, `Rank #${rank} is the greatest gift I have ever received.`, `${rank}위라는 자리는 제가 받은 가장 값진 선물이에요.`],
    ['Setiap malam aku baca komentar dukungan kalian supaya kuat.', 'Every night I read your cheering comments to stay strong.', '매일 밤 여러분의 응원 댓글을 읽으며 버텼습니다.'],
    ['Aku bukan yang paling jago, tapi kalian lihat usahaku.', 'I wasn’t the most skilled, yet you saw my effort.', '가장 잘하는 사람은 아니었지만 제 노력을 알아봐 주셨어요.'],
    ['Panggung demi panggung, kalian nggak pernah absen.', 'Stage after stage, you never missed a single moment.', '무대 하나하나마다 여러분이 늘 곁에 있어 주셨죠.'],
    ['Waktu suaraku pecah, kalian malah menyemangati.', 'Even when my voice cracked, you cheered me on.', '목소리가 갈라졌을 때도 오히려 더 크게 응원해 주셨어요.'],
    [`Angka ${rank} akan jadi angka keberuntunganku.`, `Number ${rank} will forever be my lucky number.`, `숫자 ${rank}은 제 평생의 행운의 숫자가 될 거예요.`],
    ['Ada hari aku ingin menyerah, lalu aku ingat kalian.', 'There were days I wanted to quit, then I thought of you.', '포기하고 싶은 날마다 여러분 얼굴을 떠올렸습니다.'],
    ['Kalian percaya sebelum aku percaya diri sendiri.', 'You believed in me before I even believed in myself.', '제가 저 자신을 믿기 전부터 여러분이 먼저 믿어주셨어요.'],
    ['Koreo yang dulu bikin aku nangis sekarang jadi favoritku.', 'The choreo that once made me cry is now my favorite.', '예전엔 울면서 추던 안무가 이제는 제일 좋아하는 춤이 됐어요.'],
    ['Terima kasih sudah sabar menunggu aku bersinar.', 'Thank you for patiently waiting for my moment to shine.', '제가 빛날 순간을 묵묵히 기다려 주셔서 감사합니다.'],
    ['Dukungan kalian sampai ke asrama, aku merasakannya.', 'Your cheers reached all the way to the dorms—I felt them.', '여러분의 응원이 합숙소까지 고스란히 전해졌습니다.'],
  ];
  const mRow = midList[(rank + season) % 11];
  const middle =
    rank === 1
      ? tr('Posisi Center ini milik kalian juga.', 'This Center crown belongs to you too.', '이 센터의 왕관은 여러분의 것이기도 합니다.')
      : before - rank >= 3
        ? tr(`Dari peringkat ${before} ke ${rank}… kalian yang mengangkatku.`, `From #${before} up to #${rank}… you lifted me here.`, `${before}위에서 ${rank}위까지… 모두 여러분이 올려주셨어요.`)
        : rank - before >= 3
          ? tr(`Peringkatku sempat turun dari ${before}, tapi kalian nggak melepasku.`, `My rank dropped from #${before}, yet you never let go of me.`, `${before}위에서 잠시 떨어졌을 때도 손을 놓지 않아 주셨죠.`)
          : low - rank >= 20
            ? tr(`Aku pernah ada di peringkat ${low}, dan lihat kita sekarang.`, `I was once down at #${low}, and look at us now.`, `한때 ${low}위까지 내려갔었지만, 지금 우리를 보세요.`)
            : tr(mRow[0], mRow[1], mRow[2]);
  const at = (rank + season) % 14;
  const oRow = OPEN[at];
  const cRow = CLOSE[(at * 3 + season) % 14];
  const biasLine = isBias
    ? tr('Dan untuk Producer-ku, aku tahu kamu selalu ada. ', 'And to my Producer, I knew you were always with me. ', '그리고 저의 프로듀서님, 언제나 곁에 계셔 주신 걸 알아요. ')
    : '';
  return `${tr(oRow[0], oRow[1], oRow[2])} ${middle} ${biasLine}${tr(cRow[0], cRow[1], cRow[2])}`;
}
