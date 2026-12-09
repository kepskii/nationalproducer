import React, { useState } from 'react';

// Wajah trainee mengelilingi siluet berlian logo, simetris kiri-kanan & atas-bawah. [x, y, ukuran] pada bidang 390 x 540.
const LEFT: [number, number, number][] = [
  [38, 48, 56], [112, 34, 46], [42, 126, 52], [108, 102, 48], [26, 206, 44],
  [26, 334, 44], [42, 414, 52], [108, 438, 48], [38, 492, 56], [112, 506, 46],
];
const SPOTS: [number, number, number][] = [
  [195, 42, 54],
  ...LEFT.flatMap(([x, y, d]): [number, number, number][] => [[x, y, d], [390 - x, y, d]]),
  [195, 498, 54],
];
// selang-seling K, J, G
const face = (i: number) => `${'KJG'[i % 3]}${String(Math.floor(i / 3) + 1).padStart(2, '0')}`;

const CSS = `
.lp{min-height:100dvh;display:flex;flex-direction:column;align-items:center;gap:10px;padding:10px 10px 14px;overflow-x:clip;color:#35103f;
 background-color:#f7f2fb;
 background-image:linear-gradient(135deg,#35103f 0 9%,#6b2a8a 9% 14%,transparent 14% 86%,#6b2a8a 86% 91%,#35103f 91%),radial-gradient(#d9c6e8 2px,transparent 2.5px);
 background-size:100% 100%,22px 22px}
.lp-bar{align-self:stretch;display:flex;justify-content:flex-end;flex-wrap:wrap;gap:6px}
.lp button{cursor:pointer;font-weight:800;border-radius:10px;border:2px solid #4a154f;background:#fff;color:#35103f;padding:8px 12px;font-size:13px}
.lp button.lp-main{background:#4a154f;color:#fff;font-size:18px;padding:13px}
.lp-tag{background:#4a154f;color:#fff;font-weight:800;font-size:12px;letter-spacing:1px;padding:6px 22px;clip-path:polygon(6% 0,94% 0,100% 50%,94% 100%,6% 100%,0 50%)}
.lp-field{position:relative;width:min(100%,460px);aspect-ratio:390/540;flex:none}
.lp-field .lp-face{position:absolute;aspect-ratio:1;transform:translate(-50%,-50%)}
.lp-face img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 2px #7b3a99;animation:lp-pop .5s both}
.lp-logo{position:absolute;left:13%;width:74%;top:50%;transform:translateY(-50%);pointer-events:none;filter:drop-shadow(0 8px 18px #4a154f55);animation:lp-logo-enter .85s cubic-bezier(.22,1,.36,1) both,lp-logo-idle 4.4s ease-in-out .85s infinite}
@keyframes lp-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
@keyframes lp-logo-enter{from{opacity:0;transform:translateY(-50%) scale(.9)}to{opacity:1;transform:translateY(-50%) scale(1)}}
@keyframes lp-logo-idle{0%,100%{transform:translateY(-50%) scale(1)}50%{transform:translateY(calc(-50% - 4px)) scale(1.016)}}
@media (prefers-reduced-motion:reduce){.lp-logo,.lp-face img{animation:none}}
`;

interface TitleScreenProps {
  hasSavedGame: boolean;
  muted?: boolean;
  badgeCount?: number;
  onContinue: () => void;
  onStartNewGame: () => void;
  onOpenFreePlay: () => void;
  onOpenHallOfFame: () => void;
  onOpenGallery: () => void;
  onOpenAlbum?: () => void;
  albumCount?: number;
  onToggleMute?: () => void;
  onResetGame?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedGame,
  muted = false,
  badgeCount = 0,
  onContinue,
  onStartNewGame,
  onOpenFreePlay,
  onOpenHallOfFame,
  onOpenGallery,
  onOpenAlbum,
  albumCount = 0,
  onToggleMute,
  onResetGame,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    } catch {
      // ignore if fullscreen denied
    }
  };

  return (
    <div className="lp">
      <style>{CSS}</style>
      <div className="lp-bar">
        <button type="button" onClick={onOpenGallery}>Galeri 96 Peserta</button>
        <button type="button" onClick={onOpenHallOfFame}>
          Hall of Fame ({badgeCount}/8)
        </button>
        {onOpenAlbum && (
          <button type="button" onClick={onOpenAlbum}>
            Photocard ({albumCount}/96 · +6 Full Body)
          </button>
        )}
        <button type="button" onClick={toggleFullscreen}>Layar penuh</button>
        {onToggleMute && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
          >
            {muted ? 'Bisu' : 'Suara'}
          </button>
        )}
      </div>

      <div className="lp-tag">PROYEK IDOL K · J · G</div>
      <div className="lp-field">
        {SPOTS.map(([x, y, d], i) => (
          <div key={i} className="lp-face" aria-hidden="true" style={{ left: `${x / 3.9}%`, top: `${y / 5.4}%`, width: `${d / 3.9}%` }}>
            <img src={`/portraits/${face(i)}.jpg`} alt="" style={{ animationDelay: `${i * 0.05}s` }} />
          </div>
        ))}
        <img className="lp-logo" src="/logo-np.png?v=2" alt="National Producer XI" />
      </div>
      <div className="lp-tag">96 KONTESTAN · 11 KURSI DEBUT</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 'min(100%,340px)' }}>
        {hasSavedGame && (
          <button type="button" className="lp-main" onClick={onContinue}>Lanjutkan</button>
        )}
        <button type="button" data-start="true" className={hasSavedGame ? '' : 'lp-main'} onClick={onStartNewGame}>
          ▶ Mulai Baru
        </button>
        <button type="button" onClick={onOpenFreePlay}>
          ♪ Panggung Bebas (Arcade)
        </button>
        {hasSavedGame && onResetGame && (
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              onResetGame();
            }}
          >
            {confirmReset ? 'Tap Lagi untuk Reset' : 'Reset Akun Game'}
          </button>
        )}
      </div>

      <p style={{ fontSize: 11, fontWeight: 700, margin: 0, background: '#fff', padding: '2px 10px', borderRadius: 99 }}>
        Presented by KepsDev ©2027
      </p>
    </div>
  );
};
