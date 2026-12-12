import React, { useEffect, useState } from 'react';
import { Trainee } from '../types/game';

/** Jenis suasana adegan sinematik (latar + efek + perlakuan potret). */
export type SceneKind =
  | 'dorm'
  | 'practice'
  | 'stage'
  | 'rumor'
  | 'injury'
  | 'rival'
  | 'friend'
  | 'eliminated'
  | 'home';

interface Look {
  bg: string;
  glow: string;
  filter: string;
  chips?: string[];
  rain?: boolean;
  pulse?: boolean;
}

const LOOKS: Record<SceneKind, Look> = {
  dorm: { bg: 'linear-gradient(180deg,#2a1d4a 0%,#4a2f63 55%,#7a4a5e 100%)', glow: 'rgba(255,200,140,.35)', filter: 'none' },
  practice: { bg: 'linear-gradient(180deg,#201436 0%,#3a2455 45%,#6b4a45 46%,#3b2a2a 100%)', glow: 'rgba(255,230,180,.35)', filter: 'none' },
  stage: { bg: 'radial-gradient(ellipse at 50% 0%,#6b2fa8 0%,#2a0f4d 50%,#0b0418 100%)', glow: 'rgba(255,213,74,.35)', filter: 'none' },
  rumor: { bg: 'linear-gradient(180deg,#0e1330 0%,#1b1f4a 60%,#3a1530 100%)', glow: 'rgba(120,170,255,.4)', filter: 'saturate(.8)', chips: ['🔥 TRENDING #1', '💬 99+', '😡 Fakta?!', '🔍 Viral'] },
  injury: { bg: 'linear-gradient(180deg,#1a0a14 0%,#3a0f1c 70%,#150509 100%)', glow: 'rgba(255,80,90,.35)', filter: 'saturate(.7) contrast(1.05)', pulse: true },
  rival: { bg: 'linear-gradient(115deg,#2a0f4d 0%,#2a0f4d 48%,#5a1030 52%,#240812 100%)', glow: 'rgba(255,120,140,.3)', filter: 'none' },
  friend: { bg: 'linear-gradient(180deg,#0d1236 0%,#1a2150 55%,#3a2a4a 100%)', glow: 'rgba(255,214,150,.4)', filter: 'none' },
  eliminated: { bg: 'linear-gradient(180deg,#15131c 0%,#24222e 60%,#0b0a10 100%)', glow: 'rgba(160,170,200,.2)', filter: 'grayscale(1) brightness(.8)', rain: true },
  home: { bg: 'linear-gradient(180deg,#ff9a6b 0%,#c0587a 45%,#3a2060 100%)', glow: 'rgba(255,220,160,.5)', filter: 'sepia(.15)' },
};

const CSS = `
.sc{position:absolute;inset:0;overflow:hidden}
.sc-glow{position:absolute;left:50%;top:38%;width:120%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;filter:blur(40px);animation:sc-breathe 6s ease-in-out infinite}
@keyframes sc-breathe{0%,100%{opacity:.7;transform:translate(-50%,-50%) scale(1)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}}
.sc-vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(0,0,0,.7) 100%);pointer-events:none}
.sc-pulse{position:absolute;inset:0;box-shadow:inset 0 0 120px 20px rgba(255,40,60,.5);animation:sc-heart 1.3s ease-in-out infinite;pointer-events:none}
@keyframes sc-heart{0%,100%{opacity:.25}15%{opacity:.8}30%{opacity:.3}45%{opacity:.7}}
.sc-chip{position:absolute;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(4px);animation:sc-float 7s ease-in-out infinite}
@keyframes sc-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
.sc-rain{position:absolute;inset:-20% 0 0 0;background-image:repeating-linear-gradient(105deg,rgba(200,210,255,.18) 0 1px,transparent 1px 14px);background-size:100% 100%;animation:sc-rain .6s linear infinite;opacity:.6}
@keyframes sc-rain{from{background-position:0 0}to{background-position:-14px 40px}}
.sc-portrait{position:relative;width:min(58vw,240px,30dvh);aspect-ratio:1;border-radius:28px;overflow:hidden;border:3px solid rgba(255,255,255,.85);box-shadow:0 18px 50px rgba(0,0,0,.6);animation:sc-kb 12s ease-in-out infinite alternate}
@keyframes sc-kb{from{transform:scale(1) translateY(0)}to{transform:scale(1.04) translateY(-4px)}}
.sc-portrait img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.sc-sil{position:absolute;bottom:8%;width:22%;aspect-ratio:.5;border-radius:50% 50% 12% 12%/30% 30% 5% 5%;background:rgba(10,4,20,.55)}
.sc-fade{animation:sc-in .6s both}
@keyframes sc-in{from{opacity:0}to{opacity:1}}
`;

/** Latar sinematik: gradasi, cahaya, partikel & siluet dibuat dengan CSS (tanpa file gambar). */
export const SceneBackdrop: React.FC<{ kind: SceneKind }> = ({ kind }) => {
  const look = LOOKS[kind];
  // Opsional: taruh gambar sendiri di public/scenes/<kind>.jpg untuk menggantikan latar CSS
  const [custom, setCustom] = useState(false);
  useEffect(() => {
    setCustom(false);
    const img = new Image();
    img.onload = () => setCustom(true);
    img.src = `/scenes/${kind}.jpg`;
  }, [kind]);
  return (
    <div
      className="sc"
      aria-hidden="true"
      style={custom ? { background: `#000 url(/scenes/${kind}.jpg) center / cover no-repeat` } : { background: look.bg }}
    >
      <style>{CSS}</style>
      {!custom && <div className="sc-glow" style={{ background: look.glow }} />}
      {!custom && kind === 'rival' && <div className="sc-sil" style={{ right: '8%' }} />}
      {!custom && kind === 'friend' && <div className="sc-sil" style={{ left: '10%', width: '18%' }} />}
      {look.chips?.map((c, i) => (
        <span key={c} className="sc-chip" style={{ left: `${10 + ((i * 23) % 70)}%`, top: `${8 + ((i * 17) % 30)}%`, animationDelay: `${i * 0.9}s` }}>
          {c}
        </span>
      ))}
      {look.rain && <div className="sc-rain" />}
      {look.pulse && <div className="sc-pulse" />}
      <div className="sc-vig" />
    </div>
  );
};

/** Adegan: latar sinematik + potret bias (foto yang sudah ada) di tengah. */
export const SceneStage: React.FC<{ kind: SceneKind; bias: Trainee; caption?: string; hidePortrait?: boolean }> = ({ kind, bias, caption, hidePortrait }) => {
  const look = LOOKS[kind];
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="sc-fade"
      key={kind + bias.id}
      style={{ position: 'relative', margin: '0 auto', height: '46dvh', minHeight: 280, width: '100%', maxWidth: 1024, overflow: 'hidden', borderRadius: 24, border: '1px solid rgba(255,255,255,.15)', boxShadow: '0 14px 50px rgba(0,0,0,.55)' }}
    >
      <SceneBackdrop kind={kind} />
      {!hidePortrait && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <div className="sc-portrait" style={{ filter: look.filter }}>
            {!failed ? (
              <img src={`/portraits/${bias.id}.jpg`} alt={bias.name} onError={() => setFailed(true)} referrerPolicy="no-referrer" />
            ) : (
              <div style={{ width: '100%', height: '100%', background: bias.appearance.outfitAccent }} />
            )}
          </div>
          {caption && <div style={{ borderRadius: 999, background: 'rgba(0,0,0,.45)', padding: '4px 12px', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,.9)' }}>{caption}</div>}
        </div>
      )}
    </div>
  );
};
