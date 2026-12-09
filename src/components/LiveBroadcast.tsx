import React, { useEffect, useState } from 'react';
import { ChatLine, chatLine } from '../game/live';

const CSS = `
@keyframes lb-run{from{transform:translateX(100%)}to{transform:translateX(-100%)}}
@keyframes lb-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes lb-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.lb-ticker{position:fixed;left:0;right:0;bottom:0;z-index:70;height:26px;background:#2a0f47ee;border-top:2px solid #ffd54a;overflow:hidden;pointer-events:none;color:#fff;font-size:12px;font-weight:800;line-height:26px}
.lb-ticker span{display:inline-block;white-space:nowrap;padding-left:100%;animation:lb-run 38s linear infinite}
.lb-ticker b{background:#e0245e;border-radius:4px;padding:1px 6px;margin-right:6px;font-size:10px}
.lb-chat{position:fixed;right:8px;top:54px;width:min(58vw,230px);z-index:26;display:flex;flex-direction:column;gap:3px;pointer-events:none}
.lb-chat div{background:#10031ccc;color:#fff;border-radius:9px;padding:3px 8px;font-size:11px;line-height:1.3;animation:lb-up .35s both}
.lb-compact{width:min(46vw,190px);top:44px}
.lb-compact div{font-size:10px;padding:2px 7px}
.lb-chat b{color:#e9a6ff;margin-right:4px}
.lb-aud{position:fixed;left:0;right:0;bottom:26px;z-index:60;display:flex;justify-content:space-around;align-items:flex-end;height:44px;pointer-events:none}
.lb-aud i{display:block;width:16px;height:26px;border-radius:9px 9px 3px 3px;background:#0a0212;position:relative;animation:lb-bounce 1.1s ease-in-out infinite}
.lb-aud i::before{content:'';position:absolute;left:50%;top:-14px;width:3px;height:16px;background:var(--c);box-shadow:0 0 8px var(--c);transform:translateX(-50%) rotate(var(--r))}
@media (prefers-reduced-motion:reduce){.lb-ticker span,.lb-aud i{animation:none}}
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

/** Siluet penonton dengan lightstick. `excited` mempercepat gerakan. */
export const Audience: React.FC<{ excited?: boolean; count?: number }> = ({ excited, count = 14 }) => (
  <div className="lb-aud" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => (
      <i
        key={i}
        style={{
          ['--c' as string]: COLORS[i % COLORS.length],
          ['--r' as string]: `${((i * 7) % 5) * 6 - 12}deg`,
          animationDuration: excited ? '.5s' : '1.1s',
          animationDelay: `${(i % 5) * 0.13}s`,
        }}
      />
    ))}
  </div>
);

/** Chat live ala stream; tidak menangkap sentuhan. */
export const LiveChat: React.FC<{ names: string[]; every?: number; lines?: number; compact?: boolean }> = ({ names, every = 2200, lines: max = 3, compact }) => {
  const [lines, setLines] = useState<ChatLine[]>([]);
  useEffect(() => {
    const add = () => setLines((l) => [...l.slice(-(max - 1)), chatLine(names)]);
    add();
    const id = setInterval(add, every);
    return () => clearInterval(id);
  }, [names, every, max]);
  return (
    <div className={`lb-chat${compact ? ' lb-compact' : ''}`} aria-hidden="true">
      <style>{CSS}</style>
      {lines.map((l) => (
        <div key={l.id}>
          <b>{l.handle}</b>
          {l.text}
        </div>
      ))}
    </div>
  );
};
