import React, { useEffect, useMemo, useState } from 'react';
import { GoogleSignInButton } from './GoogleSignInButton';
import { BADGE_CATALOG, ProducerRecords } from '../game/achievements';
import type { ChallengeDef } from '../game/challenges';
import { Globe, Maximize, Volume2, VolumeX } from 'lucide-react';
import { LanguageSwitcher, useLanguage } from '../i18n';
import { localizeChallenge } from '../i18n/gameData';
import { Trainee } from '../types/game';
import { createInitialTrainees } from '../data/roster';
import { GlobalDebutModal } from './GlobalDebutModal';
import { GlobalDebutShowcase } from './GlobalDebutShowcase';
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

// Kilau emas yang berkelip di atas poster. [x%, y%, ukuran px, jeda s]
const SPARKS: [number, number, number, number][] = [
  [8, 6, 6, 0], [92, 9, 5, 1.2], [20, 20, 4, 2.1], [80, 24, 6, 0.6], [50, 3, 5, 1.7], [12, 38, 5, 2.8],
  [90, 40, 4, 0.3], [30, 12, 4, 3.3], [70, 14, 5, 2.4], [6, 56, 4, 1.5], [94, 58, 5, 3.0], [48, 46, 4, 0.9],
];

const CSS = `
.lp{--w:max(min(100vw,560px,calc((100dvh - 205px) * .63)),min(100vw,380px));min-height:100dvh;display:flex;flex-direction:column;align-items:center;color:#f6e7bd;
 background:#12061f;position:relative;overflow-x:clip;font-family:var(--font-sans)}
.lp-bgblur{position:fixed;inset:-30px;background:url(/assets/landing-bg.webp) center/cover;filter:blur(26px) brightness(.45) saturate(1.2);z-index:0}
.lp-stage{position:relative;z-index:1;width:var(--w);aspect-ratio:1449/2576;overflow:hidden;flex:none;box-shadow:0 0 60px #000a}
.lp-art{position:absolute;inset:0;background:url(/assets/landing-bg.webp) center/100% 100%;transform-origin:50% 35%;animation:lp-drift 18s ease-in-out infinite alternate}
.lp-stage::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 80%,#221c32 100%),radial-gradient(ellipse at center,transparent 55%,#0008 100%)}
.lp-glint{position:absolute;left:-30%;top:4%;width:160%;height:34%;pointer-events:none;mix-blend-mode:screen;opacity:.5;
 background:linear-gradient(100deg,transparent 40%,#fff6d8aa 50%,transparent 60%);background-size:260% 100%;animation:lp-glint 7s ease-in-out 1.2s infinite}
.lp-spark{position:absolute;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffe9a8 40%,transparent 70%);animation:lp-tw 3.4s ease-in-out infinite;pointer-events:none}
.lp-lang{position:absolute;left:3%;top:1.6%;z-index:3}
.lp-tools{position:absolute;right:3%;top:1.6%;z-index:3;display:flex;gap:8px}
.lp-panel{box-sizing:border-box;position:relative;z-index:2;width:var(--w);margin-top:calc(var(--w) * -.19);padding:0 clamp(14px,5vw,30px) 22px;display:flex;flex-direction:column;gap:9px;
 background:linear-gradient(180deg,transparent,#221c32 22px)}
.lp-row{display:grid;gap:8px}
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
.lp-foot{text-align:center;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:#b79a5a;margin:2px 0 0}
.lp-in{animation:lp-up .7s cubic-bezier(.2,.8,.2,1) both}
@keyframes lp-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes lp-drift{from{transform:scale(1)}to{transform:scale(1.035) translateY(-.6%)}}
@keyframes lp-glint{0%,55%{background-position:140% 0}100%{background-position:-60% 0}}
@keyframes lp-tw{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.lp-art,.lp-glint,.lp-spark,.lp-in{animation:none}}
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
  onOpenHallOfFame: () => void;
  onOpenGallery: () => void;
  onOpenAlbum?: () => void;
  albumCount?: number;
  collectorTotal?: number;
  producerName?: string | null;
  isGuest?: boolean;
  isDeveloper?: boolean;
  onOpenDevPanel?: () => void;
  onSignOut?: () => void;
  onToggleMute?: () => void;
  onResetGame?: () => void;
  records?: ProducerRecords;
  trainees?: Trainee[];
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
  onOpenHallOfFame,
  onOpenGallery,
  onOpenAlbum,
  albumCount = 0,
  collectorTotal,
  producerName,
  isGuest = false,
  isDeveloper = false,
  onOpenDevPanel,
  onSignOut,
  onToggleMute,
  onResetGame,
  records,
  trainees = [],
}) => {
  const { tr } = useLanguage();
  const [confirmReset, setConfirmReset] = useState(false);
  const [globalDebutOpen, setGlobalDebutOpen] = useState(false);
  const [globalDebutTab, setGlobalDebutTab] = useState<'CENTERS' | 'GROUPS' | 'MEMBERS'>('CENTERS');
  const [cloudStats, setCloudStats] = useState<TraineeGlobalStat[]>([]);
  const [cloudLeaderboard, setCloudLeaderboard] = useState<GlobalLeaderboardEntry[]>([]);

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
  }, []);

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

  return (
    <div className="lp">
      <style>{CSS}</style>
      <div className="lp-bgblur" aria-hidden="true" />

      <div className="lp-stage">
        <div className="lp-art" role="img" aria-label="National Producer XI" />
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
          <button type="button" className="lp-glass lp-round" aria-label={tr('Layar penuh', 'Fullscreen', '전체 화면', '全画面表示')} onClick={toggleFullscreen}>
            <Maximize size={17} />
          </button>
        </div>
      </div>

      <div className="lp-panel">
        <div className="lp-row lp-in" style={{ ...d(0), gridTemplateColumns: hasSavedGame ? '1fr 1fr' : '1fr' }}>
          {hasSavedGame && (
            <button type="button" className="lp-gold" onClick={onContinue}>
              {tr('Lanjutkan', 'Continue', '이어하기', '続ける')}
            </button>
          )}
          <button
            type="button"
            data-start="true"
            className={hasSavedGame ? 'lp-glass' : 'lp-gold'}
            style={hasSavedGame ? { fontSize: 13.5, fontWeight: 900, letterSpacing: '.04em', textTransform: 'uppercase', whiteSpace: 'nowrap' } : undefined}
            onClick={onStartNewGame}
          >
            {tr('▶ Mulai Baru', '▶ New Season', '▶ 새 시즌 시작', '▶ 新シーズン開始')}
          </button>
        </div>
        <button type="button" className="lp-glass lp-in" style={{ ...d(1), fontSize: 14 }} onClick={onOpenFreePlay}>
          {tr('♪ Panggung Bebas (Arcade)', '♪ Free Stage (Arcade)', '♪ 프리 스테이지 (아케이드)', '♪ フリーステージ (アーケード)')}
        </button>
        {challengeUnlocked && onOpenChallenge && (
          <button type="button" className="lp-glass lp-in" style={{ ...d(1), fontSize: 13.5 }} onClick={onOpenChallenge}>
            {locChallenge
              ? `${locChallenge.icon} ${tr('Tantangan aktif', 'Active challenge', '진행 중인 챌린지', '挑戦中のチャレンジ')}: ${locChallenge.title}`
              : tr('🏅 Mode Tantangan (New Game+)', '🏅 Challenge Mode (New Game+)', '🏅 챌린지 모드 (뉴 게임+)', '🏅 チャレンジモード (ニューゲーム+)')}
          </button>
        )}
        <div className="lp-row lp-in" style={{ ...d(2), gridTemplateColumns: onOpenAlbum ? '1fr 1fr 1fr' : '1fr 1fr' }}>
          <button type="button" className="lp-glass" onClick={onOpenGallery}>
            {tr('Galeri', 'Gallery', '갤러리', 'ギャラリー')}
          </button>
          <button type="button" className="lp-glass" onClick={onOpenHallOfFame}>
            {tr('Hall of Fame', 'Hall of Fame', '명예의 전당', '名誉の殿堂')} {badgeCount}/{BADGE_CATALOG.length}
          </button>
          {onOpenAlbum && (
            <button type="button" className="lp-glass" onClick={onOpenAlbum}>
              {tr('Photocard', 'Photocards', '포토카드', 'フォトカード')}{' '}
              {collectorTotal ? `${albumCount}/${collectorTotal}` : albumCount}
            </button>
          )}
        </div>

        {/* Akses Cepat Global Debut Tracker & Top Center */}
        <button
          type="button"
          className="lp-glass lp-in"
          style={{ ...d(2.2), fontSize: 13.5, borderColor: '#f3ba4b', color: '#fff0b8' }}
          onClick={() => {
            setGlobalDebutTab('CENTERS');
            setGlobalDebutOpen(true);
          }}
        >
          {tr('🌐 Cek Debut Global · Top 5 Center & Grup Baru', '🌐 Global Debut Tracker · Top 5 Centers & New Groups', '🌐 글로벌 데뷔 트래커 · Top 5 센터 및 신규 그룹')}
        </button>

        {/* Live Global Debut Showcase Widget */}
        <div className="lp-in" style={d(2.4)}>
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

        {/* Akses Cepat Global Debut Tracker & Top Center */}
        <button
          type="button"
          className="lp-glass lp-in"
          style={{ ...d(2.2), fontSize: 13.5, borderColor: '#f3ba4b', color: '#fff0b8' }}
          onClick={() => {
            setGlobalDebutTab('CENTERS');
            setGlobalDebutOpen(true);
          }}
        >
          {tr('🌐 Cek Debut Global · Top 5 Center & Grup Baru', '🌐 Global Debut Tracker · Top 5 Centers & New Groups', '🌐 글로벌 데뷔 트래커 · Top 5 센터 및 신규 그룹')}
        </button>

        {/* Live Global Debut Showcase Widget */}
        <div className="lp-in" style={d(2.4)}>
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
        {producerName && onSignOut && (
          <div className="lp-in" style={{ ...d(3), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 11.5, color: '#e9d5ff' }}>
            <span>
              {isDeveloper ? 'Developer · ' : ''}
              {producerName}
            </span>
            <span aria-hidden="true">·</span>
            <button type="button" className="lp-link" style={{ opacity: 1, fontSize: 11.5 }} onClick={onSignOut}>
              {tr('Keluar Akun', 'Sign Out', '로그아웃', 'ログアウト')}
            </button>
          </div>
        )}
        {!producerName && isGuest && (
          <div className="lp-in" style={{ ...d(3), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#e9d5ff', textAlign: 'center' }}>
            <span>
              {tr(
                'Main sebagai tamu. Masuk agar progres, lencana, dan koleksi tersimpan.',
                'Playing as guest. Sign in to keep your progress, badges and collection.',
                '게스트로 플레이 중입니다. 로그인하면 진행도와 배지가 저장됩니다.',
                'ゲストでプレイ中。サインインすると進行状況やバッジが保存されます。'
              )}
            </span>
            <GoogleSignInButton variant="chip" />
          </div>
        )}
        <p className="lp-foot lp-in" style={d(4)}>Presented by KepsDev ©2027</p>
      </div>

      <GlobalDebutModal
        open={globalDebutOpen}
        onClose={() => setGlobalDebutOpen(false)}
        roster={rosterList}
        records={records}
        initialTab={globalDebutTab}
      />
    </div>
  );
};
