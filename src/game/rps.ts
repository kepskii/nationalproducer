export type Move = 'gunting' | 'batu' | 'kertas';
export const MOVES: Move[] = ['gunting', 'batu', 'kertas'];
export const MOVE_ICON: Record<Move, string> = { gunting: '✌️', batu: '✊', kertas: '✋' };

const BEATS: Record<Move, Move> = { gunting: 'kertas', batu: 'gunting', kertas: 'batu' };

export const randomMove = (rng: () => number = Math.random): Move => MOVES[Math.floor(rng() * 3) % 3];

/**
 * Satu ronde gunting-batu-kertas untuk 2-3 peserta.
 * Mengembalikan id yang lolos. Seri (semua sama / ketiganya beda) -> semua lolos.
 */
export function resolveRound(alive: string[], moves: Record<string, Move>): string[] {
  const used = Array.from(new Set(alive.map((id) => moves[id])));
  if (used.length !== 2) return alive;
  const [a, b] = used;
  const win = BEATS[a] === b ? a : b;
  return alive.filter((id) => moves[id] === win);
}

/** Simulasi penuh tanpa input pemain; kembalikan pemenang, urutan kalah, dan log ronde. */
export function simulateDuel(
  ids: string[],
  rng: () => number = Math.random
): { winner: string; losers: string[]; rounds: { alive: string[]; moves: Record<string, Move> }[] } {
  let alive = [...ids];
  const losers: string[] = [];
  const rounds: { alive: string[]; moves: Record<string, Move> }[] = [];
  let guard = 0;
  while (alive.length > 1 && guard++ < 200) {
    const moves: Record<string, Move> = {};
    alive.forEach((id) => (moves[id] = randomMove(rng)));
    const next = resolveRound(alive, moves);
    rounds.push({ alive, moves });
    alive.filter((id) => !next.includes(id)).forEach((id) => losers.push(id));
    alive = next;
  }
  return { winner: alive[0], losers, rounds };
}
