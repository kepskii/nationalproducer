import { GameState, StoryLine, Trainee } from '../types/game';
import { tr } from '../i18n';

export type EvalKind = 'BATTLE' | 'POSITION' | 'CONCEPT' | 'FINAL';

export const CUTOFF: Record<EvalKind, number> = { BATTLE: 66, POSITION: 33, CONCEPT: 22, FINAL: 11 };
export const TICKETS: Record<EvalKind, number> = { BATTLE: 5, POSITION: 5, CONCEPT: 5, FINAL: 9 };

export const kindOfEpisode = (ep: number): EvalKind =>
  ep <= 3 ? 'BATTLE' : ep === 4 ? 'POSITION' : ep === 5 ? 'CONCEPT' : 'FINAL';

/** Nilai satu tiket vote: 300, kecuali malam debut (FINAL) 1.000. */
export const ticketValue = (kind: EvalKind): number => (kind === 'FINAL' ? 1000 : 300);

/** Skala hadiah/penalti taruhan tetap (tidak ikut nilai tiket). */
export const RISK_UNIT = 2000;

const getRisks = () => [
  {
    q: tr(
      'Bagian solo klimaks kosong. Kasih ke trainee kelas F yang berani minta, atau pertahankan formasi aman?',
      'The climax solo part is open. Give it to a bold Class F trainee, or keep the safe formation?',
      '클라이맥스 솔로 파트가 비어 있습니다. 용기 있게 지원한 F클래스 연습생에게 맡길까요, 안전하게 갈까요?'
    ),
    safe: tr('Formasi aman', 'Keep safe formation', '안전한 포메이션 유지'),
    bold: tr('Beri solo ke trainee F', 'Give solo to Class F', 'F클래스 연습생에게 맡기기'),
  },
  {
    q: tr(
      'Mentor menawarkan perubahan koreo menit terakhir yang jauh lebih spektakuler tapi belum dilatih.',
      'The mentor pitches a last-minute choreo twist—far more spectacular, yet completely unrehearsed.',
      '멘토가 무대 직전 훨씬 화려하지만 한 번도 연습하지 않은 안무 수정을 제안했습니다.'
    ),
    safe: tr('Tolak, pakai koreo lama', 'Decline, keep original choreo', '거절하고 기존 안무 고수'),
    bold: tr('Terima tantangannya', 'Accept the gamble', '도전을 받아들인다'),
  },
  {
    q: tr(
      'Kamera produksi minta timmu tampil tanpa musik pengiring di 8 hitungan pertama.',
      'The broadcast director asks your team to perform the first 8 beats acapella without backing track.',
      '방송 카메라 감독이 도입부 8박자를 반주 없이 무반주 라이브로 소화해 달라고 요청합니다.'
    ),
    safe: tr('Pakai musik penuh', 'Use full backing track', '기존 MR 사용'),
    bold: tr('Tampil acapella', 'Perform acapella intro', '무반주 아카펠라 강행'),
  },
];

/** Sisipkan satu pilihan berisiko sebelum baris penutup. */
export function withRisk(lines: StoryLine[], episode: number): StoryLine[] {
  const risks = getRisks();
  const r = risks[episode % risks.length];
  const line: StoryLine = {
    speaker: tr('Keputusan Tim', 'Team Gamble', '팀 승부수'),
    text: r.q,
    choices: [
      {
        label: r.safe,
        effectHint: tr('Aman, tidak ada perubahan poin', 'Safe, no point swing', '안전 선택, 점수 변동 없음'),
        action: (): Partial<GameState> => ({ riskPick: 'safe' }),
      },
      {
        label: r.bold,
        effectHint: tr('Berisiko: bisa naik besar atau turun', 'High risk: big surge or drop', '하이리스크: 대박 또는 감점'),
        action: (): Partial<GameState> => ({ riskPick: 'bold' }),
      },
    ],
  };
  return [...lines.slice(0, -1), line, ...lines.slice(-1)];
}

export interface RiskOutcome { picked: 'safe' | 'bold'; success: boolean; delta: number; text: string }

export function resolveRisk(state: GameState, value: number = RISK_UNIT, rng: () => number = Math.random): RiskOutcome | null {
  if (!state.riskPick) return null;
  if (state.riskPick === 'safe') {
    return {
      picked: 'safe',
      success: true,
      delta: 0,
      text: tr(
        'Kamu memilih jalan aman. Penampilan stabil, tidak ada kejutan.',
        'You played it safe. Steady performance with no surprises.',
        '안전한 길을 선택했습니다. 실수 없이 안정적인 무대였습니다.'
      ),
    };
  }
  const success = rng() < 0.55;
  return success
    ? {
        picked: 'bold',
        success,
        delta: value * 3,
        text: tr(
          'Taruhanmu berhasil! Penonton studio histeris dan timmu dapat bonus vote besar.',
          'Your gamble paid off! The studio erupted and your team earned a huge vote bonus.',
          '승부수가 적중했습니다! 현장 관객이 열광하며 팀에 대규모 보너스 표가 쏟아졌습니다.'
        ),
      }
    : {
        picked: 'bold',
        success,
        delta: -value * 2,
        text: tr(
          'Taruhanmu gagal. Momen itu dibahas netizen dan biasmu kehilangan vote.',
          'The gamble backfired. Netizens debated the slip and your bias lost votes.',
          '도전이 역효과를 냈습니다. 네티즌 반응이 엇갈리며 최애가 표를 잃었습니다.'
        ),
      };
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
