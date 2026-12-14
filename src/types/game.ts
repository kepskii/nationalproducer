export type Difficulty = 'NORMAL' | 'HARD' | 'NIGHTMARE';

export type RegionCode = 'K' | 'J' | 'G';
export type Grade = 'A' | 'B' | 'C' | 'D' | 'F';
export type PositionCategory = 'Vocal' | 'Dance' | 'Rap';
export type Archetype =
  | 'Ace'
  | 'Leader'
  | 'Perfectionist'
  | 'Shy Genius'
  | 'Ice Princess'
  | 'Veteran'
  | 'Sunshine'
  | 'Quirky'
  | 'Underdog';

export type EpisodePhase =
  | 'AUDITION'
  | 'THEME'
  | 'BATTLE'
  | 'POSITION'
  | 'CONCEPT'
  | 'COMEBACK'
  | 'FINAL';

export type ScreenId =
  | 'KEPSDEV'
  | 'LOADING'
  | 'INTRO'
  | 'TITLE'
  | 'KENNY_PROLOGUE'
  | 'FREE_PLAY'
  | 'SECOND_CHANCE'
  | 'HOMECOMING'
  | 'BIAS_OUT'
  | 'TICKETS'
  | 'CAMPUS'
  | 'BIAS'
  | 'SUPPORT'
  | 'SONG'
  | 'BRACKET'
  | 'RE_EVAL'
  | 'CENTER_RPS'
  | 'POSITION'
  | 'CONCEPT'
  | 'FINAL'
  | 'STORY'
  | 'STUDIO'
  | 'RHYTHM'
  | 'PUZZLE'
  | 'SEQUENCE'
  | 'OSU'
  | 'REVEAL'
  | 'RANKING'
  | 'FINAL_DEBUT'
  | 'INTRO_THEME_VIDEO'
  | 'THEME_STAGE_INFO'
  | 'VARIETY'
  | 'FAN_MEETING'
  | 'INTERIM_RANK'
  | 'TRAINING';

export interface TraineeAppearance {
  skinTone: string;
  hairColor: string;
  hairHighlight: string;
  hairStyle: number;
  eyeColor: string;
  outfitAccent: string;
  accessory: 'none' | 'beret' | 'pearl' | 'star' | 'ribbon' | 'glasses' | 'crown';
  lipTone: string;
}

export interface Trainee {
  id: string;
  name: string;
  age: number;
  cat: RegionCode;
  country: string;
  pos: string;
  grade: Grade;
  oldGrade: Grade;
  /** jejak kelas selama game, mis. ['D','B','A'] */
  gradeLog?: Grade[];
  /** kembali lewat Special Comeback */
  revived?: boolean;
  /** episode tempat peserta ini sempat tereliminasi sebelum comeback */
  eliminatedFromEp?: number;
  gradeShift: number;
  arch: Archetype;
  bio: string;
  points: number;
  playerPoints: number;
  studioVotes?: number;
  onlineVotes?: number;
  bonusPoints?: number;
  prevBonusPoints?: number;
  prevRank: number | null;
  history?: number[];
  lastEvent: string;
  eliminated: boolean;
  eliminatedEp?: number;
  appearance: TraineeAppearance;
}

export type PortalHeadlineTag = 'PD_PICK' | 'EVIL_EDIT' | 'ANGEL_EDIT' | 'VIRAL_FANCAM';

export interface PortalHeadline {
  id: string;
  tag: PortalHeadlineTag;
  outlet: string;
  headline: string;
  subtext: string;
  episode: number;
}

export interface DramaEvent {
  id: string;
  title: string;
  detail: string;
  impact: string;
  traineeId?: string;
  delta: number;
}

export interface Ep2Song {
  id: number;
  title: string;
  genre: string;
  bonus: number;
  chem: number;
}

export interface Ep3Song {
  id: number;
  title: string;
  desc: string;
  pos?: PositionCategory;
}

export interface Ep4Concept {
  id: number;
  title: string;
  concept: string;
  fit: Archetype[];
  desc: string;
}

export interface Ep5Song {
  id: number;
  title: string;
  concept: string;
  fit: Archetype[];
  desc: string;
}

export interface Ep2Team {
  name: string;
  isPlayer: boolean;
  members: string[];
  score: number;
  won: boolean;
  note: string;
  topVoteMemberId?: string;
  topVoteCount?: number;
}

export interface Ep2Match {
  song: Ep2Song;
  isMyMatch: boolean;
  teamA: Ep2Team;
  teamB: Ep2Team;
}

export interface Ep3Team {
  songId: number;
  title: string;
  pos: PositionCategory;
  isPlayer: boolean;
  name: string;
  members: string[];
  score: number;
  wonPos: boolean;
  mvpName: string;
  mvpId?: string;
  catKingName?: string;
  note: string;
}

export interface Ep4Team {
  conceptId: number;
  title: string;
  concept: string;
  fit: Archetype[];
  isPlayer: boolean;
  name: string;
  members: string[];
  score: number;
  wonConcept: boolean;
  mvpName: string;
  note: string;
  /** Hasil live voting malam debut (diisi saat final selesai) */
  liveBoard?: {
    audience: number;
    streaming: number;
    online: number;
    total: number;
    rank: number;
    topMemberId: string;
    topMemberVotes: number;
  };
}

export interface Ep5Team {
  songId: number;
  title: string;
  concept: string;
  fit: Archetype[];
  isPlayer: boolean;
  name: string;
  members: string[];
  score: number;
  wonFinal: boolean;
  mvpName: string;
  note: string;
  liveBoard?: {
    audience: number;
    streaming: number;
    online: number;
    total: number;
    rank: number;
    topMemberId: string;
    topMemberVotes: number;
  };
}

export interface StoryChoice {
  label: string;
  effectHint: string;
  isRisky?: boolean;
  action: (state: GameState) => Partial<GameState>;
}

export interface StoryLine {
  /** adegan sinematik (latar + potret bias); tanpa ini ditampilkan ruang diskusi biasa */
  scene?: import('../components/SceneStage').SceneKind;
  speaker: string;
  text: string;
  isGamble?: boolean;
  choices?: StoryChoice[];
}

export interface Ep2Summary {
  playerTotal: number;
  rivalTotal: number;
  myWon: boolean;
  biasPts: number;
  supEachPts: number;
  rivalNote: string;
}

export interface Ep3Summary {
  playerTotal: number;
  myWonPos: boolean;
  biasPts: number;
  supEachPts: number;
  categoryWinners?: Record<PositionCategory, { name: string; id: string; score: number }>;
}

export interface Ep4Summary {
  playerTotal: number;
  myWonConcept: boolean;
  winTitle: string;
  winName: string;
  biasPts: number;
  supEachPts: number;
}

export interface Ep5Summary {
  playerTotal: number;
  rivalTotal: number;
  myWonFinal: boolean;
  winTitle: string;
}

export interface GameState {
  riskPick?: 'safe' | 'bold';
  /** Planet Pass yang sudah terpakai */
  savePassesUsed?: number;
  /** bias-bias yang tersingkir sebelum debut (urut kejadian) */
  lostBiases?: { id: string; name: string; ep: number }[];
  /** kenangan dari interlude Pulang Kampung, dipanggil di epilog */
  homecomingMemory?: string;
  /** Poin Latihan (TP) yang bisa dibelanjakan di Ruang Latihan */
  trainingPoints?: number;
  /** TP dari penampilan rhythm terakhir (untuk ditampilkan) */
  lastTpGain?: number;
  /** level skill bias (0-3) */
  skills?: { vocal?: number; dance?: number; rap?: number };
  /** interlude setelah Ep2 (Misi Variety & Fan Meeting) */
  interlude?: { startRank: number; varietyMemory?: string; fanMemory?: string; interimRank?: number };
  dramaResult?: { id: string; good: boolean; title: string; text: string; delta: number; heavy?: boolean };
  episode: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  selectedRegion: RegionCode | null;
  biasId: string | null;
  ep1AuditionIds: string[];
  ep1SupportIds: string[];
  ep2CenterId: string | null;
  ep2SupportIds: string[];
  ep3SupportIds: string[];
  ep4SupportIds: string[];
  ep4ManualIds: string[];
  ep4RandomIds: string[];
  ep5SupportIds: string[];
  supportIds: string[];
  gradesRevealed: boolean;
  votesRevealed: boolean;
  phase: EpisodePhase;
  testJumpEp: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  auditionScore: number;
  auditionAcc: number;
  auditionMsg: string;
  themeScore: number;
  themeAcc: number;
  ep2SongIdx: number | null;
  ep2GroupName: string;
  ep2RivalGroupName: string;
  ep2Bracket: Ep2Match[];
  ep2Chem: number;
  ep2StageBonus: number;
  ep2Roles: { leader: string; mainVocal: string; center: string };
  ep2UnderdogViral: boolean;
  ep2BiasSpotlight: boolean;
  ep2PuzzleScore: number;
  ep2RhythmScore: number;
  ep2RhythmAcc: number;
  ep2OsuScore: number;
  ep3Pos: PositionCategory;
  ep3SongId: number | null;
  ep3GroupName: string;
  ep3Teams: Ep3Team[];
  ep3Chem: number;
  ep3StageBonus: number;
  ep3BiasSpotlight: boolean;
  ep3AngelEdit: boolean;
  ep3EvilEdit?: boolean;
  ep3SeqScore: number;
  ep3RhythmScore: number;
  ep3RhythmAcc: number;
  ep3OsuScore: number;
  ep4ConceptId: number | null;
  ep4GroupName: string;
  ep4Teams: Ep4Team[];
  ep4Chem: number;
  ep4StageBonus: number;
  ep4BiasSpotlight: boolean;
  ep4ViralClip: boolean;
  ep4StudioScore: number;
  ep4RhythmScore: number;
  ep4RhythmAcc: number;
  ep4OsuScore: number;
  ep5SongId: number | null;
  ep5DebutName: string;
  ep7FandomName?: string;
  ep5Teams: Ep5Team[];
  ep5Chem: number;
  ep5StageBonus: number;
  ep5BiasCenter: boolean;
  ep5HeartfeltSpeech: boolean;
  ep5RhythmScore: number;
  ep5RhythmAcc: number;
  ep5OsuScore: number;
  finalFinished: boolean;
  portalTag?: PortalHeadlineTag;
  headlineLog?: PortalHeadline[];
  /** tantangan aktif untuk musim ini (Mode Tantangan) */
  challengeId?: string;
  /** tingkat kesulitan musim ini (default NORMAL) */
  difficulty?: Difficulty;
  /** jumlah tiket vote yang dipakai sepanjang musim */
  ticketsSpent?: number;
  friendId?: string;
  rivalId?: string;
  friendBond?: number;
  rivalBond?: number;
  comebackDone?: boolean;
  twists: string[];
  dramaEvents: DramaEvent[];
  eliminatedIds: string[];
  ep2Summary?: Ep2Summary;
  ep3Summary?: Ep3Summary;
  ep4Summary?: Ep4Summary;
  ep5Summary?: Ep5Summary;
}
