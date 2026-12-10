import React, { useEffect } from 'react';
import { EpisodePhase } from '../types/game';

export const EPISODE_INFO: Record<EpisodePhase, { n: number; title: string; sub: string }> = {
  AUDITION: { n: 1, title: 'Audisi', sub: 'Mimpi 96 peserta dimulai dari sini.' },
  THEME: { n: 2, title: 'Evaluasi Theme Song', sub: 'Siapa yang berhak jadi Center PICK THE XI?' },
  BATTLE: { n: 3, title: 'Group Battle', sub: '96 peserta, hanya 66 yang bertahan.' },
  POSITION: { n: 4, title: 'Position Evaluation', sub: '33 kursi. Tidak ada yang aman.' },
  CONCEPT: { n: 5, title: 'Concept Evaluation', sub: 'Tersisa 22 finalis. Tim terbaik membawa pulang 130.000 poin.' },
  COMEBACK: { n: 6, title: 'Special Comeback', sub: 'Pintu belum tertutup. Dua orang akan kembali.' },
  FINAL: { n: 7, title: 'Debut Evaluation', sub: '24 finalis. 11 kursi debut.' },
};

const CSS = `
.epc{position:fixed;inset:0;z-index:95;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:24px;background:radial-gradient(circle at 50% 40%,#4a1b69,#0b0214 75%);color:#fff;animation:epc-in .4s both}
@keyframes epc-in{from{opacity:0}to{opacity:1}}
@keyframes epc-pop{0%{opacity:0;transform:scale(.6)}60%{transform:scale(1.08)}100%{opacity:1;transform:none}}
@keyframes epc-line{from{width:0}to{width:180px}}
.epc small{letter-spacing:8px;font-size:13px;color:#ffd54a;animation:epc-pop .7s both}
.epc b{font-size:96px;line-height:1;font-weight:900;background:linear-gradient(#fff6d8,#e2b556);-webkit-background-clip:text;background-clip:text;color:transparent;animation:epc-pop .8s .15s both}
.epc h2{font-family:var(--font-luxe);letter-spacing:.08em;color:#f6e7bd;font-size:24px;font-weight:800;margin:0;animation:epc-pop .8s .4s both}
.epc i{display:block;height:3px;background:#ffd54a;border-radius:3px;animation:epc-line .9s .5s both}
.epc p{font-size:14px;opacity:0;margin:0;max-width:300px;animation:epc-pop .8s .8s both;animation-fill-mode:both}
`;

/** Kartu judul tiap masuk episode baru. Otomatis tertutup, bisa disentuh untuk lewati. */
export const EpisodeCard: React.FC<{ phase: EpisodePhase; onDone: () => void }> = ({ phase, onDone }) => {
  const info = EPISODE_INFO[phase];
  useEffect(() => {
    const id = setTimeout(onDone, 3200);
    return () => clearTimeout(id);
  }, [onDone]);
  if (!info) return null;
  return (
    <div className="epc" role="dialog" aria-label={`Episode ${info.n}`} onClick={onDone}>
      <style>{CSS}</style>
      <small>EPISODE</small>
      <b>{info.n}</b>
      <i />
      <h2>{info.title}</h2>
      <p style={{ animationName: 'epc-pop', opacity: 1 }}>{info.sub}</p>
    </div>
  );
};
