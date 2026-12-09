import { GameState, StoryLine, Trainee } from '../types/game';

export type EvalKind = 'BATTLE' | 'POSITION' | 'CONCEPT' | 'FINAL';

export const CUTOFF: Record<EvalKind, number> = { BATTLE: 66, POSITION: 33, CONCEPT: 22, FINAL: 11 };
export const TICKETS: Record<EvalKind, number> = { BATTLE: 5, POSITION: 5, CONCEPT: 5, FINAL: 9 };

export const kindOfEpisode = (ep: number): EvalKind =>
  ep <= 3 ? 'BATTLE' : ep === 4 ? 'POSITION' : ep === 5 ? 'CONCEPT' : 'FINAL';

/** Nilai satu tiket vote: ~5% rata-rata poin peserta yang masih hidup. */
export function ticketValue(trainees: Trainee[]): number {
  const alive = trainees.filter((t) => !t.eliminated);
  const avg = alive.reduce((s, t) => s + t.points, 0) / Math.max(1, alive.length);
  return Math.max(2000, Math.round((avg * 0.05) / 500) * 500);
}

const RISKS = [
  { q: 'Bagian solo klimaks kosong. Kasih ke trainee kelas F yang berani minta, atau pertahankan formasi aman?', safe: 'Formasi aman', bold: 'Beri solo ke trainee F' },
  { q: 'Mentor menawarkan perubahan koreo menit terakhir yang jauh lebih spektakuler tapi belum dilatih.', safe: 'Tolak, pakai koreo lama', bold: 'Terima tantangannya' },
  { q: 'Kamera produksi minta timmu tampil tanpa musik pengiring di 8 hitungan pertama.', safe: 'Pakai musik penuh', bold: 'Tampil acapella' },
];

/** Sisipkan satu pilihan berisiko sebelum baris penutup. */
export function withRisk(lines: StoryLine[], episode: number): StoryLine[] {
  const r = RISKS[episode % RISKS.length];
  const line: StoryLine = {
    speaker: 'Keputusan Tim',
    text: r.q,
    choices: [
      { label: r.safe, effectHint: 'Aman, tidak ada perubahan poin', action: (): Partial<GameState> => ({ riskPick: 'safe' }) },
      { label: r.bold, effectHint: 'Berisiko: bisa naik besar atau turun', action: (): Partial<GameState> => ({ riskPick: 'bold' }) },
    ],
  };
  return [...lines.slice(0, -1), line, ...lines.slice(-1)];
}

export interface RiskOutcome { picked: 'safe' | 'bold'; success: boolean; delta: number; text: string }

export function resolveRisk(state: GameState, value: number, rng: () => number = Math.random): RiskOutcome | null {
  if (!state.riskPick) return null;
  if (state.riskPick === 'safe') {
    return { picked: 'safe', success: true, delta: 0, text: 'Kamu memilih jalan aman. Penampilan stabil, tidak ada kejutan.' };
  }
  const success = rng() < 0.55;
  return success
    ? { picked: 'bold', success, delta: value * 3, text: 'Taruhanmu berhasil! Penonton studio histeris dan timmu dapat bonus vote besar.' }
    : { picked: 'bold', success, delta: -value * 2, text: 'Taruhanmu gagal. Momen itu dibahas netizen dan biasmu kehilangan vote.' };
}

/** Terapkan hasil risiko dan tiket sebelum hasil episode dihitung. */
export function applyPreEval(
  trainees: Trainee[],
  biasId: string | null,
  teamIds: string[],
  outcome: RiskOutcome | null,
  tickets: Record<string, number>,
  value: number
): Trainee[] {
  return trainees.map((t) => {
    let pts = t.points;
    if (outcome && outcome.delta > 0 && (t.id === biasId || teamIds.includes(t.id))) pts += outcome.delta;
    if (outcome && outcome.delta < 0 && t.id === biasId) pts += outcome.delta;
    pts += (tickets[t.id] ?? 0) * value;
    return pts === t.points ? t : { ...t, points: Math.max(0, pts) };
  });
}
