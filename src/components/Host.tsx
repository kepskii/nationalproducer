import React, { useEffect, useState } from 'react';

const CSS = `
@keyframes hb{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes hm{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}
@keyframes he{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes ha{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}
.host{animation:hb 2.2s ease-in-out infinite}
.host .eye{animation:he 3.4s infinite;transform-box:fill-box;transform-origin:center}
.host .talk{animation:hm .28s infinite;transform-box:fill-box;transform-origin:center}
.host .arm{animation:ha 1.4s ease-in-out infinite;transform-origin:72px 92px}
`;

type Look = { hair: string; suit: string; prop: 'mic' | 'book' | 'clap' | 'note' };

function lookFor(speaker: string): Look {
  if (/MC|National Producer|ケニ|国民プロデューサー/i.test(speaker)) return { hair: '#2b1d16', suit: '#26345e', prop: 'mic' };
  if (/Narator|Narrator|내레이터|ナレーション|ナレーター/i.test(speaker)) return { hair: '#5a3550', suit: '#7a4fb5', prop: 'book' };
  if (/Sutradara|Produser|Director|Producer|감독|프로듀서|プロデューサー|監督/i.test(speaker)) return { hair: '#1c1c24', suit: '#33333d', prop: 'clap' };
  return { hair: '#6b3f22', suit: '#6e3283', prop: 'note' }; // mentor, pelatih, dan kejadian asrama
}

/** Pembawa acara beranimasi: berkedip, bicara, dan menggerakkan tangan. */
export const Host: React.FC<{ speaker: string; talking: boolean; size?: number }> = ({ speaker, talking, size = 96 }) => {
  const l = lookFor(speaker);
  return (
    <svg className="host" viewBox="0 0 100 120" width={size} height={size * 1.2} role="img" aria-label={speaker}>
      <style>{CSS}</style>
      <path d="M18 120c2-30 14-40 32-40s30 10 32 40z" fill={l.suit} />
      <path d="M42 81l8 14 8-14z" fill="#fff" />
      <circle cx="50" cy="48" r="30" fill="#f4cfb4" />
      <path d="M20 52C14 22 34 12 52 14c20 0 34 14 28 40-6-8-10-14-12-22-12 12-30 18-48 20z" fill={l.hair} />
      <ellipse className="eye" cx="39" cy="52" rx="3.5" ry="5" fill="#241824" />
      <ellipse className="eye" cx="61" cy="52" rx="3.5" ry="5" fill="#241824" />
      <ellipse className={talking ? 'talk' : ''} cx="50" cy="66" rx="6" ry={talking ? 4.5 : 1.6} fill="#613271" />
      <g className="arm">
        <path d="M70 90l14 4-4 14-14-6z" fill={l.suit} />
        {l.prop === 'mic' && <g><rect x="76" y="72" width="6" height="24" fill="#333" /><circle cx="79" cy="70" r="8" fill="#b8bcc8" /></g>}
        {l.prop === 'book' && <rect x="70" y="76" width="22" height="18" rx="2" fill="#fff2c9" stroke="#8a6a2a" strokeWidth="2" />}
        {l.prop === 'clap' && <g><rect x="70" y="78" width="22" height="16" fill="#111" /><path d="M70 78l22-7v6z" fill="#fff" /></g>}
        {l.prop === 'note' && <g><rect x="72" y="74" width="18" height="22" fill="#fff" stroke="#888" /><path d="M76 80h10M76 85h10M76 90h7" stroke="#888" /></g>}
        <circle cx="80" cy="97" r="5" fill="#f4cfb4" />
      </g>
    </svg>
  );
};

/** Teks muncul seperti diketik dengan opsi kecepatan. */
export function useTypewriter(text: string, speed: 1 | 2 = 1): [string, boolean, () => void] {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const step = speed === 2 ? 8 : 2;
    const ms = speed === 2 ? 16 : 30;
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + step)), ms);
    return () => clearInterval(id);
  }, [text, speed]);
  const completeNow = () => setN(text.length);
  return [text.slice(0, n), n < text.length, completeNow];
}
