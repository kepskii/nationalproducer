import React, { useState } from 'react';
import { Trainee } from '../types/game';
import { GrandStage } from './GrandStage';

/** Karakter chibi bergaya 3D, warnanya mengikuti data peserta. */
export const Chibi: React.FC<{ t: Trainee; size: number }> = ({ t, size }) => {
  const a = t.appearance;
  const id = `ch-${t.id}-${size}`;
  const long = a.hairStyle % 2 === 0;
  return (
    <svg viewBox="0 0 100 140" width={size} height={size * 1.4} aria-label={t.name} role="img">
      <defs>
        <radialGradient id={`${id}l`} cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#fff" stopOpacity=".45" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity=".3" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="134" rx="26" ry="5" fill="#000" opacity=".25" />
      {[
        <path key="h" d={long ? 'M14 48C8 80 14 104 26 108H74C86 104 92 80 86 48Z' : 'M16 48C12 68 20 82 28 82H72C80 82 88 68 84 48Z'} fill={a.hairColor} />,
        <path key="legs" d="M38 108h9v24h-9zM53 108h9v24h-9z" fill={a.skinTone} />,
        <path key="body" d="M36 80h28l10 34H26z" fill={a.outfitAccent} />,
        <path key="arms" d="M36 84l-13 22 7 4 11-18zM64 84l13 22-7 4-11-18z" fill={a.outfitAccent} />,
        <circle key="head" cx="50" cy="50" r="32" fill={a.skinTone} />,
        <path key="bang" d="M17 52C14 20 36 10 52 11C74 12 88 28 83 54C74 46 68 38 64 29C52 42 34 46 17 52Z" fill={a.hairColor} />,
      ]}
      {[38, 62].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="57" rx="5" ry="7" fill={a.eyeColor} />
          <circle cx={cx + 2} cy="54" r="2" fill="#fff" />
          <ellipse cx={cx} cy="68" rx="5" ry="2.5" fill="#f2788f" opacity=".4" />
        </g>
      ))}
      <path d="M45 70q5 5 10 0" fill="none" stroke={a.lipTone} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="50" cy="50" r="33" fill={`url(#${id}l)`} />
      <path d="M36 80h28l10 34H26z" fill={`url(#${id}l)`} />
    </svg>
  );
};

/** Pakai /sprites/{id}.png kalau ada, kalau tidak pakai chibi. */
const Standee: React.FC<{ t: Trainee }> = ({ t }) => {
  const [noSprite, setNoSprite] = useState(false);
  return noSprite ? (
    <Chibi t={t} size={130} />
  ) : (
    <img src={`/sprites/${t.id}.png`} alt={t.name} onError={() => setNoSprite(true)} style={{ height: 250 }} />
  );
};

const CSS = `
.rs{position:relative;width:100%;max-width:720px;margin:0 auto;height:320px;overflow:hidden;border:3px solid #fff;border-radius:16px;background:#8e86a8}
.rs-wall{position:absolute;inset:0 0 48% 0;background:#585377}
.rs-floor{position:absolute;inset:52% 0 0 0;background:repeating-linear-gradient(90deg,#b98e6d 0 38px,#a87f60 38px 40px)}
.rs-board{position:absolute;left:34%;top:20px;width:34%;height:90px;background:#fff;border:4px solid #d9d4e8;display:flex;align-items:flex-end;justify-content:center;gap:10px;padding-bottom:8px}
.rs-board i{width:12px;background:#f0609e}
.rs-table{position:absolute;left:36%;right:6%;bottom:62px;height:46px;border-radius:12px;background:#6d4a38;box-shadow:0 10px 0 #4d3226}
.rs-ribbon{position:absolute;left:0;right:12%;bottom:10px;padding:8px 14px;background:#3a2440;color:#fff;font-weight:900;font-size:15px;clip-path:polygon(0 0,94% 0,100% 50%,94% 100%,0 100%)}
`;

export const RoomScene: React.FC<{ bias: Trainee; mates: Trainee[]; caption: string; stage?: string }> = ({ bias, mates, caption, stage }) => (
  <div className="rs">
    <style>{CSS}</style>
    {stage ? (
      <GrandStage title={stage} />
    ) : (
      <>
        <div className="rs-wall" />
        <div className="rs-floor" />
        <div className="rs-board">
          {[28, 46, 36, 64].map((h) => <i key={h} style={{ height: h }} />)}
        </div>
      </>
    )}
    <div style={{ position: 'absolute', right: '1%', left: '34%', bottom: stage ? 52 : 80, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end' }}>
      {mates.map((m) => <Chibi key={m.id} t={m} size={mates.length > 5 ? 40 : mates.length > 3 ? 46 : 62} />)}
    </div>
    {!stage && <div className="rs-table" />}
    <div className="animate-cozy-float" style={{ position: 'absolute', left: '1%', bottom: 34 }}>
      <Standee key={bias.id} t={bias} />
    </div>
    <div className="rs-ribbon">◆ {caption}</div>
  </div>
);
