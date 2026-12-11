import { Trainee } from '../types/game';
import { tr } from '../i18n';
import { localizePos } from '../i18n/gameData';

/** Semua member yang sudah tereliminasi berhak ikut Special Comeback Episode 6. */
export function rescueCandidates(trainees: Trainee[]): Trainee[] {
  return trainees
    .filter((t) => t.eliminated).sort((a, b) => b.points - a.points);
}

export interface StageScore {
  id: string;
  score: number; // 0-100
  comment: string;
}

function makeMentorComment(t: Trainee, score: number): string {
  const posLower = localizePos(t.pos).toLowerCase();
  if (score >= 92) {
    return tr(
      `"Penampilan ${t.name} luar biasa! Kontrol ${posLower} dan tatapan panggungnya layak langsung kembali ke babak final."`,
      `"${t.name}'s stage was phenomenal! Her ${posLower} control and stage gaze belong straight in the finale."`,
      `"${t.name}님의 무대는 경이로웠어요! ${posLower} 장악력과 눈빛은 당장 파이널에 복귀해도 손색없습니다."`
    );
  }
  if (score >= 82) {
    return tr(
      `"${t.name} menunjukkan perkembangan pesat sejak tereliminasi. Energinya sangat terasa dan penuh percaya diri!"`,
      `"${t.name} showed remarkable growth since elimination. Her energy and confidence lit up the stage!"`,
      `"${t.name}님은 탈락 이후 놀라운 성장을 보여줬어요. 넘치는 에너지와 자신감이 느껴집니다!"`
    );
  }
  if (score >= 72) {
    return tr(
      `"Usaha keras ${t.name} patut diapresiasi. Harmoni tim cukup stabil, hanya perlu sedikit penajaman di klimaks."`,
      `"${t.name}'s hard work shines through. Solid harmony overall—just needs a sharper punch at the climax."`,
      `"${t.name}님의 노력이 돋보입니다. 전반적으로 안정적이었고 클라이맥스 임팩트만 조금 더 살리면 완벽해요."`
    );
  }
  return tr(
    `"${t.name} sudah berjuang maksimal, namun tekanan comeback kali ini membuat napas dan temponya sedikit goyah."`,
    `"${t.name} gave it her all, though comeback pressure caused her breathing and tempo to waver slightly."`,
    `"${t.name}님이 최선을 다했지만 컴백 무대의 압박감 때문에 호흡과 박자가 살짝 흔들렸습니다."`
  );
}

/** Simulasi penampilan 5 kandidat beserta komentar khusus dari mentor untuk masing-masing peserta. */
export function simulateStage(trainees: Trainee[], ids: string[], rng: () => number = Math.random): StageScore[] {
  const gradeBase: Record<string, number> = { A: 72, B: 68, C: 64, D: 60, F: 56 };
  return ids
    .map((id) => {
      const t = trainees.find((x) => x.id === id)!;
      const score = Math.min(100, Math.round((gradeBase[t.grade] ?? 62) + rng() * 32));
      return { id, score, comment: makeMentorComment(t, score) };
    })
    .sort((a, b) => b.score - a.score);
}

/** Poin dukungan mentor untuk tiap peserta comeback. */
export const MENTOR_BONUS = 2500;

/** Dua peserta comeback bergabung dengan 22 finalis (total 24). */
export function revive(trainees: Trainee[], ids: string[]): Trainee[] {
  const alive = trainees.filter((t) => !t.eliminated);
  const floor = alive.length ? Math.min(...alive.map((t) => t.points)) : 0;
  const back = trainees
    .filter((t) => ids.includes(t.id))
    .map((t) => ({
      ...t,
      eliminated: false,
      eliminatedEp: undefined,
      revived: true,
      eliminatedFromEp: t.eliminatedEp,
      lastEvent: tr('SPECIAL COMEBACK (+2.500 mentor)', 'SPECIAL COMEBACK (+2,500 mentor)', '스페셜 컴백 (+2,500 멘토 가산점)'),
      bonusPoints: (t.bonusPoints ?? 0) + MENTOR_BONUS,
      points: Math.max(t.points, floor + 150) + MENTOR_BONUS,
    }));
  const rest = trainees.filter((t) => t.eliminated && !ids.includes(t.id));
  return [...[...alive, ...back].sort((a, b) => b.points - a.points), ...rest];
}
