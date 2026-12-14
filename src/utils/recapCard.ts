import { GameState, Trainee } from '../types/game';
import { tr } from '../i18n';
import { localizeDifficulty } from '../i18n/gameData';
import { GAME_PUBLIC_LABEL, classJourney, drawRoundedRect, drawWrappedText, load } from './shareCard';

/** Titik yang ditampilkan di grafik: peringkat bias per evaluasi. */
export interface RankPoint {
  label: string;
  rank: number;
  cut: number;
}

const STAGES: { label: string; cut: number }[] = [
  { label: 'EP3', cut: 66 },
  { label: 'EP4', cut: 33 },
  { label: 'EP5', cut: 22 },
  { label: 'FINAL', cut: 11 },
];

export function rankJourney(bias: Trainee | undefined, finalRank: number): RankPoint[] {
  const h = bias?.history ?? [];
  const pts: RankPoint[] = [];
  STAGES.forEach((s, i) => {
    const r = i === 3 ? finalRank : h[i];
    if (typeof r === 'number' && r > 0) pts.push({ label: s.label, rank: r, cut: s.cut });
  });
  return pts;
}

/** Momen penting musim ini (maks 4 baris) dari data state. */
export function recapMoments(state: GameState, bias: Trainee | undefined, finalRank: number): string[] {
  const out: string[] = [];
  const dr = state.dramaResult;
  if (dr) out.push(`${dr.good ? '✨' : '⚡'} ${dr.title}`);
  if (state.lostBiases?.length) {
    out.push(
      tr(
        `💔 Kehilangan ${state.lostBiases.map((b) => b.name).join(', ')} di tengah jalan`,
        `💔 Lost ${state.lostBiases.map((b) => b.name).join(', ')} along the way`,
        `💔 도중에 ${state.lostBiases.map((b) => b.name).join(', ')} 탈락`,
        `💔 途中で${state.lostBiases.map((b) => b.name).join('、')}が脱落`
      )
    );
  }
  if ((state.savePassesUsed ?? 0) > 0) {
    out.push(tr('🪐 Planet Pass menyelamatkan biasmu', '🪐 A Planet Pass saved your bias', '🪐 플래닛 패스가 최애를 구했다', '🪐 プラネットパスが推しを救った'));
  }
  if (state.interlude?.fanMemory) out.push(tr('💜 Fan meeting pertama yang tak terlupakan', '💜 An unforgettable first fan meeting', '💜 잊지 못할 첫 팬미팅', '💜 忘れられない初ファンミーティング'));
  if (state.interlude?.varietyMemory) out.push(tr('📺 Tampil di misi variety Kenny TV', '📺 Starred in the Kenny TV variety mission', '📺 케니 TV 예능 미션 출연', '📺 Kenny TVバラエティミッションに出演'));
  if (state.homecomingMemory) out.push(tr('🏠 Pulang kampung sebelum comeback', '🏠 Went home before the comeback', '🏠 컴백 전 고향에 다녀옴', '🏠 カムバック前に帰郷'));
  const ranks = bias?.history ?? [];
  if (ranks.length >= 2) {
    const worst = Math.max(...ranks.filter((r) => typeof r === 'number'));
    if (worst > finalRank + 8) {
      out.push(tr(`🔥 Bangkit dari #${worst} ke #${finalRank}`, `🔥 Climbed from #${worst} to #${finalRank}`, `🔥 ${worst}위에서 ${finalRank}위로 반등`, `🔥 ${worst}位から${finalRank}位へ大逆転`));
    }
  }
  return out.slice(0, 4);
}

const FONT = '"Plus Jakarta Sans", "Noto Sans KR", "Noto Sans JP", sans-serif';

/** Kartu rekap musim 1080x1350: perjalanan peringkat bias + momen penting. */
export async function drawRecapCard(
  trainees: Trainee[],
  state: GameState,
  opts: { debutName: string; songTitle?: string }
): Promise<HTMLCanvasElement> {
  try {
    await Promise.all([
      document.fonts.load('700 30px "Cinzel"'),
      document.fonts.load('900 30px "Outfit"'),
      document.fonts.load('700 24px "Plus Jakarta Sans"'),
    ]);
  } catch {
    /* font opsional */
  }
  const bias = trainees.find((t) => t.id === state.biasId);
  const finalRank = Math.max(1, trainees.findIndex((t) => t.id === state.biasId) + 1);
  const debuted = finalRank <= 11;

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;

  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#160522');
  bg.addColorStop(0.5, '#35104F');
  bg.addColorStop(1, '#582182');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(540, 300, 30, 540, 300, 520);
  glow.addColorStop(0, 'rgba(229,193,88,0.2)');
  glow.addColorStop(1, 'rgba(22,5,34,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, W, 800);

  c.save();
  drawRoundedRect(c, 26, 26, W - 52, H - 52, 34);
  const frame = c.createLinearGradient(0, 0, W, H);
  frame.addColorStop(0, '#F9E7A6');
  frame.addColorStop(0.4, '#C99732');
  frame.addColorStop(0.7, '#FFF1B8');
  frame.addColorStop(1, '#B9852B');
  c.lineWidth = 4;
  c.strokeStyle = frame;
  c.stroke();
  c.restore();

  c.textAlign = 'center';
  const logo = await load('/logo-np.png?v=2');
  if (logo) {
    const lh = 150;
    const lw = (lh * logo.width) / logo.height;
    c.drawImage(logo, 540 - lw / 2, 50, lw, lh);
  }

  c.fillStyle = '#F5D67B';
  c.font = `800 22px ${FONT}`;
  c.fillText(tr('REKAP MUSIM', 'SEASON RECAP', '시즌 리캡', 'シーズンリキャップ'), 540, 238);
  c.fillStyle = '#FFFFFF';
  c.font = '800 44px "Outfit", sans-serif';
  c.fillText(opts.debutName.toUpperCase(), 540, 290, 900);

  // Bias + hasil akhir
  const py = 330;
  const img = bias ? await load(`/portraits/${bias.id}.jpg`) : null;
  c.save();
  c.beginPath();
  c.arc(190, py + 90, 84, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = '#3a1850';
  c.fill();
  if (img) c.drawImage(img, 106, py + 6, 168, 168);
  c.restore();
  c.lineWidth = 6;
  c.strokeStyle = '#FFD54A';
  c.beginPath();
  c.arc(190, py + 90, 84, 0, Math.PI * 2);
  c.stroke();

  c.textAlign = 'left';
  c.fillStyle = '#F5D67B';
  c.font = `800 18px ${FONT}`;
  c.fillText(tr('BIAS PRODUCER', 'PRODUCER BIAS', '프로듀서 최애', 'プロデューサー推し'), 310, py + 40);
  c.fillStyle = '#FFFFFF';
  c.font = '800 44px "Outfit", "Noto Sans KR", "Noto Sans JP", sans-serif';
  c.fillText(bias?.name ?? '-', 310, py + 90, 430);
  c.fillStyle = debuted ? '#FFD54A' : '#FDA4AF';
  c.font = `800 24px ${FONT}`;
  c.fillText(
    debuted
      ? tr(`DEBUT · PERINGKAT #${finalRank}`, `DEBUT · RANK #${finalRank}`, `데뷔 확정 · ${finalRank}위`, `デビュー確定 · 第${finalRank}位`)
      : tr(`PERINGKAT AKHIR #${finalRank}`, `FINAL RANK #${finalRank}`, `최종 ${finalRank}위`, `最終 ${finalRank}位`),
    310,
    py + 130,
    430
  );

  // Kotak statistik kanan
  c.textAlign = 'right';
  c.fillStyle = '#C9B7E8';
  c.font = `700 16px ${FONT}`;
  c.fillText(tr('KESULITAN', 'DIFFICULTY', '난이도', '難易度'), 990, py + 40);
  c.fillStyle = '#FFFFFF';
  c.font = '800 34px "Outfit", "Noto Sans KR", "Noto Sans JP", sans-serif';
  c.fillText(localizeDifficulty(state.difficulty), 990, py + 78);
  c.fillStyle = '#C9B7E8';
  c.font = `700 16px ${FONT}`;
  c.fillText(tr('PERJALANAN KELAS', 'CLASS JOURNEY', '클래스 여정', 'クラスの軌跡'), 990, py + 112);
  c.fillStyle = '#FFFFFF';
  c.font = '700 30px "Cinzel", "Outfit", serif';
  c.fillText(classJourney(bias), 990, py + 148, 300);

  // Grafik peringkat
  const gx = 90;
  const gy = 560;
  const gw = 900;
  const gh = 370;
  c.save();
  drawRoundedRect(c, gx - 30, gy - 56, gw + 60, gh + 128, 24);
  c.fillStyle = 'rgba(12,4,24,0.55)';
  c.fill();
  c.strokeStyle = 'rgba(249,231,166,0.3)';
  c.lineWidth = 1.5;
  c.stroke();
  c.restore();

  c.textAlign = 'left';
  c.fillStyle = '#F5D67B';
  c.font = `800 18px ${FONT}`;
  c.fillText(tr('PERJALANAN PERINGKAT', 'RANK JOURNEY', '순위 여정', '順位の軌跡'), gx, gy - 20);

  const pts = rankJourney(bias, finalRank);
  const maxRank = Math.max(66, ...pts.map((p) => p.rank)) + 4;
  const yOf = (r: number) => gy + 20 + ((r - 1) / (maxRank - 1)) * (gh - 40);
  const xOf = (i: number) => gx + 60 + (i / (STAGES.length - 1)) * (gw - 120);

  // garis batas eliminasi
  STAGES.forEach((s, i) => {
    const x = xOf(i);
    c.strokeStyle = 'rgba(255,255,255,0.1)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, gy);
    c.lineTo(x, gy + gh);
    c.stroke();
    c.textAlign = 'center';
    c.fillStyle = '#C9B7E8';
    c.font = `700 18px ${FONT}`;
    c.fillText(s.label, x, gy + gh + 30);
    c.fillStyle = '#8F7BB5';
    c.font = `600 15px ${FONT}`;
    c.fillText(tr(`Lolos ${s.cut}`, `Top ${s.cut}`, `${s.cut}명 통과`, `${s.cut}人通過`), x, gy + gh + 54);
    // garis potong per tahap
    c.strokeStyle = 'rgba(251,113,133,0.55)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 26, yOf(s.cut) + 0);
    c.lineTo(x + 26, yOf(s.cut));
    c.stroke();
  });

  const idxOf = (label: string) => STAGES.findIndex((s) => s.label === label);
  if (pts.length >= 1) {
    c.strokeStyle = '#FFD54A';
    c.lineWidth = 6;
    c.lineJoin = 'round';
    c.beginPath();
    pts.forEach((p, i) => {
      const x = xOf(idxOf(p.label));
      const y = yOf(p.rank);
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    });
    c.stroke();
    pts.forEach((p) => {
      const x = xOf(idxOf(p.label));
      const y = yOf(p.rank);
      c.fillStyle = '#FFD54A';
      c.beginPath();
      c.arc(x, y, 14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#2A0F40';
      c.textAlign = 'center';
      c.font = `800 16px ${FONT}`;
      c.fillText(`${p.rank}`, x, y + 6);
    });
  } else {
    c.textAlign = 'center';
    c.fillStyle = '#C9B7E8';
    c.font = `700 22px ${FONT}`;
    c.fillText(tr('Data peringkat tidak tersedia', 'Rank data unavailable', '순위 데이터 없음', '順位データなし'), 540, gy + gh / 2);
  }

  // Momen penting
  const moments = recapMoments(state, bias, finalRank);
  c.textAlign = 'left';
  c.fillStyle = '#F5D67B';
  c.font = `800 18px ${FONT}`;
  c.fillText(tr('MOMEN MUSIM INI', 'SEASON HIGHLIGHTS', '이번 시즌 하이라이트', '今シーズンのハイライト'), 90, 1030);
  c.fillStyle = '#FFFFFF';
  c.font = `700 26px ${FONT}`;
  let my = 1074;
  if (moments.length === 0) {
    c.fillStyle = '#C9B7E8';
    c.fillText(tr('Perjalanan mulus tanpa drama besar.', 'A smooth run with no major drama.', '큰 드라마 없는 순탄한 여정.', '大きなドラマのない順調な道のり。'), 90, my, 900);
  }
  for (const m of moments) {
    drawWrappedText(c, m, 90, my, 900, 32);
    my += 46;
  }

  // Kaki
  c.textAlign = 'center';
  c.fillStyle = '#FFD54A';
  c.font = '800 28px "Outfit", sans-serif';
  c.fillText(GAME_PUBLIC_LABEL, 540, 1262);
  c.fillStyle = '#DFC8EE';
  c.font = `700 21px ${FONT}`;
  c.fillText('Presented by KepsDev ©2027', 540, 1300);
  return canvas;
}

/** Buka menu share HP; kalau tidak didukung, unduh sebagai PNG. */
export async function shareRecapCard(
  trainees: Trainee[],
  state: GameState,
  opts: { debutName: string; songTitle?: string }
) {
  const canvas = await drawRecapCard(trainees, state, opts);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'national-producer-recap.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `${opts.debutName} — ${tr('Rekap Musim', 'Season Recap', '시즌 리캡', 'シーズンリキャップ')}` });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
