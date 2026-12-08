import React, { useEffect } from 'react';
import { Trainee } from '../types/game';
import { playMusic, stopMusic } from '../utils/bgm';

export function endingFor(rank: number) {
  if (rank === 1)
    return {
      tag: 'TRUE ENDING',
      title: 'Sang Center',
      text: (n: string, g: string) =>
        `Lampu paling terang malam ini milik ${n}. Sebelum lagu debut ${g} diputar, dia mencarimu di antara penonton: "Producer, kita berhasil sampai paling atas."`,
    };
  if (rank <= 5)
    return {
      tag: 'GOOD ENDING',
      title: 'Garis Depan',
      text: (n: string, g: string) =>
        `${n} debut bersama ${g} di barisan depan. "Peringkat ${rank}! Tahun depan aku kejar posisi Center, kamu masih dukung, kan?"`,
    };
  if (rank <= 11)
    return {
      tag: 'DEBUT ENDING',
      title: 'Kursi Terakhir Pun Berharga',
      text: (n: string, g: string) =>
        `Nama ${n} masuk ${g}, nyaris saja terlewat. Di belakang panggung dia menangis lega: "Satu suaramu mungkin yang menentukan."`,
    };
  return {
    tag: 'BITTERSWEET ENDING',
    title: 'Belum Saatnya',
    text: (n: string, g: string) =>
      `${n} tidak masuk ${g}. Dia tetap membungkuk paling lama. Seminggu kemudian sebuah pesan datang: "Aku mulai latihan lagi. Tunggu aku, ya."`,
  };
}

const CSS = `
.be{position:fixed;inset:0;z-index:54;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center;color:#fff;background:radial-gradient(circle at 50% 25%,#7b3a99,#1c0828 70%)}
.be img{width:180px;height:180px;border-radius:50%;object-fit:cover;object-position:top;border:5px solid #fff;animation:be-in 1.2s both}
.be p{max-width:420px;line-height:1.6;margin:0;animation:be-in 1.2s .5s both}
.be button{background:#fff;color:#471c62;border:0;border-radius:12px;padding:12px 28px;font-weight:900}
@keyframes be-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
`;

/** Epilog yang berbeda tergantung peringkat akhir bias. */
export const BiasEnding: React.FC<{ bias: Trainee; rank: number; debutName: string; extra?: string[]; onDone: () => void }> = ({ bias, rank, debutName, extra = [], onDone }) => {
  const end = endingFor(rank);
  useEffect(() => {
    playMusic(rank <= 5 ? 'glory' : 'sad');
    return stopMusic;
  }, []);
  return (
    <div className="be" role="dialog" aria-modal="true" aria-label="Epilog bias">
      <style>{CSS}</style>
      <div style={{ fontSize: 12, letterSpacing: 3, color: '#ffd54a', fontWeight: 900 }}>{end.tag}</div>
      <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0, filter: 'none' }}>{end.title}</h2>
      <img src={`/portraits/${bias.id}.jpg`} alt="" style={rank > 11 ? { filter: 'grayscale(.6)' } : undefined} />
      <b>{bias.name} · Peringkat #{rank}</b>
      <p>{end.text(bias.name, debutName)}</p>
      {extra.map((line) => (
        <p key={line} style={{ opacity: 0.8, fontSize: 14 }}>{line}</p>
      ))}
      <button type="button" onClick={onDone}>Lihat Formasi Debut</button>
    </div>
  );
};
