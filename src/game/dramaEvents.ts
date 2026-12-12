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
export const DRAMA_CHANCE: Record<string, number> = { NORMAL: 0.4, HARD: 0.65, NIGHTMARE: 0.9 };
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
      good: { title: 'Rumor reda', text: (n) => `Tanpa bukti, thread itu tenggelam sendiri. ${n} selamat tanpa goresan.` },
      bad: { title: 'Rumor membesar', text: (n) => `Diam dianggap mengakui. Netizen menyerang ${n} dan voting tergerus.` },
    },
    bold: {
      label: tr('Klarifikasi live di siaran', 'Address it live on air', '생방송에서 직접 해명'),
      hint: tr('🎲 TARUHAN · 55% nama bersih (+ simpati) / 45% jadi bumerang', '🎲 GAMBLE · 55% cleared (+sympathy) / 45% backfires', '🎲 도박 · 55% 해명 성공 / 45% 역풍'),
      pGood: 0.55, heavy: true,
      good: { title: 'Nama bersih + simpati', text: (n) => `Air mata ${n} yang tulus membalik opini. Penonton berbalik membela.` },
      bad: { title: 'Klarifikasi jadi bumerang', text: (n) => `Jawaban ${n} dipotong dan dijadikan meme. Citranya hancur dalam semalam.` },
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
      good: { title: 'Pulih tepat waktu', text: (n) => `Es & balutan bekerja. ${n} tampil penuh tenaga seolah tidak ada apa-apa.` },
      bad: { title: 'Tampil kurang tajam', text: (n) => `Koreo yang dipangkas membuat ${n} terlihat ragu dan kehilangan momentum.` },
    },
    bold: {
      label: tr('Paksa tampil penuh', 'Push through at full power', '무리해서 풀파워로'),
      hint: tr('🎲 TARUHAN · 50% momen legendaris / 50% cedera di panggung', '🎲 GAMBLE · 50% legendary / 50% injured on stage', '🎲 도박 · 50% 전설적 무대 / 50% 무대 위 부상'),
      pGood: 0.5, heavy: true,
      good: { title: 'Panggung legendaris', text: (n) => `${n} menari sambil menahan sakit. Penonton menangis, vote mengalir deras.` },
      bad: { title: 'Cedera di atas panggung', text: (n) => `${n} jatuh di tengah lagu dan dibawa keluar. Penonton membeku.` },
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
      good: { title: 'Mental baja', text: (n) => `${n} menjawab dengan penampilan. Sindiran itu justru jadi bahan bakar.` },
      bad: { title: 'Mental goyah', text: (n) => `${n} kepikiran semalaman dan penampilannya tidak sepenuh biasanya.` },
    },
    bold: {
      label: tr('Balas di depan semua orang', 'Clap back in front of everyone', '모두 앞에서 맞받아치기'),
      hint: tr('🎲 TARUHAN · 50% jadi momen viral / 50% dicap arogan', '🎲 GAMBLE · 50% viral moment / 50% labeled arrogant', '🎲 도박 · 50% 바이럴 / 50% 오만하다는 비난'),
      pGood: 0.5,
      good: { title: 'Balasan ikonik', text: (n) => `Jawaban elegan ${n} dipotong jadi klip viral. Fans baru berdatangan.` },
      bad: { title: 'Dicap arogan', text: (n) => `Nada ${n} dianggap kasar. Tagar "attitude" ramai dan vote menurun.` },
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
      good: { title: 'Fokus penuh', text: (n) => `${n} tampil prima. Sahabatnya mengerti dan mendoakannya dari bangku penonton.` },
      bad: { title: 'Dihantui rasa bersalah', text: (n) => `${n} terbayang wajah sahabatnya saat tampil dan kehilangan fokus.` },
    },
    bold: {
      label: tr('Temani semalaman', 'Stay up all night with her', '밤새 함께한다'),
      hint: tr('🎲 TARUHAN · 55% ikatan mengharukan (+) / 45% kurang tidur', '🎲 GAMBLE · 55% touching bond (+) / 45% sleep-deprived', '🎲 도박 · 55% 감동 스토리 / 45% 수면 부족'),
      pGood: 0.55,
      good: { title: 'Persahabatan viral', text: (n) => `Klip latihan malam ${n} bocor dan menyentuh hati netizen. Vote naik.` },
      bad: { title: 'Kurang tidur', text: (n) => `${n} tampil dengan mata sembab dan suara serak. Penilaian turun.` },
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
