import QRCode from 'qrcode';
import { Trainee } from '../types/game';
import { getLang, localeOf, tr } from '../i18n';

export const GAME_PUBLIC_URL = 'https://nationalproducer.ai.studio';
export const GAME_PUBLIC_LABEL = 'nationalproducer.ai.studio';
export function getShareInviteText(): string {
  return tr(
    'Rasakan sensasi menjadi National Producer dan menjadi saksi debutnya grup impianmu!',
    'Experience being a National Producer and witness the debut of your dream group!',
    '국민 프로듀서가 되어 나만의 드림 그룹 데뷔의 순간을 함께하세요!',
    '国民プロデューサーになって、夢のグループのデビューを見届けよう！'
  );
}

export function formatDebutHeadline(date = new Date()): string {
  const lang = getLang();
  const formatted = date.toLocaleDateString(localeOf(lang), {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return tr(
    `Pada ${formatted}, resmi debut dari National Producer XI`,
    `On ${formatted}, debuted from National Producer XI`,
    `${formatted}, National Producer XI 최종 데뷔`,
    `${formatted}、National Producer XI 最終デビュー`
  );
}

export const load = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

export function drawRoundedRect(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

export function drawWrappedText(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(/\s+/);
  let line = '';
  let curY = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (c.measureText(test).width > maxWidth && line) {
      c.fillText(line, x, curY);
      line = w;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) c.fillText(line, x, curY);
}

export interface ShareExtras {
  /** judul lagu debut tim pemain */
  songTitle?: string;
  /** label tantangan, mis. "🎟️ Tanpa Tiket" */
  challengeLabel?: string;
  challengeSuccess?: boolean;
  /** nama fandom resmi pilihan National Producer */
  fandomName?: string;
}

export function buildSocialCaption(params: {
  debutName: string;
  fandomName?: string;
  biasName: string;
  biasRank: number;
  songTitle?: string;
}): string {
  const { debutName, fandomName, biasName, biasRank, songTitle } = params;
  const fandomText = fandomName?.trim() ? fandomName.trim().toUpperCase() : 'STARLIGHT';
  const cleanGroupTag = debutName.replace(/[^a-zA-Z0-9]/g, '') || 'TheFinalXI';
  const debuted = biasRank <= 11;
  const intro = debuted
    ? tr(
        `👑 Resmi debut bareng ${debutName.toUpperCase()} (Fandom: ${fandomText})! 1-Pick aku ${biasName} berhasil amankan peringkat #${biasRank} lewat lagu "${songTitle ?? 'Final XI'}"!`,
        `👑 Official Debut Lineup: ${debutName.toUpperCase()} (Fandom: ${fandomText})! My 1-Pick ${biasName} locked Rank #${biasRank} on "${songTitle ?? 'Final XI'}"!`,
        `👑 ${debutName.toUpperCase()} (팬덤명: ${fandomText}) 정식 데뷔 확정! 내 원픽 ${biasName} 파이널 ${biasRank}위로 데뷔 성공!`,
        `👑 ${debutName.toUpperCase()}（ファンダム名：${fandomText}）正式デビュー！私の1pick ${biasName} が最終${biasRank}位でデビュー確定！`
      )
    : tr(
        `✨ Malam Final ${debutName.toUpperCase()} di Kenny TV! 1-Pick aku ${biasName} finis di peringkat #${biasRank}. Siap dukung debut berikutnya!`,
        `✨ ${debutName.toUpperCase()} Finale Night on Kenny TV! My 1-Pick ${biasName} finished at #${biasRank}. Supporting them no matter what!`,
        `✨ KENNY TV ${debutName.toUpperCase()} 파이널 밤! 내 원픽 ${biasName} 최종 ${biasRank}위, 언제까지나 응원할게!`,
        `✨ KENNY TV ${debutName.toUpperCase()} ファイナル！私の1pick ${biasName} は最終${biasRank}位！これからもずっと応援するよ！`
      );
  return `${intro}\n\n#PICKTHEXI #KennyTV #NationalProducerXI #${cleanGroupTag} #${fandomText}\n${GAME_PUBLIC_URL}`;
}

/** Perjalanan kelas bias, mis. "D › B › A". */
export function classJourney(t?: Trainee): string {
  if (!t) return '';
  const log = t.gradeLog && t.gradeLog.length ? [...t.gradeLog] : [t.oldGrade ?? t.grade];
  if (log[log.length - 1] !== t.grade) log.push(t.grade);
  return log.join(' › ');
}

/** Gambar kartu poster debut 1080x1500 berisi logo terbaru, tanggal debut, formasi Top 11, ajakan & QR code. */
export async function drawResultCard(
  trainees: Trainee[],
  debutName: string,
  biasId: string | null,
  tagline?: string,
  extras: ShareExtras = {}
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
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1500;
  const c = canvas.getContext('2d')!;

  // Rich broadcast stage gradient backdrop
  const bg = c.createLinearGradient(0, 0, 0, 1500);
  bg.addColorStop(0, '#160522');
  bg.addColorStop(0.45, '#35104F');
  bg.addColorStop(1, '#582182');
  c.fillStyle = bg;
  c.fillRect(0, 0, 1080, 1500);

  // Soft stage spotlight glow behind logo & pyramid
  const glow = c.createRadialGradient(540, 260, 40, 540, 260, 520);
  glow.addColorStop(0, 'rgba(229, 193, 88, 0.18)');
  glow.addColorStop(0.55, 'rgba(168, 85, 247, 0.14)');
  glow.addColorStop(1, 'rgba(22, 5, 34, 0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 1080, 900);

  // Subtle metallic frame border
  c.save();
  drawRoundedRect(c, 26, 26, 1028, 1448, 34);
  const frame = c.createLinearGradient(0, 0, 1080, 1500);
  frame.addColorStop(0, '#F9E7A6');
  frame.addColorStop(0.35, '#C99732');
  frame.addColorStop(0.65, '#FFF1B8');
  frame.addColorStop(1, '#B9852B');
  c.lineWidth = 4;
  c.strokeStyle = frame;
  c.stroke();
  drawRoundedRect(c, 40, 40, 1000, 1420, 26);
  c.lineWidth = 1.5;
  c.strokeStyle = 'rgba(249, 231, 166, 0.4)';
  c.stroke();
  c.restore();

  // ornamen sudut
  c.save();
  c.fillStyle = '#F5D67B';
  c.font = '700 30px "Cinzel", serif';
  c.textAlign = 'center';
  for (const [x, y] of [[62, 74], [1018, 74], [62, 1440], [1018, 1440]]) c.fillText('✦', x, y);
  c.restore();

  c.textAlign = 'center';

  // Latest National Producer XI Logo
  const logo = await load('/logo-np.png?v=2');
  if (logo) {
    const lh = 190;
    const lw = (lh * logo.width) / logo.height;
    c.drawImage(logo, 540 - lw / 2, 46, lw, lh);
  }

  // English debut date line + Group Name
  c.fillStyle = '#F5D67B';
  c.font = '700 24px "Cinzel", "Plus Jakarta Sans", serif';
  c.fillText(formatDebutHeadline(), 540, 268, 940);

  c.save();
  c.shadowColor = 'rgba(14, 3, 26, 0.65)';
  c.shadowBlur = 16;
  c.fillStyle = '#FFFFFF';
  c.font = '900 64px "Outfit", sans-serif';
  c.fillText(debutName.toUpperCase(), 540, 338, 940);
  c.restore();

  const cleanFandom = extras.fandomName?.trim();
  const metaSubtitle = [
    extras.songTitle ? `♪ ${extras.songTitle} ♪` : null,
    cleanFandom ? `✦ FANDOM: ${cleanFandom.toUpperCase()}` : null,
  ]
    .filter(Boolean)
    .join('   ·   ');

  if (metaSubtitle) {
    c.fillStyle = '#FFE9A8';
    c.font = '700 24px "Cinzel", "Plus Jakarta Sans", serif';
    c.fillText(metaSubtitle, 540, 382, 940);
  }
  if (tagline) {
    c.fillStyle = '#E9C6FF';
    c.font = '800 22px "Plus Jakarta Sans", sans-serif';
    c.fillText(tagline, 540, metaSubtitle ? 416 : 392, 940);
  }

  // Top 11 Pyramid (1 - 4 - 6)
  const rows = [
    { from: 0, count: 1, y: 508, r: 76 },
    { from: 1, count: 4, y: 722, r: 62 },
    { from: 5, count: 6, y: 912, r: 52 },
  ];

  for (const row of rows) {
    const gap = 960 / Math.max(row.count, 4.1);
    for (let i = 0; i < row.count; i++) {
      const t = trainees[row.from + i];
      if (!t) continue;
      const x = 540 + (i - (row.count - 1) / 2) * gap;
      const img = await load(`/portraits/${t.id}.jpg`);

      c.save();
      c.beginPath();
      c.arc(x, row.y, row.r, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#3a1850';
      c.fill();
      if (img) {
        c.drawImage(img, x - row.r, row.y - row.r, row.r * 2, row.r * 2);
      }
      c.restore();

      const isBias = t.id === biasId;
      const isCenter = row.from + i === 0;
      c.lineWidth = isBias || isCenter ? 7 : 5;
      c.strokeStyle = isBias ? '#FFD54A' : isCenter ? '#F9A8D4' : '#FFFFFF';
      c.beginPath();
      c.arc(x, row.y, row.r, 0, Math.PI * 2);
      c.stroke();

      c.fillStyle = isBias ? '#FFD54A' : '#FFFFFF';
      c.font = '800 24px "Plus Jakarta Sans", sans-serif';
      c.fillText(`#${row.from + i + 1}`, x, row.y + row.r + 32);
      c.font = '700 21px "Plus Jakarta Sans", sans-serif';
      c.fillText(t.name, x, row.y + row.r + 60, gap - 10);
    }
  }

  // Panel bias: potret, peringkat, perjalanan kelas, tantangan
  const bias = trainees.find((t) => t.id === biasId);
  if (bias) {
    const rank = trainees.findIndex((t) => t.id === biasId) + 1;
    const py = 1044;
    const ph = 112;
    c.save();
    drawRoundedRect(c, 64, py, 952, ph, 26);
    const pg = c.createLinearGradient(64, py, 1016, py);
    pg.addColorStop(0, 'rgba(255, 213, 74, 0.20)');
    pg.addColorStop(1, 'rgba(168, 85, 247, 0.16)');
    c.fillStyle = pg;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(255, 213, 74, 0.55)';
    c.stroke();
    c.restore();

    const img = await load(`/portraits/${bias.id}.jpg`);
    const px = 64 + 18 + 42;
    c.save();
    c.beginPath();
    c.arc(px, py + ph / 2, 42, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#3a1850';
    c.fill();
    if (img) c.drawImage(img, px - 42, py + ph / 2 - 42, 84, 84);
    c.restore();
    c.lineWidth = 5;
    c.strokeStyle = '#FFD54A';
    c.beginPath();
    c.arc(px, py + ph / 2, 42, 0, Math.PI * 2);
    c.stroke();

    c.save();
    c.textAlign = 'left';
    const tx = px + 42 + 24;
    c.fillStyle = '#F5D67B';
    c.font = '800 17px "Plus Jakarta Sans", "Noto Sans KR", "Noto Sans JP", sans-serif';
    c.fillText(tr('BIAS PRODUCER', 'PRODUCER BIAS', '프로듀서 최애', 'プロデューサー推し'), tx, py + 30);
    c.fillStyle = '#FFFFFF';
    c.font = '800 34px "Outfit", "Noto Sans KR", "Noto Sans JP", sans-serif';
    c.fillText(bias.name, tx, py + 66, 400);
    c.fillStyle = rank <= 11 ? '#FFD54A' : '#FDA4AF';
    c.font = '800 21px "Plus Jakarta Sans", "Noto Sans KR", "Noto Sans JP", sans-serif';
    c.fillText(
      rank <= 11
        ? tr(`DEBUT · PERINGKAT #${rank}`, `DEBUT · RANK #${rank}`, `데뷔 확정 · ${rank}위`, `デビュー確定 · 第${rank}位`)
        : tr(`PERINGKAT #${rank}`, `RANK #${rank}`, `최종 ${rank}위`, `最終 ${rank}位`),
      tx,
      py + 97,
      400
    );

    // perjalanan kelas
    const jx = 64 + 952 - 28;
    c.textAlign = 'right';
    c.fillStyle = '#C9B7E8';
    c.font = '700 16px "Plus Jakarta Sans", "Noto Sans KR", "Noto Sans JP", sans-serif';
    c.fillText(tr('PERJALANAN KELAS', 'CLASS JOURNEY', '클래스 여정', 'クラスの軌跡'), jx, py + 30);
    c.fillStyle = '#FFFFFF';
    c.font = '700 38px "Cinzel", "Outfit", serif';
    c.fillText(classJourney(bias), jx, py + 70, 320);
    if (extras.challengeLabel) {
      c.fillStyle = extras.challengeSuccess ? '#86EFAC' : '#FCA5A5';
      c.font = '800 17px "Plus Jakarta Sans", "Noto Sans KR", "Noto Sans JP", sans-serif';
      c.fillText(
        `${extras.challengeSuccess ? '✔' : '✖'} ${tr('Tantangan', 'Challenge', '챌린지', 'チャレンジ')} ${extras.challengeLabel}`,
        jx,
        py + 98,
        330
      );
    }
    c.restore();
  }

  // Bottom Invitation + QR Code Card
  const cardX = 64;
  const cardY = 1176;
  const cardW = 952;
  const cardH = 214;

  c.save();
  drawRoundedRect(c, cardX, cardY, cardW, cardH, 28);
  c.fillStyle = 'rgba(18, 5, 30, 0.78)';
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(255, 213, 74, 0.35)';
  c.stroke();
  c.restore();

  // Generate Scannable QR Code
  const qrSize = 168;
  const qrCanvas = document.createElement('canvas');
  try {
    await QRCode.toCanvas(qrCanvas, GAME_PUBLIC_URL, {
      width: qrSize,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#180624', light: '#FFFFFF' },
    });
  } catch {
    // fallback handled cleanly below
  }

  const qrBoxX = cardX + cardW - qrSize - 24;
  const qrBoxY = cardY + (cardH - qrSize) / 2;
  c.save();
  drawRoundedRect(c, qrBoxX - 6, qrBoxY - 6, qrSize + 12, qrSize + 12, 16);
  c.fillStyle = '#FFFFFF';
  c.fill();
  c.drawImage(qrCanvas, qrBoxX, qrBoxY, qrSize, qrSize);
  c.restore();

  // Left-aligned invitation copy + direct link inside CTA box
  c.save();
  c.textAlign = 'left';
  const textX = cardX + 34;
  const maxTextW = qrBoxX - textX - 32;

  c.fillStyle = '#F5D67B';
  c.font = '800 18px "Plus Jakarta Sans", "Noto Sans KR", "Noto Sans JP", sans-serif';
  c.fillText(tr('AYO IKUT BERMAIN', 'JOIN THE STAGE', '지금 바로 플레이', '今すぐステージへ'), textX, cardY + 46);

  c.fillStyle = '#FFFFFF';
  c.font = '700 26px "Plus Jakarta Sans", "Noto Sans KR", "Noto Sans JP", sans-serif';
  const inviteText = getShareInviteText();
  drawWrappedText(c, inviteText, textX, cardY + 84, maxTextW, 35);

  c.fillStyle = '#FFD54A';
  c.font = '800 28px "Outfit", sans-serif';
  c.fillText(GAME_PUBLIC_LABEL, textX, cardY + 182, maxTextW);
  c.restore();

  // Footer credit
  c.textAlign = 'center';
  c.fillStyle = '#DFC8EE';
  c.font = '700 23px "Plus Jakarta Sans", sans-serif';
  c.fillText('Presented by KepsDev ©2027', 540, 1432);

  return canvas;
}

/** Buka menu share HP; kalau tidak didukung, unduh sebagai PNG. */
export async function shareResultCard(
  trainees: Trainee[],
  debutName: string,
  biasId: string | null,
  tagline?: string,
  extras: ShareExtras = {}
) {
  const canvas = await drawResultCard(trainees, debutName, biasId, tagline, extras);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'national-producer-debut.png', { type: 'image/png' });
  const shareText = `${getShareInviteText()} ${GAME_PUBLIC_URL}`;

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `${debutName} — National Producer XI`,
        text: shareText,
      });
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
