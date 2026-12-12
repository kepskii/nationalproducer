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

const fmt = (n: number) => n.toLocaleString('id-ID');

const getRisks = () => [
  {
    q: tr(
      'Bagian solo klimaks kosong. Kasih ke trainee kelas F yang berani minta, atau pertahankan formasi aman?',
      'The climax solo part is open. Give it to a bold Class F trainee, or keep the safe formation?',
      '클라이맥스 솔로 파트가 비어 있습니다. 용기 있게 지원한 F클래스 연습생에게 맡길까요, 안전하게 갈까요?',
      'クライマックスのソロパートが空いています。勇気を出して立候補したFクラスの練習生に任せるか、安全なフォーメーションを保つか？'
    ),
    safe: tr('Formasi aman', 'Keep safe formation', '안전한 포메이션 유지', '安全なフォーメーションを維持'),
    bold: tr('Beri solo ke trainee F', 'Give solo to Class F', 'F클래스 연습생에게 맡기기', 'Fクラス練習生にソロを任せる'),
  },
  {
    q: tr(
      'Mentor menawarkan perubahan koreo menit terakhir yang jauh lebih spektakuler tapi belum dilatih.',
      'The mentor pitches a last-minute choreo twist—far more spectacular, yet completely unrehearsed.',
      '멘토가 무대 직전 훨씬 화려하지만 한 번도 연습하지 않은 안무 수정을 제안했습니다.',
      'メンターが本番直前に、より華やかだが未練習の振り付け変更を提案してきました。'
    ),
    safe: tr('Tolak, pakai koreo lama', 'Decline, keep original choreo', '거절하고 기존 안무 고수', '断って元の振り付けを守る'),
    bold: tr('Terima tantangannya', 'Accept the gamble', '도전을 받아들인다', '勝負を受ける'),
  },
  {
    q: tr(
      'Kamera produksi minta timmu tampil tanpa musik pengiring di 8 hitungan pertama.',
      'The broadcast director asks your team to perform the first 8 beats acapella without backing track.',
      '방송 카메라 감독이 도입부 8박자를 반주 없이 무반주 라이브로 소화해 달라고 요청합니다.',
      '番組ディレクターから、冒頭8ビートを伴奏なしのアカペラ生歌で披露してほしいと要請がありました。'
    ),
    safe: tr('Pakai musik penuh', 'Use full backing track', '기존 MR 사용', 'フル伴奏を使用する'),
    bold: tr('Tampil acapella', 'Perform acapella intro', '무반주 아카펠라 강행', 'アカペラで勝負する'),
  },
  {
    q: tr(
      'Di sela latihan, sound system bermasalah dan produser menantang timmu tampil live tanpa efek vokal (MR raw).',
      'During rehearsal, the sound system glitches and the producer dares your team to sing completely raw without vocal backing.',
      '연습 중 음향 시스템에 문제가 생기자 프로듀서가 보컬 보정 없는 생라이브(MR 제거)를 제안합니다.',
      '練習中に音響トラブルが発生し、プロデューサーからボーカル補正なしの完全生歌（生MR）での挑戦を打診されました。'
    ),
    safe: tr('Tunggu perbaikan audio standar', 'Wait for standard audio fix', '안정적인 기본 음향 대기', '通常の音響調整を待つ'),
    bold: tr('Tampil vokal raw penuh risiko', 'Go full raw vocals', '무보정 생라이브 강행', '完全生歌で勝負する'),
  },
  {
    q: tr(
      'Koreografer mengusulkan aksi akrobatik transisi panggung yang bisa jadi viral—atau berujung fatal bila meleset.',
      'The choreographer proposes a viral acrobatic stage transition—electrifying if landed, disastrous if missed.',
      '안무가가 대박 바이럴이 될 수도, 실수하면 치명적일 수도 있는 고난도 아크로바틱 전환 동작을 제안합니다.',
      '振付師がバズる可能性大だが、失敗すれば致命的なアクロバット演出を提案してきました。'
    ),
    safe: tr('Pakai transisi jalan aman', 'Use safe walk transition', '안전한 기본 동선 선택', '安全な通常フォーメーションを選ぶ'),
    bold: tr('Ambil risiko transisi akrobatik', 'Risk the acrobatic stunt', '아크로바틱 승부수 던지기', '危険なアクロバットに賭ける'),
  },
];

/** Sisipkan satu pilihan berisiko sebelum baris penutup. */
export function withRisk(lines: StoryLine[], episode: number): StoryLine[] {
  const risks = getRisks();
  const r = risks[episode % risks.length];
  const plusAmt = (RISK_UNIT * 3).toLocaleString('id-ID');
  const minusAmt = (RISK_UNIT * 2).toLocaleString('id-ID');
  const line: StoryLine = {
    speaker: tr('🎲 TARUHAN POIN · Keputusan Tim', '🎲 POINT GAMBLE · Team Decision', '🎲 포인트 승부수 · 팀 결정', '🎲 ポイント賭け · チーム決断'),
    text: r.q,
    isGamble: true,
    choices: [
      {
        label: r.safe,
        isRisky: false,
        effectHint: tr(
          '🛡️ AMAN · Poin tidak bertambah & tidak berkurang (±0)',
          '🛡️ SAFE · No point gain or loss (±0)',
          '🛡️ 안전 선택 · 포인트 증감 없음 (±0)',
          '🛡️ 安全 · ポイント増減なし (±0)'
        ),
        action: (): Partial<GameState> => ({ riskPick: 'safe' }),
      },
      {
        label: r.bold,
        isRisky: true,
        effectHint: tr(
          `🎲 PERTARUHAN POIN · Bisa +${plusAmt} jika berhasil atau -${minusAmt} jika gagal!`,
          `🎲 POINT GAMBLE · Can ADD +6,000 if won or DEDUCT -4,000 if lost!`,
          `🎲 포인트 도박 · 성공 시 +6,000점 또는 실패 시 -4,000점!`,
          `🎲 ポイント賭け · 成功で+6,000票、失敗で-4,000票！`
        ),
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
          `Taruhanmu berhasil! +${fmt(value * 3)} poin. Penonton studio histeris dan timmu dapat bonus vote besar.`,
          `Your gamble paid off! +${fmt(value * 3)} pts. The studio erupted and your team earned a huge vote bonus.`,
          `승부수가 적중했습니다! +${fmt(value * 3)}점. 현장 관객이 열광하며 팀에 대규모 보너스 표가 쏟아졌습니다.`
        ),
      }
    : {
        picked: 'bold',
        success,
        delta: -value * 2,
        text: tr(
          `Taruhanmu gagal. −${fmt(value * 2)} poin. Momen itu dibahas netizen dan biasmu kehilangan vote.`,
          `The gamble backfired. −${fmt(value * 2)} pts. Netizens debated the slip and your bias lost votes.`,
          `도전이 역효과를 냈습니다. −${fmt(value * 2)}점. 네티즌 반응이 엇갈리며 최애가 표를 잃었습니다.`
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
