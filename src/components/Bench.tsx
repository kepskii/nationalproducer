import React, { useEffect, useState } from 'react';
import { Trainee } from '../types/game';
import { Chibi } from './RoomScene';

const CSS = `
.bn{position:relative;padding-top:20px;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:1px 2px;width:100%;max-width:420px;margin:0 auto}
.bn>div{position:relative}
@keyframes bn-pop{0%{opacity:0;transform:translate(-50%,8px) scale(.5)}20%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px)}}
.bn-e{position:absolute;left:50%;top:-8px;transform:translateX(-50%);animation:bn-pop 1.8s both;pointer-events:none;line-height:1}
@keyframes bn-nerv{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes bn-jump{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}
.bn-w{animation:bn-nerv .6s ease-in-out infinite}
.bn-j{animation:bn-jump .5s ease-in-out}
.bn-me::after{content:'';position:absolute;left:50%;bottom:-2px;width:70%;height:3px;border-radius:3px;background:#ffd54a;transform:translateX(-50%);box-shadow:0 0 8px #ffd54a}
@media (prefers-reduced-motion:reduce){.bn-w,.bn-j{animation:none}}
`;

const POOL = ['😭', '🤗', '👏', '😱', '💜', '🎉', '🥹', '🔥'];

interface BenchProps {
  /** semua peserta yang tampil di evaluasi ini */
  members: Trainee[];
  /** berubah tiap ada pengumuman baru */
  tick: number;
  open: boolean;
  biasId: string | null;
}

/** Seluruh peserta evaluasi menunggu di panggung dan bereaksi tiap nama diumumkan. */
export const Bench: React.FC<BenchProps> = ({ members, tick, open, biasId }) => {
  const n = members.length;
  const size = n <= 24 ? 30 : n <= 40 ? 25 : n <= 70 ? 20 : 17;
  const [emo, setEmo] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!open || !n) return;
    const next: Record<string, string> = {};
    members.forEach((m, i) => {
      // sekitar sepertiga bereaksi tiap pengumuman; bias selalu bereaksi
      if (m.id === biasId || (i * 7 + tick * 5) % 3 === 0) next[m.id] = POOL[(i * 3 + tick) % POOL.length];
    });
    setEmo(next);
    const id = setTimeout(() => setEmo({}), 1900);
    return () => clearTimeout(id);
  }, [open, tick, members, biasId, n]);
  return (
    <div className="bn" aria-hidden="true">
      <style>{CSS}</style>
      {members.map((m, i) => (
        <div
          key={m.id}
          className={`${emo[m.id] ? 'bn-j' : open ? '' : 'bn-w'} ${m.id === biasId ? 'bn-me' : ''}`}
          style={{ animationDelay: `${(i % 5) * 0.1}s` }}
        >
          {emo[m.id] && (
            <span className="bn-e" style={{ fontSize: Math.max(12, size * 0.62) }}>
              {emo[m.id]}
            </span>
          )}
          <Chibi t={m} size={size} />
        </div>
      ))}
    </div>
  );
};
