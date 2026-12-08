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
  | 'EP2_BATTLE'
  | 'EP3_POSITION'
  | 'EP4_CONCEPT'
  | 'EP5_FINAL';

export type ScreenId =
  | 'TITLE'
  | 'SECOND_CHANCE'
  | 'CAMPUS'
  | 'BIAS'
  | 'SUPPORT'
  | 'SONG'
  | 'BRACKET'
  | 'RE_EVAL'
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
  | 'FINAL_DEBUT';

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
  gradeShift: number;
  arch: Archetype;
  bio: string;
  points: number;
  playerPoints: number;
  prevRank: number | null;
  history?: number[]; // peringkat per episode
  lastEvent: string;
  eliminated: boolean;
  appearance: TraineeAppearance;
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
}

export interface StoryChoice {
  label: string;
  effectHint: string;
  action: (state: GameState) => Partial<GameState>;
}

export interface StoryLine {
  speaker: string;
  text: string;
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
  episode: 1 | 2 | 3 | 4 | 5;
  biasId: string | null;
  ep1SupportIds: string[];
  ep2SupportIds: string[];
  ep3SupportIds: string[];
  ep4SupportIds: string[];
  ep4ManualIds: string[];
  ep4RandomIds: string[];
  ep5SupportIds: string[];
  supportIds: string[];
  gradesRevealed: boolean;
  phase: EpisodePhase;
  testJumpEp: 1 | 2 | 3 | 4 | 5;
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
  ep5Teams: Ep5Team[];
  ep5Chem: number;
  ep5StageBonus: number;
  ep5BiasCenter: boolean;
  ep5HeartfeltSpeech: boolean;
  ep5RhythmScore: number;
  ep5RhythmAcc: number;
  ep5OsuScore: number;
  finalFinished: boolean;
  friendId?: string;
  rivalId?: string;
  friendBond?: number;
  rivalBond?: number;
  comebackDone?: boolean; // Special Comeback sudah dimainkan
  twists: string[];
  eliminatedIds: string[];
  ep2Summary?: Ep2Summary;
  ep3Summary?: Ep3Summary;
  ep4Summary?: Ep4Summary;
  ep5Summary?: Ep5Summary;
}
