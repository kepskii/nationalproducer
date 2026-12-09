import React from 'react';
import { Album, Rarity } from '../game/photocards';
import { Trainee } from '../types/game';

const CSS = `
.pa{position:fixed;inset:0;z-index:80;overflow:auto;background:#12041f;color:#fff;padding:16px 12px 28px}
.pa h1{font-size:24px;font-weight:900;margin:0;text-align:center}
.pa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:9px;max-width:720px;margin:12px auto}
.pa-c{border-radius:10px;padding:5px;text-align:center;font-size:10px;font-weight:800;background:#ffffff14;border:2px solid #ffffff22;position:relative;overflow:hidden}
.pa-c img{width:100%;aspect-ratio:3/4;object-fit:cover;object-position:top;border-radius:6px;display:block}
.pa-lock img{filter:brightness(0) opacity(.3)}
.pa-r{position:absolute;top:7px;left:7px;background:#000a;border-radius:6px;padding:0 5px;font-size:10px}
.pa-UR{border-color:#ffd54a;background:linear-gradient(135deg,#ffd54a33,#e9a6ff33,#7fe3ff33)}
.pa-SSR{border-color:#e9a6ff}
.pa-SR{border-color:#7fe3ff}
.pa-R{border-color:#9dffb0}
.pa-UR::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,#fff6 50%,transparent 60%);background-size:250% 100%;animation:pa-shine 2.6s linear infinite}
@keyframes pa-shine{from{background-position:150% 0}to{background-position:-100% 0}}
.pa-x{display:block;margin:0 auto;border:0;border-radius:12px;background:#fff;color:#471c62;font-weight:900;padding:10px 26px}
`;
const LABEL: Record<Rarity, string> = { N: 'N', R: 'R', SR: 'SR', SSR: 'SSR', UR: 'UR ★' };

export const PhotocardAlbum: React.FC<{ album: Album; trainees: Trainee[]; onClose: () => void }> = ({ album, trainees, onClose }) => {
  const count = Object.keys(album).length;
  return (
    <div className="pa" role="dialog" aria-modal="true" aria-label="Koleksi photocard">
      <style>{CSS}</style>
      <h1>Koleksi Photocard</h1>
      <p style={{ textAlign: 'center', fontSize: 13, margin: '4px 0 0' }}>
        {count}/{trainees.length} terbuka · masuk Top 11 untuk membuka kartu. Kartu langka: juara 1 debut dan Kelas F yang menembus Top 11.
      </p>
      <div className="pa-grid">
        {trainees.map((t) => {
          const c = album[t.id];
          return (
            <div key={t.id} className={`pa-c ${c ? `pa-${c.rarity}` : 'pa-lock'}`}>
              {c && <span className="pa-r">{LABEL[c.rarity]}</span>}
              <img src={`/portraits/${t.id}.jpg`} alt="" loading="lazy" />
              {c ? t.name : '???'}
              {c && <div style={{ opacity: 0.8 }}>best #{c.bestRank}{c.debut ? ' · debut' : ''}</div>}
            </div>
          );
        })}
      </div>
      <button type="button" className="pa-x" onClick={onClose}>Tutup</button>
    </div>
  );
};
