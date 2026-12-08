import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Home, Volume2, VolumeX } from 'lucide-react';
import { EP2_SONGS, EP4_CONCEPTS } from './data/episodes';
import { createInitialTrainees } from './data/roster';
import {
  calculateEpisode1Results,
  calculateEpisode2Results,
  calculateEpisode3Results,
  calculateEpisode4Results,
  calculateEpisode5Results,
  createDefaultState,
  drawEp3RandomSupportAndBracket,
  evaluateAuditionGrade,
  generateEp2Bracket,
  generateEp4TeamsAndBracket,
  generateEp5TeamsAndBracket,
  getEp2QuotaStatus,
  performReEvaluation,
  promoteBiasByWildcard,
} from './game/engine';
import { getActiveStagePerformers } from './game/stage';
import {
  buildAuditionStory,
  buildEp2Drama,
  buildEp3Drama,
  buildEp4Drama,
  buildEp5Drama,
  buildThemeSongStory,
} from './game/stories';
import { resetTopics, shakeRanking, withTopic } from './game/drama';
import { pickRelations, withRelation } from './game/relations';
import { GameState, PositionCategory, ScreenId, StoryLine, Trainee } from './types/game';
import { soundEngine } from './utils/audio';
import { BiasSelectScreen } from './components/BiasSelectScreen';
import { BracketScreen } from './components/BracketScreen';
import { CharacterPortrait } from './components/CharacterPortrait';
import { ConceptSelectScreen } from './components/ConceptSelectScreen';
import { FinalDebutScreen } from './components/FinalDebutScreen';
import { FinalSelectScreen } from './components/FinalSelectScreen';
import { GradeRevealScreen } from './components/GradeRevealScreen';
import { PositionSelectScreen } from './components/PositionSelectScreen';
import { RankingScreen } from './components/RankingScreen';
import { ReEvalScreen } from './components/ReEvalScreen';
import { RosterGalleryModal } from './components/RosterGalleryModal';
import { SongSelectScreen } from './components/SongSelectScreen';
import { StoryScreen } from './components/StoryScreen';
import { SupportSelectScreen } from './components/SupportSelectScreen';
import { TitleScreen } from './components/TitleScreen';
import { SecondChance } from './components/SecondChance';
import { BonusGame, BonusKind } from './components/minigames/BonusGame';
import { OsuEndingFairy } from './components/minigames/OsuEndingFairy';
import { PuzzleGame } from './components/minigames/PuzzleGame';
import { RhythmGame } from './components/minigames/RhythmGame';
import { SequenceGame } from './components/minigames/SequenceGame';
import { StudioGame } from './components/minigames/StudioGame';

const SAVE_KEY = 'npxi_save_v050';

export default function App() {
  const [trainees, setTrainees] = useState<Trainee[]>(() =>
    createInitialTrainees()
  );
  const [state, setState] = useState<GameState>(() => createDefaultState(1));
  const [screen, setScreen] = useState<ScreenId>('TITLE');
  const [storyQueue, setStoryQueue] = useState<StoryLine[]>([]);
  const [storyIdx, setStoryIdx] = useState(0);
  const [finalMission, setFinalMission] = useState(false);
  const [bonus, setBonus] = useState<{ kind: BonusKind; next: ScreenId } | null>(null);
  const [storyMeta, setStoryMeta] = useState({
    title: '',
    tag: '',
    finalLabel: 'Mulai Minigame',
  });
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);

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

  // Mirror state to body for automation & accessibility
  useEffect(() => {
    if (screen === 'TITLE') document.body.dataset.state = 'title';
    else if (screen === 'FINAL_DEBUT') document.body.dataset.state = 'gameover';
    else document.body.dataset.state = 'playing';
  }, [screen]);

  const startNewGame = useCallback(() => {
    soundEngine.init();
    resetTopics();
    const freshTrainees = createInitialTrainees();
    const freshState = createDefaultState(1);
    setTrainees(freshTrainees);
    setState(freshState);
    setScreen('BIAS');
  }, []);

  // ?autostart=1 support + Title keyboard handshake (Enter / Space)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && screen === 'TITLE') {
      startNewGame();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (galleryOpen) return;
      if (screen === 'TITLE' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewGame();
      } else if (e.key.toLowerCase() === 'm' && screen !== 'RHYTHM') {
        const nextM = soundEngine.toggleMute();
        setMuted(nextM);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, galleryOpen, startNewGame]);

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
        // Hydrate appearance if missing from older saves
        const defaultRoster = createInitialTrainees();
        const hydrated = parsed.trainees.map((t) => {
          if (t.appearance) return t;
          const match = defaultRoster.find((d) => d.id === t.id);
          return { ...t, appearance: match ? match.appearance : defaultRoster[0].appearance };
        });
        const mergedState = { ...createDefaultState(), ...parsed.state };
        setTrainees(hydrated);
        setState(mergedState);

        if (mergedState.episode === 2 && mergedState.eliminatedIds.length === 0) {
          setState({ ...mergedState, supportIds: [] });
          setScreen('SUPPORT');
        } else if (
          mergedState.episode === 4 &&
          mergedState.eliminatedIds.length === 63
        ) {
          setScreen('CONCEPT');
        } else if (mergedState.episode === 5 && mergedState.comebackDone === false) {
          setScreen('SECOND_CHANCE');
        } else if (mergedState.episode === 5 && !mergedState.finalFinished) {
          setScreen('FINAL');
        } else if (mergedState.episode === 5 && mergedState.finalFinished) {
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
    const lines = buildAuditionStory(bias);
    setState((prev) => ({ ...prev, phase: 'AUDITION' }));
    setStoryQueue(lines);
    setStoryIdx(0);
    setStoryMeta({
      title: 'Evaluasi Awal',
      tag: 'Episode 1',
      finalLabel: 'Mulai Audisi',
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

    if (ep === 1) {
      if (state.supportIds.length >= 5) {
        return { warn: 'Maksimal 5 Support untuk Theme Song.' };
      }
    } else if (ep === 4) {
      if (state.supportIds.length >= 2) {
        return {
          warn: 'Maksimal 2 member pilihanmu (3 sisanya diacak sistem).',
        };
      }
    } else if (ep === 5) {
      if (state.supportIds.length >= 3) {
        return { warn: 'Maksimal 3 Rekan Final.' };
      }
    } else if (ep === 2) {
      const target = trainees.find((t) => t.id === id);
      if (!target) return {};
      const qStat = getEp2QuotaStatus(
        trainees,
        state.biasId,
        state.ep1SupportIds,
        state.supportIds
      );
      if (target.grade === 'A' && qStat.aCount >= qStat.reqA) {
        return { warn: `Kuota Kelas A sudah penuh (${qStat.reqA}/${qStat.reqA}).` };
      }
      if (
        ['B', 'C', 'D'].includes(target.grade) &&
        qStat.bcdCount >= qStat.reqBCD
      ) {
        return {
          warn: `Kuota Kelas B/C/D sudah penuh (${qStat.reqBCD}/${qStat.reqBCD}).`,
        };
      }
      if (target.grade === 'F' && qStat.fCount >= qStat.reqF) {
        return { warn: `Kuota Kelas F sudah penuh (${qStat.reqF}/${qStat.reqF}).` };
      }
    }

    setState((prev) => ({ ...prev, supportIds: [...prev.supportIds, id] }));
    return {};
  };

  const handleConfirmSupport = () => {
    if (!bias) return;
    if (state.episode === 1) {
      const nextState: GameState = {
        ...state,
        phase: 'THEME',
        ep1SupportIds: [...state.supportIds],
        ...pickRelations(trainees, bias.id),
      };
      setState(nextState);
      setStoryQueue(
        withRelation(
          withTopic(
            buildThemeSongStory(bias, trainees, nextState.ep1SupportIds),
            bias,
            trainees,
            null,
            nextState.ep1SupportIds
          ),
          1,
          bias,
          trainees,
          nextState
        )
      );
      setStoryIdx(0);
      setStoryMeta({
        title: 'Episode 1 · Theme Song',
        tag: 'Misi Utama',
        finalLabel: 'Mulai Panggung Theme Song',
      });
      setScreen('STORY');
    } else if (state.episode === 2) {
      setState((prev) => ({
        ...prev,
        ep2SupportIds: [...prev.supportIds],
        ep2SongIdx: null,
      }));
      setScreen('SONG');
    } else if (state.episode === 4) {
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
    } else if (state.episode === 5) {
      soundEngine.playTone(880, 0.15);
      const sup5 = [...state.supportIds];
      const draw = generateEp5TeamsAndBracket(
        trainees,
        bias.id,
        sup5,
        state.ep5SongId ?? 0,
        state.ep5DebutName
      );
      setState((prev) => ({
        ...prev,
        ep5SupportIds: sup5,
        ep5Teams: draw.teams,
        ep5DebutName: draw.cleanDebutName,
      }));
      setScreen('BRACKET');
    }
  };

  const handleConfirmEp2Song = () => {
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

  const handleConfirmEp3Position = () => {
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
    if (state.episode === 2) {
      const { lines, initPatch } = buildEp2Drama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withRelation(withTopic(lines, bias, trainees, 'ep2Chem', state.ep2SupportIds), 2, bias, trainees, state));
      setStoryIdx(0);
      setStoryMeta({
        title: `Episode 2 · ${state.ep2GroupName}`,
        tag: 'Diskusi Tim Duel',
        finalLabel: 'Mulai Puzzle Latihan',
      });
      setScreen('STORY');
    } else if (state.episode === 3) {
      const { lines, initPatch } = buildEp3Drama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withRelation(withTopic(lines, bias, trainees, 'ep3Chem', state.ep3SupportIds), 3, bias, trainees, state));
      setStoryIdx(0);
      setStoryMeta({
        title: `Episode 3 · ${state.ep3GroupName}`,
        tag: `${state.ep3Pos} Position Battle`,
        finalLabel: 'Mulai Beat Sequence 3×3',
      });
      setScreen('STORY');
    } else if (state.episode === 4) {
      const { lines, initPatch } = buildEp4Drama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withRelation(withTopic(lines, bias, trainees, 'ep4Chem', state.ep4SupportIds), 4, bias, trainees, state));
      setStoryIdx(0);
      setStoryMeta({
        title: `Episode 4 · ${state.ep4GroupName}`,
        tag: 'Concept Evaluation',
        finalLabel: 'Masuk Studio Recording',
      });
      setScreen('STORY');
    } else {
      const { lines, initPatch } = buildEp5Drama(bias, trainees, state);
      setState((prev) => ({ ...prev, ...initPatch }));
      setStoryQueue(withRelation(withTopic(lines, bias, trainees, 'ep5Chem', state.ep5SupportIds), 5, bias, trainees, state));
      setStoryIdx(0);
      setStoryMeta({
        title: `Final · ${state.ep5DebutName}`,
        tag: 'Debut Night Live',
        finalLabel: 'Naik Panggung Final Live',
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
      currentState.phase === 'EP2_BATTLE' ? 'PUZZLE'
      : currentState.phase === 'EP3_POSITION' ? 'SEQUENCE'
      : currentState.phase === 'EP4_CONCEPT' ? 'STUDIO'
      : 'RHYTHM';
    // Audisi langsung main; setelah itu tiap episode dapat satu misi bonus.
    if (currentState.phase === 'AUDITION') return setScreen(next);
    const kinds: BonusKind[] = ['stylist', 'koreo', 'fancam'];
    setBonus({ kind: kinds[(currentState.episode - 1) % 3], next });
  };

  const handleBonusFinish = (points: number) => {
    if (!bonus) return;
    const key = (
      {
        THEME: 'auditionScore',
        EP2_BATTLE: 'ep2StageBonus',
        EP3_POSITION: 'ep3StageBonus',
        EP4_CONCEPT: 'ep4StageBonus',
        EP5_FINAL: 'ep5StageBonus',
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
    const merged = { ...state, ...patch };
    setState(merged);
    advanceStory(merged);
  };

  const handleRhythmFinish = (rScore: number, acc: number) => {
    if (!bias) return;
    if (state.phase === 'AUDITION') {
      const res = evaluateAuditionGrade(trainees, bias.id, rScore, acc);
      setTrainees(res.trainees);
      setState((prev) => ({
        ...prev,
        auditionScore: rScore,
        auditionAcc: acc,
        auditionMsg: res.message,
        gradesRevealed: true,
      }));
      soundEngine.playFanfare();
      setScreen('REVEAL');
    } else if (state.phase === 'THEME') {
      const nextState = { ...state, themeScore: rScore, themeAcc: acc };
      const res = calculateEpisode1Results(trainees, nextState);
      res.trainees = shakeRanking(res.trainees, res.state.biasId, 1);
      setTrainees(res.trainees);
      setState(res.state);
      persistProgress(res.trainees, res.state);
      setScreen('RANKING');
    } else if (state.phase === 'EP2_BATTLE') {
      setState((prev) => ({
        ...prev,
        ep2RhythmScore: rScore,
        ep2RhythmAcc: acc,
      }));
      setScreen('OSU');
    } else if (state.phase === 'EP3_POSITION') {
      setState((prev) => ({
        ...prev,
        ep3RhythmScore: rScore,
        ep3RhythmAcc: acc,
      }));
      setScreen('OSU');
    } else if (state.phase === 'EP4_CONCEPT') {
      setState((prev) => ({
        ...prev,
        ep4RhythmScore: rScore,
        ep4RhythmAcc: acc,
      }));
      setScreen('OSU');
    } else {
      setState((prev) => ({
        ...prev,
        ep5RhythmScore: rScore,
        ep5RhythmAcc: acc,
      }));
      setScreen('OSU');
    }
  };

  const handleOsuFinish = (osuScore: number) => {
    if (state.phase === 'EP2_BATTLE') {
      const nextState = { ...state, ep2OsuScore: osuScore };
      const res = calculateEpisode2Results(trainees, nextState);
      res.trainees = shakeRanking(res.trainees, res.state.biasId, 2);
      setTrainees(res.trainees);
      setState(res.state);
      persistProgress(res.trainees, res.state);
      setScreen('RANKING');
    } else if (state.phase === 'EP3_POSITION') {
      const nextState = { ...state, ep3OsuScore: osuScore };
      const res = calculateEpisode3Results(trainees, nextState);
      res.trainees = shakeRanking(res.trainees, res.state.biasId, 3);
      setTrainees(res.trainees);
      setState(res.state);
      persistProgress(res.trainees, res.state);
      setScreen('RANKING');
    } else if (state.phase === 'EP4_CONCEPT') {
      const nextState = { ...state, ep4OsuScore: osuScore };
      const res = calculateEpisode4Results(trainees, nextState);
      res.trainees = shakeRanking(res.trainees, res.state.biasId, 4);
      setTrainees(res.trainees);
      setState(res.state);
      persistProgress(res.trainees, res.state);
      setScreen('RANKING');
    } else {
      // Evaluasi debut punya satu misi tambahan sebelum hasil dihitung.
      setState((prev) => ({ ...prev, ep5OsuScore: osuScore }));
      setFinalMission(true);
    }
  };

  const finishFinal = (extra: number) => {
      setFinalMission(false);
      const nextState = { ...state, ep5StageBonus: state.ep5StageBonus + extra };
      const res = calculateEpisode5Results(trainees, nextState);
      res.trainees = shakeRanking(res.trainees, res.state.biasId, 5);
      setTrainees(res.trainees);
      setState(res.state);
      persistProgress(res.trainees, res.state);
      soundEngine.playFanfare();
      setScreen('FINAL_DEBUT');
  };

  const handleNextEpisodeFromRanking = () => {
    if (state.episode === 1) {
      setState((prev) => ({ ...prev, episode: 2, supportIds: [] }));
      setScreen('SUPPORT');
    } else if (state.episode === 2) {
      const re = performReEvaluation(trainees, state);
      setTrainees(re.trainees);
      setState(re.state);
      persistProgress(re.trainees, re.state);
      setScreen('RE_EVAL');
    } else if (state.episode === 3) {
      const wc = promoteBiasByWildcard(trainees, state, 33);
      const nextState: GameState = {
        ...wc.state,
        episode: 4,
        ep4ConceptId: null,
        supportIds: [],
      };
      setTrainees(wc.trainees);
      setState(nextState);
      persistProgress(wc.trainees, nextState);
      setScreen('CONCEPT');
    } else if (state.episode === 4) {
      const wc = promoteBiasByWildcard(trainees, state, 22);
      const nextState: GameState = {
        ...wc.state,
        episode: 5,
        ep5SongId: null,
        finalFinished: false,
        comebackDone: false,
        supportIds: [],
      };
      setTrainees(wc.trainees);
      setState(nextState);
      persistProgress(wc.trainees, nextState);
      setScreen('SECOND_CHANCE');
    }
  };

  const getRhythmMeta = () => {
    if (state.phase === 'AUDITION') {
      return { title: 'Audisi: Evaluasi Awal', banner: undefined };
    }
    if (state.phase === 'THEME') {
      return { title: 'Theme Song: Pick XI', banner: undefined };
    }
    if (state.phase === 'EP2_BATTLE') {
      const songTitle = EP2_SONGS[state.ep2SongIdx ?? 0]?.title ?? '';
      return {
        title: `Group Battle: ${songTitle}`,
        banner: `${state.ep2GroupName} vs ${state.ep2RivalGroupName} · "${songTitle}"`,
      };
    }
    if (state.phase === 'EP3_POSITION') {
      const myT = state.ep3Teams.find((t) => t.isPlayer);
      return {
        title: `${state.ep3Pos}: ${myT?.title ?? ''}`,
        banner: `${myT?.name ?? ''} · Position Battle`,
      };
    }
    if (state.phase === 'EP4_CONCEPT') {
      const myT = state.ep4Teams.find((t) => t.isPlayer);
      return {
        title: `Concept: ${myT?.title ?? ''}`,
        banner: `${myT?.name ?? ''} · ${myT?.concept ?? ''}`,
      };
    }
    const myT = state.ep5Teams.find((t) => t.isPlayer);
    return {
      title: `Final: ${myT?.title ?? ''}`,
      banner: `Final Debut Night · ${state.ep5DebutName}`,
    };
  };

  const isMinigameScreen =
    screen === 'RHYTHM' ||
    screen === 'OSU' ||
    screen === 'PUZZLE' ||
    screen === 'SEQUENCE' ||
    screen === 'STUDIO';

  return (
    <div className="flex min-h-dvh flex-col bg-[#160928] text-[#24103A]">
      {/* Compact Top Stage Bar only during Minigames */}
      {isMinigameScreen && (
        <div className="sticky top-0 z-30 border-b-2 border-pink-400/50 bg-[#1F0B3B] px-3 py-2 text-white sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="font-display text-base font-extrabold text-pink-300 whitespace-nowrap">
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
              <button
                type="button"
                tabIndex={-1}
                aria-label={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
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
                aria-label="Kembali ke Menu Utama"
                onClick={() => setScreen('TITLE')}
                className="game-btn-pearl inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-extrabold"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Screen Switch */}
      {screen === 'TITLE' && (
        <TitleScreen
          hasSavedGame={hasSavedGame}
          muted={muted}
          onContinue={handleContinueSaved}
          onStartNewGame={startNewGame}
          onOpenGallery={() => setGalleryOpen(true)}
          onToggleMute={() => setMuted(soundEngine.toggleMute())}
          onResetGame={handleResetGame}
        />
      )}

      {screen === 'BIAS' && (
        <BiasSelectScreen
          trainees={trainees}
          biasId={state.biasId}
          testJumpEp={state.testJumpEp}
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
            if (state.episode === 1) setScreen('REVEAL');
            else if (state.episode === 2) setScreen('TITLE');
            else if (state.episode === 4) setScreen('CONCEPT');
            else if (state.episode === 5) setScreen('FINAL');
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
          onConfirm={handleConfirmEp2Song}
          onBack={() => setScreen('SUPPORT')}
        />
      )}

      {screen === 'BRACKET' && (
        <BracketScreen
          trainees={trainees}
          state={state}
          onProceed={handleBracketProceed}
          onBack={() => {
            if (state.episode === 2) setScreen('SONG');
            else if (state.episode === 3) setScreen('POSITION');
            else setScreen('SUPPORT');
          }}
        />
      )}

      {screen === 'RE_EVAL' && (
        <ReEvalScreen
          trainees={trainees}
          state={state}
          onProceed={() => {
            setState((prev) => ({
              ...prev,
              ep3Pos: 'Vocal',
              ep3SongId: null,
            }));
            setScreen('POSITION');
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
          onConfirm={handleConfirmEp3Position}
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
            setState((prev) => ({ ...prev, episode: 4, supportIds: [] }));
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
          onSelectSong={(id) =>
            setState((prev) => ({ ...prev, ep5SongId: id }))
          }
          onChangeDebutName={(name) =>
            setState((prev) => ({ ...prev, ep5DebutName: name }))
          }
          onConfirm={() => {
            setState((prev) => ({ ...prev, episode: 5, supportIds: [] }));
            setScreen('SUPPORT');
          }}
          onBack={() => setScreen('TITLE')}
        />
      )}

      {finalMission && bias && (
        <div className="fixed inset-0 z-50 overflow-auto">
          <BonusGame kind="fancam" bias={bias} long onFinish={finishFinal} />
        </div>
      )}

      {screen === 'SECOND_CHANCE' && (
        <SecondChance
          trainees={trainees}
          biasId={state.biasId}
          onDone={(next) => {
            const nextState = { ...state, comebackDone: true, eliminatedIds: next.filter((t) => t.eliminated).map((t) => t.id) };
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
        />
      )}

      {screen === 'STUDIO' && (
        <StudioGame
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
          performers={activePerformers}
          biasId={state.biasId}
          stageLabel={`Ep 2 Duel · ${state.ep2GroupName}`}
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
          performers={activePerformers}
          biasId={state.biasId}
          stageLabel={`Ep 3 Position · ${state.ep3GroupName}`}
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
          onFinish={handleRhythmFinish}
        />
      )}

      {screen === 'OSU' && (
        <OsuEndingFairy
          long={state.phase === 'EP5_FINAL'}
          performers={activePerformers}
          biasId={state.biasId}
          stageLabel={getRhythmMeta().title}
          onFinish={handleOsuFinish}
        />
      )}

      {screen === 'REVEAL' && bias && (
        <GradeRevealScreen
          bias={bias}
          message={state.auditionMsg}
          onContinue={() => {
            setState((prev) => ({ ...prev, episode: 1, supportIds: [] }));
            setScreen('SUPPORT');
          }}
        />
      )}

      {bonus && <div className="fixed inset-0 z-50 overflow-auto"><BonusGame key={state.episode} kind={bonus.kind} bias={bias!} onFinish={handleBonusFinish} /></div>}


      {screen === 'RANKING' && (
        <RankingScreen
          trainees={trainees}
          state={state}
          onNextEpisode={handleNextEpisodeFromRanking}
          onShowDebutPodium={() => setScreen('FINAL_DEBUT')}
          onResetGame={handleResetGame}
          onGoHome={() => setScreen('TITLE')}
        />
      )}

      {screen === 'FINAL_DEBUT' && (
        <FinalDebutScreen
          trainees={trainees}
          state={state}
          onViewFullRanking={() => setScreen('RANKING')}
          onResetGame={handleResetGame}
        />
      )}

      {/* 96-Character Encyclopedia / Gallery Modal */}
      <RosterGalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        trainees={trainees}
        gradesRevealed={state.gradesRevealed}
        biasId={state.biasId}
      />
    </div>
  );
}
