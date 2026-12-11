import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Home, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  CAMPUS_BUILDINGS,
  CampusBuilding,
  CampusBuildingId,
  clampWalkPosition,
  getNextCampusMission,
} from '../game/campus';
import { useLanguage } from '../i18n';
import { localizeCampusBuilding } from '../i18n/gameData';
import { GameState, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';

interface CampusHubScreenProps {
  trainees: Trainee[];
  state: GameState;
  muted: boolean;
  onToggleMute: () => void;
  onEnterBuilding: (buildingId: CampusBuildingId) => void;
  onOpenGallery: () => void;
  onGoHome: () => void;
}

export const CampusHubScreen: React.FC<CampusHubScreenProps> = ({
  trainees,
  state,
  muted,
  onToggleMute,
  onEnterBuilding,
  onOpenGallery,
  onGoHome,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const mapRef = useRef<HTMLDivElement>(null);
  const bias = trainees.find((t) => t.id === state.biasId) ?? null;
  const mission = getNextCampusMission(state);

  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [walking, setWalking] = useState(false);
  const pendingBuildingRef = useRef<CampusBuildingId | null>(null);
  const walkTimerRef = useRef<number | null>(null);

  const totalVotes = bias ? bias.points.toLocaleString(numLocale) : '0';

  const chemVal =
    state.episode === 2
      ? state.ep2Chem
      : state.episode === 3
        ? state.ep3Chem
        : state.episode === 4
          ? state.ep4Chem
          : state.episode === 5
            ? state.ep5Chem
            : 100;

  useEffect(() => {
    return () => {
      if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
    };
  }, []);

  // Keyboard WASD / Arrow walking support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      let dx = 0;
      let dy = 0;
      if (k === 'w' || k === 'arrowup') dy = -3.5;
      else if (k === 's' || k === 'arrowdown') dy = 3.5;
      else if (k === 'a' || k === 'arrowleft') dx = -3.5;
      else if (k === 'd' || k === 'arrowright') dx = 3.5;
      else if (k === 'enter' || k === ' ') {
        e.preventDefault();
        onEnterBuilding(mission.targetBuilding);
        return;
      } else {
        return;
      }

      e.preventDefault();
      if (dx < 0) setFacingLeft(true);
      if (dx > 0) setFacingLeft(false);
      setWalking(true);
      setPos((prev) => clampWalkPosition(prev.x + dx, prev.y + dy));
      if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
      walkTimerRef.current = window.setTimeout(() => setWalking(false), 260);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mission.targetBuilding, onEnterBuilding]);

  const walkToAndEnter = (b: CampusBuilding) => {
    if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
    setFacingLeft(b.doorX < pos.x);
    setWalking(true);
    setPos({ x: b.doorX, y: b.doorY });
    pendingBuildingRef.current = b.id;

    walkTimerRef.current = window.setTimeout(() => {
      setWalking(false);
      if (pendingBuildingRef.current === b.id) {
        pendingBuildingRef.current = null;
        onEnterBuilding(b.id);
      }
    }, 360);
  };

  const handleGroundTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * 100;
    const ry = ((e.clientY - rect.top) / rect.height) * 100;
    setFacingLeft(rx < pos.x);
    setWalking(true);
    pendingBuildingRef.current = null;
    setPos(clampWalkPosition(rx, ry));
    if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => setWalking(false), 380);
  };

  const isLocked = (id: CampusBuildingId): boolean => {
    if (id === 'DORM') return false;
    if (id === 'PODIUM') return !state.gradesRevealed && state.episode === 1;
    if (id === 'AGENCY') return false;
    if (id === 'PRACTICE') return !state.biasId;
    if (id === 'STAGE') return !state.biasId;
    return false;
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#1D0F33] select-none">
      {/* Top Floating Broadcast HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3">
        {/* Left HUD Capsules */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 rounded-full border-2 border-pink-300 bg-white/95 px-3 py-1.5 text-xs font-extrabold text-[#24103A] shadow-md sm:text-sm">
            <span className="font-mono-num text-pink-600">Ep {state.episode}</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border-2 border-purple-300 bg-white/95 px-3 py-1.5 font-mono-num text-xs font-extrabold text-[#24103A] shadow-md sm:text-sm">
            <span>{totalVotes} pts</span>
          </div>

          <div className="hidden items-center gap-1.5 rounded-full border-2 border-purple-300 bg-white/95 px-3 py-1.5 font-mono-num text-xs font-extrabold text-pink-700 shadow-md sm:flex sm:text-sm">
            <span>Chem {chemVal}%</span>
          </div>

          <button
            type="button"
            onClick={() => {
              const target = CAMPUS_BUILDINGS.find((b) => b.id === mission.targetBuilding);
              if (target) walkToAndEnter(target);
            }}
            className="game-btn-pink flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-transform hover:scale-[1.03] sm:text-sm"
          >
            <span className="max-w-[180px] truncate sm:max-w-none">{mission.hudText}</span>
          </button>
        </div>

        {/* Right Quick Action Icons */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenGallery}
            aria-label={tr('Buka Galeri 96 Peserta', 'Open 96 Trainees Gallery', '96명 연습생 갤러리 열기', '96名の練習生ギャラリーを開く')}
            className="game-btn-pearl flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold sm:h-10"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">{tr('96 Peserta', '96 Trainees', '96명 연습생', '96名の練習生')}</span>
          </button>
          <button
            type="button"
            onClick={() => onEnterBuilding('PODIUM')}
            aria-label={tr('Lihat Papan Peringkat', 'View Leaderboard', '순위표 보기', '順位表を見る')}
            className="game-btn-pearl flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10"
          >
            <Trophy className="h-4 w-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? tr('Aktifkan Suara', 'Unmute Sound', '음소거 해제', '音声をオンにする') : tr('Bisukan Suara', 'Mute Sound', '음소거', 'ミュート')}
            className="game-btn-pearl flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onGoHome}
            aria-label={tr('Kembali ke Menu Utama', 'Back to Main Menu', '메인 메뉴로 돌아가기', 'メインメニューへ戻る')}
            className="game-btn-pearl flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10"
          >
            <Home className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Playable 2D Girls Planet / Produce Broadcast Complex Map */}
      <div
        ref={mapRef}
        onClick={handleGroundTap}
        className="relative h-full w-full cursor-pointer overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 810"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="domeBg" cx="50%" cy="48%" r="70%">
              <stop offset="0%" stopColor="#351B5E" />
              <stop offset="60%" stopColor="#22103E" />
              <stop offset="100%" stopColor="#140826" />
            </radialGradient>
          </defs>

          {/* Cosmic Idol Dome Plaza Ground */}
          <rect width="1440" height="810" fill="url(#domeBg)" />
          <ellipse cx="260" cy="480" rx="220" ry="120" fill="#4C1D95" opacity="0.28" />
          <ellipse cx="1160" cy="240" rx="250" ry="125" fill="#641d7d" opacity="0.22" />

          {/* Glowing Pink-Violet Prism Walkways Converging at Center Triangle Plaza */}
          <g stroke="#531a67" strokeWidth="102" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 390,280 L 720,420" />
            <path d="M 440,515 L 720,420" />
            <path d="M 1015,270 L 720,420" />
            <path d="M 1010,465 L 720,420" />
            <path d="M 720,420 L 720,810" />
            <path d="M 720,580 L 1030,635" />
          </g>
          <g stroke="#edd3f7" strokeWidth="84" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 390,280 L 720,420" />
            <path d="M 440,515 L 720,420" />
            <path d="M 1015,270 L 720,420" />
            <path d="M 1010,465 L 720,420" />
            <path d="M 720,420 L 720,810" />
            <path d="M 720,580 L 1030,635" />
          </g>

          {/* Central Produce Triangle Starlight Plaza */}
          <circle cx="720" cy="425" r="98" fill="#faf3fc" stroke="#9127b7" strokeWidth="7" />
          <polygon
            points="720,352 786,466 654,466"
            fill="#f6e9fa"
            stroke="#762892"
            strokeWidth="4"
          />

          {/* Sakura Trees & Stage Light Pillars */}
          {[
            [115, 190, '#aa2bd7'],
            [125, 595, '#C084FC'],
            [165, 685, '#aa2bd7'],
            [635, 195, '#e0b0f1'],
            [1215, 175, '#C084FC'],
            [1325, 340, '#aa2bd7'],
            [120, 420, '#e0b0f1'],
          ].map(([cx, cy, col], idx) => (
            <g key={idx}>
              <ellipse cx={Number(cx)} cy={Number(cy) + 34} rx="42" ry="14" fill="rgba(10,4,22,0.42)" />
              <rect x={Number(cx) - 7} y={Number(cy) + 12} width="14" height="24" fill="#6D28D9" />
              <circle cx={Number(cx)} cy={Number(cy)} r="38" fill={String(col)} stroke="#FFFFFF" strokeWidth="2.5" opacity="0.92" />
              <circle cx={Number(cx) - 22} cy={Number(cy) + 8} r="26" fill={String(col)} stroke="#FFFFFF" strokeWidth="2" opacity="0.92" />
              <circle cx={Number(cx) + 22} cy={Number(cy) + 8} r="26" fill={String(col)} stroke="#FFFFFF" strokeWidth="2" opacity="0.92" />
            </g>
          ))}

          {/* Neon Starlight Lamps */}
          {[
            [585, 345],
            [855, 345],
            [640, 580],
            [800, 580],
          ].map(([lx, ly], idx) => (
            <g key={idx}>
              <rect x={lx - 3} y={ly - 42} width="6" height="42" fill="#4C1D95" />
              <circle cx={lx} cy={ly - 46} r="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
          ))}

          {/* Starlight Pyramid Ranking Terrace Bottom-Right */}
          <rect x="920" y="545" width="380" height="225" rx="22" fill="#2E1065" stroke="#aa2bd7" strokeWidth="4" />
          <polygon points="1110,565 1230,745 990,745" fill="#9127b7" opacity="0.22" stroke="#e0b0f1" strokeWidth="2" />
        </svg>

        {/* Interactive Broadcast Complex Buildings */}
        {CAMPUS_BUILDINGS.map((rawB) => {
          const b = localizeCampusBuilding(rawB, lang);
          const isTarget = mission.targetBuilding === b.id;
          const locked = isLocked(b.id);
          return (
            <button
              key={b.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!locked) walkToAndEnter(b);
              }}
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform focus-visible:outline-2 focus-visible:outline-pink-300 ${
                locked ? 'cursor-not-allowed opacity-80' : 'hover:scale-105 active:scale-95'
              } ${isTarget ? 'z-20' : 'z-10'}`}
            >
              {/* Floating Mission Callout */}
              {isTarget && (
                <div className="animate-cozy-float mb-1 rounded-full border-2 border-white bg-gradient-to-r from-[#9c17cb] to-[#9333EA] px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-lg whitespace-nowrap">
                  {mission.badgeText}
                </div>
              )}

              {/* Building Illustration */}
              <div className="relative">
                {b.id === 'AGENCY' && (
                  <svg viewBox="0 0 180 130" className="h-24 w-32 drop-shadow-xl sm:h-32 sm:w-44">
                    <polygon points="15,52 90,10 165,52" fill="#9127b7" stroke="#FFFFFF" strokeWidth="3.5" />
                    <rect x="26" y="50" width="128" height="70" rx="8" fill="#fcf6fe" stroke="#641d7d" strokeWidth="3.5" />
                    <rect x="44" y="66" width="32" height="28" rx="4" fill="#BAE6FD" stroke="#7C3AED" strokeWidth="2.5" />
                    <rect x="104" y="66" width="32" height="28" rx="4" fill="#BAE6FD" stroke="#7C3AED" strokeWidth="2.5" />
                    <rect x="76" y="76" width="28" height="44" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
                    <polygon points="90,20 94,30 105,31 97,38 99,48 90,42 81,48 83,38 75,31 86,30" fill="#FDE047" stroke="#531a67" strokeWidth="2" />
                  </svg>
                )}

                {b.id === 'PRACTICE' && (
                  <svg viewBox="0 0 180 130" className="h-24 w-32 drop-shadow-xl sm:h-32 sm:w-44">
                    <polygon points="12,56 90,16 168,56" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="3.5" />
                    <rect x="22" y="54" width="136" height="66" rx="8" fill="#F5F3FF" stroke="#6D28D9" strokeWidth="3.5" />
                    <rect x="34" y="66" width="66" height="42" rx="5" fill="#7DD3FC" stroke="#5B21B6" strokeWidth="2.5" />
                    <rect x="112" y="70" width="32" height="50" fill="#9127b7" stroke="#471957" strokeWidth="2.5" />
                    <circle cx="90" cy="36" r="14" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="2.5" />
                    <text x="90" y="42" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#762892">♪</text>
                  </svg>
                )}

                {b.id === 'DORM' && (
                  <svg viewBox="0 0 170 125" className="h-22 w-28 drop-shadow-xl sm:h-28 sm:w-40">
                    <polygon points="14,48 85,12 156,48" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="3.5" />
                    <rect x="24" y="46" width="122" height="68" rx="8" fill="#F0F9FF" stroke="#0284C7" strokeWidth="3.5" />
                    <rect x="40" y="60" width="24" height="24" rx="4" fill="#edd3f7" stroke="#6D28D9" strokeWidth="2.5" />
                    <rect x="106" y="60" width="24" height="24" rx="4" fill="#edd3f7" stroke="#6D28D9" strokeWidth="2.5" />
                    <rect x="73" y="72" width="24" height="42" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="2.5" />
                  </svg>
                )}

                {b.id === 'STAGE' && (
                  <svg viewBox="0 0 190 135" className="h-24 w-36 drop-shadow-xl sm:h-34 sm:w-48">
                    <polygon points="95,8 176,62 14,62" fill="#9c17cb" stroke="#FFFFFF" strokeWidth="3.5" />
                    <rect x="24" y="60" width="142" height="64" rx="8" fill="#1E0B36" stroke="#aa2bd7" strokeWidth="3.5" />
                    <rect x="40" y="72" width="110" height="40" rx="6" fill="#faf3fc" stroke="#9127b7" strokeWidth="2.5" />
                    <text x="95" y="99" textAnchor="middle" fontSize="22" fontWeight="900" fill="#762892">XI LIVE</text>
                  </svg>
                )}

                {b.id === 'PODIUM' && (
                  <svg viewBox="0 0 150 110" className="h-20 w-24 drop-shadow-xl sm:h-24 sm:w-32">
                    <polygon points="75,10 138,98 12,98" fill="#9127b7" opacity="0.88" stroke="#FFFFFF" strokeWidth="3" />
                    <rect x="58" y="34" width="34" height="28" rx="5" fill="#FDE047" stroke="#531a67" strokeWidth="2.5" />
                    <text x="75" y="54" textAnchor="middle" fontSize="16" fontWeight="900" fill="#471957">1</text>
                    <rect x="34" y="68" width="24" height="22" rx="4" fill="#FFFFFF" stroke="#531a67" strokeWidth="2" />
                    <rect x="63" y="68" width="24" height="22" rx="4" fill="#FFFFFF" stroke="#531a67" strokeWidth="2" />
                    <rect x="92" y="68" width="24" height="22" rx="4" fill="#FFFFFF" stroke="#531a67" strokeWidth="2" />
                  </svg>
                )}

                {locked && (
                  <div className="absolute -right-2 -top-2 rounded-full border-2 border-purple-200 bg-white px-2 py-0.5 text-[10px] font-extrabold text-purple-900 shadow-sm">
                    {tr('Terkunci', 'Locked', '잠김', 'ロック中')}
                  </div>
                )}
              </div>

              {/* Produce Lower-Third Plaque Label */}
              <div className="game-plaque -mt-1.5 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap sm:px-4 sm:text-sm">
                <span className="h-1.5 w-1.5 rotate-45 bg-pink-500" aria-hidden="true" />
                <span>{b.label}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-pink-500" aria-hidden="true" />
              </div>
            </button>
          );
        })}

        {/* Walkable Chibi Character Sprite (Player's Bias or Producer) */}
        <div
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            transition: 'left 350ms linear, top 350ms linear',
          }}
          className="pointer-events-none absolute z-25 -translate-x-1/2 -translate-y-full"
        >
          <div className={`flex flex-col items-center ${walking ? 'animate-walk-hop' : 'animate-cozy-float'}`}>
            <div className="mb-0.5 rounded-full border border-pink-300 bg-white/95 px-2 py-0.5 text-[10px] font-extrabold text-[#24103A] shadow-sm whitespace-nowrap">
              {bias ? bias.name : tr('Produser', 'Producer', '프로듀서', 'プロデューサー')}
            </div>
            <div
              style={{ transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)' }}
              className="flex flex-col items-center"
            >
              {bias ? (
                <CharacterPortrait trainee={bias} size="sm" showCrown />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-pink-400 bg-white text-xs font-black text-pink-600 shadow">
                  XI
                </div>
              )}
              <div className="-mt-1 h-5 w-6 rounded-b-lg border-2 border-white bg-[#9127b7] shadow-sm" />
            </div>
            <div className="h-2 w-8 rounded-full bg-black/35" />
          </div>
        </div>
      </div>

      {/* Subtle Bottom Play Hint */}
      <div className="pointer-events-none absolute bottom-2 left-1/2 z-30 -translate-x-1/2 rounded-full border border-pink-300/60 bg-white/95 px-3.5 py-1 text-[11px] font-bold text-[#24103A] shadow-sm whitespace-nowrap">
        {tr(
          'Tap bangunan atau tekan WASD / Panah untuk jalan',
          'Tap a building or press WASD / Arrows to walk',
          '건물을 탭하거나 WASD / 방향키로 이동하세요',
          '建物をタップするかWASD / 矢印キーで移動',
        )}
      </div>
    </div>
  );
};
