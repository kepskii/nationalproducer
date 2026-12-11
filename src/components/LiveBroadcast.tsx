import React, { useEffect, useState } from 'react';
import { ChatLine, chatLine } from '../game/live';
import { useLanguage } from '../i18n';

const CSS = `
@keyframes lb-run{from{transform:translateX(100%)}to{transform:translateX(-100%)}}
@keyframes lb-up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes lb-float{0%{opacity:0;transform:translateY(20px) scale(0.8)}50%{opacity:1;transform:translateY(-20px) scale(1.1)}100%{opacity:0;transform:translateY(-60px) scale(0.9)}}
@keyframes lb-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}

.lb-ticker{position:fixed;left:0;right:0;bottom:0;z-index:70;height:26px;background:#2a0f47ee;border-top:2px solid #ffd54a;overflow:hidden;pointer-events:none;color:#fff;font-size:12px;font-weight:800;line-height:26px}
.lb-ticker span{display:inline-block;white-space:nowrap;padding-left:100%;animation:lb-run 38s linear infinite}
.lb-ticker b{background:#e0245e;border-radius:4px;padding:1px 6px;margin-right:6px;font-size:10px}

.lb-chat{position:fixed;left:12px;bottom:76px;width:min(44vw,220px);z-index:62;display:flex;flex-direction:column;gap:3px;pointer-events:none;max-height:140px;overflow:hidden}
.lb-chat div{background:rgba(16,3,28,0.85);color:#fff;border-radius:10px;padding:3px 8px;font-size:10px;line-height:1.3;animation:lb-up .3s both;border:1px solid rgba(255,255,255,0.12);backdrop-filter:blur(4px)}
.lb-compact{width:min(40vw,180px);bottom:76px}
.lb-compact div{font-size:9.5px;padding:2px 7px}
.lb-chat b{color:#f9a8d4;margin-right:4px}

.lb-spam{position:fixed;right:12px;bottom:76px;width:44px;z-index:62;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}
.lb-spam-item{font-size:20px;animation:lb-float 1.8s ease-out infinite;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))}

.lb-aud{position:fixed;left:0;right:0;bottom:26px;z-index:60;display:flex;justify-content:space-around;align-items:flex-end;height:44px;pointer-events:none}
.lb-aud i{display:block;width:16px;height:26px;border-radius:9px 9px 3px 3px;background:#0a0212;position:relative;animation:lb-bounce 1.1s ease-in-out infinite}
.lb-aud i::before{content:'';position:absolute;left:50%;top:-14px;width:3px;height:16px;background:var(--c);box-shadow:0 0 8px var(--c);transform:translateX(-50%) rotate(var(--r))}
@media (prefers-reduced-motion:reduce){.lb-ticker span,.lb-aud i,.lb-spam-item{animation:none}}
`;

export const LiveTicker: React.FC<{ items: string[] }> = ({ items }) => (
  <div className="lb-ticker" aria-hidden="true">
    <style>{CSS}</style>
    <span>
      <b>LIVE</b>
      {items.join('   •   ')}
    </span>
  </div>
);

const COLORS = ['#ffd54a', '#e9a6ff', '#7fe3ff', '#ff8fb8', '#9dffb0'];
const EMOJIS = ['❤️', '🔥', '👏', '✨', '🎉', '🌟', '💖'];

/** Siluet penonton / trainee bereaksi di studio dengan jumlah sesuai episode. */
export const Audience: React.FC<{ excited?: boolean; count?: number }> = ({ excited, count = 33 }) => (
  <div className="lb-aud" aria-hidden="true">
    <style>{CSS}</style>
    {Array.from({ length: Math.min(42, count) }, (_, i) => (
      <i
        key={i}
        style={{
          ['--c' as string]: COLORS[i % COLORS.length],
          ['--r' as string]: `${((i * 7) % 5) * 6 - 12}deg`,
          animationDuration: excited ? '.45s' : '1.1s',
          animationDelay: `${(i % 5) * 0.11}s`,
        }}
      />
    ))}
  </div>
);

/** Chat live di bagian bawah layar + spam reaction di sisi kanan. */
export const LiveChat: React.FC<{ names: string[]; every?: number; lines?: number; compact?: boolean }> = ({ names, every = 2000, lines: max = 3, compact }) => {
  const { lang } = useLanguage();
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [spams, setSpams] = useState<string[]>(['❤️', '🔥', '👏']);

  useEffect(() => {
    const add = () => {
      setLines((l) => [...l.slice(-(max - 1)), chatLine(names)]);
      const randomEmoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
      setSpams((s) => [...s.slice(-3), randomEmoji]);
    };
    add();
    const id = setInterval(add, every);
    return () => clearInterval(id);
  }, [names, every, max, lang]);

  return (
    <>
      <div className={`lb-chat${compact ? ' lb-compact' : ''}`} aria-hidden="true">
        <style>{CSS}</style>
        {lines.map((l) => (
          <div key={l.id}>
            <b>{l.handle}</b>
            {l.text}
          </div>
        ))}
      </div>
      <div className="lb-spam" aria-hidden="true">
        {spams.map((em, idx) => (
          <span key={idx} className="lb-spam-item" style={{ animationDelay: `${idx * 0.35}s` }}>
            {em}
          </span>
        ))}
      </div>
    </>
  );
};
