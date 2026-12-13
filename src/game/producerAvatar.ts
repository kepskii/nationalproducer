import maleAvatarImg from '../assets/images/producer_avatar_male_1797154985051.jpg';
import femaleAvatarImg from '../assets/images/producer_avatar_female_1797154984583.jpg';
import {
  computeSquareCropBox,
  estimateDataUrlBytes,
  isCustomProducerAvatar,
} from './producerAvatarUtils';

export { computeSquareCropBox, isCustomProducerAvatar };

export type ProducerAvatarId = 'male' | 'female';
export type ProducerAvatarValue = ProducerAvatarId | string;

export interface ProducerAvatarOption {
  id: ProducerAvatarId;
  src: string;
  labelId: string;
  labelEn: string;
  labelKo: string;
  labelJa: string;
}

export const PRODUCER_AVATARS: Record<ProducerAvatarId, ProducerAvatarOption> = {
  male: {
    id: 'male',
    src: maleAvatarImg,
    labelId: 'Produser Pria',
    labelEn: 'Male Producer',
    labelKo: '남성 프로듀서',
    labelJa: '男性プロデューサー',
  },
  female: {
    id: 'female',
    src: femaleAvatarImg,
    labelId: 'Produser Wanita',
    labelEn: 'Female Producer',
    labelKo: '여성 프로듀서',
    labelJa: '女性プロデューサー',
  },
};

export const DEFAULT_PRODUCER_AVATAR: ProducerAvatarId = 'male';
export const PRODUCER_AVATAR_EVENT = 'npxi-producer-avatar-change';

const avatarKey = (uid?: string | null) =>
  `npxi_producer_avatar_${uid && uid.trim() ? uid.trim() : 'guest'}`;

export function resolveProducerAvatarSrc(val?: ProducerAvatarValue | null): string {
  if (val && isCustomProducerAvatar(val)) return val;
  return val === 'female' ? PRODUCER_AVATARS.female.src : PRODUCER_AVATARS.male.src;
}

export function getProducerAvatar(uid?: string | null): ProducerAvatarValue {
  if (typeof localStorage === 'undefined') return DEFAULT_PRODUCER_AVATAR;
  try {
    const val = localStorage.getItem(avatarKey(uid));
    if (val === 'male' || val === 'female' || (val && isCustomProducerAvatar(val))) return val;
    const guestVal = uid ? localStorage.getItem(avatarKey(null)) : null;
    if (guestVal === 'male' || guestVal === 'female' || (guestVal && isCustomProducerAvatar(guestVal))) {
      return guestVal;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRODUCER_AVATAR;
}

export function setProducerAvatar(
  uid: string | null | undefined,
  avatarVal: ProducerAvatarValue
): ProducerAvatarValue {
  const safeVal: ProducerAvatarValue =
    avatarVal === 'male' || avatarVal === 'female' || isCustomProducerAvatar(avatarVal)
      ? avatarVal
      : DEFAULT_PRODUCER_AVATAR;

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(avatarKey(uid), safeVal);
      if (!uid) localStorage.setItem(avatarKey(null), safeVal);
    } catch {
      // ignore storage quota errors
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PRODUCER_AVATAR_EVENT, { detail: safeVal }));
  }
  return safeVal;
}

function loadImageElement(file: File): Promise<{ img: HTMLImageElement; cleanup: () => void }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, cleanup: () => URL.revokeObjectURL(objectUrl) });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('IMAGE_DECODE_FAILED'));
    };
    img.src = objectUrl;
  });
}

export interface CompressedPhotoResult {
  dataUrl: string;
  sizeBytes: number;
  width: number;
  height: number;
}

/**
 * Pangkas ke 1:1 persegi di tengah, perkecil ke maksimal 256x256, dan kompres agar sangat ringan (~10-45 KB).
 */
export async function compressProducerPhoto(
  file: File,
  opts?: { maxDimension?: number; maxBytes?: number }
): Promise<CompressedPhotoResult> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('INVALID_IMAGE_TYPE');
  }

  const maxDimension = opts?.maxDimension ?? 256;
  const maxBytes = opts?.maxBytes ?? 52 * 1024;

  const { img, cleanup } = await loadImageElement(file);
  try {
    const crop = computeSquareCropBox(img.naturalWidth || img.width, img.naturalHeight || img.height, maxDimension);
    const dimensionCandidates = [crop.outSize, Math.min(192, crop.outSize), Math.min(144, crop.outSize)];
    const qualitySteps = [0.8, 0.66, 0.52, 0.4];

    let bestDataUrl = '';
    let bestBytes = Number.POSITIVE_INFINITY;
    let bestDim = crop.outSize;

    for (const dim of dimensionCandidates) {
      const canvas = document.createElement('canvas');
      canvas.width = dim;
      canvas.height = dim;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#190831';
      ctx.fillRect(0, 0, dim, dim);
      ctx.drawImage(img, crop.sx, crop.sy, crop.sSize, crop.sSize, 0, 0, dim, dim);

      for (const q of qualitySteps) {
        const webpUrl = canvas.toDataURL('image/webp', q);
        const jpegUrl = canvas.toDataURL('image/jpeg', q);
        const candidate =
          webpUrl.startsWith('data:image/webp') && webpUrl.length <= jpegUrl.length
            ? webpUrl
            : jpegUrl;
        const bytes = estimateDataUrlBytes(candidate);
        if (bytes < bestBytes) {
          bestBytes = bytes;
          bestDataUrl = candidate;
          bestDim = dim;
        }
        if (bytes <= maxBytes) {
          return {
            dataUrl: candidate,
            sizeBytes: bytes,
            width: dim,
            height: dim,
          };
        }
      }
    }

    if (!isCustomProducerAvatar(bestDataUrl)) {
      throw new Error('IMAGE_TOO_LARGE');
    }

    return {
      dataUrl: bestDataUrl,
      sizeBytes: bestBytes,
      width: bestDim,
      height: bestDim,
    };
  } finally {
    cleanup();
  }
}
