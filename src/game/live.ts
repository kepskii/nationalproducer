import { Trainee } from '../types/game';
import { tr } from '../i18n';

const HANDLES = ['@nasi_goreng_stan', '@bias_wrecker', '@lightstick_id', '@fancam_hunter', '@produser_sore', '@vote_squad', '@mamah_trainee', '@center_hunter', '@kpop_jakarta', '@jpop_nusantara', '@glow_up_daily', '@tim_all_in'];

const CHAT: ((n: string) => string)[] = [
  (n) => tr(`${n} AAAAA 😭😭`, `${n} OMG 😭😭`, `${n} 대박 미쳤다 😭😭`),
  (n) => tr(`vote ${n} terus jangan kendor!!`, `keep voting ${n}, don't slow down!!`, `${n} 투표 멈추지 말고 끝까지 가자!!`),
  (n) => tr(`${n} auranya beda banget malam ini`, `${n}'s aura hits different tonight`, `${n} 오늘 밤 아우라가 진짜 남다르네`),
  (n) => tr(`siapa yang masih belum vote ${n}?`, `who still hasn't voted for ${n}?!`, `아직 ${n} 투표 안 한 사람 누구야?!`),
  (n) => tr(`${n} tolong jangan gugur 🙏`, `${n} please don't get eliminated 🙏`, `${n} 제발 탈락하지 마 🙏`),
  (n) => tr(`ini mah ${n} center sih`, `${n} is pure Center material`, `이건 완전 ${n} 센터 각이다`),
  (n) => tr(`merinding liat ${n}`, `getting chills watching ${n}`, `${n} 무대 보고 소름 돋았어`),
  (n) => tr(`${n} naik terus, kuda hitam`, `${n} keeps climbing—true dark horse!`, `${n} 계속 치고 올라오네, 진정한 다크호스`),
  (n) => tr(`kasih ${n} tiket vote semuanya`, `drop all vote tickets on ${n}!`, `투표 티켓 전부 ${n}한테 몰아주자!`),
  (n) => tr(`fancam ${n} udah kutonton 20x`, `already replayed ${n}'s fancam 20 times`, `${n} 직캠만 벌써 20번째 돌려보는 중`),
  (n) => tr(`${n} nangis, aku ikut nangis`, `${n} cries and now I'm crying too`, `${n} 우니까 나도 같이 눈물 나네`),
  (n) => tr(`PROTES! ${n} harusnya lebih tinggi`, `NO WAY! ${n} deserves way higher!`, `말도 안 돼! ${n} 순위 더 올라가야지!`),
];
const MOOD = ['🔥', '😭', '👏', '💜', '✨', '😱', '🎉'];

export interface ChatLine { id: number; handle: string; text: string }

let seq = 0;
const pick = <T,>(a: T[], rng: () => number) => a[Math.floor(rng() * a.length)];

export function chatLine(names: string[], rng: () => number = Math.random): ChatLine {
  const name = names.length ? pick(names, rng) : tr('dia', 'her', '그녀');
  return { id: ++seq, handle: pick(HANDLES, rng), text: `${pick(CHAT, rng)(name)} ${pick(MOOD, rng)}` };
}

/** Berita berjalan berdasarkan peserta yang sedang hangat. */
export function tickerItems(trainees: Trainee[], biasId: string | null, rng: () => number = Math.random): string[] {
  const alive = trainees.filter((t) => !t.eliminated);
  const names = () => pick(alive, rng).name;
  const bias = alive.find((t) => t.id === biasId);
  const items = [
    tr(
      `BREAKING · Fancam ${names()} trending #1 di Indonesia`,
      `BREAKING · ${names()}'s stage fancam trends #1 worldwide`,
      `속보 · ${names()} 직캠 실시간 트렌딩 1위 등극`
    ),
    tr(
      `Studio memanas: fans ${names()} bawa 300 lightstick ke gedung siaran`,
      `Studio heating up: ${names()}'s fans brought 300 lightsticks to the broadcast hall`,
      `현장 열기 후끈: ${names()} 팬덤 응원봉 300개 들고 방송국 집결`
    ),
    tr(
      `Tagar #SelamatkanCenter tembus 2 juta cuitan`,
      `Hashtag #SaveTheCenter tops 2 million posts`,
      `해시태그 #센터를지켜라 실시간 게시물 200만 돌파`
    ),
    tr(
      `Mentor: "Malam ini ada yang berubah drastis. Jangan berkedip."`,
      `Mentor: "Tonight everything shifts dramatically. Don't blink."`,
      `멘토: "오늘 밤 판도가 완전히 뒤집힙니다. 눈 떼지 마세요."`
    ),
    tr(
      `Voting online dibuka tanpa henti sampai pengumuman`,
      `Online voting stays open nonstop until the live reveal`,
      `온라인 실시간 투표, 순위 발표 직전까지 계속 진행 중`
    ),
    tr(
      `${names()} dikabarkan tidak tidur tiga malam demi latihan`,
      `${names()} reportedly practiced three nights straight without sleep`,
      `${names()}, 완벽한 무대를 위해 3일 밤샘 연습 강행`
    ),
  ];
  if (bias) {
    items.unshift(
      tr(
        `Sorotan · Fans ${bias.name} banjiri kolom komentar siaran`,
        `Spotlight · ${bias.name}'s fans flood the live broadcast chat`,
        `스포트라이트 · ${bias.name} 팬덤, 생방송 응원 채팅 도배`
      )
    );
  }
  return items;
}
