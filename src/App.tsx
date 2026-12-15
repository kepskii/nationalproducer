import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Home, MessageCircle, Shield, Volume2, VolumeX } from 'lucide-react';
import { auth, signOutProducer } from './firebase';
import { EP2_SONGS, EP4_CONCEPTS } from './data/episodes';
import { createInitialTrainees } from './data/roster';
import {
  calculateEpisode3BattleResults,
  calculateEpisode4PositionResults,
  calculateEpisode5ConceptResults,
  calculateEpisode7FinalResults,
  createDefaultState,
  drawEp1AuditionGroup,
  drawEp3RandomSupportAndBracket,
  evaluateAuditionGrade,
  evaluateThemeSongEp2,
  applyThemeCenter,
  type ThemeBoard,
  generateEp2Bracket,
  generateEp4TeamsAndBracket,
  generateEp5TeamsAndBracket,
  sanitizeDebutName,
  getEp2QuotaStatus,
  performReEvaluation,
  promoteBiasByWildcard,
  maybeUpsetBias,
  assistBiasPlacement,
  normalAssistMaxRank,
  drawSystemAB,
  isLowClassBias,
} from './game/engine';
import { getActiveStagePerformers } from './game/stage';
import {
  buildAuditionStory,
  buildEp3BattleDrama,
  buildEp4PositionDrama,
  buildEp5ConceptDrama,
  buildEp7FinalDrama,
  buildThemeSongStory,
} from './game/stories';
import { resetTopics, withTopic } from './game/drama';
import { pickRelations, withRelation } from './game/relations';
import { ProducerNameModal } from './components/ProducerNameModal';
import { producerNameFor, getProducerName, setProducerName } from './game/producerName';
import { withDrama } from './game/dramaEvents';
import { applyPreEval, EvalKind, RiskOutcome, withRisk } from './game/risk';
import {
  Album,
  COLLECTOR_PHOTOCARDS,
  grantCollectorCards,
  ALBUM_KEY,
  COLLECTOR_CARDS_KEY,
  loadAlbum,
  loadUnlockedCollectorIds,
  saveAlbum,
  saveUnlockedCollectorIds,
  unlockTop11,
} from './game/photocards';
import { TicketScreen } from './components/TicketScreen';
import { PhotocardAlbum } from './components/PhotocardAlbum';
import { BiasEliminated } from './components/BiasEliminated';
import { savePassesLeft } from './game/difficulty';
import { ThemeStageInfo } from './components/ThemeStageInfo';
import { FanMeeting, VarietyMission } from './components/Interludes';
import { InterimRank, interimRankOf } from './components/InterimRank';
import { TrainingScreen } from './components/TrainingScreen';
import { buySkill, canAffordAny, skillBonusPoints, trainingGain } from './game/training';
import { Tutorial, hasSeenTutorial } from './components/Tutorial';
import { ScreenCurtain } from './components/Fx';
import { WhatsNewModal } from './components/WhatsNewModal';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { FeedbackModal } from './components/FeedbackModal';
import { hasUnseenRelease, markReleaseSeen } from './data/changelog';
import { Homecoming } from './components/Homecoming';
import { Teaser, TEASERS } from './components/Teaser';
import {
  BadgeDef,
  BadgeId,
  loadProducerRecords,
  RECORDS_STORAGE_KEY,
  ProducerRecords,
  recordArcadeResult,
  recordDebutFinish,
  saveProducerRecords,
  unlockBadges,
} from './game/achievements';
import { Difficulty, EpisodePhase, GameState, PortalHeadline, PortalHeadlineTag, PositionCategory, ScreenId, StoryLine, Trainee } from './types/game';
import { soundEngine } from './utils/audio';
import { AssetLoaderScreen } from './components/AssetLoaderScreen';
import { BiasSelectScreen } from './components/BiasSelectScreen';
import { BracketScreen } from './components/BracketScreen';
import { CharacterPortrait } from './components/CharacterPortrait';
import { ConceptSelectScreen } from './components/ConceptSelectScreen';
import { FinalDebutScreen } from './components/FinalDebutScreen';
import { FinalSelectScreen } from './components/FinalSelectScreen';
import { FREE_PLAY_TRACKS, FreePlayScreen } from './components/FreePlayScreen';
import { GradeRevealScreen } from './components/GradeRevealScreen';
import { ProducerProfilePage, type ProducerProfileTab } from './components/ProducerProfilePage';
import { HeadlineModal } from './components/HeadlineModal';
import { ChallengeModal } from './components/ChallengeModal';
import { DifficultyModal } from './components/DifficultyModal';
import { KennyTvPrologue } from './components/KennyTvPrologue';
import { DeveloperPanelModal } from './components/DeveloperPanelModal';
import { applyChallengeResults, challengeById, ChallengeDef } from './game/challenges';
import {
  buildDevStageJump,
  getAllCollectorCardIds,
  isDeveloperUser,
  isDevAutoUnlockOptedOut,
  setDevAutoUnlockOptOut,
  unlockAllBadgesInRecords,
} from './game/developer';
import {
  fetchProducerCloudProfile,
  recordArcadeGlobal,
  recordBiasPickGlobal,
  recordDebutGlobal,
  syncProducerUnlocksCloud,
} from './game/globalStats';
import { buildHeadlineForTag } from './game/headlines';
import { IntroVideoScreen } from './components/IntroVideoScreen';
import { KepsdevSplashScreen } from './components/KepsdevSplashScreen';
import { NetizenForumModal } from './components/NetizenForumModal';
import { PositionSelectScreen } from './components/PositionSelectScreen';
import { RankingScreen } from './components/RankingScreen';
import { ReEvalScreen } from './components/ReEvalScreen';
import { RpsDuel } from './components/RpsDuel';
import { EpisodeCard } from './components/EpisodeCard';
import { SongSelectScreen } from './components/SongSelectScreen';
import { StoryScreen } from './components/StoryScreen';
import { SupportSelectScreen } from './components/SupportSelectScreen';
import { TitleScreen } from './components/TitleScreen';
import { SecondChance } from './components/SecondChance';
import { BonusGame, BonusKind } from './components/minigames/BonusGame';
import { OsuEndingFairy } from './components/minigames/OsuEndingFairy';
import { PuzzleGame } from './components/minigames/PuzzleGame';
import { RhythmGame } from './components/minigames/RhythmGame';
import { finalTrackCandidates, auditionTrackCandidates } from './data/finalSongs';
import { SequenceGame } from './components/minigames/SequenceGame';
import { StudioGame } from './components/minigames/StudioGame';
import { LanguageSwitcher, useLanguage } from './i18n';

const SAVE_KEY = 'npxi_save_v070';
const LAST_UID_KEY = 'npxi_last_uid_v1';

const PROFILE_KEYS = [SAVE_KEY, ALBUM_KEY, COLLECTOR_CARDS_KEY, RECORDS_STORAGE_KEY];
const stashKey = (uid: string) => `npxi_profile_stash_${uid}`;

/** Simpan data lokal milik satu akun (agar bisa dipulihkan saat akun itu login lagi), lalu kosongkan. */
const stashAndWipeLocalProfile = (uid: string | null) => {
  try {
    if (uid) {
      const snap: Record<string, string> = {};
      PROFILE_KEYS.forEach((k) => {
        const v = localStorage.getItem(k);
        if (v !== null) snap[k] = v;
      });
      localStorage.setItem(stashKey(uid), JSON.stringify(snap));
    }
    [...PROFILE_KEYS, LAST_UID_KEY].forEach((k) => localStorage.removeItem(k));
  } catch {
    // abaikan jika penyimpanan diblokir
  }
};

/** Pulihkan data lokal yang pernah disimpan untuk akun ini. */
const restoreLocalProfile = (uid: string) => {
  try {
    const raw = localStorage.getItem(stashKey(uid));
    if (!raw) return;
    const snap = JSON.parse(raw) as Record<string, string>;
    PROFILE_KEYS.forEach((k) => {
      if (typeof snap[k] === 'string') localStorage.setItem(k, snap[k]);
    });
    localStorage.removeItem(stashKey(uid));
  } catch {
    // abaikan
  }
};

export default function App() {
  const { tr } = useLanguage();
  const [trainees, setTrainees] = useState<Trainee[]>(() =>
    createInitialTrainees()
  );
  const [state, setState] = useState<GameState>(() => createDefaultState(1));
  const [screen, setScreen] = useState<ScreenId>('KEPSDEV');
  const [cardPhase, setCardPhase] = useState<EpisodePhase | null>(null);
  const shownPhaseRef = React.useRef<EpisodePhase | null>(null);
  const [rpsIds, setRpsIds] = useState<string[]>([]);
  const [themeBoard, setThemeBoard] = useState<ThemeBoard>({});
  const [storyQueue, setStoryQueue] = useState<StoryLine[]>([]);
  const [storyIdx, setStoryIdx] = useState(0);
  const [finalMission, setFinalMission] = useState(false);
  const [bonus, setBonus] = useState<{ kind: BonusKind; next: ScreenId } | null>(null);
  const [storyMeta, setStoryMeta] = useState({
    title: '',
    tag: '',
    finalLabel: '',
  });
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<ProducerProfileTab>('PHOTOCARD');
  const [forumOpen, setForumOpen] = useState(false);
  const [pendingHeadline, setPendingHeadline] = useState<PortalHeadline | null>(null);
  const [album, setAlbum] = useState<Album>(() => loadAlbum());
  const [unlockedCollectorIds, setUnlockedCollectorIds] = useState<string[]>(() =>
    loadUnlockedCollectorIds(loadProducerRecords().debutGroups.length)
  );
  const [newCardNames, setNewCardNames] = useState<string[]>([]);
  const [teaserEp, setTeaserEp] = useState<number | null>(null);
  const [pending, setPending] = useState<{ kind: EvalKind; state: GameState } | null>(null);
  const screenRef = React.useRef<ScreenId>('KEPSDEV');
  const [records, setRecords] = useState<ProducerRecords>(() => loadProducerRecords());
  const [finaleBadges, setFinaleBadges] = useState<BadgeDef[]>([]);
  const [challengeResult, setChallengeResult] = useState<{ def: ChallengeDef; success: boolean } | null>(null);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [difficultyOpen, setDifficultyOpen] = useState(false);
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const checkedWhatsNewRef = React.useRef(false);
  const [nameModal, setNameModal] = useState<'first' | 'edit' | null>(null);
  const [nameTick, setNameTick] = useState(0);
  const [globalSyncTick, setGlobalSyncTick] = useState(0);
  const [authUser, setAuthUser] = useState<User | null>(() => auth.currentUser);
  const [freePlayUrl, setFreePlayUrl] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const isDeveloper = useMemo(() => isDeveloperUser(authUser), [authUser]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      if (user && !getProducerName(user.uid)) setNameModal('first');
      setAuthReady(true);
      if (!user) {
        setDevPanelOpen(false);
        return;
      }

      const dev = isDeveloperUser(user);
      void (async () => {
        let switchedAccount = false;
        try {
          const prevUid = localStorage.getItem('npxi_last_uid_v1');
          if (prevUid && prevUid !== user.uid) {
            switchedAccount = true;
            // Akun berbeda: bersihkan data akun sebelumnya lalu muat ulang dari nol (+ data cloud akun ini).
            stashAndWipeLocalProfile(prevUid);
            restoreLocalProfile(user.uid);
            localStorage.setItem(LAST_UID_KEY, user.uid);
            window.location.reload();
            return;
          }
          if (!prevUid && localStorage.getItem(stashKey(user.uid))) {
            // Akun ini pernah login di perangkat ini: pulihkan datanya.
            restoreLocalProfile(user.uid);
            localStorage.setItem(LAST_UID_KEY, user.uid);
            window.location.reload();
            return;
          }
          localStorage.setItem(LAST_UID_KEY, user.uid);
        } catch {
          // ignore storage access issues
        }

        let mergedCards = switchedAccount
          ? []
          : loadUnlockedCollectorIds(loadProducerRecords().debutGroups.length);
        let mergedRecords = switchedAccount
          ? { debutGroups: [], unlockedBadges: {}, arcadeScores: {} }
          : loadProducerRecords();

        try {
          const cloud = await fetchProducerCloudProfile(user.uid);
          if (cloud) {
            mergedCards = Array.from(new Set([...mergedCards, ...cloud.unlockedCollectorIds]));
            if (cloud.unlockedBadgeIds.length > 0) {
              mergedRecords = unlockBadges(mergedRecords, cloud.unlockedBadgeIds as BadgeId[]).next;
            }
          }
        } catch {
          // ignore offline cloud fetch issues cleanly
        }

        if (dev && !isDevAutoUnlockOptedOut()) {
          mergedCards = getAllCollectorCardIds();
          mergedRecords = unlockAllBadgesInRecords(mergedRecords);
        }

        saveUnlockedCollectorIds(mergedCards);
        setUnlockedCollectorIds(mergedCards);
        saveProducerRecords(mergedRecords);
        setRecords(mergedRecords);

        if (user.emailVerified) {
          void syncProducerUnlocksCloud({
            uid: user.uid,
            displayName: producerNameFor(user),
            favoriteBiasId: state.biasId,
            seasonsCompleted: mergedRecords.debutGroups.length,
            unlockedCollectorIds: mergedCards,
            unlockedBadgeIds: Object.keys(mergedRecords.unlockedBadges),
          }).catch(() => {});
        }
      })();
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Kartu "Episode N" saat pertama kali masuk fase episode baru
  useEffect(() => {
    if (screen === 'TITLE') shownPhaseRef.current = null;
    if (!['STORY', 'SUPPORT', 'SECOND_CHANCE', 'SONG'].includes(screen)) return;
    if (shownPhaseRef.current === state.phase) return;
    shownPhaseRef.current = state.phase;
    setCardPhase(state.phase);
  }, [screen, state.phase]);

  const persistProgress = useCallback(
    (nextTrainees: Trainee[], nextState: GameState) => {
      try {
        localStorage.setItem(
          SAVE_KEY,
          JSON.stringify({ trainees: nextTrainees, state: nextState })
        );
        setHasSavedGame(true);
      } catch {
        // ignore storage quota failures
      }
    },
    []
  );

  useEffect(() => {
    try {
      if (localStorage.getItem(SAVE_KEY)) {
        setHasSavedGame(true);
      }
    } catch {
      // ignore
    }
  }, []);

  // Warna aksen per episode (dipakai lewat CSS var --ep-a / --ep-b)
  useEffect(() => {
    if (screen === 'TITLE') delete document.body.dataset.ep;
    else document.body.dataset.ep = String(state.episode);
  }, [screen, state.episode]);

  useEffect(() => {
    if (screen === 'TITLE') document.body.dataset.state = 'title';
    else if (screen === 'FINAL_DEBUT') document.body.dataset.state = 'gameover';
    else document.body.dataset.state = 'playing';
  }, [screen]);

  useEffect(() => {
    const isMinigameNow =
      Boolean(bonus) ||
      finalMission ||
      Boolean(freePlayUrl) ||
      screen === 'RHYTHM' ||
      screen === 'PUZZLE' ||
      screen === 'SEQUENCE' ||
      screen === 'STUDIO' ||
      screen === 'OSU';

    if (isMinigameNow) {
      let candidates: string[] = ['/music/rhythm.mp3'];
      if (freePlayUrl) {
        candidates = [freePlayUrl, '/music/rhythm.mp3'];
      } else if (bonus) {
        candidates = ['/music/bonus.mp3', '/music/rhythm.mp3'];
      } else if (finalMission) {
        candidates = ['/music/rhythm-final.mp3', '/music/bonus.mp3', '/music/rhythm.mp3'];
      } else if (screen === 'PUZZLE') {
        candidates = ['/music/puzzle.mp3', '/music/rhythm.mp3'];
      } else if (screen === 'SEQUENCE') {
        candidates = ['/music/sequence.mp3', '/music/rhythm.mp3'];
      } else if (screen === 'STUDIO') {
        candidates = ['/music/studio.mp3', '/music/rhythm.mp3'];
      } else if (screen === 'OSU') {
        candidates = ['/music/ending-fairy.mp3', '/music/rhythm.mp3'];
      } else if (screen === 'RHYTHM') {
        const phaseTrack: Record<string, string> = {
          AUDITION: '/music/rhythm-audisi.mp3',
          THEME: '/music/rhythm-themesong.mp3',
          BATTLE: '/music/rhythm-battle.mp3',
          POSITION: '/music/rhythm-position.mp3',
          CONCEPT: '/music/rhythm-concept.mp3',
          FINAL: '/music/rhythm-final.mp3',
        };
        const specific = phaseTrack[state.phase];
        candidates =
          state.phase === 'FINAL'
            ? finalTrackCandidates(state.ep5Teams.find((t) => t.isPlayer)?.songId)
            : state.phase === 'AUDITION'
            ? auditionTrackCandidates()
            : specific ? [specific, '/music/rhythm.mp3'] : ['/music/rhythm.mp3'];
      }
      void soundEngine.playMinigameBgm(candidates);
      return;
    }

    soundEngine.pauseMinigameBgm();

    const isThemeBgmScreen =
      screen === 'TITLE' ||
      (screen === 'FREE_PLAY' && !freePlayUrl) ||
      screen === 'CAMPUS' ||
      screen === 'BIAS' ||
      screen === 'SUPPORT' ||
      screen === 'SONG' ||
      screen === 'POSITION' ||
      screen === 'CONCEPT' ||
      screen === 'FINAL' ||
      screen === 'BRACKET' ||
      screen === 'STORY' ||
      screen === 'RE_EVAL' ||
      screen === 'CENTER_RPS' ||
      screen === 'TRAINING' ||
      screen === 'VARIETY' ||
      screen === 'FAN_MEETING' ||
      screen === 'INTERIM_RANK' ||
      screen === 'REVEAL';

    if (isThemeBgmScreen) {
      soundEngine.playThemeBgm();
    } else {
      soundEngine.pauseThemeBgm();
    }
  }, [screen, bonus, finalMission, freePlayUrl, state.phase]);

  // Tutorial otomatis sekali, saat pemain baru sampai di pemilihan bias
  useEffect(() => {
    if (screen === 'BIAS' && !hasSeenTutorial()) setTutorialOpen(true);
  }, [screen]);

  // Info Update otomatis sekali tiap rilis baru saat pemain berada di halaman utama
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return;
    if (
      screen === 'TITLE' &&
      !checkedWhatsNewRef.current &&
      !nameModal &&
      !tutorialOpen &&
      hasUnseenRelease()
    ) {
      checkedWhatsNewRef.current = true;
      setWhatsNewOpen(true);
    }
  }, [screen, nameModal, tutorialOpen]);

  const startNewGame = useCallback((difficulty: Difficulty = 'NORMAL') => {
    soundEngine.init();
    resetTopics();
    const freshTrainees = createInitialTrainees();
    const freshState: GameState = { ...createDefaultState(1), challengeId: records.activeChallenge, ticketsSpent: 0, difficulty };
    if (records.activeChallenge) {
      const cleared = { ...records, activeChallenge: undefined };
      setRecords(cleared);
      saveProducerRecords(cleared);
    }
    setTrainees(freshTrainees);
    setState(freshState);
    setScreen('KENNY_PROLOGUE');
  }, [records]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (
      params.get('autostart') === '1' &&
      (screen === 'KEPSDEV' ||
        screen === 'LOADING' ||
        screen === 'INTRO' ||
        screen === 'TITLE')
    ) {
      startNewGame();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (galleryOpen || profileOpen || forumOpen || whatsNewOpen || legalTab !== null || feedbackOpen || tutorialOpen || difficultyOpen || nameModal) return;
      if (screen === 'TITLE' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewGame();
      } else if (
        e.key.toLowerCase() === 'm' &&
        screen !== 'RHYTHM' &&
        !freePlayUrl &&
        screen !== 'INTRO' &&
        screen !== 'LOADING' &&
        screen !== 'KEPSDEV'
      ) {
        const nextM = soundEngine.toggleMute();
        setMuted(nextM);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, galleryOpen, profileOpen, forumOpen, whatsNewOpen, legalTab, feedbackOpen, tutorialOpen, difficultyOpen, nameModal, freePlayUrl, startNewGame]);

  const handleContinueSaved = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        trainees: Trainee[];
        state: GameState;
      };
      if (parsed.trainees && parsed.state) {
        soundEngine.init();
        const defaultRoster = createInitialTrainees();
        const hydrated = parsed.trainees.map((t) => {
          if (t.appearance) return t;
          const match = defaultRoster.find((d) => d.id === t.id);
          return { ...t, appearance: match ? match.appearance : defaultRoster[0].appearance };
        });
        const mergedState = { ...createDefaultState(), ...parsed.state };
        setTrainees(hydrated);
        setState(mergedState);

        if (mergedState.episode === 2 && mergedState.ep2CenterId) {
          setScreen('INTRO_THEME_VIDEO');
        } else if (mergedState.episode === 2 && mergedState.themeScore > 0) {
          setScreen('RE_EVAL');
        } else if (mergedState.episode === 3 && mergedState.eliminatedIds.length === 0) {
          setState({ ...mergedState, supportIds: [] });
          setScreen('SUPPORT');
        } else if (mergedState.episode === 4 && mergedState.eliminatedIds.length === 30) {
          setScreen('RE_EVAL');
        } else if (mergedState.episode === 5 && mergedState.eliminatedIds.length === 63) {
          setScreen('CONCEPT');
        } else if (mergedState.episode === 6 && !mergedState.comebackDone) {
          setScreen('SECOND_CHANCE');
        } else if (mergedState.episode === 7 && !mergedState.finalFinished) {
          setScreen('FINAL');
        } else if (mergedState.episode === 7 && mergedState.finalFinished) {
          setScreen('FINAL_DEBUT');
        } else {
          setScreen('RANKING');
        }
      }
    } catch {
      // ignore invalid save
    }
  };

  const handleResetGame = () => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    setHasSavedGame(false);
    setTrainees(createInitialTrainees());
    setState(createDefaultState(1));
    setScreen('TITLE');
  };

  const bias = trainees.find((t) => t.id === state.biasId) ?? null;

  const activePerformers = useMemo(
    () => getActiveStagePerformers(trainees, state),
    [trainees, state]
  );

  const handleConfirmBias = () => {
    if (!bias) return;
    soundEngine.playTone(587.33, 0.1);
    void recordBiasPickGlobal(bias).catch(() => {});
    const ep1AuditionIds = drawEp1AuditionGroup(trainees, bias.id);
    const auditionMates = trainees.filter(
      (t) => t.id !== bias.id && ep1AuditionIds.includes(t.id)
    );
    const lines = buildAuditionStory(bias, auditionMates);
    setState((prev) => ({
      ...prev,
      episode: 1,
      phase: 'AUDITION',
      ep1AuditionIds,
      gradesRevealed: false,
      votesRevealed: false,
    }));
    setStoryQueue(lines);
    setStoryIdx(0);
    setStoryMeta({
      title: tr(
        `Evaluasi Awal · ${bias.cat}-Group`,
        `Initial Evaluation · ${bias.cat}-Group`,
        `초기 등급 평가 · ${bias.cat}-그룹`,
        `初期評価 · ${bias.cat}-Group`
      ),
      tag: tr('Episode 1', 'Episode 1', '1화', '第1話'),
      finalLabel: tr('Mulai Panggung Audisi', 'Start Audition Stage', '오디션 무대 시작', 'オーディションステージ開始'),
    });
    setScreen('STORY');
  };

  const handleStartEpisode2ThemeSong = () => {
    if (!bias) return;
    soundEngine.playTone(659.25, 0.12);
    const nextState: GameState = {
      ...state,
      episode: 2,
      phase: 'THEME',
      ep1SupportIds: [...state.ep1AuditionIds],
      ...pickRelations(trainees, bias.id),
    };
    setState(nextState);
    setStoryQueue(
      withRelation(
        withTopic(
          buildThemeSongStory(bias),
          bias,
          trainees,
          null,
          []
        ),
        2,
        bias,
        trainees,
        nextState
      )
    );
    setStoryIdx(0);
    setStoryMeta({
      title: tr('Theme Song "PICK THE XI"', 'Theme Song "PICK THE XI"', '테마송 "PICK THE XI"', 'テーマソング "PICK THE XI"'),
      tag: tr('Episode 2', 'Episode 2', '2화', '第2話'),
      finalLabel: tr('Mulai Evaluasi Theme Song', 'Start Theme Song Evaluation', '테마송 평가 시작', 'テーマソング評価開始'),
    });
    setScreen('STORY');
  };

  const handleToggleSupport = (id: string): { warn?: string } => {
    const ep = state.episode;
    const exists = state.supportIds.includes(id);
    if (exists) {
      setState((prev) => ({
        ...prev,
        supportIds: prev.supportIds.filter((x) => x !== id),
      }));
      return {};
    }

    if ((ep === 3 || ep === 5 || ep === 7) && isLowClassBias(trainees, state.biasId)) {
      const tg = trainees.find((t) => t.id === id);
      if (tg && (tg.grade === 'A' || tg.grade === 'B')) {
        return {
          warn: tr(
            'Biasmu kelas C–F, tidak bisa memilih rekan kelas A/B. Sistem akan mengundi 1 rekan A & 1 rekan B untukmu.',
            'Your bias is Class C–F and cannot pick Class A/B teammates. The system draws 1 Class A and 1 Class B teammate for you.',
            '최애가 C–F 클래스라 A/B 클래스 팀원은 직접 고를 수 없습니다. 시스템이 A, B 클래스 각 1명을 추첨합니다.',
            '推しがC〜Fクラスのため、A/Bクラスの仲間は選べません。システムがAとBを1名ずつ抽選します。'
          ),
        };
      }
    }

    if (ep === 5) {
      if (state.supportIds.length >= 2) {
        return {
          warn: tr(
            'Maksimal 2 member pilihanmu (2 sisanya diacak sistem).',
            'Max 2 picked members (the remaining 2 are randomly drawn).',
            '최대 2명까지 선택할 수 있습니다 (나머지 2명은 랜덤 배정).',
            '選択できるのは最大2名までです（残り2名はシステムにより抽選）。'
          ),
        };
      }
    } else if (ep === 7) {
      if (state.supportIds.length >= 3) {
        return {
          warn: tr(
            'Maksimal 3 Rekan Final.',
            'Max 3 Final Teammates.',
            '파이널 동료는 최대 3명까지 선택 가능합니다.',
            'ファイナルの仲間は最大3名まで選択可能です。'
          ),
        };
      }
    } else if (ep === 3) {
      const target = trainees.find((t) => t.id === id);
      if (!target) return {};
      const qStat = getEp2QuotaStatus(
        trainees,
        state.biasId,
        state.ep1AuditionIds,
        state.supportIds
      );
      if (target.grade === 'A' && qStat.aCount >= qStat.reqA) {
        return {
          warn: tr(
            `Kuota Kelas A sudah penuh (${qStat.reqA}/${qStat.reqA}).`,
            `Class A quota is full (${qStat.reqA}/${qStat.reqA}).`,
            `A클래스 정원이 모두 찼습니다 (${qStat.reqA}/${qStat.reqA}).`,
            `Aクラスの定員が満杯です (${qStat.reqA}/${qStat.reqA})。`
          ),
        };
      }
      if (
        ['B', 'C', 'D'].includes(target.grade) &&
        qStat.bcdCount >= qStat.reqBCD
      ) {
        return {
          warn: tr(
            `Kuota Kelas B/C/D sudah penuh (${qStat.reqBCD}/${qStat.reqBCD}).`,
            `Class B/C/D quota is full (${qStat.reqBCD}/${qStat.reqBCD}).`,
            `B/C/D클래스 정원이 모두 찼습니다 (${qStat.reqBCD}/${qStat.reqBCD}).`,
            `B/C/Dクラスの定員が満杯です (${qStat.reqBCD}/${qStat.reqBCD})。`
          ),
        };
      }
      if (target.grade === 'F' && qStat.fCount >= qStat.reqF) {
        return {
          warn: tr(
            `Kuota Kelas F sudah penuh (${qStat.reqF}/${qStat.reqF}).`,
            `Class F quota is full (${qStat.reqF}/${qStat.reqF}).`,
            `F클래스 정원이 모두 찼습니다 (${qStat.reqF}/${qStat.reqF}).`,
            `Fクラスの定員が満杯です (${qStat.reqF}/${qStat.reqF})。`
          ),
        };
      }
    }

    setState((prev) => ({ ...prev, supportIds: [...prev.supportIds, id] }));
    return {};
  };

  const handleConfirmSupport = () => {
    if (!bias) return;
    if (state.episode === 3) {
      const manual = [...state.supportIds];
      const sysAB = isLowClassBias(trainees, bias.id)
        ? drawSystemAB(trainees, bias.id, [...manual, ...state.ep1AuditionIds])
        : [];
      setState((prev) => ({
        ...prev,
        ep2SupportIds: [...manual, ...sysAB],
        ep2SongIdx: null,
      }));
      setScreen('SONG');
    } else if (state.episode === 5) {
      soundEngine.playTone(783.99, 0.15);
      const manualIds = [...state.supportIds];
      const draw = generateEp4TeamsAndBracket(
        trainees,
        bias.id,
        manualIds,
        state.ep4ConceptId ?? 0,
        state.ep4GroupName
      );
      setState((prev) => ({
        ...prev,
        ep4ManualIds: manualIds,
        ep4RandomIds: draw.randomIds,
        ep4SupportIds: draw.ep4SupportIds,
        ep4Teams: draw.teams,
        ep4GroupName: draw.cleanGroupName,
      }));
      setScreen('BRACKET');
    } else if (state.episode === 7) {
      soundEngine.playTone(880, 0.15);
      const sup7 = [...state.supportIds];
      const draw = generateEp5TeamsAndBracket(
        trainees,
        bias.id,
        sup7,
        state.ep5SongId ?? 0,
        state.ep5DebutName
      );
      setState((prev) => ({
        ...prev,
        ep5SupportIds: sup7,
        ep5Teams: draw.teams,
        ep5DebutName: draw.cleanDebutName,
      }));
      setScreen('BRACKET');
    }
  };

  const handleConfirmEp3BattleSong = () => {
    if (!bias || state.ep2SongIdx === null) return;
    const br = generateEp2Bracket(
      trainees,
      bias.id,
      state.ep2SupportIds,
      state.ep2SongIdx,
      state.ep2GroupName
    );
    setState((prev) => ({
      ...prev,
      ep2Bracket: br.bracket,
      ep2RivalGroupName: br.rivalGroupName,
      ep2GroupName: br.cleanGroupName,
    }));
    setScreen('BRACKET');
  };

  const handleConfirmEp4Position = () => {
    if (!bias || state.ep3SongId === null) return;
    soundEngine.playTone(783.99, 0.15);
    const draw = drawEp3RandomSupportAndBracket(
      trainees,
      bias.id,
      state.ep3SongId,
      state.ep3GroupName
    );
    setState((prev) => ({
      ...prev,
      ep3SupportIds: draw.ep3SupportIds,
      ep3Teams: draw.teams,
      ep3GroupName: draw.cleanGroupName,
    }));
    setScreen('BRACKET');
  };

  const handleBracketProceed = () => {
    if (!bias) return;
    if (state.episode === 3) {
      const { lines, initPatch } = buildEp3BattleDrama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withDrama(withRisk(withRelation(withTopic(lines, bias, trainees, 'ep2Chem', state.ep2SupportIds), 3, bias, trainees, state), 3), 3, bias, [...trainees].filter((t) => t.id !== bias.id && !t.eliminated).sort((a, b) => b.points - a.points)[0]?.name ?? 'Rival', state));
      setStoryIdx(0);
      setStoryMeta({
        title: tr(`Episode 3 · ${state.ep2GroupName}`, `Episode 3 · ${state.ep2GroupName}`, `3화 · ${state.ep2GroupName}`, `第3話 · ${state.ep2GroupName}`),
        tag: tr('Group Battle', 'Group Battle', '그룹 배틀', 'グループバトル'),
        finalLabel: tr('Mulai Puzzle Latihan', 'Start Practice Puzzle', '연습 퍼즐 시작', '練習パズル開始'),
      });
      setScreen('STORY');
    } else if (state.episode === 4) {
      const { lines, initPatch } = buildEp4PositionDrama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withDrama(withRisk(withRelation(withTopic(lines, bias, trainees, 'ep3Chem', state.ep3SupportIds), 4, bias, trainees, state), 4), 4, bias, [...trainees].filter((t) => t.id !== bias.id && !t.eliminated).sort((a, b) => b.points - a.points)[0]?.name ?? 'Rival', state));
      setStoryIdx(0);
      setStoryMeta({
        title: tr(`Episode 4 · ${state.ep3GroupName}`, `Episode 4 · ${state.ep3GroupName}`, `4화 · ${state.ep3GroupName}`, `第4話 · ${state.ep3GroupName}`),
        tag: tr(`${state.ep3Pos} Position Battle`, `${state.ep3Pos} Position Battle`, `${state.ep3Pos} 포지션 배틀`, `${state.ep3Pos} ポジションバトル`),
        finalLabel: tr('Mulai Beat Sequence 3×3', 'Start 3×3 Beat Sequence', '3×3 비트 시퀀스 시작', '3×3 ビートシーケンス開始'),
      });
      setScreen('STORY');
    } else if (state.episode === 5) {
      const { lines, initPatch } = buildEp5ConceptDrama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withDrama(withRisk(withRelation(withTopic(lines, bias, trainees, 'ep4Chem', state.ep4SupportIds), 5, bias, trainees, state), 5), 5, bias, [...trainees].filter((t) => t.id !== bias.id && !t.eliminated).sort((a, b) => b.points - a.points)[0]?.name ?? 'Rival', state));
      setStoryIdx(0);
      setStoryMeta({
        title: tr(`Episode 5 · ${state.ep4GroupName}`, `Episode 5 · ${state.ep4GroupName}`, `5화 · ${state.ep4GroupName}`, `第5話 · ${state.ep4GroupName}`),
        tag: tr('Concept Evaluation', 'Concept Evaluation', '콘셉트 평가', 'コンセプト評価'),
        finalLabel: tr('Masuk Studio Recording', 'Enter Recording Studio', '녹음 스튜디오 입장', 'レコーディングスタジオへ'),
      });
      setScreen('STORY');
    } else {
      const { lines, initPatch } = buildEp7FinalDrama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withDrama(withRisk(withRelation(withTopic(lines, bias, trainees, 'ep5Chem', state.ep5SupportIds), 7, bias, trainees, state), 7), 7, bias, [...trainees].filter((t) => t.id !== bias.id && !t.eliminated).sort((a, b) => b.points - a.points)[0]?.name ?? 'Rival', state));
      setStoryIdx(0);
      setStoryMeta({
        title: tr(`Episode 7 Final · ${state.ep5DebutName}`, `Episode 7 Finale · ${state.ep5DebutName}`, `7화 파이널 · ${state.ep5DebutName}`, `第7話 ファイナル · ${state.ep5DebutName}`),
        tag: tr('Debut Night Live', 'Debut Night Live', '데뷔 생방송', 'デビュー生放送'),
        finalLabel: tr('Naik Panggung Final Live', 'Step onto Final Live Stage', '파이널 생방송 무대 오르기', 'ファイナル生放送ステージへ'),
      });
      setScreen('STORY');
    }
  };

  const advanceStory = (currentState: GameState) => {
    if (storyIdx + 1 < storyQueue.length) {
      setStoryIdx((i) => i + 1);
      return;
    }
    const next: ScreenId =
      currentState.phase === 'BATTLE' ? 'PUZZLE'
      : currentState.phase === 'POSITION' ? 'SEQUENCE'
      : currentState.phase === 'CONCEPT' ? 'STUDIO'
      : 'RHYTHM';
    if (currentState.phase === 'AUDITION') return setScreen(next);
    const kinds: BonusKind[] = ['stylist', 'koreo', 'fancam'];
    setBonus({ kind: kinds[(currentState.episode - 1) % 3], next });
  };

  const handleBonusFinish = (points: number) => {
    if (!bonus) return;
    const key = (
      {
        THEME: 'themeScore',
        BATTLE: 'ep2StageBonus',
        POSITION: 'ep3StageBonus',
        CONCEPT: 'ep4StageBonus',
        FINAL: 'ep5StageBonus',
      } as const
    )[state.phase as 'THEME'];
    if (key) setState((prev) => ({ ...prev, [key]: prev[key] + points }));
    setBonus(null);
    setScreen(bonus.next);
  };

  const handleStoryChoose = (choiceIdx: number) => {
    const line = storyQueue[storyIdx];
    const ch = line?.choices?.[choiceIdx];
    if (!ch) return;
    soundEngine.playTone(659.25, 0.1);
    const patch = ch.action(state);
    let portalTag: PortalHeadlineTag | undefined;
    if (patch.ep3EvilEdit) portalTag = 'EVIL_EDIT';
    else if (patch.ep3AngelEdit || patch.ep5HeartfeltSpeech) portalTag = 'ANGEL_EDIT';
    else if (patch.ep2BiasSpotlight || patch.ep4BiasSpotlight || patch.ep5BiasCenter) portalTag = 'PD_PICK';
    else if (patch.ep2UnderdogViral || patch.ep4ViralClip) portalTag = 'VIRAL_FANCAM';

    let headlinePatch: Partial<GameState> = {};
    if (portalTag && bias) {
      const hl = buildHeadlineForTag(portalTag, bias, state.episode);
      headlinePatch = {
        portalTag,
        headlineLog: [hl, ...(state.headlineLog ?? [])].slice(0, 12),
      };
      setPendingHeadline(hl);
    }

    const merged = { ...state, ...patch, ...headlinePatch };
    setState(merged);
    advanceStory(merged);
  };

  const handleStorySkipToDecision = () => {
    const nextChoiceIdx = storyQueue.findIndex(
      (l, idx) => idx > storyIdx && l.choices && l.choices.length > 0
    );
    if (nextChoiceIdx !== -1) {
      setStoryIdx(nextChoiceIdx);
    } else if (storyQueue.length > 0) {
      setStoryIdx(storyQueue.length - 1);
    }
  };

  const handleRhythmFinish = (rScore: number, acc: number, maxCombo = 0) => {
    if (!bias) return;
    const earnedIds: BadgeId[] = [];
    if (acc >= 0.95) earnedIds.push('perfect_stage');
    if (maxCombo >= 25) earnedIds.push('combo_master');
    const tpGain = trainingGain(rScore, acc);
    const tp = { trainingPoints: (state.trainingPoints ?? 0) + tpGain, lastTpGain: tpGain };

    if (state.phase === 'AUDITION') {
      const res = evaluateAuditionGrade(
        trainees,
        bias.id,
        rScore,
        acc,
        Math.random,
        state.ep1AuditionIds
      );
      setTrainees(res.trainees);
      setState((prev) => ({
        ...prev,
        auditionScore: rScore,
        auditionAcc: acc,
        auditionMsg: res.message,
        gradesRevealed: true,
        ...tp,
      }));
      soundEngine.playFanfare();
      setScreen('REVEAL');
    } else if (state.phase === 'THEME') {
      const res = evaluateThemeSongEp2(trainees, state, rScore, acc);
      setTrainees(res.trainees);
      setState({ ...res.state, ...tp, ep2CenterId: null });
      setRpsIds(res.contenderIds);
      setThemeBoard(res.board);
      soundEngine.playFanfare();
      setScreen('RE_EVAL');
    } else if (state.phase === 'BATTLE') {
      setState((prev) => ({
        ...prev,
        ep2RhythmScore: rScore,
        ep2RhythmAcc: acc,
        ...tp,
      }));
      setScreen('OSU');
    } else if (state.phase === 'POSITION') {
      setState((prev) => ({
        ...prev,
        ep3RhythmScore: rScore,
        ep3RhythmAcc: acc,
        ...tp,
      }));
      setScreen('OSU');
    } else if (state.phase === 'CONCEPT') {
      setState((prev) => ({
        ...prev,
        ep4RhythmScore: rScore,
        ep4RhythmAcc: acc,
        ...tp,
      }));
      setScreen('OSU');
    } else {
      setState((prev) => ({
        ...prev,
        ep5RhythmScore: rScore,
        ep5RhythmAcc: acc,
        ...tp,
      }));
      setScreen('OSU');
    }

    if (earnedIds.length > 0) {
      setRecords((prev) => {
        const res = unlockBadges(prev, earnedIds);
        saveProducerRecords(res.next);
        return res.next;
      });
    }
  };

  // Sebelum hasil dihitung, pemain memakai tiket vote dan melihat hasil taruhan.
  const handleOsuFinish = (osuScore: number) => {
    if (state.phase === 'BATTLE') {
      setPending({ kind: 'BATTLE', state: { ...state, ep2OsuScore: osuScore } });
      setScreen('TICKETS');
    } else if (state.phase === 'POSITION') {
      setPending({ kind: 'POSITION', state: { ...state, ep3OsuScore: osuScore } });
      setScreen('TICKETS');
    } else if (state.phase === 'CONCEPT') {
      setPending({ kind: 'CONCEPT', state: { ...state, ep4OsuScore: osuScore } });
      setScreen('TICKETS');
    } else {
      setState((prev) => ({ ...prev, ep5OsuScore: osuScore }));
      setFinalMission(true);
    }
  };

  const finishFinal = (extra: number) => {
    setFinalMission(false);
    setPending({ kind: 'FINAL', state: { ...state, ep5StageBonus: state.ep5StageBonus + extra } });
    setScreen('TICKETS');
  };

  const teamIdsFor = (kind: EvalKind, st: GameState) =>
    kind === 'BATTLE' ? st.ep2SupportIds : kind === 'POSITION' ? st.ep3SupportIds : kind === 'CONCEPT' ? st.ep4SupportIds : st.ep5SupportIds;

  const runPendingEvaluation = (tickets: Record<string, number>, outcome: RiskOutcome | null, value: number) => {
    if (!pending || !bias) return;
    const dr = pending.state.dramaResult;
    const boosted = applyPreEval(trainees, bias.id, teamIdsFor(pending.kind, pending.state), outcome, tickets, value).map((t) =>
      t.id === bias.id ? { ...t, points: Math.max(0, t.points + (dr?.delta ?? 0) + skillBonusPoints(pending.state, pending.kind)) } : t
    );
    const spent = Object.values(tickets).reduce((a, n) => a + n, 0);
    let riskHeadlinePatch: Partial<GameState> = {};
    if (outcome?.picked === 'bold') {
      const tag: PortalHeadlineTag = outcome.success ? 'VIRAL_FANCAM' : 'EVIL_EDIT';
      const hl = buildHeadlineForTag(tag, bias, pending.state.episode);
      riskHeadlinePatch = {
        portalTag: tag,
        headlineLog: [hl, ...(pending.state.headlineLog ?? [])].slice(0, 12),
      };
    }
    const base = {
      ...pending.state,
      ...riskHeadlinePatch,
      riskPick: undefined,
      dramaResult: undefined,
      ticketsSpent: (pending.state.ticketsSpent ?? 0) + spent,
    };
    setPending(null);
    if (pending.kind !== 'FINAL') {
      const calc =
        pending.kind === 'BATTLE' ? calculateEpisode3BattleResults
        : pending.kind === 'POSITION' ? calculateEpisode4PositionResults
        : calculateEpisode5ConceptResults;
      let res = calc(boosted, base);
      const cut = pending.kind === 'BATTLE' ? 66 : pending.kind === 'POSITION' ? 33 : 22;
      const up = maybeUpsetBias(res.trainees, res.state, cut);
      if (up.upset) res = { ...res, trainees: up.trainees, state: up.state };
      if ((res.state.difficulty ?? 'NORMAL') === 'NORMAL') {
        const as = assistBiasPlacement(res.trainees, res.state, cut, normalAssistMaxRank(pending.kind));
        if (as.changed) res = { ...res, trainees: as.trainees, state: as.state };
      }
      setTrainees(res.trainees);
      setState(res.state);
      persistProgress(res.trainees, res.state);
      setScreen('RANKING');
      return;
    }
    let res = calculateEpisode7FinalResults(boosted, base);
    if ((res.state.difficulty ?? 'NORMAL') === 'NORMAL') {
      const as = assistBiasPlacement(res.trainees, res.state, 11, normalAssistMaxRank('FINAL', pending.state.ep5RhythmAcc ?? 0));
      if (as.changed) res = { ...res, trainees: as.trainees, state: as.state };
    }
    setTrainees(res.trainees);
    setState(res.state);
    persistProgress(res.trainees, res.state);

    const hof = recordDebutFinish(records, res.trainees, res.state);
    const ch = applyChallengeResults(hof.next, res.trainees, res.state);
    setRecords(ch.next);
    saveProducerRecords(ch.next);
    setFinaleBadges([...hof.newlyUnlocked, ...ch.newlyUnlocked]);
    setChallengeResult(ch.run ?? null);

    const drop = grantCollectorCards(unlockedCollectorIds, 3);
    const nextCardIds = drop.newlyUnlocked.length > 0 ? drop.next : unlockedCollectorIds;
    if (drop.newlyUnlocked.length > 0) {
      setUnlockedCollectorIds(nextCardIds);
      saveUnlockedCollectorIds(nextCardIds);
      setNewCardNames(drop.newlyUnlocked.map((c) => c.name));
      setTimeout(() => setNewCardNames([]), 5500);
    }

    if (authUser?.emailVerified) {
      void syncProducerUnlocksCloud({
        uid: authUser.uid,
        displayName: producerNameFor(authUser),
        favoriteBiasId: res.state.biasId,
        seasonsCompleted: ch.next.debutGroups.length,
        unlockedCollectorIds: nextCardIds,
        unlockedBadgeIds: Object.keys(ch.next.unlockedBadges),
      }).catch(() => {});
    }

    const finalBiasRank = res.trainees.findIndex((t) => t.id === res.state.biasId) + 1;
    void recordDebutGlobal({
      bias,
      biasRank: finalBiasRank > 0 ? finalBiasRank : 96,
      debutName: res.state.ep5DebutName,
      fandomName: res.state.ep7FandomName,
      difficulty: res.state.difficulty ?? 'NORMAL',
      centerScore: res.trainees[0]?.points ?? 0,
      lineupIds: res.trainees.slice(0, 11).map((t) => t.id),
    }).catch(() => {});

    soundEngine.playFanfare();
    soundEngine.playCrowdCheer(0.85);
    setScreen('FINAL_DEBUT');
  };

  const handleNextEpisodeFromRanking = () => {
    const curBias = trainees.find((t) => t.id === state.biasId);
    if (curBias?.eliminated && state.episode >= 3 && state.episode <= 5) {
      if (savePassesLeft(state) > 0) {
        // Planet Pass: engine menyelamatkan bias di transisi berikutnya
        continueFromRanking(trainees, { ...state, savePassesUsed: (state.savePassesUsed ?? 0) + 1 });
      } else {
        setScreen('BIAS_OUT');
      }
      return;
    }
    continueFromRanking(trainees, state);
  };

  const continueFromRanking = (trainees: Trainee[], state: GameState) => {
    if (state.episode === 3) {
      const re = performReEvaluation(trainees, state);
      setTrainees(re.trainees);
      setState(re.state);
      persistProgress(re.trainees, re.state);
      setScreen('RE_EVAL');
    } else if (state.episode === 4) {
      const wc = promoteBiasByWildcard(trainees, state, 33);
      const nextState: GameState = {
        ...wc.state,
        episode: 5,
        phase: 'CONCEPT',
        ep4ConceptId: null,
        supportIds: [],
      };
      setTrainees(wc.trainees);
      setState(nextState);
      persistProgress(wc.trainees, nextState);
      setScreen('CONCEPT');
    } else if (state.episode === 5) {
      const wc = promoteBiasByWildcard(trainees, state, 22);
      const nextState: GameState = {
        ...wc.state,
        episode: 6,
        phase: 'COMEBACK',
        comebackDone: false,
        supportIds: [],
      };
      setTrainees(wc.trainees);
      setState(nextState);
      persistProgress(wc.trainees, nextState);
      setScreen('HOMECOMING');
    }
  };

  const [trainingNext, setTrainingNext] = useState<'EP2' | 'NEXT'>('NEXT');
  const goTraining = (next: 'EP2' | 'NEXT') => {
    if (bias && !bias.eliminated && canAffordAny(state)) {
      setTrainingNext(next);
      setScreen('TRAINING');
    } else if (next === 'EP2') {
      handleStartEpisode2ThemeSong();
    } else {
      handleNextEpisodeFromRanking();
    }
  };

  const goNextFromRanking = () => {
    // Teaser layar hitam dihapus: kartu Episode sudah menampilkan info yang sama.
    goTraining('NEXT');
  };

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  // Klik tombol berbunyi kecil, kecuali saat minigame.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest?.('button');
      if (!btn || (btn as HTMLButtonElement).disabled) return;
      if (['RHYTHM', 'OSU', 'STUDIO', 'PUZZLE', 'SEQUENCE', 'FREE_PLAY'].includes(screenRef.current)) return;
      soundEngine.playTone(900, 0.05, 'triangle', 0.05);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  // Catat Best Rank Top 11 di latar belakang untuk info profil di Galeri 96 Peserta.
  useEffect(() => {
    if (screen !== 'RANKING' && screen !== 'FINAL_DEBUT') return;
    const r = unlockTop11(album, trainees, screen === 'FINAL_DEBUT');
    if (r.fresh.length > 0) {
      setAlbum(r.next);
      saveAlbum(r.next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  const getRhythmMeta = () => {
    if (state.phase === 'AUDITION') {
      return {
        title: tr(`Audisi Awal · ${bias?.cat ?? 'K'}-Group`, `Initial Audition · ${bias?.cat ?? 'K'}-Group`, `1차 오디션 · ${bias?.cat ?? 'K'}-그룹`, `1次オーディション · ${bias?.cat ?? 'K'}-Group`),
        banner: tr(
          'Penentuan Kelas Awal A / B / C / D / F (Belum ada vote)',
          'Initial Class Placement A / B / C / D / F (No votes yet)',
          '초기 등급 A / B / C / D / F 배정 (투표 없음)',
          '初期クラス A / B / C / D / F 決定 (投票なし)'
        ),
      };
    }
    if (state.phase === 'THEME') {
      return {
        title: tr('Theme Song: PICK THE XI', 'Theme Song: PICK THE XI', '테마송: PICK THE XI', 'テーマソング: PICK THE XI'),
        banner: tr(
          'Evaluasi Ulang Kelas & Perebutan Center PICK THE XI (+1.000 pts)',
          'Class Re-Evaluation & PICK THE XI Center Race (+1,000 pts)',
          '등급 재평가 & PICK THE XI 센터 쟁탈전 (+1,000점)',
          'クラス再評価 ＆ PICK THE XI センター争奪戦 (+1,000票)'
        ),
      };
    }
    if (state.phase === 'BATTLE') {
      const songTitle = EP2_SONGS[state.ep2SongIdx ?? 0]?.title ?? '';
      return {
        title: tr(`Group Battle: ${songTitle}`, `Group Battle: ${songTitle}`, `그룹 배틀: ${songTitle}`, `グループバトル: ${songTitle}`),
        banner: `${state.ep2GroupName} vs ${state.ep2RivalGroupName} · "${songTitle}"`,
      };
    }
    if (state.phase === 'POSITION') {
      const myT = state.ep3Teams.find((t) => t.isPlayer);
      return {
        title: `${state.ep3Pos}: ${myT?.title ?? ''}`,
        banner: tr(
          `${myT?.name ?? ''} · Position Evaluation`,
          `${myT?.name ?? ''} · Position Evaluation`,
          `${myT?.name ?? ''} · 포지션 평가`,
          `${myT?.name ?? ''} · ポジション評価`
        ),
      };
    }
    if (state.phase === 'CONCEPT') {
      const myT = state.ep4Teams.find((t) => t.isPlayer);
      return {
        title: tr(`Concept: ${myT?.title ?? ''}`, `Concept: ${myT?.title ?? ''}`, `콘셉트: ${myT?.title ?? ''}`, `コンセプト: ${myT?.title ?? ''}`),
        banner: `${myT?.name ?? ''} · ${myT?.concept ?? ''}`,
      };
    }
    const myT = state.ep5Teams.find((t) => t.isPlayer);
    return {
      title: tr(`Final Ep 7: ${myT?.title ?? ''}`, `Finale Ep 7: ${myT?.title ?? ''}`, `파이널 7화: ${myT?.title ?? ''}`, `第7話ファイナル: ${myT?.title ?? ''}`),
      banner: tr(`Final Debut Night · ${state.ep5DebutName}`, `Final Debut Night · ${state.ep5DebutName}`, `파이널 데뷔 생방송 · ${state.ep5DebutName}`, `ファイナル生放送 · ${state.ep5DebutName}`),
    };
  };

  const handleKepsdevComplete = useCallback(() => {
    setScreen('LOADING');
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setScreen('INTRO');
  }, []);

  const handleDevUnlockEverything = () => {
    setDevAutoUnlockOptOut(false);
    const allCards = getAllCollectorCardIds();
    const allRecords = unlockAllBadgesInRecords(records);
    setUnlockedCollectorIds(allCards);
    saveUnlockedCollectorIds(allCards);
    setRecords(allRecords);
    saveProducerRecords(allRecords);
    if (authUser?.emailVerified) {
      void syncProducerUnlocksCloud({
        uid: authUser.uid,
        displayName: producerNameFor(authUser),
        favoriteBiasId: state.biasId,
        seasonsCompleted: allRecords.debutGroups.length,
        unlockedCollectorIds: allCards,
        unlockedBadgeIds: Object.keys(allRecords.unlockedBadges),
      }).catch(() => {});
    }
    setNewCardNames([tr('Semua 33 Kartu & 16 Lencana', 'All 33 Cards & 16 Badges', '전체 카드 33종 & 배지 16종', '全33種カード・16バッジ')]);
    setTimeout(() => setNewCardNames([]), 3800);
  };

  const handleDevResetUnlocks = () => {
    setDevAutoUnlockOptOut(true);
    const resetRecs: ProducerRecords = {
      ...records,
      unlockedBadges: {},
    };
    setUnlockedCollectorIds([]);
    saveUnlockedCollectorIds([]);
    setRecords(resetRecs);
    saveProducerRecords(resetRecs);
    if (authUser?.emailVerified) {
      void syncProducerUnlocksCloud({
        uid: authUser.uid,
        displayName: producerNameFor(authUser),
        favoriteBiasId: state.biasId,
        seasonsCompleted: resetRecs.debutGroups.length,
        unlockedCollectorIds: [],
        unlockedBadgeIds: [],
      }).catch(() => {});
    }
  };

  const handleDevJumpEpisode = (ep: 1 | 2 | 3 | 4 | 5 | 6 | 7) => {
    soundEngine.init();
    const jumped = buildDevStageJump(ep, trainees, state);
    setTrainees(jumped.trainees);
    setState(jumped.state);
    persistProgress(jumped.trainees, jumped.state);
    setPending(null);
    setBonus(null);
    setDevPanelOpen(false);
    if (ep === 1) setScreen('BIAS');
    else if (ep === 2) setScreen('RE_EVAL');
    else if (ep === 6) setScreen('SECOND_CHANCE');
    else if (ep === 7) setScreen('SONG');
    else setScreen('SUPPORT');
  };

  const handleDevBoostBiasVotes = () => {
    const activeId = state.biasId ?? trainees[0]?.id ?? 'K01';
    const nextTrainees = trainees.map((t) =>
      t.id === activeId ? { ...t, points: t.points + 50000, eliminated: false } : t
    );
    setTrainees(nextTrainees);
    if (!state.biasId) {
      setState((prev) => ({ ...prev, biasId: activeId }));
    }
    setDevPanelOpen(false);
  };

  const showGlobalTopBar =
    screen !== 'KEPSDEV' &&
    screen !== 'LOADING' &&
    screen !== 'INTRO' &&
    screen !== 'TITLE' &&
    screen !== 'KENNY_PROLOGUE' &&
    screen !== 'FREE_PLAY';

  const auditionMembers = useMemo(
    () =>
      state.ep1AuditionIds
        .map((id) => trainees.find((t) => t.id === id))
        .filter((t): t is Trainee => Boolean(t)),
    [trainees, state.ep1AuditionIds]
  );

  return (
    <div className="np-root flex min-h-dvh flex-col bg-[#160928] text-[#24103A]">
      {showGlobalTopBar && (
        <div className="sticky top-0 z-40 border-b border-[#e2b556]/60 bg-gradient-to-b from-[#2a0f4d] to-[#1a0a33] px-3 py-2 text-white shadow-md sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="font-display text-sm font-extrabold text-pink-300 whitespace-nowrap sm:text-base">
                NP : XI · Ep {state.episode}
              </span>
              {bias && (
                <div className="hidden items-center gap-1.5 border-l border-white/20 pl-2 sm:flex">
                  <CharacterPortrait trainee={bias} size="xs" showCrown />
                  <span className="truncate text-xs font-bold">{bias.name}</span>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <LanguageSwitcher variant="topbar" />

              {isDeveloper && (
                <button
                  type="button"
                  aria-label={tr('Panel Developer', 'Developer Panel', '개발자 패널', '開発者パネル')}
                  onClick={() => setDevPanelOpen(true)}
                  className="game-btn-pearl inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-extrabold whitespace-nowrap"
                >
                  <Shield className="h-3.5 w-3.5 text-amber-600" />
                  <span>Dev</span>
                </button>
              )}

              <button
                type="button"
                aria-label={tr('Forum Gosip Netizen', 'Netizen Gossip Forum', '네티즌 반응 게시판', 'ネチズン掲示板')}
                onClick={() => setForumOpen(true)}
                className="game-btn-pearl inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-extrabold whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 text-pink-600" />
                <span className="hidden sm:inline">{tr('Forum Netizen', 'Netizen Forum', '네티즌 반응', 'ネチズン掲示板')}</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label={muted ? tr('Aktifkan Suara', 'Unmute Audio', '음소거 해제', '音声をオンにする') : tr('Bisukan Suara', 'Mute Audio', '음소거', 'ミュート')}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted(soundEngine.toggleMute());
                }}
                className="game-btn-pearl inline-flex h-8 w-8 items-center justify-center rounded-lg"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                aria-label={tr('Kembali ke Menu Utama', 'Back to Main Menu', '메인 메뉴로', 'メインメニューへ')}
                onClick={() => {
                  setBonus(null);
                  setFinalMission(false);
                  setScreen('TITLE');
                }}
                className="game-btn-pearl inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-extrabold whitespace-nowrap"
              >
                <Home className="h-3.5 w-3.5" />
                <span>{tr('Menu Utama', 'Main Menu', '메인 메뉴', 'メインメニュー')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ScreenCurtain
        screenKey={screen}
        episode={state.episode}
        inGame={screen !== 'TITLE'}
        enabled={
          screen !== 'KEPSDEV' &&
          screen !== 'LOADING' &&
          screen !== 'INTRO' &&
          screen !== 'INTRO_THEME_VIDEO' &&
          screen !== 'RHYTHM' &&
          screen !== 'PUZZLE' &&
          screen !== 'SEQUENCE' &&
          screen !== 'STUDIO' &&
          screen !== 'OSU'
        }
      />

      {screen === 'KEPSDEV' && <KepsdevSplashScreen onComplete={handleKepsdevComplete} />}

      {screen === 'LOADING' && <AssetLoaderScreen onComplete={handleLoaderComplete} />}

      {screen === 'INTRO' && (
        <IntroVideoScreen
          onContinue={() => {
            soundEngine.init();
            soundEngine.playThemeBgm();
            setScreen('TITLE');
          }}
        />
      )}

      {screen === 'INTRO_THEME_VIDEO' && (
        <IntroVideoScreen
          videoSrc="/assets/aistudio/IMG_4011_2c299be3.MP4"
          title={tr('Penampilan Panggung: PICK THE XI', 'Stage Performance: PICK THE XI', '테마송 무대: PICK THE XI', 'ステージパフォーマンス: PICK THE XI')}
          subtitle={tr('Simulasi Panggung Evaluasi Center · Episode 2', 'Center Evaluation Stage Simulation · Episode 2', '2화 센터 평가 스페셜 무대', 'センター評価スペシャルステージ · 第2話')}
          isStagePerformance={true}
          onContinue={() => {
            setScreen('THEME_STAGE_INFO');
          }}
        />
      )}

      {screen === 'THEME_STAGE_INFO' && bias && (
        <ThemeStageInfo
          bias={bias}
          onContinue={() => {
            setState((prev) => ({ ...prev, interlude: { startRank: interimRankOf(trainees, bias.id) } }));
            setScreen('VARIETY');
          }}
        />
      )}

      {screen === 'VARIETY' && bias && (
        <VarietyMission
          bias={bias}
          rival={[...trainees].filter((t) => t.id !== bias.id && !t.eliminated).sort((a, b) => b.points - a.points)[0] ?? null}
          onDone={(r) => {
            setTrainees((prev) => prev.map((t) => (t.id === bias.id && r.delta !== 0 ? { ...t, points: Math.max(0, t.points + r.delta) } : t)));
            setState((prev) => ({ ...prev, interlude: { startRank: prev.interlude?.startRank ?? 0, ...prev.interlude, varietyMemory: r.memory } }));
            setScreen('FAN_MEETING');
          }}
        />
      )}

      {screen === 'FAN_MEETING' && bias && (
        <FanMeeting
          bias={bias}
          onDone={(r) => {
            const next = trainees.map((t) => (t.id === bias.id && r.delta !== 0 ? { ...t, points: Math.max(0, t.points + r.delta) } : t));
            setTrainees(next);
            setState((prev) => ({
              ...prev,
              interlude: { startRank: prev.interlude?.startRank ?? 0, ...prev.interlude, fanMemory: r.memory, interimRank: interimRankOf(next, bias.id) },
            }));
            setScreen('INTERIM_RANK');
          }}
        />
      )}

      {screen === 'INTERIM_RANK' && bias && (
        <InterimRank
          trainees={trainees}
          biasId={state.biasId}
          startRank={state.interlude?.startRank ?? 0}
          onContinue={() => {
            setState((prev) => ({
              ...prev,
              episode: 3,
              phase: 'BATTLE',
              votesRevealed: true,
              supportIds: [],
            }));
            setScreen('SUPPORT');
          }}
        />
      )}

      {screen === 'TITLE' && (
        <TitleScreen
          hasSavedGame={hasSavedGame}
          muted={muted}
          badgeCount={Object.keys(records.unlockedBadges).length}
          challengeUnlocked={isDeveloper || records.debutGroups.length > 0}
          activeChallenge={challengeById(records.activeChallenge)}
          onOpenChallenge={() => setChallengeOpen(true)}
          onContinue={handleContinueSaved}
          onStartNewGame={() => setDifficultyOpen(true)}
          onOpenFreePlay={() => {
            soundEngine.init();
            setFreePlayUrl(null);
            setScreen('FREE_PLAY');
          }}
          onOpenProfile={() => {
            setProfileTab('PHOTOCARD');
            setProfileOpen(true);
          }}
          albumCount={unlockedCollectorIds.length}
          collectorTotal={COLLECTOR_PHOTOCARDS.length}
          producerName={authUser ? (nameTick >= 0 ? producerNameFor(authUser) : null) : null}
          onEditProducerName={authUser ? () => setNameModal('edit') : undefined}
          isGuest={authReady && !authUser}
          isDeveloper={isDeveloper}
          onOpenDevPanel={() => setDevPanelOpen(true)}
          onSignOut={() => {
            const uid = authUser?.uid ?? null;
            void signOutProducer().finally(() => {
              stashAndWipeLocalProfile(uid);
              window.location.reload();
            });
          }}
          onOpenGallery={() => setGalleryOpen(true)}
          onOpenTutorial={() => setTutorialOpen(true)}
          onOpenWhatsNew={() => setWhatsNewOpen(true)}
          onOpenLegal={(tab) => setLegalTab(tab)}
          onToggleMute={() => setMuted(soundEngine.toggleMute())}
          onResetGame={handleResetGame}
          records={records}
          trainees={trainees}
          globalSyncTick={globalSyncTick}
          producerUid={authUser?.uid ?? null}
          onGlobalHubChanged={() => setGlobalSyncTick((n) => n + 1)}
        />
      )}

      {screen === 'KENNY_PROLOGUE' && (
        <KennyTvPrologue onDone={() => setScreen('BIAS')} />
      )}

      {screen === 'FREE_PLAY' && (
        <FreePlayScreen
          trainees={trainees}
          records={records}
          playingUrl={freePlayUrl}
          onStartPlay={(url) => {
            soundEngine.init();
            setFreePlayUrl(url);
          }}
          onStopPlay={() => setFreePlayUrl(null)}
          onRecordScore={(trackId, score, acc, maxCombo, diff) => {
            const outcome = recordArcadeResult(
              records,
              trackId,
              score,
              acc,
              maxCombo,
              diff
            );
            setRecords(outcome.next);
            saveProducerRecords(outcome.next);
            const trackTitle = FREE_PLAY_TRACKS.find((t) => t.id === trackId)?.title ?? trackId;
            void recordArcadeGlobal({
              trackId,
              trackTitle,
              score,
              accuracy: acc,
              difficulty: diff,
            }).catch(() => {});
            return {
              newlyUnlocked: outcome.newlyUnlocked,
              isNewHighScore: outcome.isNewHighScore,
            };
          }}
          onBackHome={() => {
            setFreePlayUrl(null);
            setScreen('TITLE');
          }}
        />
      )}

      {screen === 'BIAS' && (
        <BiasSelectScreen
          trainees={trainees}
          selectedRegion={state.selectedRegion}
          biasId={state.biasId}
          onSelectRegion={(reg) =>
            setState((prev) => ({
              ...prev,
              selectedRegion: reg,
              biasId: null,
            }))
          }
          onSelectBias={(id) => setState((prev) => ({ ...prev, biasId: id }))}
          onConfirmBias={handleConfirmBias}
          onBack={() => setScreen('TITLE')}
        />
      )}

      {screen === 'SUPPORT' && (
        <SupportSelectScreen
          trainees={trainees}
          state={state}
          onToggleSupport={handleToggleSupport}
          onConfirmSupport={handleConfirmSupport}
          onBack={() => {
            if (state.episode === 3) setScreen('RE_EVAL');
            else if (state.episode === 5) setScreen('CONCEPT');
            else if (state.episode === 7) setScreen('FINAL');
            else setScreen('TITLE');
          }}
        />
      )}

      {screen === 'SONG' && (
        <SongSelectScreen
          selectedIdx={state.ep2SongIdx}
          groupName={state.ep2GroupName}
          onChangeGroupName={(name) =>
            setState((prev) => ({ ...prev, ep2GroupName: name }))
          }
          onSelectSong={(idx) =>
            setState((prev) => ({ ...prev, ep2SongIdx: idx }))
          }
          onConfirm={handleConfirmEp3BattleSong}
          onBack={() => setScreen('SUPPORT')}
        />
      )}

      {screen === 'BRACKET' && (
        <BracketScreen
          trainees={trainees}
          state={state}
          onProceed={handleBracketProceed}
          onBack={() => {
            if (state.episode === 3) setScreen('SONG');
            else if (state.episode === 4) setScreen('POSITION');
            else setScreen('SUPPORT');
          }}
        />
      )}

      {screen === 'CENTER_RPS' && (
        <RpsDuel
          contenders={rpsIds.map((id) => trainees.find((t) => t.id === id)!).filter(Boolean)}
          all={trainees}
          board={themeBoard}
          biasId={state.biasId}
          onDone={(winnerId, loserIds) => {
            const res = applyThemeCenter(trainees, state, winnerId, loserIds);
            setTrainees(res.trainees);
            setState(res.state);
            persistProgress(res.trainees, res.state);
            if (winnerId === state.biasId) {
              setRecords((prev) => {
                const r = unlockBadges(prev, ['pick_center']);
                saveProducerRecords(r.next);
                return r.next;
              });
            }
            setScreen('INTRO_THEME_VIDEO');
          }}
        />
      )}

      {screen === 'RE_EVAL' && (
        <ReEvalScreen
          trainees={trainees}
          state={state}
          mode={state.episode === 2 ? 'EP2_THEME' : 'EP4_MENTOR'}
          onProceed={() => {
            if (state.episode === 2) {
              if (rpsIds.length === 0) {
                const res = evaluateThemeSongEp2(
                  trainees,
                  state,
                  state.themeScore || 1200,
                  state.themeAcc || 0.85
                );
                setTrainees(res.trainees);
                setState({ ...res.state, ep2CenterId: null });
                setRpsIds(res.contenderIds);
                setThemeBoard(res.board);
              }
              // Setelah kelas A-F diumumkan: lanjut ke pengumuman & duel 3 center PICK THE XI
              setScreen('CENTER_RPS');
            } else {
              setState((prev) => ({
                ...prev,
                ep3Pos: 'Vocal',
                ep3SongId: null,
              }));
              setScreen('POSITION');
            }
          }}
        />
      )}

      {screen === 'POSITION' && (
        <PositionSelectScreen
          pos={state.ep3Pos}
          songId={state.ep3SongId}
          groupName={state.ep3GroupName}
          onSelectPos={(pos: PositionCategory) =>
            setState((prev) => ({ ...prev, ep3Pos: pos, ep3SongId: null }))
          }
          onSelectSong={(id) =>
            setState((prev) => ({ ...prev, ep3SongId: id }))
          }
          onChangeGroupName={(name) =>
            setState((prev) => ({ ...prev, ep3GroupName: name }))
          }
          onConfirm={handleConfirmEp4Position}
          onBack={() => setScreen('RE_EVAL')}
        />
      )}

      {screen === 'CONCEPT' && bias && (
        <ConceptSelectScreen
          bias={bias}
          conceptId={state.ep4ConceptId}
          groupName={state.ep4GroupName}
          onSelectConcept={(id) =>
            setState((prev) => ({ ...prev, ep4ConceptId: id }))
          }
          onChangeGroupName={(name) =>
            setState((prev) => ({ ...prev, ep4GroupName: name }))
          }
          onConfirm={() => {
            setState((prev) => ({ ...prev, episode: 5, supportIds: [] }));
            setScreen('SUPPORT');
          }}
          onBack={() => setScreen('TITLE')}
        />
      )}

      {screen === 'FINAL' && bias && (
        <FinalSelectScreen
          bias={bias}
          songId={state.ep5SongId}
          debutName={state.ep5DebutName}
          fandomName={state.ep7FandomName}
          onSelectSong={(id) =>
            setState((prev) => ({ ...prev, ep5SongId: id }))
          }
          onChangeDebutName={(name) =>
            setState((prev) => ({ ...prev, ep5DebutName: sanitizeDebutName(name) }))
          }
          onChangeFandomName={(name) =>
            setState((prev) => ({ ...prev, ep7FandomName: name }))
          }
          onConfirm={() => {
            setState((prev) => ({ ...prev, episode: 7, supportIds: [] }));
            setScreen('SUPPORT');
          }}
          onBack={() => setScreen('TITLE')}
        />
      )}

      {finalMission && bias && (
        <div className="fixed inset-x-0 bottom-0 top-12 z-30 overflow-auto">
          <BonusGame kind="fancam" bias={bias} performers={activePerformers} long onFinish={finishFinal} />
        </div>
      )}

      {screen === 'BIAS_OUT' && bias && (
        <BiasEliminated
          bias={bias}
          episode={state.episode}
          survivors={trainees.filter((t) => !t.eliminated && t.id !== bias.id)}
          onPick={(nb) => {
            const nextState: GameState = {
              ...state,
              biasId: nb.id,
              lostBiases: [...(state.lostBiases ?? []), { id: bias.id, name: bias.name, ep: state.episode }],
            };
            setState(nextState);
            continueFromRanking(trainees, nextState);
          }}
        />
      )}

      {screen === 'HOMECOMING' && bias && (
        <Homecoming
          bias={bias}
          friend={
            [...trainees]
              .filter((t) => t.id !== bias.id && t.eliminated)
              .sort((a, b) => (b.eliminatedEp ?? 0) - (a.eliminatedEp ?? 0))[0] ?? null
          }
          onDone={(r) => {
            const nextTrainees = trainees.map((t) =>
              t.id === bias.id && r.delta !== 0 ? { ...t, points: Math.max(0, t.points + r.delta) } : t
            );
            const nextState: GameState = { ...state, homecomingMemory: r.memory };
            setTrainees(nextTrainees);
            setState(nextState);
            persistProgress(nextTrainees, nextState);
            setScreen('SECOND_CHANCE');
          }}
        />
      )}

      {screen === 'SECOND_CHANCE' && (
        <SecondChance
          trainees={trainees}
          biasId={state.biasId}
          onDone={(next) => {
            const nextState: GameState = {
              ...state,
              episode: 7,
              phase: 'FINAL',
              comebackDone: true,
              ep5SongId: null,
              finalFinished: false,
              eliminatedIds: next.filter((t) => t.eliminated).map((t) => t.id),
            };
            setTrainees(next);
            setState(nextState);
            persistProgress(next, nextState);
            setScreen('FINAL');
          }}
        />
      )}

      {screen === 'STORY' && bias && storyQueue[storyIdx] && (
        <StoryScreen
          title={storyMeta.title}
          tag={storyMeta.tag}
          bias={bias}
          trainees={trainees}
          state={state}
          line={storyQueue[storyIdx]}
          stepIndex={storyIdx}
          totalSteps={storyQueue.length}
          isLastLine={storyIdx === storyQueue.length - 1}
          finalButtonLabel={storyMeta.finalLabel}
          onChoose={handleStoryChoose}
          onNext={() => advanceStory(state)}
          onSkipToEnd={handleStorySkipToDecision}
          modalPaused={Boolean(pendingHeadline)}
        />
      )}

      {screen === 'STUDIO' && (
        <StudioGame
          level={state.difficulty ?? 'NORMAL'}
          songTitle={
            EP4_CONCEPTS.find((c) => c.id === state.ep4ConceptId)?.title ??
            'Concept Track'
          }
          performers={activePerformers}
          biasId={state.biasId}
          onFinish={(studioScore, chemGain) => {
            setState((prev) => ({
              ...prev,
              ep4StudioScore: studioScore,
              ep4Chem: Math.min(100, prev.ep4Chem + chemGain),
            }));
            setScreen('RHYTHM');
          }}
        />
      )}

      {screen === 'PUZZLE' && (
        <PuzzleGame
          level={state.difficulty ?? 'NORMAL'}
          performers={activePerformers}
          biasId={state.biasId}
          stageLabel={tr(`Ep 3 Duel · ${state.ep2GroupName}`, `Ep 3 Duel · ${state.ep2GroupName}`, `3화 대결 · ${state.ep2GroupName}`, `第3話 対決 · ${state.ep2GroupName}`)}
          onFinish={(puzScore, chemGain) => {
            setState((prev) => ({
              ...prev,
              ep2PuzzleScore: puzScore,
              ep2Chem: Math.min(100, prev.ep2Chem + chemGain),
            }));
            setScreen('RHYTHM');
          }}
        />
      )}

      {screen === 'SEQUENCE' && (
        <SequenceGame
          level={state.difficulty ?? 'NORMAL'}
          performers={activePerformers}
          biasId={state.biasId}
          stageLabel={tr(`Ep 4 Position · ${state.ep3GroupName}`, `Ep 4 Position · ${state.ep3GroupName}`, `4화 포지션 · ${state.ep3GroupName}`, `第4話 ポジション · ${state.ep3GroupName}`)}
          onFinish={(seqScore, chemGain) => {
            setState((prev) => ({
              ...prev,
              ep3SeqScore: seqScore,
              ep3Chem: Math.min(100, prev.ep3Chem + chemGain),
            }));
            setScreen('RHYTHM');
          }}
        />
      )}

      {screen === 'RHYTHM' && (
        <RhythmGame
          phase={state.phase}
          title={getRhythmMeta().title}
          banner={getRhythmMeta().banner}
          performers={activePerformers}
          biasId={state.biasId}
          level={state.difficulty ?? 'NORMAL'}
          trackCandidates={
            state.phase === 'FINAL'
              ? finalTrackCandidates(state.ep5Teams.find((t) => t.isPlayer)?.songId)
              : state.phase === 'AUDITION'
              ? auditionTrackCandidates()
              : undefined
          }
          onFinish={handleRhythmFinish}
        />
      )}

      {screen === 'OSU' && (
        <OsuEndingFairy
          level={state.difficulty ?? 'NORMAL'}
          long={state.phase === 'FINAL'}
          performers={activePerformers}
          biasId={state.biasId}
          stageLabel={getRhythmMeta().title}
          onFinish={handleOsuFinish}
        />
      )}

      {screen === 'REVEAL' && bias && (
        <GradeRevealScreen
          bias={bias}
          auditionMembers={auditionMembers}
          message={state.auditionMsg}
          onContinue={() => goTraining('EP2')}
        />
      )}

      {screen === 'TRAINING' && bias && (
        <TrainingScreen
          bias={bias}
          state={state}
          onBuy={(id) => setState((prev) => ({ ...prev, ...(buySkill(prev, id) ?? {}) }))}
          onContinue={() => {
            setState((prev) => ({ ...prev, lastTpGain: 0 }));
            if (trainingNext === 'EP2') handleStartEpisode2ThemeSong();
            else handleNextEpisodeFromRanking();
          }}
        />
      )}

      {bonus && <div className="fixed inset-x-0 bottom-0 top-12 z-30 overflow-auto"><BonusGame key={state.episode} kind={bonus.kind} bias={bias!} performers={activePerformers} onFinish={handleBonusFinish} /></div>}

      {screen === 'RANKING' && (
        <RankingScreen
          trainees={trainees}
          state={state}
          onNextEpisode={goNextFromRanking}
          onShowDebutPodium={() => setScreen('FINAL_DEBUT')}
          onResetGame={handleResetGame}
          onOpenForum={() => setForumOpen(true)}
        />
      )}

      {screen === 'FINAL_DEBUT' && (
        <FinalDebutScreen
          trainees={trainees}
          state={state}
          unlockedBadges={finaleBadges}
          challengeResult={challengeResult}
          isGuest={authReady && !authUser}
          onChangeFandomName={(name) => {
            setState((prev) => {
              const next = { ...prev, ep7FandomName: name };
              persistProgress(trainees, next);
              return next;
            });
          }}
          onOpenGlobalLeaderboard={() => {
            setProfileTab('GLOBAL');
            setProfileOpen(true);
          }}
          onViewFullRanking={() => setScreen('RANKING')}
          onResetGame={handleResetGame}
        />
      )}

      {difficultyOpen && (
        <DifficultyModal
          onSelect={(d) => {
            setDifficultyOpen(false);
            startNewGame(d);
          }}
          onClose={() => setDifficultyOpen(false)}
        />
      )}

      {challengeOpen && (
        <ChallengeModal
          records={records}
          onSelect={(id) => {
            const next = { ...records, activeChallenge: id ?? undefined };
            setRecords(next);
            saveProducerRecords(next);
            setChallengeOpen(false);
          }}
          onClose={() => setChallengeOpen(false)}
        />
      )}

      {galleryOpen && (
        <PhotocardAlbum
          mode="gallery"
          album={album}
          trainees={trainees}
          unlockedCollectorIds={unlockedCollectorIds}
          onClose={() => setGalleryOpen(false)}
        />
      )}

      {screen === 'TICKETS' && pending && (
        <TicketScreen
          trainees={trainees}
          state={pending.state}
          kind={pending.kind}
          teamIds={teamIdsFor(pending.kind, pending.state)}
          onConfirm={runPendingEvaluation}
        />
      )}

      {cardPhase && <EpisodeCard phase={cardPhase} onDone={() => setCardPhase(null)} />}

      {teaserEp !== null && (
        <Teaser
          episode={teaserEp}
          onDone={() => {
            setTeaserEp(null);
            handleNextEpisodeFromRanking();
          }}
        />
      )}

      {newCardNames.length > 0 && (
        <div role="status" style={{ position: 'fixed', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 95, maxWidth: '92vw', textAlign: 'center', background: '#ffd54a', color: '#3a1452', fontWeight: 900, fontSize: 13, padding: '8px 16px', borderRadius: 999, boxShadow: '0 4px 18px #0008' }}>
          {tr(
            `🎁 +${newCardNames.length} Photocard Kolektor terbuka: ${newCardNames.join(', ')}!`,
            `🎁 +${newCardNames.length} Collector Photocards unlocked: ${newCardNames.join(', ')}!`,
            `🎁 컬렉터 포토카드 +${newCardNames.length}장 획득: ${newCardNames.join(', ')}!`,
            `🎁 コレクターフォトカード+${newCardNames.length}枚獲得: ${newCardNames.join('、')}！`
          )}
        </div>
      )}

      <ProducerProfilePage
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        records={records}
        trainees={trainees}
        unlockedCollectorIds={unlockedCollectorIds}
        initialTab={profileTab}
        producerName={authUser ? (nameTick >= 0 ? producerNameFor(authUser) : null) : null}
        isDeveloper={isDeveloper}
        onEditProducerName={authUser ? () => setNameModal('edit') : undefined}
        onSignOut={() => {
          const uid = authUser?.uid ?? null;
          void signOutProducer().finally(() => {
            stashAndWipeLocalProfile(uid);
            window.location.reload();
          });
        }}
        onDeleteDebutGroup={(entryId) => {
          const nextRecords = {
            ...records,
            debutGroups: records.debutGroups.filter((g) => g.id !== entryId),
          };
          setRecords(nextRecords);
          saveProducerRecords(nextRecords);
          setGlobalSyncTick((n) => n + 1);
          if (authUser) {
            void syncProducerUnlocksCloud({
              uid: authUser.uid,
              displayName: producerNameFor(authUser),
              favoriteBiasId: state.biasId,
              seasonsCompleted: nextRecords.debutGroups.length,
              unlockedCollectorIds,
              unlockedBadgeIds: Object.keys(nextRecords.unlockedBadges),
            }).catch(() => {});
          }
        }}
        onGlobalHubChanged={() => setGlobalSyncTick((n) => n + 1)}
      />

      <NetizenForumModal
        open={forumOpen}
        onClose={() => setForumOpen(false)}
        bias={bias}
        trainees={trainees}
        episode={state.episode}
        dramaEvents={state.dramaEvents}
        angelEdit={state.ep3AngelEdit}
        evilEdit={Boolean(state.ep3EvilEdit)}
        portalTag={state.portalTag}
        headlineLog={state.headlineLog}
      />

      {pendingHeadline && (
        <HeadlineModal
          headline={pendingHeadline}
          onClose={() => setPendingHeadline(null)}
        />
      )}

      {tutorialOpen && <Tutorial onClose={() => setTutorialOpen(false)} />}

      <WhatsNewModal
        open={whatsNewOpen}
        onClose={() => {
          markReleaseSeen();
          setWhatsNewOpen(false);
        }}
      />

      <LegalModal
        open={legalTab !== null}
        initialTab={legalTab ?? 'PRIVACY'}
        onClose={() => setLegalTab(null)}
        onOpenFeedback={() => {
          setLegalTab(null);
          setFeedbackOpen(true);
        }}
      />

      <FeedbackModal
        open={feedbackOpen}
        producerName={authUser ? producerNameFor(authUser) : null}
        onClose={() => setFeedbackOpen(false)}
      />

      {nameModal && authUser && (
        <ProducerNameModal
          uid={authUser.uid}
          initial={getProducerName(authUser.uid) ?? ''}
          canSkip={nameModal === 'edit'}
          onClose={() => setNameModal(null)}
          onSave={(name) => {
            setProducerName(authUser.uid, name);
            setNameTick((n) => n + 1);
            setNameModal(null);
            if (authUser.emailVerified) {
              void syncProducerUnlocksCloud({
                uid: authUser.uid,
                displayName: producerNameFor(authUser),
                favoriteBiasId: state.biasId,
                seasonsCompleted: records.debutGroups.length,
                unlockedCollectorIds,
                unlockedBadgeIds: Object.keys(records.unlockedBadges),
              }).catch(() => {});
            }
          }}
        />
      )}

      {isDeveloper && (
        <DeveloperPanelModal
          open={devPanelOpen}
          onClose={() => setDevPanelOpen(false)}
          email={authUser?.email ?? ''}
          unlockedCardsCount={unlockedCollectorIds.length}
          unlockedBadgesCount={Object.keys(records.unlockedBadges).length}
          inActiveSeason={screen !== 'TITLE' && Boolean(state.biasId)}
          currentEpisode={state.episode}
          onUnlockEverything={handleDevUnlockEverything}
          onResetUnlocks={handleDevResetUnlocks}
          onJumpEpisode={handleDevJumpEpisode}
          onBoostBiasVotes={handleDevBoostBiasVotes}
          onGlobalHubChanged={() => setGlobalSyncTick((n) => n + 1)}
        />
      )}
    </div>
  );
}
