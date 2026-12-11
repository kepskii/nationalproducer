import React from 'react';
import { tr } from '../i18n';

export const TitleStageBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 1440 810"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none fixed inset-0 h-full w-full select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gpSky" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#140826" />
        <stop offset="48%" stopColor="#261047" />
        <stop offset="100%" stopColor="#3B1053" />
      </linearGradient>
      <radialGradient id="stageSpotlight" cx="68%" cy="46%" r="55%">
        <stop offset="0%" stopColor="#a217d3" stopOpacity="0.42" />
        <stop offset="50%" stopColor="#9333EA" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#140826" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pyramidBeam" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#b21fe6" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#A855F7" stopOpacity="0.18" />
      </linearGradient>
      <linearGradient id="stageFloor" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#2B124C" />
        <stop offset="100%" stopColor="#120624" />
      </linearGradient>
    </defs>

    {/* Deep Girls Planet Cosmic Arena */}
    <rect width="1440" height="810" fill="url(#gpSky)" />
    <rect width="1440" height="810" fill="url(#stageSpotlight)" />

    {/* Diagonal Produce Spotlights */}
    <polygon points="360,0 520,0 1050,600 760,600" fill="#aa2bd7" opacity="0.08" />
    <polygon points="940,0 1100,0 740,600 460,600" fill="#38BDF8" opacity="0.08" />
    <polygon points="1180,0 1320,0 1120,620 920,620" fill="#C084FC" opacity="0.09" />

    {/* Iconic Background Produce Pyramid Structure on Stage Right */}
    <polygon
      points="980,95 1320,585 640,585"
      fill="url(#pyramidBeam)"
      stroke="#e0b0f1"
      strokeWidth="3"
      opacity="0.7"
    />
    <polygon
      points="980,155 1255,560 705,560"
      fill="none"
      stroke="#E9D5FF"
      strokeWidth="1.5"
      opacity="0.45"
    />
    <line x1="795" y1="360" x2="1165" y2="360" stroke="#e0b0f1" strokeWidth="1.5" opacity="0.4" />
    <line x1="720" y1="470" x2="1240" y2="470" stroke="#e0b0f1" strokeWidth="1.5" opacity="0.4" />

    {/* Cosmic Orbit Rings (Girls Planet 999 Signature) */}
    <ellipse
      cx="980"
      cy="340"
      rx="310"
      ry="96"
      transform="rotate(-14 980 340)"
      fill="none"
      stroke="#aa2bd7"
      strokeWidth="2"
      opacity="0.35"
    />
    <ellipse
      cx="980"
      cy="340"
      rx="255"
      ry="76"
      transform="rotate(10 980 340)"
      fill="none"
      stroke="#38BDF8"
      strokeWidth="1.5"
      opacity="0.28"
    />

    {/* Crisp Starlight Sparkles */}
    {[
      [180, 120, 3],
      [320, 240, 2.5],
      [540, 110, 3.5],
      [680, 210, 2],
      [1260, 140, 3.5],
      [1350, 290, 2.5],
      [420, 410, 2],
      [760, 140, 3],
    ].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill="#fcf6fe" opacity="0.7" />
    ))}

    {/* Glossy Broadcast Stage Floor */}
    <rect y="585" width="1440" height="225" fill="url(#stageFloor)" />
    <line x1="0" y1="585" x2="1440" y2="585" stroke="#aa2bd7" strokeWidth="3" opacity="0.85" />
    <ellipse cx="980" cy="595" rx="340" ry="26" fill="#a518d7" opacity="0.18" />
  </svg>
);

export const BroadcastStudioBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 1440 810"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none fixed inset-0 h-full w-full select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="prismStudio" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fcf6fe" />
        <stop offset="50%" stopColor="#f6e9fa" />
        <stop offset="100%" stopColor="#EDE9FE" />
      </linearGradient>
    </defs>
    <rect width="1440" height="810" fill="url(#prismStudio)" />
    {/* Faceted Prism Glass Ribbons */}
    <polygon points="0,0 540,0 260,810 0,810" fill="#edd3f7" opacity="0.32" />
    <polygon points="1040,0 1440,0 1440,810 820,810" fill="#DDD6FE" opacity="0.36" />
    <polygon points="620,0 920,0 710,410" fill="#FFFFFF" opacity="0.55" />
    {/* Subtle Geometric Produce Triangles */}
    <polygon
      points="1260,120 1380,320 1140,320"
      fill="none"
      stroke="#9127b7"
      strokeWidth="3"
      opacity="0.22"
    />
    <polygon
      points="180,520 310,740 50,740"
      fill="none"
      stroke="#9333EA"
      strokeWidth="3"
      opacity="0.18"
    />
  </svg>
);

export const PlanetPyramidCrest: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 220 220"
    className={`select-none ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="crestPyr" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#b21fe6" />
        <stop offset="55%" stopColor="#9127b7" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
    {/* Orbiting Planet Rings (K / J / G) */}
    <ellipse
      cx="110"
      cy="118"
      rx="90"
      ry="32"
      transform="rotate(-18 110 118)"
      fill="none"
      stroke="#e0b0f1"
      strokeWidth="3"
    />
    <ellipse
      cx="110"
      cy="118"
      rx="78"
      ry="26"
      transform="rotate(14 110 118)"
      fill="none"
      stroke="#38BDF8"
      strokeWidth="2.5"
      opacity="0.85"
    />
    {/* Central Glowing Pyramid */}
    <polygon
      points="110,24 176,158 44,158"
      fill="url(#crestPyr)"
      stroke="#FFFFFF"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <polygon points="110,46 154,144 66,144" fill="none" stroke="#FDE68A" strokeWidth="2" opacity="0.8" />
    {/* Crown XI Emblem inside Pyramid */}
    <path
      d="M93,86 L100,72 L110,82 L120,72 L127,86 Z"
      fill="#FDE047"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <text
      x="110"
      y="128"
      textAnchor="middle"
      fontSize="32"
      fontWeight="900"
      fill="#FFFFFF"
      fontFamily="Outfit, sans-serif"
    >
      XI
    </text>
    {/* K-J-G Starlight Orbs */}
    <circle cx="32" cy="140" r="8" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="188" cy="96" r="8" fill="#a518d7" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="110" cy="176" r="7" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
  </svg>
);

export const BroadcastGuideWidget: React.FC<{ quote: string; className?: string }> = ({
  quote,
  className = '',
}) => (
  <div className={`flex flex-col items-center ${className}`}>
    {/* Broadcast Signal Tip Bubble */}
    <div className="relative mb-3 max-w-[230px] rounded-2xl border-2 border-pink-300 bg-white px-4 py-3 text-center shadow-lg">
      <div className="mb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-pink-600">
        {tr('Planet Guide', 'Planet Guide', '플래닛 가이드')}
      </div>
      <p className="text-xs font-bold leading-snug text-[#24103A] sm:text-sm">
        {quote}
      </p>
      <div className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-pink-300 bg-white" />
    </div>

    <PlanetPyramidCrest className="animate-cozy-float h-40 w-40 drop-shadow-xl" />
  </div>
);
