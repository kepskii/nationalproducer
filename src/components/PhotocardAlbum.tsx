import React, { useMemo, useState } from 'react';
import { RotateCw, Sparkles, X } from 'lucide-react';
import {
  Album,
  defaultRarityFor,
  FULL_BODY_UNIFORM_CARDS,
  FullBodyUniformCard,
  photocardImageUrl,
  Rarity,
  UNIFORM_BY_REGION,
} from '../game/photocards';
import { RegionCode, Trainee } from '../types/game';
import { soundEngine } from '../utils/audio';

const LABEL: Record<Rarity, string> = { N: 'N', R: 'R', SR: 'SR', SSR: 'SSR', UR: 'UR ★' };

type MainTab = 'UNIFORM' | 'ROSTER';
type ViewMode = 'fullbody' | 'closeup';
type FilterMode = 'ALL' | 'UNLOCKED' | RegionCode;

type InspectModalData =
  | {
      type: 'uniform';
      card: FullBodyUniformCard;
    }
  | {
      type: 'trainee';
      trainee: Trainee;
    };

export const PhotocardAlbum: React.FC<{
  album: Album;
  trainees: Trainee[];
  onClose: () => void;
  /** album: hanya 6 seragam full body. gallery: 96 peserta (tampilan close-up). */
  mode?: 'album' | 'gallery';
}> = ({ album, trainees, onClose, mode = 'album' }) => {
  const isGallery = mode === 'gallery';
  const [mainTab, setMainTab] = useState<MainTab>(isGallery ? 'ROSTER' : 'UNIFORM');
  const [viewMode] = useState<ViewMode>('closeup');
  const [filter, setFilter] = useState<FilterMode>('ALL');
  const [inspectItem, setInspectItem] = useState<InspectModalData | null>(null);
  const [inspectView, setInspectView] = useState<ViewMode>('fullbody');
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [fallbackIds, setFallbackIds] = useState<Record<string, boolean>>({});

  const count = Object.keys(album).length;

  const filteredTrainees = useMemo(() => {
    if (filter === 'ALL') return trainees;
    if (filter === 'UNLOCKED') return trainees.filter((t) => Boolean(album[t.id]));
    return trainees.filter((t) => t.cat === filter);
  }, [trainees, filter, album]);

  const openUniformCard = (card: FullBodyUniformCard) => {
    soundEngine.playTone(783.99, 0.09);
    setFlipped(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
    setInspectItem({ type: 'uniform', card });
  };

  const openTraineeCard = (t: Trainee) => {
    soundEngine.playTone(783.99, 0.09);
    setFlipped(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
    setInspectView(viewMode);
    setInspectItem({ type: 'trainee', trainee: t });
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 26;
    const rx = (0.5 - py) * 26;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const cardTransform = `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${(
    tilt.ry + (flipped ? 180 : 0)
  ).toFixed(2)}deg)`;

  return (
    <div
      className="fixed inset-0 z-80 overflow-y-auto bg-gradient-to-b from-[#1c0633] via-[#0f021c] to-[#07010f] p-4 text-white sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isGallery ? 'Galeri 96 Peserta' : 'Koleksi Photocard'}
    >
      <div className="mx-auto max-w-4xl pb-16">
        {/* Header matching the published application */}
        <h1 className="text-center font-display text-2xl sm:text-3xl font-black text-white tracking-wide">
          {isGallery ? 'Galeri 96 Peserta' : 'Koleksi Photocard'}
        </h1>
        <p className="mt-1 text-center text-xs sm:text-sm font-semibold text-purple-200">
          {isGallery
            ? `${count}/${trainees.length} photocard terbuka · Ketuk kartu untuk efek Hologram 3D`
            : '6 Seragam Full Body NP:XI · Ketuk kartu untuk efek Hologram 3D'}
        </p>

        {/* Navigasi tab dihilangkan: album = 6 seragam, galeri = 96 peserta */}
        <div className="hidden mx-auto my-4 flex w-full max-w-xs flex-col items-stretch gap-2.5 sm:max-w-md">
          <button
            type="button"
            onClick={() => setMainTab('UNIFORM')}
            className={`w-full rounded-2xl py-2.5 px-5 text-center text-xs sm:text-sm font-black transition-all ${
              mainTab === 'UNIFORM'
                ? 'bg-[#db2777] text-white border-2 border-pink-300 shadow-[0_4px_18px_rgba(219,39,119,0.55)]'
                : 'bg-[#21093b]/90 text-purple-200 border border-white/20 hover:bg-white/10'
            }`}
          >
            Seragam Full Body NP:XI (6)
          </button>
          <button
            type="button"
            onClick={() => setMainTab('ROSTER')}
            className={`w-full rounded-2xl py-2.5 px-5 text-center text-xs sm:text-sm font-black transition-all ${
              mainTab === 'ROSTER'
                ? 'bg-[#db2777] text-white border-2 border-pink-300 shadow-[0_4px_18px_rgba(219,39,119,0.55)]'
                : 'bg-[#21093b]/90 text-purple-200 border border-white/20 hover:bg-white/10'
            }`}
          >
            Koleksi 96 Peserta ({count}/{trainees.length})
          </button>
        </div>

        {/* Tab 1: 6 Seragam Full Body NP:XI */}
        {mainTab === 'UNIFORM' && (
          <div className="mx-auto mt-4 max-w-md sm:max-w-xl">
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4.5">
              {FULL_BODY_UNIFORM_CARDS.map((card) => {
                const isUr = card.rarity === 'UR';
                const borderColor = isUr
                  ? 'border-[#ffd54a] shadow-[0_0_14px_rgba(255,213,74,0.32)]'
                  : 'border-[#7fe3ff] shadow-[0_0_14px_rgba(127,227,255,0.32)]';

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openUniformCard(card)}
                    className={`group relative flex flex-col rounded-2xl bg-[#19062d] p-1.5 sm:p-2 border-2 ${borderColor} cursor-pointer transition-all duration-200 hover:-translate-y-1 text-center overflow-hidden`}
                  >
                    {/* Badge top-left */}
                    <span className="absolute top-2.5 left-2.5 z-10 rounded-md bg-[#090412]/85 border border-white/40 px-2 py-0.5 text-[10px] font-black tracking-wider text-white backdrop-blur-sm">
                      {LABEL[card.rarity]}
                    </span>

                    {/* Image */}
                    <div className="w-full aspect-[3/4] overflow-hidden rounded-xl bg-[#120620]">
                      <img
                        src={card.image}
                        alt={`${card.name} - ${card.edition}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    {/* Captions matching screenshot */}
                    <div className="mt-2 flex flex-col items-center px-1 pb-1">
                      <div className="truncate w-full font-display text-xs sm:text-sm font-black text-white">
                        {card.name}
                      </div>
                      <div className="truncate w-full text-[10px] sm:text-xs font-semibold text-purple-200 mt-0.5">
                        {card.edition}
                      </div>
                      <div className="w-full text-center font-mono-num text-[9.5px] sm:text-[11px] font-extrabold text-amber-300 mt-0.5 tracking-tight whitespace-nowrap">
                        {card.serial} · Full Body
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Koleksi 96 Peserta */}
        {mainTab === 'ROSTER' && (
          <div className="mt-3">
            {/* View Mode & Filter Sub-bar */}
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              {(
                [
                  ['ALL', `Semua (${trainees.length})`],
                  ['UNLOCKED', `Terbuka (${count})`],
                  ['K', 'K-Group'],
                  ['J', 'J-Group'],
                  ['G', 'G-Group'],
                ] as [FilterMode, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    filter === key
                      ? 'border border-purple-300 bg-purple-700 text-white'
                      : 'border border-white/20 bg-white/10 text-purple-200 hover:bg-white/15'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filteredTrainees.length === 0 ? (
              <div className="mx-auto my-8 max-w-md rounded-2xl border border-white/15 bg-white/5 p-6 text-center text-sm text-purple-200">
                <Sparkles className="mx-auto mb-2 h-6 w-6 text-amber-300" />
                Belum ada kartu Top 11 terbuka di filter ini. Selesaikan episode untuk membuka photocard peserta, atau pilih filter <strong>Semua ({trainees.length})</strong>!
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
                {filteredTrainees.map((t) => {
                  const unlocked = album[t.id];
                  const regionSpec = UNIFORM_BY_REGION[t.cat];
                  const cardSrc = photocardImageUrl(t.id, 'closeup');

                  const isUr = unlocked?.rarity === 'UR';
                  const isSsr = unlocked?.rarity === 'SSR';
                  const isSr = unlocked?.rarity === 'SR';
                  const borderColor = unlocked
                    ? isUr
                      ? 'border-[#ffd54a] shadow-[0_0_12px_rgba(255,213,74,0.3)]'
                      : isSsr
                      ? 'border-[#e9a6ff] shadow-[0_0_12px_rgba(233,166,255,0.3)]'
                      : isSr
                      ? 'border-[#7fe3ff] shadow-[0_0_12px_rgba(127,227,255,0.3)]'
                      : 'border-[#9dffb0]'
                    : 'border-white/15 opacity-80';

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTraineeCard(t)}
                      className={`group relative flex flex-col rounded-2xl bg-[#19062d] p-1.5 sm:p-2 border-2 ${borderColor} cursor-pointer transition-all duration-200 hover:-translate-y-1 text-center overflow-hidden`}
                    >
                      <span className="absolute top-2.5 left-2.5 z-10 rounded-md bg-[#090412]/85 border border-white/40 px-2 py-0.5 text-[10px] font-black tracking-wider text-white backdrop-blur-sm">
                        {unlocked ? LABEL[unlocked.rarity] : `Kelas ${t.grade}`}
                      </span>
                      <span
                        className="absolute top-2.5 right-2.5 z-10 rounded-md px-1.5 py-0.5 text-[10px] font-black text-white border border-white/40"
                        style={{ background: regionSpec.accentColor }}
                      >
                        {t.id}
                      </span>

                      <div className="w-full aspect-[3/4] overflow-hidden rounded-xl bg-[#120620]">
                        <img
                          src={cardSrc}
                          alt={`${t.name} - ${regionSpec.uniformName}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => setFallbackIds((prev) => ({ ...prev, [t.id]: true }))}
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div className="mt-2 flex flex-col items-center px-1 pb-1">
                        <div className="truncate w-full font-display text-xs sm:text-sm font-black text-white">
                          {t.name}
                        </div>
                        <div className="truncate w-full text-[10px] font-semibold text-purple-200 mt-0.5">
                          {t.country} · {t.pos}
                        </div>
                        <div className="truncate w-full font-mono-num text-[10px] font-extrabold text-amber-300 mt-0.5 tracking-wider">
                          {unlocked
                            ? `Best #${unlocked.bestRank}${unlocked.debut ? ' · Debut' : ''}`
                            : 'Full Body · Koleksi'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Global Close Button */}
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/30 bg-white/10 px-8 py-2.5 text-xs font-black tracking-wider text-white uppercase backdrop-blur hover:bg-white/20 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>

      {/* Interactive 3D Hologram Photocard Modal */}
      {inspectItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inspeksi Hologram Photocard"
          className="fixed inset-0 z-90 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setInspectItem(null)}
        >
          <div
            className="flex flex-col items-center gap-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between gap-4 text-xs font-bold text-pink-200">
              <span>
                {inspectItem.type === 'uniform'
                  ? inspectItem.card.edition
                  : UNIFORM_BY_REGION[inspectItem.trainee.cat].uniformName}
              </span>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                aria-label="Tutup kartu hologram"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="cursor-grab active:cursor-grabbing touch-none"
              style={{ perspective: '1100px', width: 'min(82vw, 320px)', aspectRatio: '3/4' }}
              onPointerMove={handleCardPointerMove}
              onPointerLeave={resetTilt}
              onPointerCancel={resetTilt}
            >
              <div
                className={`relative w-full h-full ${tilt.active ? 'transition-none' : 'transition-transform duration-500'}`}
                style={{
                  transformStyle: 'preserve-3d',
                  transform: cardTransform,
                }}
              >
                {/* Front Face */}
                <div
                  className="absolute inset-0 rounded-2xl overflow-hidden border-2 bg-[#140724] shadow-2xl"
                  style={{
                    backfaceVisibility: 'hidden',
                    borderColor:
                      inspectItem.type === 'uniform'
                        ? inspectItem.card.rarity === 'UR'
                          ? '#ffd54a'
                          : '#7fe3ff'
                        : album[inspectItem.trainee.id]?.rarity === 'UR'
                        ? '#ffd54a'
                        : '#7fe3ff',
                  }}
                >
                  <img
                    src={
                      inspectItem.type === 'uniform'
                        ? inspectItem.card.image
                        : photocardImageUrl(inspectItem.trainee.id, 'closeup')
                    }
                    alt={inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (inspectItem.type === 'trainee') {
                        setFallbackIds((prev) => ({ ...prev, [inspectItem.trainee.id]: true }));
                      }
                    }}
                    className="h-full w-full object-cover object-top"
                  />

                  {/* Dynamic Hologram Prism Overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 mix-blend-color-dodge opacity-65"
                    style={{
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.7), rgba(244,114,182,0.3) 28%, rgba(56,189,248,0.28) 55%, rgba(250,204,21,0.2) 78%, transparent 100%)`,
                    }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 opacity-35"
                    style={{
                      background: `linear-gradient(${110 + tilt.ry * 2}deg, transparent 20%, rgba(255,255,255,0.45) 48%, rgba(232,121,249,0.35) 56%, transparent 78%)`,
                    }}
                  />

                  {/* Top-left Badge */}
                  <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/40 bg-black/65 px-2 py-0.5 text-xs font-black text-amber-300 backdrop-blur-sm">
                    {inspectItem.type === 'uniform'
                      ? LABEL[inspectItem.card.rarity]
                      : album[inspectItem.trainee.id]
                      ? LABEL[album[inspectItem.trainee.id].rarity]
                      : `Kelas ${inspectItem.trainee.grade}`}
                  </div>

                  {/* Top-right serial/category tag */}
                  <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-white/40 bg-purple-900/80 px-2 py-0.5 text-xs font-black text-white">
                    {inspectItem.type === 'uniform'
                      ? inspectItem.card.serial
                      : `${inspectItem.trainee.id} · ${UNIFORM_BY_REGION[inspectItem.trainee.cat].label}`}
                  </div>

                  {/* Bottom Text Panel */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-3.5 text-left">
                    <div className="font-display text-lg font-black text-white">
                      {inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    </div>
                    <div className="text-[11px] font-bold text-pink-200">
                      {inspectItem.type === 'uniform'
                        ? inspectItem.card.uniformName
                        : UNIFORM_BY_REGION[inspectItem.trainee.cat].uniformName}
                    </div>
                    <div className="mt-0.5 font-mono-num text-[10px] font-bold text-amber-300 tracking-wider">
                      {inspectItem.type === 'uniform'
                        ? `${inspectItem.card.serial} · FULL BODY · NATIONAL PRODUCER : XI`
                        : `NPXI-${inspectItem.trainee.id} · ${inspectView.toUpperCase()} · NATIONAL PRODUCER : XI`}
                    </div>
                  </div>
                </div>

                {/* Back Face */}
                <div
                  className="absolute inset-0 rounded-2xl overflow-hidden border-2 border-purple-400/40 bg-gradient-to-br from-[#240a3e] via-[#4a1568] to-[#19062b] p-5 text-center flex flex-col items-center justify-between shadow-2xl"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <div className="text-[10px] font-extrabold tracking-[0.2em] text-amber-300 uppercase">
                    Official Collector Card
                  </div>

                  <div className="flex flex-col items-center gap-2.5">
                    <img
                      src="/logo-np.png?v=2"
                      alt="National Producer XI"
                      referrerPolicy="no-referrer"
                      className="h-20 w-20 object-contain drop-shadow"
                    />
                    <div className="font-display text-xl font-black text-white">
                      {inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    </div>
                    <div className="text-xs font-bold text-pink-200">
                      {inspectItem.type === 'uniform'
                        ? inspectItem.card.edition
                        : `${inspectItem.trainee.country} · ${inspectItem.trainee.pos}`}
                    </div>
                  </div>

                  <p className="rounded-xl border border-white/15 bg-black/30 p-3 text-xs italic leading-relaxed text-purple-100">
                    “{inspectItem.type === 'uniform' ? inspectItem.card.quote : inspectItem.trainee.bio}”
                  </p>

                  <div className="w-full border-t border-white/15 pt-2.5 font-mono-num text-[10px] font-bold text-pink-200">
                    {inspectItem.type === 'uniform'
                      ? `${inspectItem.card.serial} · ${inspectItem.card.uniformName}`
                      : `NPXI-${inspectItem.trainee.id} · Seragam Resmi National Producer : XI`}
                  </div>
                </div>
              </div>
            </div>

            {/* Interaction Buttons below modal */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTone(987.77, 0.08);
                  setFlipped((v) => !v);
                }}
                className="game-btn-pink inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <RotateCw className="h-4 w-4" />
                <span>{flipped ? 'Lihat Sisi Depan' : 'Putar Kartu'}</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                aria-label="Tutup kartu hologram"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="cursor-grab active:cursor-grabbing touch-none"
              style={{ perspective: '1100px', width: 'min(82vw, 320px)', aspectRatio: '3/4' }}
              onPointerMove={handleCardPointerMove}
              onPointerLeave={resetTilt}
              onPointerCancel={resetTilt}
            >
              <div
                className={`relative w-full h-full ${tilt.active ? 'transition-none' : 'transition-transform duration-500'}`}
                style={{
                  transformStyle: 'preserve-3d',
                  transform: cardTransform,
                }}
              >
                {/* Front Face */}
                <div
                  className="absolute inset-0 rounded-2xl overflow-hidden border-2 bg-[#140724] shadow-2xl"
                  style={{
                    backfaceVisibility: 'hidden',
                    borderColor:
                      inspectItem.type === 'uniform'
                        ? inspectItem.card.rarity === 'UR'
                          ? '#ffd54a'
                          : '#7fe3ff'
                        : album[inspectItem.trainee.id]?.rarity === 'UR'
                        ? '#ffd54a'
                        : '#7fe3ff',
                  }}
                >
                  <img
                    src={
                      inspectItem.type === 'uniform'
                        ? inspectItem.card.image
                        : photocardImageUrl(inspectItem.trainee.id, 'closeup')
                    }
                    alt={inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (inspectItem.type === 'trainee') {
                        setFallbackIds((prev) => ({ ...prev, [inspectItem.trainee.id]: true }));
                      }
                    }}
                    className="h-full w-full object-cover object-top"
                  />

                  {/* Dynamic Hologram Prism Overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 mix-blend-color-dodge opacity-65"
                    style={{
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.7), rgba(244,114,182,0.3) 28%, rgba(56,189,248,0.28) 55%, rgba(250,204,21,0.2) 78%, transparent 100%)`,
                    }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 opacity-35"
                    style={{
                      background: `linear-gradient(${110 + tilt.ry * 2}deg, transparent 20%, rgba(255,255,255,0.45) 48%, rgba(232,121,249,0.35) 56%, transparent 78%)`,
                    }}
                  />

                  {/* Top-left Badge */}
                  <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/40 bg-black/65 px-2 py-0.5 text-xs font-black text-amber-300 backdrop-blur-sm">
                    {inspectItem.type === 'uniform'
                      ? LABEL[inspectItem.card.rarity]
                      : album[inspectItem.trainee.id]
                      ? LABEL[album[inspectItem.trainee.id].rarity]
                      : `Kelas ${inspectItem.trainee.grade}`}
                  </div>

                  {/* Top-right serial/category tag */}
                  <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-white/40 bg-purple-900/80 px-2 py-0.5 text-xs font-black text-white">
                    {inspectItem.type === 'uniform'
                      ? inspectItem.card.serial
                      : `${inspectItem.trainee.id} · ${UNIFORM_BY_REGION[inspectItem.trainee.cat].label}`}
                  </div>

                  {/* Bottom Text Panel */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-3.5 text-left">
                    <div className="font-display text-lg font-black text-white">
                      {inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    </div>
                    <div className="text-[11px] font-bold text-pink-200">
                      {inspectItem.type === 'uniform'
                        ? inspectItem.card.uniformName
                        : UNIFORM_BY_REGION[inspectItem.trainee.cat].uniformName}
                    </div>
                    <div className="mt-0.5 font-mono-num text-[10px] font-bold text-amber-300 tracking-wider">
                      {inspectItem.type === 'uniform'
                        ? `${inspectItem.card.serial} · FULL BODY · NATIONAL PRODUCER : XI`
                        : `NPXI-${inspectItem.trainee.id} · ${inspectView.toUpperCase()} · NATIONAL PRODUCER : XI`}
                    </div>
                  </div>
                </div>

                {/* Back Face */}
                <div
                  className="absolute inset-0 rounded-2xl overflow-hidden border-2 border-purple-400/40 bg-gradient-to-br from-[#240a3e] via-[#4a1568] to-[#19062b] p-5 text-center flex flex-col items-center justify-between shadow-2xl"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <div className="text-[10px] font-extrabold tracking-[0.2em] text-amber-300 uppercase">
                    Official Collector Card
                  </div>

                  <div className="flex flex-col items-center gap-2.5">
                    <img
                      src="/logo-np.png?v=2"
                      alt="National Producer XI"
                      referrerPolicy="no-referrer"
                      className="h-20 w-20 object-contain drop-shadow"
                    />
                    <div className="font-display text-xl font-black text-white">
                      {inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    </div>
                    <div className="text-xs font-bold text-pink-200">
                      {inspectItem.type === 'uniform'
                        ? inspectItem.card.edition
                        : `${inspectItem.trainee.country} · ${inspectItem.trainee.pos}`}
                    </div>
                  </div>

                  <p className="rounded-xl border border-white/15 bg-black/30 p-3 text-xs italic leading-relaxed text-purple-100">
                    “{inspectItem.type === 'uniform' ? inspectItem.card.quote : inspectItem.trainee.bio}”
                  </p>

                  <div className="w-full border-t border-white/15 pt-2.5 font-mono-num text-[10px] font-bold text-pink-200">
                    {inspectItem.type === 'uniform'
                      ? `${inspectItem.card.serial} · ${inspectItem.card.uniformName}`
                      : `NPXI-${inspectItem.trainee.id} · Seragam Resmi National Producer : XI`}
                  </div>
                </div>
              </div>
            </div>

            {/* Interaction Buttons below modal */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTone(987.77, 0.08);
                  setFlipped((v) => !v);
                }}
                className="game-btn-pink inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <RotateCw className="h-4 w-4" />
                <span>{flipped ? 'Lihat Sisi Depan' : 'Putar Kartu'}</span>
              </button>
              {inspectItem.type === 'trainee' && (
                <button
                  type="button"
                  onClick={() =>
                    setInspectView((v) => (v === 'fullbody' ? 'closeup' : 'fullbody'))
                  }
                  className="game-btn-pearl rounded-xl px-4 py-2 text-xs font-extrabold"
                >
                  {inspectView === 'fullbody' ? 'Mode Close-Up' : 'Mode Full Body'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-extrabold text-white hover:bg-white/20"
              >
                Tutup
              </button>
            </div>
            <p className="text-[11px] font-medium text-white/65">
              Gerakkan kursor atau usap kartu untuk melihat pantulan hologram 3D.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
