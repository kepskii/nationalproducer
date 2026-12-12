/**
 * Nama produser yang dipilih pemain sendiri (bukan nama Google), disimpan per akun
 * di perangkat. Dipakai untuk leaderboard & profil agar nama asli tidak bocor.
 */
const key = (uid: string) => `npxi_producer_name_${uid}`;
export const DEFAULT_PRODUCER_NAME = 'National Producer';

export const cleanProducerName = (raw: string): string =>
  raw.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);

export function getProducerName(uid?: string | null): string | null {
  if (!uid) return null;
  try {
    const v = localStorage.getItem(key(uid));
    return v && cleanProducerName(v) ? cleanProducerName(v) : null;
  } catch {
    return null;
  }
}

export function setProducerName(uid: string, name: string): string {
  const clean = cleanProducerName(name) || DEFAULT_PRODUCER_NAME;
  try {
    localStorage.setItem(key(uid), clean);
  } catch {
    /* penyimpanan diblokir: nama tetap dipakai selama sesi lewat state */
  }
  return clean;
}

/** Nama yang aman dipublikasikan untuk user ini (tidak pernah memakai nama Google). */
export const producerNameFor = (user?: { uid: string } | null): string =>
  getProducerName(user?.uid) ?? DEFAULT_PRODUCER_NAME;
