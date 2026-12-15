import React, { useEffect, useMemo, useState } from 'react';
import { GoogleSignInButton } from './GoogleSignInButton';
import { BADGE_CATALOG, ProducerRecords } from '../game/achievements';
import type { ChallengeDef } from '../game/challenges';
import { Settings as SettingsIcon, HelpCircle, ChevronDown, Globe, Image as ImageIcon, Maximize, Medal, Music, Sparkles, UserCheck, Volume2, VolumeX } from 'lucide-react';
import { LanguageSwitcher, useLanguage } from '../i18n';
import { localizeChallenge } from '../i18n/gameData';
import { LATEST_RELEASE } from '../data/changelog';
import { Trainee } from '../types/game';
import { createInitialTrainees } from '../data/roster';
import { GlobalDebutModal } from './GlobalDebutModal';
import { SettingsModal } from './SettingsModal';
import { GlobalDebutShowcase } from './GlobalDebutShowcase';
import type { LegalTab } from './LegalModal';
import { ProducerAvatar } from './ProducerAvatar';
import { ProducerAvatarModal } from './ProducerAvatarModal';
import {
  buildTopCenterMembers,
  buildGlobalDebutRankings,
  buildRecentDebutGroups,
} from '../game/globalDebut';
import {
  fetchGlobalLeaderboard,
  fetchGlobalTraineeStats,
  GlobalLeaderboardEntry,
  TraineeGlobalStat,
} from '../game/globalStats';

// Poster halaman utama yang berganti tiap 5 detik
const LANDING_POSTERS = [
  { src: '/assets/landing-bg.webp', alt: 'National Producer XI' },
  { src: '/assets/aistudio/1797101139290_4e14c4ab.jpg', alt: 'National Producer : XI — 96 Trainees Grand Showcase' },
] as const;

// Kilau emas yang berkelip di atas poster. [x%, y%, ukuran px, jeda s]
const SPARKS: [number, number, number, number][] = [
  [8, 6, 6, 0], [92, 9, 5, 1.2], [20, 20, 4, 2.1], [80, 24, 6, 0.6], [50, 3, 5, 1.7], [12, 38, 5, 2.8],
  [90, 40, 4, 0.3], [30, 12, 4, 3.3], [70, 14, 5, 2.4], [6, 56, 4, 1.5], [94, 58, 5, 3.0], [48, 46, 4, 0.9],
];

const CSS = `
.lp{--w:max(min(100vw,560px,calc((100dvh - 255px) * .63)),min(100vw,380px));min-height:100dvh;display:flex;flex-direction:column;align-items:center;color:#f6e7bd;
 background:#12061f;position:relative;overflow-x:clip;font-family:var(--font-sans)}
.lp-bgblur{transform:translate3d(calc(var(--px,0) * -16px),calc(var(--py,0) * -16px),0) scale(1.06);will-change:transform;position:fixed;inset:-30px;background-position:center;background-size:cover;filter:blur(26px) brightness(.45) saturate(1.2);z-index:0;transition:opacity .9s ease-in-out}
.lp-authbar{box-sizing:border-box;width:100%;padding:9px 12px;display:flex;flex-direction:column;gap:6px;border-radius:14px;
 background:linear-gradient(180deg,#2d124fe6,#190831eb);border:1px solid #e2b55677;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 4px 18px #0006,inset 0 1px 0 #ffffff1c}
.lp-authrow{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%}
.lp-authmeta{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.lp-authmeta strong{font-size:11.5px;font-weight:800;color:#ffe9a8;letter-spacing:.02em}
.lp-authmeta span{font-size:10.5px;color:#d9c8f4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lp-signout{border:1px solid #e2b55666;border-radius:999px;background:#ffffff10;color:#f6e7bd;font-size:11px;font-weight:700;padding:5px 11px;white-space:nowrap}
.lp-signout:hover{background:#e2b55622;border-color:#ffe6a0}
.lp-autherr{border-radius:8px;border:1px solid #fda4af66;background:#4c051988;padding:6px 10px;font-size:11px;font-weight:600;color:#ffe4e6}
.lp-stage{position:relative;z-index:1;width:var(--w);aspect-ratio:1449/2576;overflow:hidden;flex:none;box-shadow:0 0 60px #000a}
.lp-art{position:absolute;inset:0;background-position:center;background-size:100% 100%;transform-origin:50% 35%;animation:lp-drift 18s ease-in-out infinite alternate;transition:opacity .9s ease-in-out}
.lp-stage::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 80%,#221c32 100%),radial-gradient(ellipse at center,transparent 55%,#0008 100%)}
.lp-glint{position:absolute;left:-30%;top:4%;width:160%;height:34%;pointer-events:none;mix-blend-mode:screen;opacity:.5;
 background:linear-gradient(100deg,transparent 40%,#fff6d8aa 50%,transparent 60%);background-size:260% 100%;animation:lp-glint 7s ease-in-out 1.2s infinite}
.lp-spark{translate:calc(var(--px,0) * 10px) calc(var(--py,0) * 10px);position:absolute;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffe9a8 40%,transparent 70%);animation:lp-tw 3.4s ease-in-out infinite;pointer-events:none}
.lp-lang{position:absolute;left:3%;top:1.6%;z-index:3}
.lp-tools{position:absolute;right:3%;top:1.6%;z-index:3;display:flex;gap:8px}
.lp-panel{box-sizing:border-box;position:relative;z-index:2;width:var(--w);margin-top:calc(var(--w) * -.19);padding:0 clamp(14px,5vw,30px) 22px;display:flex;flex-direction:column;gap:9px;
 background:linear-gradient(180deg,transparent,#221c32 22px)}
.lp-row{display:grid;gap:8px}
.lp-outline{border:1px solid #e2b55699;border-radius:12px;background:transparent;color:#f6e7bd;font-weight:700;font-size:13px;padding:10px;letter-spacing:.03em}
.lp-outline:hover{background:#e2b55618;border-color:#ffe6a0}
.lp-tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.lp-tile{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;border:1px solid #e2b55666;border-radius:14px;padding:11px 12px;color:#f6e7bd;
 background:linear-gradient(180deg,#3a1766cc,#1c0a38cc);box-shadow:0 4px 14px #0005,inset 0 1px 0 #ffffff1c}
.lp-tile svg{color:#ffd54a;margin-bottom:4px}
.lp-tile b{font-size:13.5px;font-weight:800;letter-spacing:.02em}
.lp-tile small{font-size:11px;color:#cdb8ee}
.lp-tile:hover{transform:translateY(-2px);border-color:#ffe6a0}
.lp-tile-wide{grid-column:1/-1;flex-direction:row;align-items:center;gap:8px}
.lp-tile-wide svg{margin:0}
.lp-tile-wide small{margin-left:auto}
.lp-global{display:flex;align-items:center;gap:8px;width:100%;border:1px solid #e2b55666;border-radius:12px;padding:11px 14px;color:#fff0b8;font-weight:800;font-size:13px;background:linear-gradient(180deg,#2c1250cc,#180a30cc)}
.lp button{font-family:inherit;cursor:pointer;transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .25s,filter .25s,background-position .6s;-webkit-tap-highlight-color:transparent}
.lp-gold{border:1px solid #fff0b8;border-radius:14px;color:#2b0f45;font-weight:900;letter-spacing:.06em;font-size:16px;padding:14px 12px;text-transform:uppercase;
 background:linear-gradient(115deg,#f9e7a6 0%,#e2b556 38%,#fff1b8 52%,#d29a38 70%,#b9852b 100%);background-size:240% 100%;background-position:0 0;
 box-shadow:0 6px 22px #e2b55655,inset 0 1px 0 #fff9,inset 0 -3px 0 #8a5d17}
.lp-gold:hover{background-position:100% 0;transform:translateY(-2px);box-shadow:0 10px 28px #e2b55688,inset 0 1px 0 #fff9,inset 0 -3px 0 #8a5d17}
.lp-glass{border:1px solid #e2b55699;border-radius:12px;color:#f6e7bd;font-weight:700;letter-spacing:.03em;font-size:13px;padding:11px 8px;
 background:linear-gradient(180deg,#3a1766cc,#1c0a38cc);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 4px 16px #0006,inset 0 1px 0 #ffffff22}
.lp-glass:hover{transform:translateY(-2px);border-color:#ffe6a0;box-shadow:0 8px 22px #e2b55633,inset 0 1px 0 #ffffff33}
.lp button:active{transform:scale(.97)}
.lp-round{width:38px;height:38px;border-radius:50%;padding:0;display:inline-flex;align-items:center;justify-content:center}
.lp-link{background:none;border:0;color:#c9b7e8;font-size:11px;text-decoration:underline;text-underline-offset:3px;opacity:.8;padding:4px}
.lp-legal{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 6px;margin-top:2px}
.lp-legal button{background:none;border:0;color:#d6c6f2;font-size:11.5px;font-weight:600;padding:8px 6px;min-height:36px;opacity:.85;text-decoration:underline;text-underline-offset:3px}
.lp-legal button:hover{opacity:1;color:#ffe9a8}
.lp-legal span{color:#b79a5a;font-size:11px;opacity:.7;user-select:none}
.lp-foot{text-align:center;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:#b79a5a;margin:2px 0 0}
.lp-in{animation:lp-up .7s cubic-bezier(.2,.8,.2,1) both}
@keyframes lp-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes lp-drift{from{transform:scale(1)}to{transform:scale(1.035) translateY(-.6%)}}
@keyframes lp-glint{0%,55%{background-position:140% 0}100%{background-position:-60% 0}}
@keyframes lp-tw{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.lp-art,.lp-glint,.lp-spark,.lp-in{animation:none}.lp-art,.lp-bgblur{transition:none}}
`;

interface TitleScreenProps {
  hasSavedGame: boolean;
  muted?: boolean;
  badgeCount?: number;
  challengeUnlocked?: boolean;
  activeChallenge?: ChallengeDef;
  onOpenChallenge?: () => void;
  onContinue: () => void;
  onStartNewGame: () => void;
  onOpenFreePlay: () => void;
  onOpenProfile?: () => void;
  onOpenHallOfFame?: () => void;
  onOpenGallery: () => void;
  onOpenTutorial?: () => void;
  onOpenWhatsNew?: () => void;
  onOpenLegal?: (tab: LegalTab) => void;
  albumCount?: number;
  collectorTotal?: number;
  producerName?: string | null;
  onEditProducerName?: () => void;
  isGuest?: boolean;
  isDeveloper?: boolean;
  onOpenDevPanel?: () => void;
  onSignOut?: () => void;
  onToggleMute?: () => void;
  onResetGame?: () => void;
  records?: ProducerRecords;
  trainees?: Trainee[];
  globalSyncTick?: number;
  producerUid?: string | null;
  onGlobalHubChanged?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedGame,
  muted = false,
  badgeCount = 0,
  challengeUnlocked = false,
  activeChallenge,
  onOpenChallenge,
  onContinue,
  onStartNewGame,
  onOpenFreePlay,
  onOpenProfile,
  onOpenHallOfFame,
  onOpenGallery,
  albumCount = 0,
  collectorTotal,
  producerName,
  onEditProducerName,
  onOpenTutorial,
  onOpenWhatsNew,
  onOpenLegal,
  isGuest = false,
  isDeveloper = false,
  onOpenDevPanel,
  onSignOut,
  onToggleMute,
  onResetGame,
  records,
  trainees = [],
  globalSyncTick = 0,
  producerUid = null,
  onGlobalHubChanged,
}) => {
  const { tr } = useLanguage();
  const [globalOpen, setGlobalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [globalDebutOpen, setGlobalDebutOpen] = useState(false);
  const [globalDebutTab, setGlobalDebutTab] = useState<'CENTERS' | 'GROUPS' | 'MEMBERS'>('CENTERS');
  const [cloudStats, setCloudStats] = useState<TraineeGlobalStat[]>([]);
  const [cloudLeaderboard, setCloudLeaderboard] = useState<GlobalLeaderboardEntry[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [posterIdx, setPosterIdx] = useState(0);
  const [cloudRefreshTick, setCloudRefreshTick] = useState(0);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPosterIdx((prev) => (prev + 1) % LANDING_POSTERS.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let mounted = true;
    void fetchGlobalTraineeStats()
      .then((s) => {
        if (mounted && s) setCloudStats(s);
      })
      .catch(() => {});
    void fetchGlobalLeaderboard('SEASON')
      .then((lb) => {
        if (mounted && lb) setCloudLeaderboard(lb);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [globalOpen, cloudRefreshTick, globalSyncTick]);

  const rosterList = useMemo(
    () => (trainees && trainees.length >= 96 ? trainees : createInitialTrainees()),
    [trainees]
  );

  const topCenters = useMemo(
    () => buildTopCenterMembers(cloudStats, rosterList),
    [cloudStats, rosterList]
  );

  const recentGroups = useMemo(
    () => buildRecentDebutGroups(cloudLeaderboard, records, rosterList),
    [cloudLeaderboard, records, rosterList]
  );

  const debutRankings = useMemo(
    () => buildGlobalDebutRankings(cloudStats, rosterList, 'ALL'),
    [cloudStats, rosterList]
  );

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

  const d = (n: number): React.CSSProperties => ({ animationDelay: `${0.25 + n * 0.09}s` });
  const locChallenge = activeChallenge ? localizeChallenge(activeChallenge) : undefined;

  // Parallax halus: latar buram dan kilau bergeser mengikuti jari/kursor
  const onParallax = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--px', String(((e.clientX / window.innerWidth) * 2 - 1).toFixed(3)));
    el.style.setProperty('--py', String(((e.clientY / window.innerHeight) * 2 - 1).toFixed(3)));
  };

  return (
    <div className="lp" onPointerMove={onParallax}>
      <style>{CSS}</style>
      {LANDING_POSTERS.map((p, idx) => (
        <div
          key={`blur-${p.src}`}
          className="lp-bgblur"
          aria-hidden="true"
          style={{
            backgroundImage: `url(${p.src})`,
            opacity: posterIdx === idx ? 1 : 0,
          }}
        />
      ))}

      <div className="lp-stage">
        {LANDING_POSTERS.map((p, idx) => (
          <div
            key={p.src}
            className="lp-art"
            role={posterIdx === idx ? 'img' : undefined}
            aria-label={posterIdx === idx ? p.alt : undefined}
            aria-hidden={posterIdx !== idx}
            style={{
              backgroundImage: `url(${p.src})`,
              opacity: posterIdx === idx ? 1 : 0,
            }}
          />
        ))}
        <div className="lp-glint" aria-hidden="true" />
        {SPARKS.map(([x, y, sz, dl], i) => (
          <span key={i} className="lp-spark" aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, width: sz, height: sz, animationDelay: `${dl}s` }} />
        ))}
        <div className="lp-lang">
          <LanguageSwitcher variant="title" />
        </div>
        <div className="lp-tools">
          {onToggleMute && (
            <button
              type="button"
              tabIndex={-1}
              className="lp-glass lp-round"
              aria-label={muted ? tr('Aktifkan suara', 'Unmute audio', '음소거 해제', '音声をオンにする') : tr('Bisukan suara', 'Mute audio', '음소거', 'ミュート')}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
            >
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
          )}
          {onOpenTutorial && (
            <button type="button" className="lp-glass lp-round" aria-label={tr('Cara bermain', 'How to play', '게임 방법', '遊び方')} onClick={onOpenTutorial}>
              <HelpCircle size={17} />
            </button>
          )}
          <button type="button" className="lp-glass lp-round" aria-label={tr('Pengaturan', 'Settings', '설정', '設定')} onClick={() => setSettingsOpen(true)}>
            <SettingsIcon size={17} />
          </button>
          <button type="button" className="lp-glass lp-round" aria-label={tr('Layar penuh', 'Fullscreen', '전체 화면', '全画面表示')} onClick={toggleFullscreen}>
            <Maximize size={17} />
          </button>
        </div>
      </div>

      <div className="lp-panel">
        {((producerName && onSignOut) || (!producerName && isGuest)) && (
          <div className="lp-authbar lp-in" style={d(0)}>
            {producerName && onSignOut ? (
              <div className="lp-authrow">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <ProducerAvatar
                    uid={producerUid}
                    size="sm"
                    editable
                    onClick={() => setAvatarModalOpen(true)}
                    alt={tr(
                      'Lihat atau ganti foto profil',
                      'View or change profile photo',
                      '프로필 사진 보기 또는 변경',
                      'プロフィール写真を見る・変更'
                    )}
                  />
                  <div className="lp-authmeta">
                    <strong>
                      {isDeveloper
                        ? 'Developer'
                        : tr('Produser Terhubung', 'Signed-in Producer', '로그인된 프로듀서', 'ログイン済み')}
                    </strong>
                    <span>
                      {onEditProducerName ? (
                        <button
                          type="button"
                          className="lp-link"
                          style={{ opacity: 1, fontSize: 12, padding: 0, textAlign: 'left', color: '#fff3c4', fontWeight: 700 }}
                          onClick={onEditProducerName}
                          title={tr('Ganti nama produser', 'Change producer name', '프로듀서 이름 변경', 'プロデューサー名を変更')}
                        >
                          {producerName} ✎
                        </button>
                      ) : (
                        producerName
                      )}
                    </span>
                  </div>
                </div>
                <button type="button" className="lp-signout" onClick={onSignOut}>
                  {tr('Keluar Akun', 'Sign Out', '로그아웃', 'ログアウト')}
                </button>
              </div>
            ) : (
              <>
                <div className="lp-authrow">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <ProducerAvatar
                      uid={producerUid}
                      size="sm"
                      editable
                      onClick={() => setAvatarModalOpen(true)}
                      alt={tr(
                        'Lihat atau ganti foto profil',
                        'View or change profile photo',
                        '프로필 사진 보기 또는 변경',
                        'プロフィール写真を見る・変更'
                      )}
                    />
                    <div className="lp-authmeta">
                      <strong>{tr('Mode Tamu', 'Guest Mode', '게스트 모드', 'ゲストモード')}</strong>
                      <span>
                        {tr(
                          'Masuk agar progres & skor tersimpan',
                          'Sign in to save progress & scores',
                          '진행도와 점수를 저장하려면 로그인',
                          '進行状況とスコアを保存'
                        )}
                      </span>
                    </div>
                  </div>
                  <GoogleSignInButton variant="header" onError={setAuthError} />
                </div>
                {authError && (
                  <div role="alert" className="lp-autherr">
                    {authError}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* CTA utama: satu tombol emas besar */}
        <div className="lp-in" style={{ ...d(0.4), display: 'flex', flexDirection: 'column', gap: 8 }}>
          {hasSavedGame ? (
            <>
              <button type="button" className="lp-gold" onClick={onContinue}>
                {tr('▶ Lanjutkan', '▶ Continue', '▶ 이어하기', '▶ 続ける')}
              </button>
              <button type="button" data-start="true" className="lp-outline" onClick={onStartNewGame}>
                {tr('Mulai musim baru', 'Start a new season', '새 시즌 시작', '新シーズンを始める')}
              </button>
            </>
          ) : (
            <button type="button" data-start="true" className="lp-gold" onClick={onStartNewGame}>
              {tr('▶ Mulai Baru', '▶ New Season', '▶ 새 시즌 시작', '▶ 新シーズン開始')}
            </button>
          )}
        </div>

        {/* Menu: kisi ubin ikon yang rapi */}
        <div className="lp-tiles lp-in" style={d(1.4)}>
          <button type="button" className="lp-tile" onClick={onOpenFreePlay}>
            <Music size={20} />
            <b>{tr('Arcade', 'Arcade', '아케이드', 'アーケード')}</b>
            <small>{tr('Panggung bebas', 'Free stage', '프리 스테이지', 'フリーステージ')}</small>
          </button>
          <button type="button" className="lp-tile" onClick={onOpenGallery}>
            <ImageIcon size={20} />
            <b>{tr('Galeri 96 Trainee', 'Galeri 96 Trainee', '96명 연습생 갤러리', '96名練習生ギャラリー')}</b>
            <small>Group K - J - G</small>
          </button>
          <button
            type="button"
            className={`lp-tile ${!(challengeUnlocked && onOpenChallenge) ? 'lp-tile-wide' : ''}`}
            onClick={onOpenProfile ?? onOpenHallOfFame}
          >
            <UserCheck size={20} />
            <b>{tr('Profile Producer', 'Producer Profile', '프로듀서 프로필', 'プロデューサープロフィール')}</b>
            <small className="font-mono-num">
              {badgeCount}/{BADGE_CATALOG.length} · {collectorTotal ? `${albumCount}/${collectorTotal}` : albumCount}
            </small>
          </button>
          {challengeUnlocked && onOpenChallenge && (
            <button type="button" className="lp-tile" onClick={onOpenChallenge}>
              <Medal size={20} />
              <b>
                {locChallenge
                  ? `${locChallenge.icon} ${locChallenge.title}`
                  : tr('Mode Tantangan', 'Challenge Mode', '챌린지 모드', 'チャレンジモード')}
              </b>
              <small>
                {locChallenge
                  ? tr('Tantangan aktif', 'Active challenge', '진행 중', '挑戦中')
                  : 'New Game+'}
              </small>
            </button>
          )}
        </div>

        {/* Debut global: ringkas dulu, buka saat dibutuhkan */}
        <div className="lp-in" style={d(2)}>
          <button type="button" className="lp-global" aria-expanded={globalOpen} onClick={() => setGlobalOpen((v) => !v)}>
            <Globe size={16} />
            <span>{tr('Debut Global', 'Global Debuts', '글로벌 데뷔', 'グローバルデビュー')}</span>
            <ChevronDown size={16} style={{ marginLeft: 'auto', transform: globalOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
          </button>
          {globalOpen && (
            <div style={{ marginTop: 8 }}>
              <GlobalDebutShowcase
                topCenters={topCenters}
                recentGroups={recentGroups}
                debutRankings={debutRankings}
                onOpenDetail={(targetTab) => {
                  setGlobalDebutTab(targetTab);
                  setGlobalDebutOpen(true);
                }}
              />
            </div>
          )}
        </div>
        {isDeveloper && onOpenDevPanel && (
          <button
            type="button"
            className="lp-glass lp-in"
            style={{ ...d(2), fontSize: 13, borderColor: '#ffd54a', color: '#ffe9a8' }}
            onClick={onOpenDevPanel}
          >
            {tr('🛡️ Panel Developer · Unlock & Loncat Episode', '🛡️ Developer Panel · Unlocks & Stage Jump', '🛡️ 개발자 패널 · 전체 해제 및 이동', '🛡️ 開発者パネル · 全解放・ジャンプ')}
          </button>
        )}
        {hasSavedGame && onResetGame && (
          <button
            type="button"
            className="lp-link lp-in"
            style={d(3)}
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              onResetGame();
            }}
          >
            {confirmReset
              ? tr(
                  'Tap lagi untuk menghapus semua progres',
                  'Tap again to erase all progress',
                  '다시 탭하면 모든 진행 데이터가 초기화됩니다',
                  'もう一度タップして全進行状況を削除',
                )
              : tr('Reset akun game', 'Reset save data', '저장 데이터 초기화', 'セーブデータ初期化')}
          </button>
        )}
        {onOpenWhatsNew && (
          <div className="lp-in" style={{ ...d(3.5), display: 'flex', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={onOpenWhatsNew}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e2b556]/45 bg-[#2d124f]/70 px-3.5 py-1.5 text-[11.5px] font-bold text-[#ffe9a8] transition hover:border-[#ffe6a0] hover:bg-[#3a1766]"
            >
              <Sparkles size={13} />
              <span>
                {LATEST_RELEASE.version} · {tr('Info Update Terbaru', "What's New", '업데이트 정보', 'アップデート情報')}
              </span>
            </button>
          </div>
        )}
        {onOpenLegal && (
          <nav
            aria-label={tr('Dokumen Legal', 'Legal Documents', '법적 고지', '法的情報')}
            className="lp-legal lp-in"
            style={d(3.9)}
          >
            <button type="button" onClick={() => onOpenLegal('PRIVACY')}>
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => onOpenLegal('TERMS')}>
              Terms of Use
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => onOpenLegal('DISCLAIMER')}>
              Disclaimer
            </button>
          </nav>
        )}
        <p className="lp-foot lp-in" style={d(4)}>Presented by KepsDev ©2027</p>
      </div>

      <GlobalDebutModal
        open={globalDebutOpen}
        onClose={() => setGlobalDebutOpen(false)}
        roster={rosterList}
        records={records}
        initialTab={globalDebutTab}
        isDeveloper={isDeveloper}
        onPosted={() => {
          setCloudRefreshTick((n) => n + 1);
          onGlobalHubChanged?.();
        }}
      />
      <ProducerAvatarModal
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        uid={producerUid}
        producerName={producerName}
      />
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
};
