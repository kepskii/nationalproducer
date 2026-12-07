import React, { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';
import { Trainee } from '../types/game';

interface CharacterPortraitProps {
  trainee: Trainee;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showCrown?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-8 h-8',
  sm: 'w-11 h-11',
  md: 'w-14 h-14',
  lg: 'w-20 h-20 sm:w-24 sm:h-24',
  xl: 'w-28 h-28 sm:w-32 sm:h-32',
};

const BG_GRADIENT: Record<string, [string, string]> = {
  K: ['#1E2A4A', '#0E1528'],
  J: ['#431935', '#1B0B17'],
  G: ['#133A38', '#091B1B'],
};

const CROWN_BADGE_MAP = {
  xs: 'h-3.5 w-3.5 -top-1 -right-1',
  sm: 'h-4 w-4 -top-1 -right-1',
  md: 'h-5 w-5 -top-1 -right-0.5',
  lg: 'h-6 w-6 -top-1 right-0',
  xl: 'h-7 w-7 -top-1 right-0.5',
};

export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({
  trainee,
  size = 'md',
  showCrown = false,
  className = '',
}) => {
  const { appearance, cat, name, arch, id } = trainee;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [id]);

  const [bgTop, bgBot] = BG_GRADIENT[cat] ?? BG_GRADIENT.K;
  const gradId = `bg-${id}-${size}`;
  const hairStyle = appearance.hairStyle;
  const isCool = arch === 'Ice Princess' || arch === 'Perfectionist';
  const isBright = arch === 'Sunshine' || arch === 'Quirky';

  const photoUrl = `/portraits/${id}.jpg`;

  return (
    <div
      className={`relative shrink-0 select-none ${SIZE_MAP[size]} ${className}`}
    >
      <div
        className={`h-full w-full overflow-hidden rounded-full bg-[#150F22] shadow-inner ${
          showCrown
            ? 'border-2 border-[#E5C158] ring-2 ring-[#E5C158]/25'
            : 'border border-white/15'
        }`}
      >
        {!imgFailed ? (
          <img
            src={photoUrl}
            alt={name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="block h-full w-full object-cover object-top"
          />
        ) : (
          <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={bgTop} />
                <stop offset="100%" stopColor={bgBot} />
              </linearGradient>
            </defs>
            <rect width="100" height="100" fill={`url(#${gradId})`} />
            <circle cx="50" cy="40" r="36" fill={appearance.outfitAccent} opacity="0.14" />
            {hairStyle === 0 && (
              <path d="M22,42 C18,68 20,92 26,100 L74,100 C80,92 82,68 78,42 C74,20 26,20 22,42 Z" fill={appearance.hairColor} />
            )}
            {hairStyle === 1 && (
              <path d="M25,44 C22,64 25,78 30,82 L70,82 C75,78 78,64 75,44 Z" fill={appearance.hairColor} />
            )}
            {hairStyle === 2 && (
              <>
                <path d="M20,46 C10,60 12,84 22,94 C28,82 28,64 28,48 Z" fill={appearance.hairColor} />
                <path d="M80,46 C90,60 88,84 78,94 C72,82 72,64 72,48 Z" fill={appearance.hairColor} />
              </>
            )}
            {hairStyle === 3 && (
              <path d="M32,20 C24,6 42,4 50,14 C58,4 76,6 68,20 C76,34 80,68 76,94 L24,94 C20,68 24,34 32,20 Z" fill={appearance.hairColor} />
            )}
            {hairStyle === 4 && (
              <path d="M24,42 C18,60 22,86 30,96 L70,96 C78,86 82,60 76,42 Z" fill={appearance.hairColor} />
            )}
            {hairStyle === 5 && (
              <>
                <circle cx="24" cy="30" r="11" fill={appearance.hairColor} />
                <circle cx="76" cy="30" r="11" fill={appearance.hairColor} />
                <path d="M26,44 L24,84 L76,84 L74,44 Z" fill={appearance.hairColor} />
              </>
            )}
            {hairStyle === 6 && (
              <path d="M23,40 C16,56 18,74 28,80 L72,80 C82,74 84,56 77,40 Z" fill={appearance.hairColor} />
            )}
            {hairStyle === 7 && (
              <path d="M24,42 C20,68 18,92 22,100 L78,100 C82,92 80,68 76,42 Z" fill={appearance.hairColor} />
            )}
            <path d="M18,100 C20,82 34,76 50,76 C66,76 80,82 82,100 Z" fill="#181224" stroke={appearance.outfitAccent} strokeWidth="1.5" />
            <path d="M36,77 L50,89 L64,77" fill="none" stroke={appearance.outfitAccent} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M40,78 L50,86 L60,78" fill="#F8F5F0" opacity="0.9" />
            <rect x="44" y="65" width="12" height="14" rx="5" fill={appearance.skinTone} />
            <path d="M32,45 C32,30 68,30 68,45 C68,61 59,70 50,70 C41,70 32,61 32,45 Z" fill={appearance.skinTone} />
            <ellipse cx="38" cy="54" rx="4.2" ry="2.2" fill="#E87990" opacity={isBright ? '0.38' : '0.22'} />
            <ellipse cx="62" cy="54" rx="4.2" ry="2.2" fill="#E87990" opacity={isBright ? '0.38' : '0.22'} />
            <ellipse cx="41.5" cy="48.5" rx="3.1" ry="3.4" fill={appearance.eyeColor} />
            <ellipse cx="58.5" cy="48.5" rx="3.1" ry="3.4" fill={appearance.eyeColor} />
            <circle cx="42.4" cy="47.4" r="1.1" fill="#FFFFFF" />
            <circle cx="59.4" cy="47.4" r="1.1" fill="#FFFFFF" />
            <path d="M50,51.5 L49.3,54.5 L50.8,55" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="1" strokeLinecap="round" />
            {isBright ? (
              <path d="M45.5,59.5 Q50,63.8 54.5,59.5 Z" fill={appearance.lipTone} />
            ) : isCool ? (
              <path d="M46.5,60.5 Q50,61.6 53.5,60.3" fill="none" stroke={appearance.lipTone} strokeWidth="1.7" strokeLinecap="round" />
            ) : (
              <path d="M46,60 Q50,62.8 54,60" fill="none" stroke={appearance.lipTone} strokeWidth="1.8" strokeLinecap="round" />
            )}
            <path d="M29,44 C29,24 44,19 50,19 C56,19 71,24 71,44 C67,35 61,30 55,29 C52,35 46,37 41,31 C36,33 32,38 29,44 Z" fill={appearance.hairColor} />
            <title>{name}</title>
          </svg>
        )}
      </div>

      {showCrown && (
        <span
          aria-hidden="true"
          className={`absolute flex items-center justify-center rounded-full border border-[#0B0812] bg-[#E5C158] text-[#120D1E] shadow ${CROWN_BADGE_MAP[size]}`}
        >
          <Crown className="h-[62%] w-[62%] fill-current" />
        </span>
      )}
    </div>
  );
};
