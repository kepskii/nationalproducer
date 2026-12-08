import React, { useState } from 'react';

// Wajah trainee di poster: selang-seling K, J, G. Baris disusun seperti poster survival show.
const face = (i: number) => `${'KJG'[i % 3]}${String(Math.floor(i / 3) + 1).padStart(2, '0')}`;

function rows(sizes: number[], from: number) {
  let n = from;
  return sizes.map((size) => Array.from({ length: size }, () => face(n++ % 96)));
}

const TOP_ROWS = rows([5, 6, 7], 0);
const BOTTOM_ROWS = rows([7, 6, 5], 18);

const CSS = `
.lp{min-height:100dvh;display:flex;flex-direction:column;align-items:center;gap:10px;padding:10px 10px 14px;overflow-x:clip;color:#35103f;
 background-color:#f7f2fb;
 background-image:linear-gradient(135deg,#35103f 0 9%,#6b2a8a 9% 14%,transparent 14% 86%,#6b2a8a 86% 91%,#35103f 91%),radial-gradient(#d9c6e8 2px,transparent 2.5px);
 background-size:100% 100%,22px 22px}
.lp-bar{align-self:stretch;display:flex;justify-content:flex-end;flex-wrap:wrap;gap:6px}
.lp button{cursor:pointer;font-weight:800;border-radius:10px;border:2px solid #4a154f;background:#fff;color:#35103f;padding:8px 12px;font-size:13px}
.lp button.lp-main{background:#4a154f;color:#fff;font-size:18px;padding:13px}
.lp-tag{background:#4a154f;color:#fff;font-weight:800;font-size:12px;letter-spacing:1px;padding:6px 22px;clip-path:polygon(6% 0,94% 0,100% 50%,94% 100%,6% 100%,0 50%)}
.lp-row{display:flex;justify-content:center;gap:4px}
.lp-row img{width:clamp(38px,11.5vw,70px);aspect-ratio:1;object-fit:cover;object-position:top;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 2px #7b3a99;animation:lp-pop .5s both}
.lp-logo{width:min(92vw,460px);height:auto;filter:drop-shadow(0 8px 18px #4a154f55);background:#fff0;margin:2px 0}
@keyframes lp-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
`;

const Faces: React.FC<{ list: string[][]; delay: number }> = ({ list, delay }) => (
  <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
    {list.map((row, r) => (
      <div className="lp-row" key={r}>
        {row.map((id, c) => (
          <img key={id} src={`/portraits/${id}.jpg`} alt="" style={{ animationDelay: `${delay + (r + c) * 0.06}s` }} />
        ))}
      </div>
    ))}
  </div>
);

interface TitleScreenProps {
  hasSavedGame: boolean;
  muted?: boolean;
  onContinue: () => void;
  onStartNewGame: () => void;
  onOpenGallery: () => void;
  onToggleMute?: () => void;
  onResetGame?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedGame,
  muted = false,
  onContinue,
  onStartNewGame,
  onOpenGallery,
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
      <Faces list={TOP_ROWS} delay={0} />
      <img className="lp-logo" src="/logo-np.png" alt="National Produce IX" />
      <Faces list={BOTTOM_ROWS} delay={0.4} />
      <div className="lp-tag">96 KONTESTAN · 11 KURSI DEBUT</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 'min(100%,340px)' }}>
        {hasSavedGame && (
          <button type="button" className="lp-main" onClick={onContinue}>Lanjutkan</button>
        )}
        <button type="button" data-start="true" className={hasSavedGame ? '' : 'lp-main'} onClick={onStartNewGame}>
          ▶ Mulai Baru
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
