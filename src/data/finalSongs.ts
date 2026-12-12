/**
 * Lagu rhythm Final Debut Night, satu per lagu debut (id = EP5_SONGS.id).
 * 0 = Starlight Symphony, 1 = Crown Ignition, 2 = Moonlit Promise.
 * Letakkan file mp3 di public/music/. Kalau file belum ada, otomatis pakai lagu cadangan di belakangnya.
 */
export const FINAL_SONG_TRACKS: Record<number, string> = {
  0: '/music/rhythm-final-starlight.mp3',
  1: '/music/rhythm-final.mp3', // Crown Ignition
  // 2 = Moonlit Promise: belum punya file sendiri (rhythm-final-moonlit.mp3 belum ada) -> otomatis pakai cadangan
  2: '/music/rhythm-final-moonlit.mp3',
};

const AUDITION_TRACKS = ['/music/rhythm-audisi.mp3', '/music/rhythm-audisi-2.mp3'];
const AUDITION_KEY = 'npxi_audition_track_v1';

/** Lagu audisi selang-seling: tiap sesi main bergantian antara lagu lama dan lagu baru. */
const AUDITION_PICK: number = (() => {
  try {
    const n = (parseInt(localStorage.getItem(AUDITION_KEY) || '0', 10) || 0) + 1;
    localStorage.setItem(AUDITION_KEY, String(n));
    return n % AUDITION_TRACKS.length;
  } catch {
    return Math.floor(Math.random() * AUDITION_TRACKS.length);
  }
})();

export function auditionTrackCandidates(): string[] {
  return [AUDITION_TRACKS[AUDITION_PICK], AUDITION_TRACKS[0], '/music/rhythm.mp3'].filter(
    (u, i, a) => a.indexOf(u) === i
  );
}

export function finalTrackCandidates(songId?: number | null): string[] {
  const own = songId != null ? FINAL_SONG_TRACKS[songId] : undefined;
  return [own, '/music/rhythm-final.mp3', '/music/rhythm.mp3'].filter(
    (u, i, a): u is string => !!u && a.indexOf(u) === i
  );
}
