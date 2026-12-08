import React, { useEffect } from 'react';
import { Trainee } from '../types/game';
import { playMusic, stopMusic } from '../utils/bgm';

const WORDS = [
  'Panggung ini selesai, mimpimu belum.',
  'Peringkat hanya mencatat malam ini, bukan seberapa jauh kamu bisa pergi.',
  'Kamu pulang membawa suara yang lebih berani.',
  'Air matamu bukti kamu sudah memberi semuanya.',
  'Sampai jumpa di panggung berikutnya.',
  'Ada orang yang mulai bermimpi karena melihatmu.',
  'Istirahat dulu, jangan berhenti.',
  'Bakatmu tidak ikut tereliminasi.',
  'Terima kasih sudah membuat musim ini berwarna.',
  'Mentor akan ingat kerja kerasmu.',
  'Jalanmu berbeda, bukan berakhir.',
];

const CSS = `
.fw{position:fixed;inset:0;z-index:55;overflow:auto;background:#1c0828;color:#fff;padding:20px 12px;text-align:center}
.fw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-width:760px;margin:14px auto}
.fw-card{background:#ffffff12;border:1px solid #ffffff2e;border-radius:14px;padding:10px;animation:fw-in .7s both}
.fw-card img{width:72px;height:72px;border-radius:50%;object-fit:cover;object-position:top;filter:grayscale(.7)}
.fw button{background:#8a4bb8;color:#fff;border:0;border-radius:12px;padding:12px 28px;font-weight:900}
@keyframes fw-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
`;

/** Layar perpisahan untuk peserta yang gugur. */
export const Farewell: React.FC<{ members: Trainee[]; biasId: string | null; onDone: () => void }> = ({ members, biasId, onDone }) => {
  useEffect(() => {
    playMusic('sad');
    return stopMusic;
  }, []);
  const list = [...members].sort((a, b) => Number(b.id === biasId) - Number(a.id === biasId));
  return (
    <div className="fw" role="dialog" aria-modal="true" aria-label="Perpisahan">
      <style>{CSS}</style>
      <h2 style={{ fontSize: 28, fontWeight: 900, margin: 0 }}>Sampai Jumpa</h2>
      <p style={{ opacity: 0.8, fontSize: 14 }}>{list.length} peserta mengakhiri perjalanannya di sini.</p>
      <div className="fw-grid">
        {list.map((t, i) => (
          <div className="fw-card" key={t.id} style={{ animationDelay: `${Math.min(i, 12) * 0.18}s` }}>
            <img src={`/portraits/${t.id}.jpg`} alt="" />
            <div style={{ fontWeight: 900, fontSize: 14 }}>{t.name}</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>“{WORDS[i % WORDS.length]}”</div>
          </div>
        ))}
      </div>
      <button type="button" onClick={onDone}>Lanjut</button>
    </div>
  );
};
