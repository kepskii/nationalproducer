/**
 * Lagu rhythm Final Debut Night, satu per lagu debut (id = EP5_SONGS.id).
 * 0 = Starlight Symphony, 1 = Crown Ignition, 2 = Moonlit Promise.
 * Letakkan file mp3 di public/music/. Kalau file belum ada, otomatis pakai lagu cadangan di belakangnya.
 */
export const FINAL_SONG_TRACKS: Record<number, string> = {
  0: '/music/rhythm-final-starlight.mp3',
  1: '/music/rhythm-final.mp3', // Crown Ignition (lagu final yang sudah ada)
  2: '/music/rhythm-final-moonlit.mp3',
};

export function finalTrackCandidates(songId?: number | null): string[] {
  const own = songId != null ? FINAL_SONG_TRACKS[songId] : undefined;
  return [own, '/music/rhythm-final.mp3', '/music/rhythm.mp3'].filter(
    (u, i, a): u is string => !!u && a.indexOf(u) === i
  );
}
