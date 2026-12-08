import React from 'react';

export const TitleStageBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 bg-[#0c0c0e]" aria-hidden="true" />
);

export const BroadcastStudioBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 bg-[#0c0c0e]" aria-hidden="true" />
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
        <stop offset="0%" stopColor="#FF6BAE" />
        <stop offset="55%" stopColor="#EC4899" />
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
      stroke="#F9A8D4"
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
    <circle cx="188" cy="96" r="8" fill="#FF4D9D" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="110" cy="176" r="7" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
  </svg>
);

export const BroadcastGuideWidget: React.FC<{ quote: string; className?: string }> = ({
  quote,
  className = '',
}) => (
  <div className={`flex flex-col items-center ${className}`}>
    {/* Broadcast Signal Tip Bubble */}
    <div className="relative mb-3 max-w-[230px] rounded-2xl border-2 border-neutral-700 bg-neutral-900 px-4 py-3 text-center shadow-lg">
      <div className="mb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-pink-400">
        Planet Guide
      </div>
      <p className="text-xs font-bold leading-snug text-neutral-100 sm:text-sm">
        {quote}
      </p>
      <div className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-neutral-700 bg-neutral-900" />
    </div>

    <PlanetPyramidCrest className="animate-cozy-float h-40 w-40 drop-shadow-xl" />
  </div>
);
