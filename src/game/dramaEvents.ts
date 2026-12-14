import { GameState, StoryLine, Trainee } from '../types/game';
import { tr } from '../i18n';

/** Hasil kejadian drama (sudah diundi saat pemain memilih). */
export interface DramaResult {
  id: string;
  good: boolean;
  title: string;
  text: string;
  /** Perubahan poin untuk bias (positif/negatif). */
  delta: number;
  /** Kejadian "berat" (cedera/skandal) — dipakai untuk judul berita & sad ending. */
  heavy?: boolean;
}

/** Peluang munculnya kejadian drama per kesulitan. */
export const DRAMA_CHANCE: Record<string, number> = { NORMAL: 0.4, HARD: 0.55, NIGHTMARE: 0.75 };
/** Skala penalti per kesulitan (poin). Malam debut memakai pengali tambahan. */
export const DRAMA_UNIT: Record<string, number> = { NORMAL: 8000, HARD: 16000, NIGHTMARE: 30000 };

const unitOf = (s: { difficulty?: string }, ep: number) =>
  (DRAMA_UNIT[s.difficulty ?? 'NORMAL'] ?? DRAMA_UNIT.NORMAL) * (ep >= 7 ? 2 : 1);

interface Def {
  id: string;
  q: (n: string, rival: string) => string;
  safe: { label: string; hint: string; good: { title: string; text: (n: string) => string }; bad?: { title: string; text: (n: string) => string }; pBad: number; heavy?: boolean };
  bold: { label: string; hint: string; good: { title: string; text: (n: string) => string }; bad: { title: string; text: (n: string) => string }; pGood: number; heavy?: boolean };
}

const getDefs = (): Def[] => [
  {
    id: 'rumor',
    q: (n) => tr(
      `Sebuah thread anonim menuduh ${n} pernah "merundung" mantan teman latihannya. Belum terbukti, tapi sudah trending.`,
      `An anonymous thread accuses ${n} of "bullying" a former trainee. Unproven, but already trending.`,
      `익명 게시글이 ${n}에게 연습생 시절 괴롭힘 의혹을 제기했습니다. 사실 확인 전이지만 이미 실시간 트렌드입니다.`
    ),
    safe: {
      label: tr('Diam & biarkan reda', 'Stay silent and wait', '침묵하고 기다린다'),
      hint: tr('🛡️ Aman-ish · 30% rumor membesar (−8.000+)', '🛡️ Safer · 30% chance it snowballs', '🛡️ 비교적 안전 · 30% 확률로 악화'),
      pBad: 0.3,
      good: { title: tr('Rumor reda', 'Rumor fades', '루머 잠잠'), text: (n) => tr(`Tanpa bukti, thread itu tenggelam sendiri. ${n} selamat tanpa goresan.`, `With no proof, the thread sinks on its own. ${n} walks away unscathed.`, `증거가 없어 게시글은 저절로 묻혔습니다. ${n}는 상처 없이 넘어갔어요.`) },
      bad: { title: tr('Rumor membesar', 'Rumor snowballs', '루머 확산'), text: (n) => tr(`Diam dianggap mengakui. Netizen menyerang ${n} dan voting tergerus.`, `Silence is read as an admission. Netizens attack ${n} and votes erode.`, `침묵은 인정으로 받아들여졌습니다. 네티즌이 ${n}를 공격하고 투표가 깎입니다.`) },
    },
    bold: {
      label: tr('Klarifikasi live di siaran', 'Address it live on air', '생방송에서 직접 해명'),
      hint: tr('🎲 TARUHAN · 55% nama bersih (+ simpati) / 45% jadi bumerang', '🎲 GAMBLE · 55% cleared (+sympathy) / 45% backfires', '🎲 도박 · 55% 해명 성공 / 45% 역풍'),
      pGood: 0.55, heavy: true,
      good: { title: tr('Nama bersih + simpati', 'Name cleared + sympathy', '누명 벗고 동정 여론'), text: (n) => tr(`Air mata ${n} yang tulus membalik opini. Penonton berbalik membela.`, `${n}'s sincere tears turn the tide. The audience rushes to defend.`, `${n}의 진심 어린 눈물이 여론을 뒤집었습니다. 관객이 오히려 감싸줍니다.`) },
      bad: { title: tr('Klarifikasi jadi bumerang', 'Clarification backfires', '해명이 역풍으로'), text: (n) => tr(`Jawaban ${n} dipotong dan dijadikan meme. Citranya hancur dalam semalam.`, `${n}'s answer is clipped into a meme. The image collapses overnight.`, `${n}의 답변이 잘려 밈이 되었습니다. 이미지가 하룻밤에 무너졌어요.`) },
    },
  },
  {
    id: 'injury',
    q: (n) => tr(
      `Sehari sebelum tampil, ${n} terpeleset saat latihan dan pergelangan kakinya bengkak.`,
      `The day before the stage, ${n} slips in rehearsal and her ankle swells.`,
      `무대 하루 전, ${n}가 연습 중 미끄러져 발목이 부었습니다.`
    ),
    safe: {
      label: tr('Istirahat & ubah koreo', 'Rest and simplify choreo', '휴식하고 안무 축소'),
      hint: tr('🛡️ Aman-ish · stabil, tapi 35% tampil kurang tajam', '🛡️ Safer · steady, 35% looks flat', '🛡️ 비교적 안전 · 35% 확률로 무대가 밋밋'),
      pBad: 0.35,
      good: { title: tr('Pulih tepat waktu', 'Recovered in time', '제때 회복'), text: (n) => tr(`Es & balutan bekerja. ${n} tampil penuh tenaga seolah tidak ada apa-apa.`, `Ice and wrapping work. ${n} performs full of energy as if nothing happened.`, `냉찜질과 붕대가 통했습니다. ${n}는 아무 일 없던 듯 힘차게 무대를 합니다.`) },
      bad: { title: tr('Tampil kurang tajam', 'A flat performance', '무대가 밋밋함'), text: (n) => tr(`Koreo yang dipangkas membuat ${n} terlihat ragu dan kehilangan momentum.`, `The trimmed choreo makes ${n} look hesitant and lose momentum.`, `축소된 안무 때문에 ${n}가 주저하는 듯 보이며 기세를 잃습니다.`) },
    },
    bold: {
      label: tr('Paksa tampil penuh', 'Push through at full power', '무리해서 풀파워로'),
      hint: tr('🎲 TARUHAN · 50% momen legendaris / 50% cedera di panggung', '🎲 GAMBLE · 50% legendary / 50% injured on stage', '🎲 도박 · 50% 전설적 무대 / 50% 무대 위 부상'),
      pGood: 0.5, heavy: true,
      good: { title: tr('Panggung legendaris', 'A legendary stage', '전설적인 무대'), text: (n) => tr(`${n} menari sambil menahan sakit. Penonton menangis, vote mengalir deras.`, `${n} dances through the pain. The crowd cries and votes pour in.`, `${n}는 통증을 참으며 춤춥니다. 관객이 울고 투표가 쏟아집니다.`) },
      bad: { title: tr('Cedera di atas panggung', 'Injured on stage', '무대 위 부상'), text: (n) => tr(`${n} jatuh di tengah lagu dan dibawa keluar. Penonton membeku.`, `${n} collapses mid-song and is carried out. The crowd freezes.`, `${n}가 노래 도중 쓰러져 실려 나갑니다. 관객이 얼어붙습니다.`) },
    },
  },
  {
    id: 'rival',
    q: (n, r) => tr(
      `${r} menyindir ${n} lewat kamera: "Ada yang cuma populer karena fans, bukan skill."`,
      `${r} takes a dig at ${n} on camera: "Some people are only popular because of fans, not skill."`,
      `${r}가 카메라 앞에서 ${n}를 저격합니다. "팬덤 덕에 인기 있는 사람도 있죠."`
    ),
    safe: {
      label: tr('Abaikan, fokus latihan', 'Ignore it, keep training', '무시하고 연습에 집중'),
      hint: tr('🛡️ Aman-ish · 25% terpengaruh mental', '🛡️ Safer · 25% rattled', '🛡️ 비교적 안전 · 25% 멘탈 흔들림'),
      pBad: 0.25,
      good: { title: tr('Mental baja', 'Nerves of steel', '강철 멘탈'), text: (n) => tr(`${n} menjawab dengan penampilan. Sindiran itu justru jadi bahan bakar.`, `${n} answers with a performance. The jab becomes fuel.`, `${n}는 무대로 대답합니다. 저격이 오히려 연료가 됩니다.`) },
      bad: { title: tr('Mental goyah', 'Rattled', '멘탈 흔들림'), text: (n) => tr(`${n} kepikiran semalaman dan penampilannya tidak sepenuh biasanya.`, `${n} overthinks it all night and performs below usual.`, `${n}는 밤새 곱씹었고 평소만큼 무대를 하지 못합니다.`) },
    },
    bold: {
      label: tr('Balas di depan semua orang', 'Clap back in front of everyone', '모두 앞에서 맞받아치기'),
      hint: tr('🎲 TARUHAN · 50% jadi momen viral / 50% dicap arogan', '🎲 GAMBLE · 50% viral moment / 50% labeled arrogant', '🎲 도박 · 50% 바이럴 / 50% 오만하다는 비난'),
      pGood: 0.5,
      good: { title: tr('Balasan ikonik', 'Iconic comeback', '아이코닉한 맞받아치기'), text: (n) => tr(`Jawaban elegan ${n} dipotong jadi klip viral. Fans baru berdatangan.`, `${n}'s elegant reply becomes a viral clip. New fans pour in.`, `${n}의 우아한 대답이 바이럴 클립이 되어 새 팬이 몰려옵니다.`) },
      bad: { title: tr('Dicap arogan', 'Labeled arrogant', '오만하다는 낙인'), text: (n) => tr(`Nada ${n} dianggap kasar. Tagar "attitude" ramai dan vote menurun.`, `${n}'s tone is seen as harsh. The "attitude" hashtag trends and votes drop.`, `${n}의 말투가 거칠다는 평. "태도" 해시태그가 퍼지고 투표가 줄어듭니다.`) },
    },
  },
  {
    id: 'friend',
    q: (n) => tr(
      `Sahabat ${n} di kelas bawah menangis: ia sebentar lagi tereliminasi dan minta ${n} menemaninya latihan semalaman.`,
      `${n}'s best friend in a lower class is crying—she may be cut soon and begs ${n} to practice with her all night.`,
      `${n}의 절친(하위 클래스)이 곧 탈락할 것 같다며 밤새 함께 연습해 달라고 웁니다.`
    ),
    safe: {
      label: tr('Istirahat demi penampilan sendiri', 'Rest for her own stage', '내 무대를 위해 휴식'),
      hint: tr('🛡️ Aman-ish · stamina terjaga, tapi 30% merasa bersalah', '🛡️ Safer · stamina kept, 30% guilt', '🛡️ 비교적 안전 · 체력 유지, 30% 죄책감'),
      pBad: 0.3,
      good: { title: tr('Fokus penuh', 'Fully focused', '완전한 집중'), text: (n) => tr(`${n} tampil prima. Sahabatnya mengerti dan mendoakannya dari bangku penonton.`, `${n} performs at her best. Her friend understands and cheers from the audience.`, `${n}는 최상의 무대를 합니다. 친구는 이해하고 객석에서 응원합니다.`) },
      bad: { title: tr('Dihantui rasa bersalah', 'Haunted by guilt', '죄책감에 시달림'), text: (n) => tr(`${n} terbayang wajah sahabatnya saat tampil dan kehilangan fokus.`, `${n} keeps picturing her friend's face on stage and loses focus.`, `${n}는 무대 위에서 친구의 얼굴이 떠올라 집중을 잃습니다.`) },
    },
    bold: {
      label: tr('Temani semalaman', 'Stay up all night with her', '밤새 함께한다'),
      hint: tr('🎲 TARUHAN · 55% ikatan mengharukan (+) / 45% kurang tidur', '🎲 GAMBLE · 55% touching bond (+) / 45% sleep-deprived', '🎲 도박 · 55% 감동 스토리 / 45% 수면 부족'),
      pGood: 0.55,
      good: { title: tr('Persahabatan viral', 'Friendship goes viral', '우정이 화제로'), text: (n) => tr(`Klip latihan malam ${n} bocor dan menyentuh hati netizen. Vote naik.`, `A clip of ${n}'s late-night practice leaks and touches netizens. Votes rise.`, `${n}의 심야 연습 영상이 유출되어 네티즌을 감동시킵니다. 투표가 오릅니다.`) },
      bad: { title: tr('Kurang tidur', 'Sleep-deprived', '수면 부족'), text: (n) => tr(`${n} tampil dengan mata sembab dan suara serak. Penilaian turun.`, `${n} performs with puffy eyes and a hoarse voice. Scores drop.`, `${n}는 부은 눈과 쉰 목소리로 무대에 섭니다. 평가가 떨어집니다.`) },
    },
  },
];

/** Sisipkan kejadian drama (peluang tergantung kesulitan) sebelum baris penutup. */
export function withDrama(
  lines: StoryLine[],
  episode: number,
  bias: Trainee,
  rivalName: string,
  state: GameState,
  rng: () => number = Math.random
): StoryLine[] {
  if (rng() >= (DRAMA_CHANCE[state.difficulty ?? 'NORMAL'] ?? 0.4)) return lines;
  const defs = getDefs();
  const d = defs[Math.floor(rng() * defs.length)];
  const u = unitOf(state, episode);
  const mk = (kind: 'safe' | 'bold') => (): Partial<GameState> => ({ dramaResult: rollDrama(d, kind, bias.name, u, rng) });
  const line: StoryLine = {
    scene: d.id as StoryLine['scene'],
    speaker: tr('🎭 DRAMA · Kejadian Tak Terduga', '🎭 DRAMA · Unexpected Event', '🎭 드라마 · 예기치 못한 사건'),
    text: d.q(bias.name, rivalName),
    isGamble: true,
    choices: [
      { label: d.safe.label, isRisky: false, effectHint: d.safe.hint, action: mk('safe') },
      { label: d.bold.label, isRisky: true, effectHint: d.bold.hint, action: mk('bold') },
    ],
  };
  return [...lines.slice(0, -1), line, ...lines.slice(-1)];
}

export function rollDrama(d: Def, kind: 'safe' | 'bold', name: string, unit: number, rng: () => number): DramaResult {
  if (kind === 'safe') {
    const bad = rng() < d.safe.pBad;
    const o = bad ? d.safe.bad! : d.safe.good;
    return { id: d.id, good: !bad, title: o.title, text: o.text(name), delta: bad ? -unit : 0 };
  }
  const good = rng() < d.bold.pGood;
  const o = good ? d.bold.good : d.bold.bad;
  return {
    id: d.id,
    good,
    title: o.title,
    text: o.text(name),
    delta: good ? Math.round(unit * 1.5) : -Math.round(unit * 2.5),
    heavy: !good && !!d.bold.heavy,
  };
}

export const __defsForTest = getDefs;
