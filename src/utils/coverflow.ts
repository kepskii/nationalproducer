/** Gaya 3D satu kartu menurut jaraknya (d, dalam satuan lebar kartu) dari tengah. Murni, dites. */
export function coverflowStyle(d: number): { transform: string; opacity: number; zIndex: number; filter: string } {
  const a = Math.min(Math.abs(d), 3);
  const sign = d < 0 ? -1 : 1;
  const rotate = -sign * Math.min(a, 1.6) * 38; // kartu kiri menghadap kanan, dan sebaliknya
  const scale = 1 - Math.min(a, 2) * 0.14;
  const depth = -Math.min(a, 2) * 70;
  const pull = -sign * Math.min(a, 2) * 17; // sedikit rapat ke tengah agar tumpukan terasa
  return {
    transform: `perspective(900px) translateX(${pull}%) translateZ(${depth}px) rotateY(${rotate}deg) scale(${scale})`,
    opacity: Math.max(0.28, 1 - a * 0.3),
    zIndex: 100 - Math.round(a * 10),
    filter: a < 0.35 ? 'none' : `saturate(${Math.max(0.55, 1 - a * 0.25)}) brightness(${Math.max(0.6, 1 - a * 0.2)})`,
  };
}
