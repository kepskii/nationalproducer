import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import {
  getProducerAvatar,
  PRODUCER_AVATAR_EVENT,
  resolveProducerAvatarSrc,
  type ProducerAvatarValue,
} from '../game/producerAvatar';

interface ProducerAvatarProps {
  uid?: string | null;
  avatarId?: ProducerAvatarValue;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  alt?: string;
  className?: string;
  editable?: boolean;
  onClick?: () => void;
}

const SIZE_CLASSES: Record<NonNullable<ProducerAvatarProps['size']>, string> = {
  xs: 'h-8 w-8 rounded-xl',
  sm: 'h-10 w-10 rounded-xl',
  md: 'h-14 w-14 rounded-2xl',
  lg: 'h-20 w-20 rounded-2xl',
};

export function useProducerAvatar(uid?: string | null): ProducerAvatarValue {
  const [avatar, setAvatar] = useState<ProducerAvatarValue>(() => getProducerAvatar(uid));

  useEffect(() => {
    setAvatar(getProducerAvatar(uid));
  }, [uid]);

  useEffect(() => {
    const sync = () => setAvatar(getProducerAvatar(uid));
    window.addEventListener(PRODUCER_AVATAR_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PRODUCER_AVATAR_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [uid]);

  return avatar;
}

export const ProducerAvatar: React.FC<ProducerAvatarProps> = ({
  uid,
  avatarId,
  size = 'md',
  alt = 'Producer Avatar',
  className = '',
  editable = false,
  onClick,
}) => {
  const activeAvatar = useProducerAvatar(uid);
  const src = resolveProducerAvatarSrc(avatarId ?? activeAvatar);

  const frameClass = `relative shrink-0 overflow-hidden border border-[#e2b556]/65 bg-gradient-to-br from-[#3a1666] to-[#1a0833] shadow-inner ${SIZE_CLASSES[size]} ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={alt}
        title={alt}
        className={`${frameClass} group cursor-pointer transition hover:border-[#fff0b8] hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300`}
      >
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="block h-full w-full object-cover object-top"
        />
        {editable && (
          <span
            aria-hidden="true"
            className="absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-md border border-[#fff0b8]/70 bg-[#190831]/85 text-[#ffe9a8] shadow-sm transition group-hover:bg-amber-300 group-hover:text-[#24103A]"
          >
            <Camera className="h-3 w-3" />
          </span>
        )}
      </button>
    );
  }

  return (
    <div className={frameClass}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className="block h-full w-full object-cover object-top"
      />
    </div>
  );
};
