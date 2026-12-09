import React, { useMemo, useState } from 'react';
import { RotateCw, Sparkles, X } from 'lucide-react';
import {
  Album,
  FULL_BODY_UNIFORM_CARDS,
  FullBodyPhotocard,
  Rarity,
} from '../game/photocards';
import { Trainee } from '../types/game';
import { soundEngine } from '../utils/audio';

const CSS = `
.pa{position:fixed;inset:0;z-index:80;overflow:auto;background:radial-gradient(circle at top,#2a0b48,#10031c 70%);color:#fff;padding:18px 14px 32px}
.pa h1{font-size:24px;font-weight:900;margin:0;text-align:center}
.pa-tabs{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:14px auto}
.pa-tab{border:1.5px solid #ffffff2e;border-radius:10px;background:#ffffff12;color:#f3e8ff;padding:8px 16px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;transition:all .16s}
.pa-tab.active{background:#db2777;border-color:#f9a8d4;color:#fff;box-shadow:0 4px 14px #db277755}
.pa-fb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px;max-width:860px;margin:14px auto}
.pa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(102px,1fr));gap:10px;max-width:860px;margin:14px auto}
.pa-c{border-radius:12px;padding:6px;text-align:center;font-size:11px;font-weight:800;background:#ffffff12;border:2px solid #ffffff22;position:relative;overflow:hidden;cursor:pointer;transition:transform .16s,border-color .16s}
.pa-c:hover{transform:translateY(-2px)}
.pa-c.pa-lock{cursor:default}
.pa-c.pa-lock:hover{transform:none}
.pa-c img{width:100%;aspect-ratio:3/4;object-fit:cover;object-position:top;border-radius:8px;display:block}
.pa-lock img{filter:brightness(0) opacity(.3)}
.pa-r{position:absolute;top:9px;left:9px;z-index:2;background:#090412cc;border:1px solid #ffffff35;border-radius:6px;padding:1px 6px;font-size:10px;font-weight:900}
.pa-UR{border-color:#ffd54a;background:linear-gradient(135deg,#ffd54a2e,#e9a6ff2e,#7fe3ff2e)}
.pa-SSR{border-color:#e9a6ff;background:linear-gradient(135deg,#e9a6ff24,#db277722)}
.pa-SR{border-color:#7fe3ff;background:linear-gradient(135deg,#7fe3ff20,#a855f71a)}
.pa-R{border-color:#9dffb0}
.pa-UR::after,.pa-SSR::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.38) 50%,transparent 62%);background-size:250% 100%;animation:pa-shine 3s linear infinite}
@keyframes pa-shine{from{background-position:150% 0}to{background-position:-100% 0}}
.pa-x{display:block;margin:18px auto 0;border:0;border-radius:12px;background:#fff;color:#471c62;font-weight:900;padding:10px 28px;cursor:pointer}
.holo-scene{perspective:1100px;width:min(82vw,310px);aspect-ratio:3/4}
.holo-card{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .48s cubic-bezier(.16,1,.3,1)}
.holo-card.tilting{transition:transform .08s ease-out}
.holo-face{position:absolute;inset:0;backface-visibility:hidden;border-radius:20px;overflow:hidden;border:3px solid #f5d0fe;box-shadow:0 24px 60px rgba(0,0,0,.65)}
.holo-back{transform:rotateY(180deg);background:linear-gradient(155deg,#240a3e,#4a1568 52%,#19062b)}
@media (prefers-reduced-motion:reduce){.pa-UR::after,.pa-SSR::after{animation:none}.holo-card{transition:none}}
`;

const LABEL: Record<Rarity, string> = { N: 'N', R: 'R', SR: 'SR', SSR: 'SSR', UR: 'UR ★' };

interface InspectItem {
  title: string;
  subtitle: string;
  edition: string;
  serial: string;
  rarity: Rarity;
  image: string;
  quote: string;
  meta: string;
  isFullBody: boolean;
  /** gambar alternatif (mis. Full Body / Close-up) */
  views?: { label: string; src: string }[];
}

export const PhotocardAlbum: React.FC<{
  album: Album;
  trainees: Trainee[];
  onClose: () => void;
}> = ({ album, trainees, onClose }) => {
  const [tab, setTab] = useState<'FULLBODY' | 'PICKXI' | 'ROSTER'>('FULLBODY');
  const [inspect, setInspect] = useState<InspectItem | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [viewIdx, setViewIdx] = useState(0);
  const [pickQ, setPickQ] = useState('');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const traineeMap = useMemo(
    () => new Map(trainees.map((t) => [t.id, t])),
    [trainees]
  );

  const count = Object.keys(album).length;

  const openFullBody = (fb: FullBodyPhotocard) => {
    const tr = traineeMap.get(fb.traineeId);
    const unlocked = album[fb.traineeId];
    soundEngine.playTone(783.99, 0.09);
    setFlipped(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
    setInspect({
      title: tr?.name ?? fb.traineeId,
      subtitle: tr ? `${tr.country} · ${tr.pos}` : 'National Producer : XI',
      edition: fb.edition,
      serial: fb.serial,
      rarity: unlocked?.debut ? 'UR' : fb.rarity,
      image: fb.image,
      quote: fb.quote,
      meta: `${fb.uniformName}${unlocked ? ` · Best #${unlocked.bestRank}` : ''}`,
      isFullBody: true,
    });
  };

  const openPickXi = (t: Trainee) => {
    soundEngine.playTone(783.99, 0.09);
    setFlipped(false);
    setViewIdx(0);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
    setInspect({
      title: t.name,
      subtitle: `${t.country} · ${t.pos}`,
      edition: 'Theme Song Evaluation "PICK THE XI"',
      serial: `NPXI-PX-${t.id}`,
      rarity: 'SR',
      image: `/cards/pickxi/${t.id}_full.jpg`,
      quote: 'Satu panggung, sebelas kursi, sembilan puluh enam mimpi.',
      meta: 'Seragam PICK THE XI · Royal Violet & Gold',
      isFullBody: true,
      views: [
        { label: 'Full Body', src: `/cards/pickxi/${t.id}_full.jpg` },
        { label: 'Close-up', src: `/cards/pickxi/${t.id}_close.jpg` },
      ],
    });
  };

  const openTraineeCard = (t: Trainee) => {
    const c = album[t.id];
    if (!c) return;
    soundEngine.playTone(783.99, 0.09);
    setFlipped(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
    setInspect({
      title: t.name,
      subtitle: `${t.country} · ${t.pos}`,
      edition: c.debut ? 'The Final XI Debut Edition' : 'Top 11 Survival Edition',
      serial: `NPXI-${t.id}`,
      rarity: c.rarity,
      image: `/portraits/${t.id}.jpg`,
      quote: t.bio,
      meta: `Kelas ${t.grade} · Peringkat Terbaik #${c.bestRank}`,
      isFullBody: false,
    });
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
    <div className="pa" role="dialog" aria-modal="true" aria-label="Koleksi photocard">
      <style>{CSS}</style>

      <div className="mx-auto max-w-4xl">
        <h1>Koleksi Photocard</h1>
        <p className="mt-1 text-center text-xs font-semibold text-pink-200 sm:text-sm">
          {FULL_BODY_UNIFORM_CARDS.length} Seragam Full Body NP:XI · {count}/{trainees.length} Peserta Top 11 · Ketuk kartu untuk efek Hologram 3D
        </p>

        <div className="pa-tabs">
          <button
            type="button"
            onClick={() => setTab('FULLBODY')}
            className={`pa-tab ${tab === 'FULLBODY' ? 'active' : ''}`}
          >
            Seragam Full Body NP:XI ({FULL_BODY_UNIFORM_CARDS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('PICKXI')}
            className={`pa-tab ${tab === 'PICKXI' ? 'active' : ''}`}
          >
            Theme Song "PICK THE XI" ({trainees.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('ROSTER')}
            className={`pa-tab ${tab === 'ROSTER' ? 'active' : ''}`}
          >
            Koleksi 96 Peserta ({count}/{trainees.length})
          </button>
        </div>

        {tab === 'PICKXI' ? (
          <>
            <input
              value={pickQ}
              onChange={(e) => setPickQ(e.target.value)}
              placeholder="Cari nama…"
              className="mx-auto mb-1 block w-full max-w-sm rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-sm text-white placeholder-white/50"
            />
            <div className="pa-grid">
              {trainees
                .filter((t) => t.name.toLowerCase().includes(pickQ.trim().toLowerCase()))
                .map((t) => (
                  <button key={t.id} type="button" onClick={() => openPickXi(t)} className="pa-c pa-SR">
                    <span className="pa-r">PICK</span>
                    <img
                      src={`/cards/pickxi/${t.id}_full.jpg`}
                      alt={t.name}
                      loading="lazy"
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (!el.dataset.fb) {
                          el.dataset.fb = '1';
                          el.src = `/portraits/${t.id}.jpg`;
                        }
                      }}
                    />
                    <div className="mt-1 truncate text-white">{t.name}</div>
                    <div className="truncate text-[10px] text-pink-200/85">{t.country}</div>
                  </button>
                ))}
            </div>
          </>
        ) : tab === 'FULLBODY' ? (
          <div className="pa-fb-grid">
            {FULL_BODY_UNIFORM_CARDS.map((fb) => {
              const tr = traineeMap.get(fb.traineeId);
              const unlocked = album[fb.traineeId];
              const displayRarity = unlocked?.debut ? 'UR' : fb.rarity;
              const imgBroken = Boolean(brokenIds[fb.id]);
              return (
                <button
                  key={fb.id}
                  type="button"
                  onClick={() => openFullBody(fb)}
                  className={`pa-c pa-${displayRarity} flex flex-col text-left`}
                >
                  <span className="pa-r">{LABEL[displayRarity]}</span>
                  {!imgBroken ? (
                    <img
                      src={fb.image}
                      alt={`${tr?.name ?? fb.traineeId} - ${fb.edition}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenIds((prev) => ({ ...prev, [fb.id]: true }))}
                    />
                  ) : (
                    <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-lg bg-gradient-to-b from-purple-900 to-indigo-950 p-3 text-center">
                      <Sparkles className="h-6 w-6 text-amber-300" />
                      <span className="mt-2 text-xs font-extrabold">{fb.edition}</span>
                    </div>
                  )}
                  <div className="mt-2 px-1 pb-1">
                    <div className="truncate text-xs font-black text-white">
                      {tr?.name ?? fb.traineeId}
                    </div>
                    <div className="truncate text-[10px] font-bold text-pink-200">
                      {fb.edition}
                    </div>
                    <div className="mt-0.5 truncate text-[10px] text-amber-200/90">
                      {fb.serial} · Full Body
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="pa-grid">
            {trainees.map((t) => {
              const c = album[t.id];
              const imgBroken = Boolean(brokenIds[t.id]);
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={!c}
                  onClick={() => openTraineeCard(t)}
                  className={`pa-c ${c ? `pa-${c.rarity}` : 'pa-lock'}`}
                >
                  {c && <span className="pa-r">{LABEL[c.rarity]}</span>}
                  {!imgBroken ? (
                    <img
                      src={`/portraits/${t.id}.jpg`}
                      alt={c ? t.name : 'Terkunci'}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenIds((prev) => ({ ...prev, [t.id]: true }))}
                    />
                  ) : (
                    <div className="flex aspect-[3/4] w-full items-center justify-center rounded-md bg-purple-950 text-xs font-bold">
                      {c ? t.name : '???'}
                    </div>
                  )}
                  <div className="mt-1 truncate text-white">
                    {c ? t.name : '???'}
                  </div>
                  {c && (
                    <div className="truncate text-[10px] text-pink-200/85">
                      best #{c.bestRank}
                      {c.debut ? ' · debut' : ''}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <button type="button" className="pa-x" onClick={onClose}>
          Tutup
        </button>
      </div>

      {/* Interactive 3D Hologram Photocard Modal */}
      {inspect && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Inspeksi Hologram ${inspect.title}`}
          className="fixed inset-0 z-90 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setInspect(null)}
        >
          <div
            className="flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between gap-4 text-xs font-bold text-pink-200">
              <span>{inspect.edition}</span>
              <button
                type="button"
                onClick={() => setInspect(null)}
                aria-label="Tutup kartu hologram"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="holo-scene cursor-grab active:cursor-grabbing touch-none"
              onPointerMove={handleCardPointerMove}
              onPointerLeave={resetTilt}
              onPointerCancel={resetTilt}
            >
              <div
                className={`holo-card ${tilt.active ? 'tilting' : ''}`}
                style={{ transform: cardTransform }}
              >
                {/* Front Face */}
                <div className="holo-face bg-[#140724]">
                  <img
                    src={inspect.views ? inspect.views[viewIdx].src : inspect.image}
                    onError={(e) => {
                      const el = e.currentTarget;
                      const id = inspect.serial.split('-').pop();
                      if (inspect.views && !el.dataset.fb) {
                        el.dataset.fb = '1';
                        el.src = `/portraits/${id}.jpg`;
                      }
                    }}
                    alt={`${inspect.title} - ${inspect.edition}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />

                  {/* Dynamic Hologram Prism Overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 mix-blend-color-dodge opacity-65"
                    style={{
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65), rgba(244,114,182,0.28) 28%, rgba(56,189,248,0.25) 55%, rgba(250,204,21,0.18) 78%, transparent 100%)`,
                    }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 opacity-35"
                    style={{
                      background: `linear-gradient(${110 + tilt.ry * 2}deg, transparent 20%, rgba(255,255,255,0.45) 48%, rgba(232,121,249,0.35) 56%, transparent 78%)`,
                    }}
                  />

                  <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/40 bg-black/65 px-2 py-0.5 text-xs font-black text-amber-300 backdrop-blur-sm">
                    {LABEL[inspect.rarity]}
                  </div>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-3.5 text-left">
                    <div className="font-display text-lg font-black text-white">
                      {inspect.title}
                    </div>
                    <div className="text-[11px] font-bold text-pink-200">
                      {inspect.meta}
                    </div>
                    <div className="mt-0.5 font-mono-num text-[10px] font-bold text-amber-300">
                      {inspect.serial} · NATIONAL PRODUCER : XI
                    </div>
                  </div>
                </div>

                {/* Back Face */}
                <div className="holo-face holo-back flex flex-col items-center justify-between p-5 text-center">
                  <div className="text-[10px] font-extrabold tracking-[0.2em] text-amber-300 uppercase">
                    Official Collector Card
                  </div>

                  <div className="flex flex-col items-center gap-2.5">
                    <img
                      src="/logo-np.png?v=2"
                      alt="National Producer XI"
                      referrerPolicy="no-referrer"
                      className="h-24 w-24 object-contain drop-shadow"
                    />
                    <div className="font-display text-xl font-black text-white">
                      {inspect.title}
                    </div>
                    <div className="text-xs font-bold text-pink-200">
                      {inspect.subtitle}
                    </div>
                  </div>

                  <p className="rounded-xl border border-white/15 bg-black/30 p-3 text-xs italic leading-relaxed text-purple-100">
                    “{inspect.quote}”
                  </p>

                  <div className="w-full border-t border-white/15 pt-2.5 font-mono-num text-[10px] font-bold text-pink-200">
                    {inspect.serial} · {inspect.edition}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {inspect.views && (
                <button
                  type="button"
                  onClick={() => setViewIdx((v) => (v + 1) % inspect.views!.length)}
                  className="game-btn-pearl rounded-xl px-4 py-2.5 text-xs font-extrabold"
                >
                  {inspect.views[viewIdx].label} ⇄
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTone(987.77, 0.08);
                  setFlipped((v) => !v);
                }}
                className="game-btn-pink inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold"
              >
                <RotateCw className="h-4 w-4" />
                <span>{flipped ? 'Lihat Sisi Depan' : 'Putar Kartu (Balik)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setInspect(null)}
                className="game-btn-pearl rounded-xl px-4 py-2.5 text-xs font-extrabold"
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
