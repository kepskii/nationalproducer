import React from 'react';

const CSS = `
@keyframes gsb{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(16deg)}}
@keyframes gsf{from{transform:translateY(-10vh) rotate(0)}to{transform:translateY(110vh) rotate(540deg)}}
.gs{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,#2a0b3f,#4e205e 65%,#a42bce)}
.gs-beam{position:absolute;top:-8%;width:90px;height:105%;transform-origin:top center;background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(232, 188, 248,0));clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);animation:gsb 4s ease-in-out infinite}
.gs-bit{position:absolute;top:0;width:7px;height:12px;animation:gsf linear infinite}
`;

/** Panggung debut: layar LED, piramida kursi 1-4-6, lampu sorot, konfeti. */
export const GrandStage: React.FC<{ title: string; confetti?: boolean }> = ({ title, confetti = true }) => (
  <div className="gs" aria-hidden="true">
    <style>{CSS}</style>
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <rect x="40" y="28" width="320" height="52" rx="6" fill="#f2dafb" stroke="#fff" strokeWidth="3" />
      <text x="200" y="62" textAnchor="middle" fontSize="24" fontWeight="900" fill="#57196c">{title}</text>
      <path d="M200 92L372 262H28Z" fill="#b62ae7" fillOpacity=".55" stroke="#fff" strokeWidth="3" />
      {[[1, 128], [4, 176], [6, 224]].map(([count, y]) =>
        Array.from({ length: count }, (_, i) => (
          <g key={`${y}-${i}`} transform={`translate(${200 + (i - (count - 1) / 2) * 42},${y})`}>
            <rect x="-13" y="-16" width="26" height="30" rx="7" fill="#fff" />
            <rect x="-17" y="14" width="34" height="9" rx="3" fill="#ecc8f9" />
          </g>
        ))
      )}
      <path d="M0 262h400v38H0z" fill="#3a0d44" />
      {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={10 + i * 20} cy="270" r="3" fill="#fff" />)}
    </svg>
    {[8, 30, 58, 80].map((left, i) => (
      <div key={left} className="gs-beam" style={{ left: `${left}%`, animationDelay: `-${i * 1.1}s` }} />
    ))}
    {confetti &&
      Array.from({ length: 28 }, (_, i) => (
        <i key={i} className="gs-bit" style={{ left: `${(i * 37) % 100}%`, background: ['#fff', '#ffd54a', '#dc97f4', '#9be7ff'][i % 4], animationDuration: `${3 + (i % 5) * 0.7}s`, animationDelay: `-${i * 0.37}s` }} />
      ))}
  </div>
);
