import React from 'react';
import { Grade } from '../types/game';

interface GradeBadgeProps {
  grade: Grade | '?';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const GRADE_STYLE: Record<Grade | '?', string> = {
  A: 'bg-[#221328] text-[#F3D77A] border-[#E5C158]/60',
  B: 'bg-[#2C2115] text-[#F5B041] border-[#F5B041]/45',
  C: 'bg-[#2A2616] text-[#EAD37A] border-[#EAD37A]/35',
  D: 'bg-[#172B24] text-[#6EE7B7] border-[#6EE7B7]/35',
  F: 'bg-[#222430] text-[#B8BCCF] border-white/15',
  '?': 'bg-[#1D172B] text-[#A499BD] border-dashed border-[#6D5F8F]',
};

const SIZE_STYLE = {
  sm: 'w-7 h-7 text-xs rounded-md',
  md: 'w-9 h-9 text-sm rounded-lg',
  lg: 'w-12 h-12 text-xl rounded-xl',
  xl: 'w-24 h-24 text-5xl rounded-2xl',
};

export const GradeBadge: React.FC<GradeBadgeProps> = ({ grade, size = 'md' }) => {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border font-bold font-mono-num select-none ${GRADE_STYLE[grade]} ${SIZE_STYLE[size]}`}
      aria-label={`Grade ${grade}`}
    >
      {grade}
    </span>
  );
};
