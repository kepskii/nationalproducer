import React, { useEffect, useState } from 'react';

const CSS = `
.ts{position:fixed;inset:0;z-index:90;background:#07010d;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px;animation:ts-in .5s both}
@keyframes ts-in{from{opacity:0}to{opacity:1}}
@keyframes ts-line{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.ts small{letter-spacing:6px;font-size:12px;color:#ffd54a}
.ts h2{font-size:30px;font-weight:900;margin:0}
.ts p{font-size:15px;opacity:0;animation:ts-line .7s both;margin:0;max-width:340px}
`;

export const TEASERS: Record<number, { title: string; lines: string[] }> = {
  3: { title: 'Episode 4', lines: ['Mentor baru turun tangan.', 'Kelas akan diacak ulang. Siapa yang jatuh?', 'Satu kategori akan dapat 100.000 vote.'] },
  4: { title: 'Episode 5', lines: ['33 peserta tersisa.', 'Konsep baru, tim baru, dan satu tim akan mengantongi 130.000 vote.', 'Tidak ada yang aman.'] },
  5: { title: 'Episode 6', lines: ['22 finalis sudah ditetapkan.', 'Tapi pintu belum sepenuhnya tertutup.', 'Dua orang akan kembali.'] },
};

/** Cuplikan "minggu depan" sebelum masuk episode berikutnya. */
export const Teaser: React.FC<{ episode: number; onDone: () => void }> = ({ episode, onDone }) => {
  const t = TEASERS[episode];
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!t) return onDone();
    const id = setTimeout(() => setReady(true), 2600);
    return () => clearTimeout(id);
  }, [t, onDone]);
  if (!t) return null;
  return (
    <div className="ts" role="dialog" aria-modal="true" aria-label="Cuplikan episode berikutnya">
      <style>{CSS}</style>
      <small>MINGGU DEPAN DI NATIONAL PRODUCER</small>
      <h2>{t.title}</h2>
      {t.lines.map((l, i) => (
        <p key={l} style={{ animationDelay: `${0.5 + i * 0.7}s` }}>{l}</p>
      ))}
      <button type="button" className="game-btn-pink" style={{ marginTop: 14, padding: '10px 26px', borderRadius: 14, fontWeight: 900, opacity: ready ? 1 : 0.3 }} disabled={!ready} onClick={onDone}>
        Lanjut
      </button>
    </div>
  );
};
