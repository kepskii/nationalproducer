import { Trainee } from '../types/game';

const HANDLES = ['@nasi_goreng_stan', '@bias_wrecker', '@lightstick_id', '@fancam_hunter', '@produser_sore', '@vote_squad', '@mamah_trainee', '@center_hunter', '@kpop_jakarta', '@jpop_nusantara', '@glow_up_daily', '@tim_all_in'];

const CHAT: ((n: string) => string)[] = [
  (n) => `${n} AAAAA 😭😭`, (n) => `vote ${n} terus jangan kendor!!`, (n) => `${n} auranya beda banget malam ini`,
  (n) => `siapa yang masih belum vote ${n}?`, (n) => `${n} tolong jangan gugur 🙏`, (n) => `ini mah ${n} center sih`,
  (n) => `merinding liat ${n}`, (n) => `${n} naik terus, kuda hitam`, (n) => `kasih ${n} tiket vote semuanya`,
  (n) => `fancam ${n} udah kutonton 20x`, (n) => `${n} nangis, aku ikut nangis`, (n) => `PROTES! ${n} harusnya lebih tinggi`,
];
const MOOD = ['🔥', '😭', '👏', '💜', '✨', '😱', '🎉'];

export interface ChatLine { id: number; handle: string; text: string }

let seq = 0;
const pick = <T,>(a: T[], rng: () => number) => a[Math.floor(rng() * a.length)];

export function chatLine(names: string[], rng: () => number = Math.random): ChatLine {
  const name = names.length ? pick(names, rng) : 'dia';
  return { id: ++seq, handle: pick(HANDLES, rng), text: `${pick(CHAT, rng)(name)} ${pick(MOOD, rng)}` };
}

/** Berita berjalan berdasarkan peserta yang sedang hangat. */
export function tickerItems(trainees: Trainee[], biasId: string | null, rng: () => number = Math.random): string[] {
  const alive = trainees.filter((t) => !t.eliminated);
  const names = () => pick(alive, rng).name;
  const bias = alive.find((t) => t.id === biasId);
  const items = [
    `BREAKING · Fancam ${names()} trending #1 di Indonesia`,
    `Studio memanas: fans ${names()} bawa 300 lightstick ke gedung siaran`,
    `Tagar #SelamatkanCenter tembus 2 juta cuitan`,
    `Mentor: "Malam ini ada yang berubah drastis. Jangan berkedip."`,
    `Voting online dibuka tanpa henti sampai pengumuman`,
    `${names()} dikabarkan tidak tidur tiga malam demi latihan`,
  ];
  if (bias) items.unshift(`Sorotan · Fans ${bias.name} banjiri kolom komentar siaran`);
  return items;
}
