import React, { useEffect, useState } from 'react';
import { buildSpeech } from '../game/drama';
import { Trainee } from '../types/game';
import { GrandStage } from './GrandStage';
import { playMusic, stopMusic } from '../utils/bgm';

interface DebutRevealProps {
  trainees: Trainee[]; // urut peringkat final
  biasId: string | null;
  debutName: string;
  onDone: () => void;
}

const PINK = '#6b2a8a';
const CSS = `
.dr{position:fixed;inset:0;z-index:60;display:grid;grid-template-columns:minmax(110px,26%) 1fr;background:#f8effc;color:#281031;overflow:hidden}
.dr-list{background:${PINK};padding:8px 6px;display:flex;flex-direction:column;gap:4px;overflow:auto}
.dr-row{display:flex;background:#fff;font-size:12px;font-weight:800;min-height:24px;clip-path:polygon(0 0,92% 0,100% 50%,92% 100%,0 100%)}
.dr-row b{background:#4a154f;color:#fff;width:30px;display:flex;align-items:center;justify-content:center;flex:none}
.dr-row span{padding:0 8px;align-self:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-main{display:flex;flex-direction:column;min-width:0;overflow:auto}
.dr-photo{flex:1;min-height:260px;position:relative}
.dr-photo img{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(78%,360px);aspect-ratio:1;object-fit:cover;border:4px solid #fff;border-bottom:0;border-radius:999px 999px 0 0;box-shadow:0 0 30px #fff8}
.dr-speech{background:#fff;border-top:3px solid ${PINK};padding:10px 12px;font-size:14px;line-height:1.5;font-weight:600}
.dr-foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:8px 12px;border-top:2px solid #e6c8f1}
.dr-name{font-size:24px;font-weight:900;color:#6b2882}
.dr-btn{background:${PINK};color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:800}
`;

/** Pengumuman debut ala siaran: #11 sampai #1, tiap peserta menyampaikan speech. */
export const DebutReveal: React.FC<DebutRevealProps> = ({ trainees, biasId, debutName, onDone }) => {
  const total = Math.min(11, trainees.length);
  const [rank, setRank] = useState(total);
  const [open, setOpen] = useState(false);
  const [season] = useState(() => Math.floor(Math.random() * 154));
  const t = trainees[rank - 1];
  const history = t.history ?? [rank];
  const x = (i: number) => 20 + i * (history.length > 1 ? 260 / (history.length - 1) : 0);
  const y = (r: number) => 18 + ((r - 1) / Math.max(1, ...history.map((h) => h - 1))) * 38;

  useEffect(() => {
    playMusic(open ? 'glory' : 'tense');
    return stopMusic;
  }, [open]);

  const next = () => {
    if (!open) return setOpen(true);
    if (rank === 1) return onDone();
    setRank(rank - 1);
    setOpen(false);
  };

  return (
    <div className="dr" role="dialog" aria-modal="true" aria-label="Pengumuman debut">
      <style>{CSS}</style>
      <div className="dr-list">
        <div style={{ color: '#fff', fontWeight: 900, fontSize: 12, textAlign: 'center' }}>{debutName}</div>
        {trainees.slice(0, total).map((m, i) => (
          <div className="dr-row" key={m.id}>
            <b>{i + 1}</b>
            <span>{i + 1 > rank || (i + 1 === rank && open) ? m.name : '???'}</span>
          </div>
        ))}
        <button type="button" className="dr-btn" style={{ background: '#5d2770', fontSize: 11 }} onClick={onDone}>
          Lewati
        </button>
      </div>

      <div className="dr-main">
        <div className="dr-photo">
          <GrandStage title={debutName} confetti={open} />
          <img
            key={t.id}
            src={`/portraits/${t.id}.jpg`}
            alt=""
            style={{ filter: open ? 'none' : 'brightness(0) opacity(.35)' }}
          />
        </div>
        {open && <div className="dr-speech">“{buildSpeech(t, rank, t.id === biasId, season)}”</div>}
        {open && (
          <svg viewBox="0 0 300 72" style={{ width: '100%', maxHeight: 90, flex: 'none', background: '#fff' }}>
            <polyline fill="none" stroke={PINK} strokeWidth="2" points={history.map((r, i) => `${x(i)},${y(r)}`).join(' ')} />
            {history.map((r, i) => (
              <g key={i} fontSize="9" fontWeight="700" textAnchor="middle" fill="#5d2770">
                <circle cx={x(i)} cy={y(r)} r="3" fill={PINK} />
                <text x={x(i)} y={y(r) - 6}>#{r}</text>
                <text x={x(i)} y="69">Ep {i === 4 ? 6 : i + 1}</text>
              </g>
            ))}
          </svg>
        )}
        <div className="dr-foot">
          <div>
            <div style={{ fontSize: 12, fontWeight: 800 }}>Peringkat {rank}{open && ` · ${t.country}`}</div>
            <div className="dr-name">{open ? t.name : '? ? ?'}</div>
          </div>
          <button type="button" className="dr-btn" onClick={next}>
            {!open ? 'Umumkan' : rank === 1 ? 'Lihat formasi debut' : 'Berikutnya'}
          </button>
        </div>
      </div>
    </div>
  );
};
