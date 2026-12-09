import React, { useEffect, useState } from 'react';
import { Trainee } from '../types/game';
import { Chibi } from './RoomScene';

const CSS = `
.bn{position:relative;display:flex;justify-content:center;align-items:flex-end;gap:2px;max-width:100%;overflow:hidden}
.bn>div{position:relative}
@keyframes bn-pop{0%{opacity:0;transform:translateY(8px) scale(.5)}20%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
.bn-e{position:absolute;left:50%;top:-12px;font-size:18px;transform:translateX(-50%);animation:bn-pop 1.8s both;pointer-events:none}
@keyframes bn-nerv{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.bn-w{animation:bn-nerv .6s ease-in-out infinite}
`;

interface BenchProps {
  members: Trainee[];
  /** berubah tiap ada pengumuman baru */
  tick: number;
  open: boolean;
  biasId: string | null;
}

/** Peserta yang menunggu di bangku. Bereaksi tiap nama diumumkan. */
export const Bench: React.FC<BenchProps> = ({ members, tick, open, biasId }) => {
  const [emo, setEmo] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!open || !members.length) return;
    const pool = ['😭', '🤗', '👏', '😱', '💜', '🎉'];
    const next: Record<string, string> = {};
    members.forEach((m, i) => {
      if (m.id === biasId || (i + tick) % 3 === 0) next[m.id] = pool[(i * 3 + tick) % pool.length];
    });
    setEmo(next);
    const id = setTimeout(() => setEmo({}), 1900);
    return () => clearTimeout(id);
  }, [open, tick, members, biasId]);
  return (
    <div className="bn" aria-hidden="true">
      <style>{CSS}</style>
      {members.map((m) => (
        <div key={m.id} className={open ? '' : 'bn-w'} style={{ animationDelay: `${(m.id.charCodeAt(1) % 5) * 0.1}s` }}>
          {emo[m.id] && <span className="bn-e">{emo[m.id]}</span>}
          <Chibi t={m} size={30} />
        </div>
      ))}
    </div>
  );
};
