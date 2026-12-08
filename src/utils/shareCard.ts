import { Trainee } from '../types/game';

const load = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

/** Gambar kartu 1080x1350 berisi formasi Top 11. */
export async function drawResultCard(trainees: Trainee[], debutName: string, biasId: string | null): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const c = canvas.getContext('2d')!;
  const bg = c.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#1c0828');
  bg.addColorStop(1, '#6d2f98');
  c.fillStyle = bg;
  c.fillRect(0, 0, 1080, 1350);
  c.textAlign = 'center';

  const logo = await load('/logo-np.png');
  if (logo) {
    const lh = 260;
    const lw = (lh * logo.width) / logo.height;
    c.drawImage(logo, 540 - lw / 2, 28, lw, lh);
  }
  c.fillStyle = '#fff';
  c.font = '900 70px sans-serif';
  c.fillText(debutName, 540, 380, 1000);

  const rows = [
    { from: 0, count: 1, y: 520, r: 100 },
    { from: 1, count: 4, y: 790, r: 90 },
    { from: 5, count: 6, y: 1060, r: 72 },
  ];
  for (const row of rows) {
    const gap = 1040 / Math.max(row.count, 4);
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
      if (img) c.drawImage(img, x - row.r, row.y - row.r, row.r * 2, row.r * 2);
      c.restore();
      c.lineWidth = 8;
      c.strokeStyle = t.id === biasId ? '#ffd54a' : '#fff';
      c.beginPath();
      c.arc(x, row.y, row.r, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = t.id === biasId ? '#ffd54a' : '#fff';
      c.font = '800 28px sans-serif';
      c.fillText(`#${row.from + i + 1}`, x, row.y + row.r + 38);
      c.font = '700 24px sans-serif';
      c.fillText(t.name, x, row.y + row.r + 70, gap - 12);
    }
  }
  c.fillStyle = '#e0cbf0';
  c.font = '700 28px sans-serif';
  c.fillText('Presented by KepsDev ©2027', 540, 1310);
  return canvas;
}

/** Buka menu share HP; kalau tidak didukung, unduh sebagai PNG. */
export async function shareResultCard(trainees: Trainee[], debutName: string, biasId: string | null) {
  const canvas = await drawResultCard(trainees, debutName, biasId);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'national-producer.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: debutName });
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
