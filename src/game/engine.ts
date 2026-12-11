import {
  EP2_SONGS,
  EP3_SONGS,
  EP4_CONCEPTS,
  EP5_SONGS,
  GRADE_BASE_POP,
  GRADES_ORDER,
  NPC_GROUP_NAMES,
} from '../data/episodes';
import {
  DramaEvent,
  Ep2Match,
  Ep3Team,
  Ep4Team,
  Ep5Team,
  GameState,
  Grade,
  PositionCategory,
  Trainee,
} from '../types/game';
import { biasMult, indBonus, rivalBonus } from './difficulty';

export function createDefaultState(jumpEp: 1 | 2 | 3 | 4 | 5 | 6 | 7 = 1): GameState {
  return {
    episode: 1,
    selectedRegion: null,
    biasId: null,
    ep1AuditionIds: [],
    ep1SupportIds: [],
    ep2CenterId: null,
    ep2SupportIds: [],
    ep3SupportIds: [],
    ep4SupportIds: [],
    ep4ManualIds: [],
    ep4RandomIds: [],
    ep5SupportIds: [],
    supportIds: [],
    gradesRevealed: false,
    votesRevealed: false,
    phase: 'AUDITION',
    testJumpEp: jumpEp,
    auditionScore: 0,
    auditionAcc: 1,
    auditionMsg: '',
    themeScore: 0,
    themeAcc: 1,
    ep2SongIdx: null,
    ep2GroupName: 'Aurora XI',
    ep2RivalGroupName: '',
    ep2Bracket: [],
    ep2Chem: 55,
    ep2StageBonus: 0,
    ep2Roles: { leader: '', mainVocal: '', center: '' },
    ep2UnderdogViral: false,
    ep2BiasSpotlight: false,
    ep2PuzzleScore: 0,
    ep2RhythmScore: 0,
    ep2RhythmAcc: 1,
    ep2OsuScore: 0,
    ep3Pos: 'Vocal',
    ep3SongId: null,
    ep3GroupName: 'Starlight Unit',
    ep3Teams: [],
    ep3Chem: 60,
    ep3StageBonus: 0,
    ep3BiasSpotlight: false,
    ep3AngelEdit: false,
    ep3EvilEdit: false,
    ep3SeqScore: 0,
    ep3RhythmScore: 0,
    ep3RhythmAcc: 1,
    ep3OsuScore: 0,
    ep4ConceptId: null,
    ep4GroupName: 'XI Mirage',
    ep4Teams: [],
    ep4Chem: 60,
    ep4StageBonus: 0,
    ep4BiasSpotlight: false,
    ep4ViralClip: false,
    ep4StudioScore: 0,
    ep4RhythmScore: 0,
    ep4RhythmAcc: 1,
    ep4OsuScore: 0,
    ep5SongId: null,
    ep5DebutName: 'AURORA XI',
    ep5Teams: [],
    ep5Chem: 65,
    ep5StageBonus: 0,
    ep5BiasCenter: false,
    ep5HeartfeltSpeech: false,
    ep5RhythmScore: 0,
    ep5RhythmAcc: 1,
    ep5OsuScore: 0,
    finalFinished: false,
    comebackDone: false,
    twists: [],
    dramaEvents: [],
    eliminatedIds: [],
  };
}

function cloneTrainees(trainees: Trainee[]): Trainee[] {
  return trainees.map((t) => ({ ...t }));
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ensureBiasInsideCutoff(
  trainees: Trainee[],
  biasId: string,
  cut: number
): Trainee[] {
  const list = cloneTrainees(trainees).sort((a, b) => b.points - a.points);
  const idx = list.findIndex((t) => t.id === biasId);
  if (idx >= cut && idx !== -1) {
    const target = list[Math.max(0, cut - 5)];
    const bias = list[idx];
    const tmp = target.points;
    target.points = bias.points;
    bias.points = tmp + 120;
    list.sort((a, b) => b.points - a.points);
  }
  return list;
}

/**
 * Episode 1: Bias mendapat 2-3 anggota acak dari grup yang sama (total 3-4 orang per grup audisi).
 */
export function drawEp1AuditionGroup(
  trainees: Trainee[],
  biasId: string,
  rng: () => number = Math.random
): string[] {
  const bias = trainees.find((t) => t.id === biasId);
  if (!bias) return [biasId];
  const sameGroup = shuffleWithRng(
    trainees.filter((t) => t.id !== biasId && t.cat === bias.cat),
    rng
  );
  const extraCount = rng() < 0.5 ? 2 : 3; // total 3 or 4 members including bias
  return [biasId, ...sameGroup.slice(0, extraCount).map((t) => t.id)];
}

/**
 * Episode 1: Evaluasi audisi awal menetapkan Kelas A-F untuk Bias & seluruh anggota grup audisinya.
 */
export function evaluateAuditionGrade(
  trainees: Trainee[],
  biasId: string,
  rScore: number,
  acc: number,
  rng: () => number = Math.random,
  auditionIds: string[] = []
): { trainees: Trainee[]; newGrade: Grade; message: string } {
  const list = cloneTrainees(trainees);
  const b = list.find((t) => t.id === biasId);
  if (!b) throw new Error('Bias not found');

  let idx = GRADES_ORDER.indexOf(b.grade);
  let msg = `Audisi grup ${b.name} selesai dengan akurasi ${Math.round(acc * 100)}%!`;
  if (acc >= 0.8 && idx > 0) {
    idx--;
    setGrade(b, GRADES_ORDER[idx]);
    msg = `Luar biasa! Performa audisi ${b.name} (${Math.round(acc * 100)}%) menaikkan kelasnya ke Kelas ${b.grade}!`;
  } else if (acc < 0.45 && idx < 4) {
    idx++;
    setGrade(b, GRADES_ORDER[idx]);
    msg = `Ada kesalahan koreografi (${Math.round(acc * 100)}%), mentor menempatkan ${b.name} di Kelas ${b.grade}.`;
  } else if (idx === 0 && rng() < 0.25) {
    idx = 1;
    setGrade(b, 'B');
    msg = `Mentor menilai vokal live ${b.name} masih bisa dipoles—masuk Kelas B!`;
  } else {
    msg = `Evaluasi audisi ${b.name} (${rScore.toLocaleString('id-ID')} pts) menetapkan penempatan awal di Kelas ${b.grade}!`;
  }
  b.oldGrade = b.grade;

  // Evaluasi acak kecil untuk rekan audisi di grup yang sama agar terasa hidup
  auditionIds
    .filter((id) => id !== biasId)
    .forEach((id) => {
      const m = list.find((t) => t.id === id);
      if (!m) return;
      let mIdx = GRADES_ORDER.indexOf(m.grade);
      const roll = rng();
      if (acc >= 0.78 && roll < 0.35 && mIdx > 0) mIdx--;
      else if (acc < 0.5 && roll < 0.35 && mIdx < 4) mIdx++;
      setGrade(m, GRADES_ORDER[mIdx]);
      m.oldGrade = m.grade;
    });

  return { trainees: list, newGrade: b.grade, message: msg };
}

/** Ubah kelas sambil mencatat jejak kelas yang pernah dilalui (mis. D > B > A). */
export function setGrade(t: Trainee, g: Grade): void {
  const log = t.gradeLog ?? [t.grade];
  t.gradeLog = log[log.length - 1] === g ? log : [...log, g];
  t.grade = g;
}

export type ThemeBoard = Record<string, { perf: number; mentor: number; vote: number; total: number }>;

/**
 * Episode 2: Evaluasi Theme Song "PICK THE XI"
 * - Kelas A-F seluruh peserta diatur ulang berdasarkan performa Theme Song.
 * - Skor tertinggi tiap grup J/K/G bertarung gunting-batu-kertas (lihat applyThemeCenter).
 */
export function evaluateThemeSongEp2(
  trainees: Trainee[],
  state: GameState,
  rScore: number,
  acc: number,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState; centerId: string; contenderIds: string[]; board: ThemeBoard } {
  const list = cloneTrainees(trainees);
  const b = list.find((t) => t.id === state.biasId);
  if (!b) throw new Error('Bias not found');

  const gradeBase: Record<Grade, number> = {
    A: 860,
    B: 750,
    C: 640,
    D: 540,
    F: 440,
  };

  // Kompetisi INDIVIDU: skor penampilan + penilaian mentor + voting penonton (tidak bergantung teman satu grup)
  const board: ThemeBoard = {};
  const scored = list.map((t) => {
    t.oldGrade = t.grade;
    let perf = gradeBase[t.grade] + Math.round(rng() * 260);
    if (t.id === b.id) {
      perf = Math.round(620 + acc * 480 + Math.min(220, rScore / 15) + (state.themeScore ? 40 : 0));
    }
    const mentor = Math.round(gradeBase[t.grade] * 0.25 + rng() * 120);
    const vote = Math.round(rng() * 160 + (t.id === b.id ? 40 : 0));
    const total = perf + mentor + vote;
    board[t.id] = { perf, mentor, vote, total };
    return { t, score: total };
  });

  scored.sort((a, b2) => b2.score - a.score);

  // Atur ulang kelas A/B/C/D/F berdasarkan peringkat Theme Song (A=12, B=24, C=24, D=20, F=16)
  scored.forEach((item, rankIdx) => {
    const newG: Grade =
      rankIdx < 12
        ? 'A'
        : rankIdx < 36
          ? 'B'
          : rankIdx < 60
            ? 'C'
            : rankIdx < 80
              ? 'D'
              : 'F';
    item.t.gradeShift =
      GRADES_ORDER.indexOf(item.t.oldGrade) - GRADES_ORDER.indexOf(newG);
    setGrade(item.t, newG);
    item.t.lastEvent = '';
  });

  // Skor tertinggi dari tiap grup J/K/G maju ke duel gunting-batu-kertas
  const contenders = (['K', 'J', 'G'] as const)
    .map((c) => scored.find((x) => x.t.cat === c)?.t)
    .filter((t): t is Trainee => !!t);
  const center = contenders[0] ?? scored[0].t;

  const twists = [
    `Skor tertinggi tiap grup: ${contenders.map((t) => t.name).join(', ')}. Mereka bertarung gunting-batu-kertas untuk jadi Center!`,
  ];

  // Re-order list by points quietly for internal tracking (belum ditampilkan ke player sampai Ep 3)
  list.forEach((t, i) => {
    t.prevRank = i + 1;
  });

  return {
    trainees: list,
    centerId: center.id,
    contenderIds: contenders.map((t) => t.id),
    board,
    state: {
      ...state,
      episode: 2,
      themeScore: rScore,
      themeAcc: acc,
      ep2CenterId: center.id,
      gradesRevealed: true,
      twists,
    },
  };
}

/** Hasil duel gunting-batu-kertas: pemenang jadi Center (+1.000), dua yang kalah +500. */
export function applyThemeCenter(
  trainees: Trainee[],
  state: GameState,
  winnerId: string,
  loserIds: string[]
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  list.forEach((t) => {
    const bonus = t.id === winnerId ? 1000 : loserIds.includes(t.id) ? 500 : 0;
    if (!bonus) return;
    t.bonusPoints = (t.bonusPoints ?? 0) + bonus;
    t.points += bonus;
    t.lastEvent = t.id === winnerId ? 'CENTER PICK THE XI (+1.000)' : 'FINALIS CENTER (+500)';
  });
  const w = list.find((t) => t.id === winnerId);
  return {
    trainees: list,
    state: {
      ...state,
      ep2CenterId: winnerId,
      twists: [
        `CENTER THEME SONG PICK THE XI: ${w?.name ?? '-'} menang gunting-batu-kertas dan mendapat +1.000 poin! Dua finalis lain mendapat +500.`,
      ],
    },
  };
}

export function getEp2QuotaStatus(
  trainees: Trainee[],
  biasId: string | null,
  ep1SupportIds: string[],
  selectedIds: string[]
) {
  const avail = trainees.filter(
    (t) => t.id !== biasId && !ep1SupportIds.includes(t.id)
  );
  const reqA = Math.min(2, avail.filter((t) => t.grade === 'A').length);
  const reqBCD = Math.min(
    2,
    avail.filter((t) => ['B', 'C', 'D'].includes(t.grade)).length
  );
  const reqF = Math.min(1, avail.filter((t) => t.grade === 'F').length);
  const sel = trainees.filter((t) => selectedIds.includes(t.id));
  const aCount = sel.filter((t) => t.grade === 'A').length;
  const bcdCount = sel.filter((t) => ['B', 'C', 'D'].includes(t.grade)).length;
  const fCount = sel.filter((t) => t.grade === 'F').length;

  return {
    ok: aCount === reqA && bcdCount === reqBCD && fCount === reqF,
    aCount,
    bcdCount,
    fCount,
    reqA,
    reqBCD,
    reqF,
    totalReq: reqA + reqBCD + reqF,
  };
}

export function generateEp2Bracket(
  trainees: Trainee[],
  biasId: string,
  ep2SupportIds: string[],
  songIdx: number,
  groupName: string,
  rng: () => number = Math.random
): { bracket: Ep2Match[]; rivalGroupName: string; cleanGroupName: string } {
  const cleanGroupName = groupName.trim() || 'Aurora XI';
  const myIds = new Set([biasId, ...ep2SupportIds]);
  const myMembers = trainees.filter((t) => myIds.has(t.id));
  const others = shuffleWithRng(
    trainees.filter((t) => !myIds.has(t.id)),
    rng
  );
  const npcTeams: Trainee[][] = Array.from({ length: 17 }, () => []);
  others.forEach((t, i) => npcTeams[i % 17].push(t));

  const poolNames = shuffleWithRng(
    NPC_GROUP_NAMES.filter(
      (n) => n.toLowerCase() !== cleanGroupName.toLowerCase()
    ),
    rng
  );

  let nIdx = 0;
  let tIdx = 0;
  let rivalGroupName = '';

  const bracket: Ep2Match[] = EP2_SONGS.map((song, sIdx) => {
    if (sIdx === songIdx) {
      rivalGroupName = poolNames[nIdx++];
      return {
        song,
        isMyMatch: true,
        teamA: {
          name: cleanGroupName,
          isPlayer: true,
          members: myMembers.map((m) => m.id),
          score: 0,
          won: false,
          note: '',
        },
        teamB: {
          name: rivalGroupName,
          isPlayer: false,
          members: npcTeams[tIdx++].map((m) => m.id),
          score: 0,
          won: false,
          note: '',
        },
      };
    }
    return {
      song,
      isMyMatch: false,
      teamA: {
        name: poolNames[nIdx++],
        isPlayer: false,
        members: npcTeams[tIdx++].map((m) => m.id),
        score: 0,
        won: false,
        note: '',
      },
      teamB: {
        name: poolNames[nIdx++],
        isPlayer: false,
        members: npcTeams[tIdx++].map((m) => m.id),
        score: 0,
        won: false,
        note: '',
      },
    };
  });

  return { bracket, rivalGroupName, cleanGroupName };
}

export function drawEp3RandomSupportAndBracket(
  trainees: Trainee[],
  biasId: string,
  songId: number,
  groupName: string,
  rng: () => number = Math.random
): { ep3SupportIds: string[]; teams: Ep3Team[]; cleanGroupName: string } {
  const cleanGroupName = groupName.trim() || 'Starlight Unit';
  const pool = trainees.filter((t) => !t.eliminated && t.id !== biasId);
  const pickRandom = (arr: Trainee[], count: number) =>
    shuffleWithRng(arr, rng).slice(0, count);

  const pickedA = pickRandom(
    pool.filter((t) => t.grade === 'A'),
    1
  );
  const pickedB = pickRandom(
    pool.filter((t) => t.grade === 'B'),
    1
  );
  const pickedCDF = pickRandom(
    pool.filter((t) => ['C', 'D', 'F'].includes(t.grade)),
    3
  );
  let ep3SupportIds = [...pickedA, ...pickedB, ...pickedCDF].map((t) => t.id);

  if (ep3SupportIds.length < 5) {
    const used = new Set(ep3SupportIds);
    const fill = shuffleWithRng(
      pool.filter((t) => !used.has(t.id)),
      rng
    ).slice(0, 5 - ep3SupportIds.length);
    ep3SupportIds = [...ep3SupportIds, ...fill.map((t) => t.id)];
  }

  const allSongs = [
    ...EP3_SONGS.Vocal.map((s) => ({ ...s, pos: 'Vocal' as PositionCategory })),
    ...EP3_SONGS.Dance.map((s) => ({ ...s, pos: 'Dance' as PositionCategory })),
    ...EP3_SONGS.Rap.map((s) => ({ ...s, pos: 'Rap' as PositionCategory })),
  ];

  const myIds = new Set([biasId, ...ep3SupportIds]);
  const others = shuffleWithRng(
    trainees.filter((t) => !t.eliminated && !myIds.has(t.id)),
    rng
  );
  const npcChunks: string[][] = Array.from({ length: 10 }, () => []);
  others.forEach((t, i) => npcChunks[i % 10].push(t.id));

  const poolNames = shuffleWithRng(
    NPC_GROUP_NAMES.filter(
      (n) => n.toLowerCase() !== cleanGroupName.toLowerCase()
    ),
    rng
  );

  let nIdx = 0;
  let cIdx = 0;
  const teams: Ep3Team[] = allSongs.map((s) => {
    const isMe = s.id === songId;
    return {
      songId: s.id,
      title: s.title,
      pos: s.pos,
      isPlayer: isMe,
      name: isMe ? cleanGroupName : poolNames[nIdx++],
      members: isMe ? [biasId, ...ep3SupportIds] : npcChunks[cIdx++],
      score: 0,
      wonPos: false,
      mvpName: '',
      note: '',
    };
  });

  return { ep3SupportIds, teams, cleanGroupName };
}

/**
 * Episode 5: Concept Evaluation -> 2 manual + 2 random = 5 anggota tim pemain
 * Tim peringkat #1 mendapat total 130.000 poin (50.000 untuk #1 + 20.000 untuk 4 anggota sisanya).
 */
export function generateEp4TeamsAndBracket(
  trainees: Trainee[],
  biasId: string,
  manualIds: string[],
  conceptId: number,
  groupName: string,
  rng: () => number = Math.random
): {
  randomIds: string[];
  ep4SupportIds: string[];
  teams: Ep4Team[];
  cleanGroupName: string;
} {
  const cleanGroupName = groupName.trim() || 'XI Mirage';
  const pool = trainees.filter(
    (t) => !t.eliminated && t.id !== biasId && !manualIds.includes(t.id)
  );
  // 2 manual + 2 random + 1 bias = 5 anggota agar 50.000 + 4 * 20.000 = 130.000 pas!
  const randomIds = shuffleWithRng(pool, rng)
    .slice(0, 2)
    .map((t) => t.id);
  const ep4SupportIds = [...manualIds, ...randomIds];

  const myIds = new Set([biasId, ...ep4SupportIds]);
  const others = shuffleWithRng(
    trainees.filter((t) => !t.eliminated && !myIds.has(t.id)),
    rng
  );
  const npcChunks: string[][] = Array.from({ length: 5 }, () => []);
  others.forEach((t, i) => npcChunks[i % 5].push(t.id));

  const poolNames = shuffleWithRng(
    NPC_GROUP_NAMES.filter(
      (n) => n.toLowerCase() !== cleanGroupName.toLowerCase()
    ),
    rng
  );

  let nIdx = 0;
  let cIdx = 0;
  const teams: Ep4Team[] = EP4_CONCEPTS.map((c) => {
    const isMe = c.id === conceptId;
    return {
      conceptId: c.id,
      title: c.title,
      concept: c.concept,
      fit: c.fit,
      isPlayer: isMe,
      name: isMe ? cleanGroupName : poolNames[nIdx++],
      members: isMe ? [biasId, ...ep4SupportIds] : npcChunks[cIdx++],
      score: 0,
      wonConcept: false,
      mvpName: '',
      note: '',
    };
  });

  return { randomIds, ep4SupportIds, teams, cleanGroupName };
}

export function generateEp5TeamsAndBracket(
  trainees: Trainee[],
  biasId: string,
  ep5SupportIds: string[],
  songId: number,
  debutName: string,
  rng: () => number = Math.random
): { teams: Ep5Team[]; cleanDebutName: string } {
  const cleanDebutName = debutName.trim().toUpperCase() || 'AURORA XI';
  const myPicked = new Set([biasId, ...ep5SupportIds]);
  const remaining = shuffleWithRng(
    trainees.filter((t) => !t.eliminated && !myPicked.has(t.id)),
    rng
  );

  const myExtra = remaining.slice(0, 4).map((t) => t.id);
  const rivals = [remaining.slice(4, 12), remaining.slice(12)].map((g) => g.map((t) => t.id));
  let nextRival = 0;
  const myFullTeam = [biasId, ...ep5SupportIds, ...myExtra];

  const teams: Ep5Team[] = EP5_SONGS.map((s) => {
    const isMe = s.id === songId;
    return {
      songId: s.id,
      title: s.title,
      concept: s.concept,
      fit: s.fit,
      isPlayer: isMe,
      name: isMe
        ? `Tim ${s.title.replace('XI: ', '')} (KAMU)`
        : `Tim ${s.title.replace('XI: ', '')} (RIVAL)`,
      members: isMe ? myFullTeam : rivals[nextRival++],
      score: 0,
      wonFinal: false,
      mvpName: '',
      note: '',
    };
  });

  return { teams, cleanDebutName };
}

function teamBaseScore(
  trainees: Trainee[],
  memberIds: string[],
  rng: () => number
): { score: number; note: string } {
  const gs: Record<Grade, number> = { A: 560, B: 450, C: 360, D: 280, F: 200 };
  let tot = 0;
  const notes: string[] = [];

  memberIds.forEach((id) => {
    const t = trainees.find((x) => x.id === id);
    if (!t) return;
    let s = gs[t.grade];
    const r = rng();
    if (['F', 'D'].includes(t.grade) && r < 0.28) {
      s = 720 + Math.floor(rng() * 200);
      notes.push(`${t.name}(${t.grade})★`);
    } else if (['A', 'B'].includes(t.grade) && r < 0.24) {
      s = 160 + Math.floor(rng() * 120);
      notes.push(`${t.name}(${t.grade})!`);
    }
    tot += s;
  });

  const denom = Math.max(1, memberIds.length);
  return {
    score: Math.round((tot / denom) * 4.4 + rng() * 480),
    note: notes.join(' '),
  };
}

function balanceSupportSurvival(
  pool: Trainee[],
  biasId: string,
  supIds: string[],
  cutoff: number,
  twists: string[],
  preferKeepIds: string[],
  rng: () => number
) {
  pool.sort((a, b) => b.points - a.points);
  const idxOf = (id: string) => pool.findIndex((t) => t.id === id);
  const survIds = supIds.filter((id) => {
    const i = idxOf(id);
    return i >= 0 && i < cutoff;
  });
  const elimIds = supIds.filter((id) => idxOf(id) >= cutoff);

  if (survIds.length > 0 && elimIds.length > 0) return;
  const biasWasSafe = idxOf(biasId) < cutoff;

  if (elimIds.length === 0 && survIds.length >= 2) {
    const targetElim =
      cutoff === 33 ? 2 : cutoff === 11 ? 1 : rng() < 0.45 ? 2 : 1;
    const candidates = survIds
      .filter((id) => {
        const t = pool.find((x) => x.id === id);
        return (t?.bonusPoints ?? 0) < 5000;
      })
      .sort((a, b) => {
        const pA = preferKeepIds.includes(a) ? 1 : 0;
        const pB = preferKeepIds.includes(b) ? 1 : 0;
        if (pA !== pB) return pA - pB;
        return idxOf(b) - idxOf(a);
      })
      .slice(0, Math.min(targetElim, survIds.length - 1));

    const refIdx = Math.min(pool.length - 1, cutoff + candidates.length - 1);
    const refPts = pool[refIdx].points;
    candidates.forEach((id, k) => {
      const s = pool.find((t) => t.id === id);
      if (!s) return;
      const newPts = Math.max(
        150,
        refPts - (35 + k * 50 + Math.floor(rng() * 40))
      );
      const diff = s.points - newPts;
      s.points = newPts;
      s.playerPoints = Math.max(0, (s.playerPoints || 0) - diff);
      if (!s.lastEvent) {
        s.lastEvent = rng() < 0.5 ? 'MINIM SCREEN TIME' : 'SALAH PART LIVE';
      }
      twists.push(
        `${s.name} kurang disorot kamera siaran dan kehilangan suara di detik akhir.`
      );
    });
  } else if (survIds.length === 0 && elimIds.length >= 2) {
    const targetSave =
      cutoff === 33 ? 2 : cutoff === 11 ? 1 : rng() < 0.5 ? 2 : 1;
    const candidates = elimIds
      .slice()
      .sort((a, b) => {
        const pA = preferKeepIds.includes(a) ? 0 : 1;
        const pB = preferKeepIds.includes(b) ? 0 : 1;
        if (pA !== pB) return pA - pB;
        return idxOf(a) - idxOf(b);
      })
      .slice(0, Math.min(targetSave, elimIds.length - 1));

    const refIdx = Math.max(0, cutoff - candidates.length);
    const refPts = pool[refIdx].points;
    candidates.forEach((id, k) => {
      const s = pool.find((t) => t.id === id);
      if (!s) return;
      const newPts = refPts + (40 + k * 55 + Math.floor(rng() * 45));
      const gain = Math.max(0, newPts - s.points);
      s.points = newPts;
      s.playerPoints = (s.playerPoints || 0) + gain;
      s.lastEvent = 'FANCAM VIRAL';
      twists.unshift(
        `${s.name} mendadak viral lewat fancam individu dan selamat!`
      );
    });
  }

  pool.sort((a, b) => b.points - a.points);
  if (biasWasSafe && idxOf(biasId) >= cutoff) {
    const b = pool.find((t) => t.id === biasId);
    if (b) {
      b.points = pool[cutoff - 1].points + 30;
      pool.sort((a, b2) => b2.points - a.points);
    }
  }
}

/**
 * Menghasilkan 6-8 kejadian drama (>5) yang benar-benar memengaruhi poin peserta.
 */
function generateEpisodeDramaEvents(
  pool: Trainee[],
  biasId: string,
  rng: () => number
): { events: DramaEvent[]; twists: string[] } {
  const candidates = shuffleWithRng(pool.filter((t) => t.id !== biasId), rng);
  const templates = [
    {
      title: 'Fancam Ending Fairy Viral',
      delta: 1450,
      badge: 'ENDING FAIRY VIRAL',
      makeDetail: (name: string) =>
        `Tatapan akhir ${name} di kamera live trending #1 semalaman dan melonjakkan voting.`,
    },
    {
      title: 'Voice Crack di Nada Tinggi',
      delta: -780,
      badge: 'VOICE CRACK',
      makeDetail: (name: string) =>
        `Suara ${name} pecah saat mencapai nada tinggi klimaks lagu.`,
    },
    {
      title: 'In-Ear Monitor Mati Saat Live',
      delta: 1120,
      badge: 'PROFESIONAL LIVE',
      makeDetail: (name: string) =>
        `Meski monitor telinga bermasalah, ${name} tetap bernyanyi stabil dan dipuji mentor.`,
    },
    {
      title: 'Angel Edit Latihan Tengah Malam',
      delta: 1250,
      badge: 'ANGEL EDIT',
      makeDetail: (name: string) =>
        `Momen ${name} sabar mengajari rekan Kelas F hingga subuh mengundang simpati pemirsa.`,
    },
    {
      title: 'Konflik Pembagian Part Lagu',
      delta: -620,
      badge: 'KONFLIK PART',
      makeDetail: (name: string) =>
        `Ketegangan ${name} saat rebutan part utama terekam kamera dan memicu perdebatan fans.`,
    },
    {
      title: 'Salah Blocking Kamera Utama',
      delta: -540,
      badge: 'SALAH BLOCKING',
      makeDetail: (name: string) =>
        `${name} sempat salah posisi formasi saat transisi kamera crane.`,
    },
    {
      title: 'Freestyle Dance / Rap Kejutan',
      delta: 980,
      badge: 'KEJUTAN PANGGUNG',
      makeDetail: (name: string) =>
        `Improvisasi mendadak ${name} membuat studio bersorak riuh.`,
    },
    {
      title: 'Terlambat Panggilan Gladi Resik',
      delta: -450,
      badge: 'TEGURAN MENTOR',
      makeDetail: (name: string) =>
        `${name} mendapat pengurangan poin disiplin karena terlambat hadir ke backstage.`,
    },
  ];

  const events: DramaEvent[] = [];
  const twists: string[] = [];

  for (let i = 0; i < templates.length && i < candidates.length; i++) {
    const tpl = templates[i];
    const target = candidates[i];
    target.points = Math.max(200, target.points + tpl.delta);
    target.lastEvent = tpl.badge;
    const sign = tpl.delta >= 0 ? `+${tpl.delta.toLocaleString('id-ID')}` : `${tpl.delta.toLocaleString('id-ID')}`;
    const detail = tpl.makeDetail(target.name);
    events.push({
      id: `dr-${i}-${target.id}`,
      title: `${tpl.title} · ${target.name}`,
      detail,
      impact: `${sign} pts`,
      traineeId: target.id,
      delta: tpl.delta,
    });
    twists.push(`${tpl.title}: ${target.name} (${sign} pts)`);
  }

  return { events, twists };
}

/**
 * Episode 3: Group Battle Evaluation -> Eliminasi 66 Besar
 * - Setiap anggota mendapat vote penonton studio (`studioVotes`) & vote online (`onlineVotes`).
 * - Member dengan vote penonton studio terbanyak membantu skor timnya.
 * - >5 drama events memengaruhi skor peserta.
 */
export function calculateEpisode3BattleResults(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const b = list.find((t) => t.id === state.biasId);
  if (!b) throw new Error('Bias not found');

  list.forEach((t, idx) => {
    if (!t.prevRank) t.prevRank = idx + 1;
    t.prevBonusPoints = (t.prevBonusPoints ?? 0) + (t.bonusPoints ?? 0);
    t.bonusPoints = 0;
    t.lastEvent = '';
    t.playerPoints = 0;
    const gradeFactor: Record<Grade, number> = { A: 220, B: 175, C: 135, D: 100, F: 75 };
    // Studio Audience Favorite Vote for EVERY trainee
    const studioV = Math.round(gradeFactor[t.grade] * (0.6 + rng() * 0.9) + (t.id === b.id ? Math.round(state.ep2RhythmAcc * 180) : 0));
    const onlineV = Math.round(GRADE_BASE_POP[t.grade] * (0.55 + rng() * 0.65));
    t.studioVotes = studioV;
    t.onlineVotes = onlineV;
    t.points += studioV + onlineV;
  });

  let raw =
    state.ep2PuzzleScore +
    state.ep2RhythmScore +
    state.ep2OsuScore +
    state.ep2StageBonus +
    Math.round(state.ep2Chem * 6);

  let myWon = false;
  let rivalTotal = 0;
  let rivalNote = '';

  const applyStudioStarToTeam = (team: Ep2Match['teamA'], baseScore: number) => {
    let bestId = team.members[0] ?? '';
    let bestVote = -1;
    team.members.forEach((id) => {
      const m = list.find((x) => x.id === id);
      const sv = m?.studioVotes ?? 0;
      if (sv > bestVote) {
        bestVote = sv;
        bestId = id;
      }
    });
    const studioBoost = Math.round(Math.max(0, bestVote) * 1.35);
    return {
      score: baseScore + studioBoost,
      topVoteMemberId: bestId,
      topVoteCount: bestVote,
    };
  };

  const nextBracket = state.ep2Bracket.map((m) => {
    const copy: Ep2Match = {
      ...m,
      teamA: { ...m.teamA },
      teamB: { ...m.teamB },
    };
    if (copy.isMyMatch) {
      const resA = applyStudioStarToTeam(copy.teamA, raw);
      copy.teamA.score = resA.score;
      copy.teamA.topVoteMemberId = resA.topVoteMemberId;
      copy.teamA.topVoteCount = resA.topVoteCount;
      raw = resA.score;

      const rRes = teamBaseScore(list, copy.teamB.members, rng);
      const resB = applyStudioStarToTeam(copy.teamB, rRes.score);
      copy.teamB.score = resB.score;
      copy.teamB.topVoteMemberId = resB.topVoteMemberId;
      copy.teamB.topVoteCount = resB.topVoteCount;
      copy.teamB.note = rRes.note;
      rivalTotal = resB.score;
      rivalNote = rRes.note;

      copy.teamA.won = copy.teamA.score >= copy.teamB.score;
      copy.teamB.won = !copy.teamA.won;
      myWon = copy.teamA.won;

      if (copy.teamB.won) {
        copy.teamB.members.forEach((id) => {
          const mObj = list.find((t) => t.id === id);
          if (mObj) {
            mObj.points += 1200;
            mObj.bonusPoints = (mObj.bonusPoints ?? 0) + 1200;
          }
        });
      }
    } else {
      const rA = teamBaseScore(list, copy.teamA.members, rng);
      const rB = teamBaseScore(list, copy.teamB.members, rng);
      const resA = applyStudioStarToTeam(copy.teamA, rA.score);
      const resB = applyStudioStarToTeam(copy.teamB, rB.score);

      copy.teamA.score = resA.score;
      copy.teamA.topVoteMemberId = resA.topVoteMemberId;
      copy.teamA.topVoteCount = resA.topVoteCount;
      copy.teamA.note = rA.note;

      copy.teamB.score = resB.score;
      copy.teamB.topVoteMemberId = resB.topVoteMemberId;
      copy.teamB.topVoteCount = resB.topVoteCount;
      copy.teamB.note = rB.note;

      copy.teamA.won = copy.teamA.score >= copy.teamB.score;
      copy.teamB.won = !copy.teamA.won;
      const winners = copy.teamA.won ? copy.teamA.members : copy.teamB.members;
      winners.forEach((id) => {
        const mObj = list.find((t) => t.id === id);
        if (mObj) {
          mObj.points += 1200;
          mObj.bonusPoints = (mObj.bonusPoints ?? 0) + 1200;
        }
      });
    }
    return copy;
  });

  const ben = myWon ? 1200 : 0;
  const biasPts =
    Math.round(raw * biasMult(state)) +
    (state.ep2BiasSpotlight ? 320 : 0) +
    ben;
  const supEachPts =
    Math.round((raw * 0.4) / Math.max(1, state.ep2SupportIds.length)) + ben;

  b.playerPoints = biasPts;
  b.bonusPoints = (b.bonusPoints ?? 0) + ben;
  b.points += biasPts;
  state.ep2SupportIds.forEach((id) => {
    const s = list.find((t) => t.id === id);
    if (!s) return;
    const shareMult = 0.65 + rng() * 0.7;
    s.playerPoints = Math.round(supEachPts * shareMult);
    s.bonusPoints = (s.bonusPoints ?? 0) + ben;
    s.points += s.playerPoints;
  });

  // Top rival frontrunners (popular center contenders) have intense fandom voting momentum
  const ep3TopRivals = list
    .filter((t) => t.id !== b.id && (t.grade === 'A' || t.points > 2000))
    .sort((a, c) => c.points - a.points)
    .slice(0, 4);

  ep3TopRivals.forEach((r, idx) => {
    const rivalBoost = Math.round((idx === 0 ? 8200 : idx === 1 ? 6400 : 4500) * (0.85 + rng() * 0.3));
    r.onlineVotes = (r.onlineVotes ?? 0) + rivalBoost;
    r.points += rivalBoost;
  });

  // >5 drama events impacting scores
  const drama = generateEpisodeDramaEvents(list, b.id, rng);

  balanceSupportSurvival(
    list,
    b.id,
    state.ep2SupportIds,
    66,
    drama.twists,
    [],
    rng
  );

  list.sort((a, c) => c.points - a.points);
  const slotIdx = 0;
  const eliminatedIds: string[] = [];
  list.forEach((t, idx) => {
    t.eliminated = idx >= 66;
    if (t.eliminated) {
      t.eliminatedEp = 3;
      eliminatedIds.push(t.id);
    } else {
      const h = [...(t.history ?? [])];
      h[slotIdx] = idx + 1;
      t.history = h;
    }
  });

  return {
    trainees: list,
    state: {
      ...state,
      votesRevealed: true,
      ep2Bracket: nextBracket,
      twists: drama.twists,
      dramaEvents: drama.events,
      eliminatedIds,
      ep2Summary: {
        playerTotal: raw,
        rivalTotal,
        myWon,
        biasPts,
        supEachPts,
        rivalNote,
      },
    },
  };
}

/**
 * Episode 4 Start: Pengumuman Perubahan Kelas berdasarkan evaluasi mentor (66 Besar).
 */
export function performReEvaluation(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  let b = list.find((t) => t.id === state.biasId);
  if (!b) throw new Error('Bias not found');

  let eliminatedIds = [...state.eliminatedIds];
  if (b.eliminated) {
    const r66 = list[65];
    if (r66) {
      r66.eliminated = true;
      r66.eliminatedEp = 3;
      b.eliminated = false;
      b.eliminatedEp = undefined;
      b.points = r66.points + 25;
    }
    list.sort((a, c) => c.points - a.points);
    eliminatedIds = list.filter((t) => t.eliminated).map((t) => t.id);
    b = list.find((t) => t.id === state.biasId)!;
    b.lastEvent = 'PLANET PASS SAVE';
  }

  const survivors = list.filter((t) => !t.eliminated);
  const scored = survivors
    .map((t, idx) => {
      t.oldGrade = t.grade;
      let sc = (66 - idx) * 2.0;
      if (t.lastEvent.includes('VIRAL') || t.lastEvent.includes('PROFESIONAL') || t.lastEvent.includes('ANGEL'))
        sc += 48;
      if (
        t.lastEvent.includes('CRACK') ||
        t.lastEvent.includes('SALAH') ||
        t.lastEvent.includes('KONFLIK')
      )
        sc -= 42;
      if (state.ep2SupportIds.includes(t.id) && state.ep2Summary?.myWon)
        sc += 25;
      sc += rng() * 46 - 23;
      return { t, sc };
    })
    .sort((a, c) => c.sc - a.sc);

  scored.forEach((item, rankIdx) => {
    const newG: Grade =
      rankIdx < 10
        ? 'A'
        : rankIdx < 26
          ? 'B'
          : rankIdx < 42
            ? 'C'
            : rankIdx < 54
              ? 'D'
              : 'F';
    item.t.gradeShift =
      GRADES_ORDER.indexOf(item.t.oldGrade) - GRADES_ORDER.indexOf(newG);
    setGrade(item.t, newG);
  });

  return {
    trainees: list,
    state: {
      ...state,
      episode: 4,
      phase: 'POSITION',
      eliminatedIds,
    },
  };
}

/**
 * Episode 4: Position Evaluation -> Eliminasi 33 Besar
 * - Peringkat 1 di tiap grup mendapat bonus +5.000 poin
 * - Peringkat 1 keseluruhan di tiap kategori (Vocal/Dance/Rap) mendapat bonus +100.000 poin
 */
export function calculateEpisode4PositionResults(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const surv = list.filter((t) => !t.eliminated);
  surv.forEach((t, idx) => {
    t.prevRank = idx + 1;
    t.prevBonusPoints = (t.prevBonusPoints ?? 0) + (t.bonusPoints ?? 0);
    t.bonusPoints = 0;
    t.lastEvent = '';
    t.playerPoints = 0;
    const onlineV = Math.round(GRADE_BASE_POP[t.grade] * (0.6 + rng() * 0.6));
    const studioV = Math.round((t.grade === 'A' ? 280 : t.grade === 'B' ? 220 : 165) * (0.7 + rng() * 0.6));
    t.onlineVotes = onlineV;
    t.studioVotes = studioV;
    t.points += onlineV + studioV;
  });

  const b = surv.find((t) => t.id === state.biasId)!;
  let raw =
    state.ep3SeqScore +
    state.ep3RhythmScore +
    state.ep3OsuScore +
    state.ep3StageBonus +
    Math.round(state.ep3Chem * 6);

  if (state.ep3AngelEdit) {
    raw += 350;
  }

  const nextTeams = state.ep3Teams.map((tm) => {
    const copy = { ...tm };
    if (copy.isPlayer) {
      copy.score = raw;
    } else {
      const r = teamBaseScore(list, copy.members, rng);
      copy.score = r.score + 420 + rivalBonus(state);
      copy.note = r.note;
    }
    copy.wonPos = false;
    return copy;
  });

  // Skor individu tiap member dalam Position Evaluation untuk menentukan #1 Grup (+5.000) & #1 Kategori (+100.000)
  const indScores = new Map<string, number>();
  nextTeams.forEach((tm) => {
    tm.members.forEach((id) => {
      const m = surv.find((t) => t.id === id);
      if (!m) return;
      const posFit = m.pos.includes(tm.pos) || m.pos.includes('All-Rounder') ? 180 : 40;
      const gradePts: Record<Grade, number> = { A: 420, B: 340, C: 260, D: 200, F: 150 };
      let sc = gradePts[m.grade] + posFit + Math.round(rng() * 320) + indBonus(state);
      if (id === b.id) {
        sc = Math.round(320 + state.ep3RhythmAcc * 520 + (state.ep3BiasSpotlight ? 180 : 0));
      }
      indScores.set(id, sc);
    });
  });

  // Peringkat 1 di tiap grup dapat +5.000 poin
  let myWonPos = false;
  const catBest: Record<PositionCategory, { id: string; name: string; score: number }> = {
    Vocal: { id: '', name: '', score: -1 },
    Dance: { id: '', name: '', score: -1 },
    Rap: { id: '', name: '', score: -1 },
  };

  nextTeams.forEach((tm) => {
    let groupTopId = tm.members[0] ?? '';
    let groupTopScore = -1;
    tm.members.forEach((id) => {
      const sc = indScores.get(id) ?? 0;
      if (sc > groupTopScore) {
        groupTopScore = sc;
        groupTopId = id;
      }
      if (sc > catBest[tm.pos].score) {
        const obj = surv.find((t) => t.id === id);
        if (obj) catBest[tm.pos] = { id, name: obj.name, score: sc };
      }
    });

    const groupWinner = surv.find((t) => t.id === groupTopId);
    if (groupWinner) {
      tm.mvpName = groupWinner.name;
      tm.mvpId = groupWinner.id;
      groupWinner.points += 5000;
      groupWinner.bonusPoints = (groupWinner.bonusPoints ?? 0) + 5000;
      groupWinner.lastEvent = `#1 GRUP ${tm.pos.toUpperCase()} (+5.000)`;
    }
  });

  // Juara grup per kategori + Peringkat #1 keseluruhan tiap kategori (+100.000 poin)
  (['Vocal', 'Dance', 'Rap'] as PositionCategory[]).forEach((pos) => {
    const g = nextTeams
      .filter((t) => t.pos === pos)
      .sort((a, c) => c.score - a.score);
    if (g.length) {
      g[0].wonPos = true;
      if (g[0].isPlayer) myWonPos = true;
    }

    const catKing = surv.find((t) => t.id === catBest[pos].id);
    if (catKing) {
      catKing.points += 100000;
      catKing.bonusPoints = (catKing.bonusPoints ?? 0) + 100000;
      catKing.lastEvent = `JUARA #1 ${pos.toUpperCase()} (+100.000)`;
    }
  });

  const biasPts = Math.round(raw * biasMult(state)) + (state.ep3AngelEdit ? 550 : 0);
  const supEachPts = Math.round((raw * 0.4) / 5);
  b.playerPoints = biasPts;
  b.points += biasPts;
  state.ep3SupportIds.forEach((id) => {
    const s = surv.find((t) => t.id === id);
    if (!s) return;
    s.playerPoints = Math.round(supEachPts * (0.65 + rng() * 0.7));
    s.points += s.playerPoints;
  });

  // Top rival frontrunners in Position Evaluation receive loyal fandom votes
  const ep4TopRivals = surv
    .filter((t) => t.id !== b.id && (t.bonusPoints ?? 0) < 100000)
    .sort((a, c) => c.points - a.points)
    .slice(0, 4);

  ep4TopRivals.forEach((r, idx) => {
    const surge = Math.round((idx === 0 ? 8000 : 5000) * (0.85 + rng() * 0.3));
    r.onlineVotes = (r.onlineVotes ?? 0) + surge;
    r.points += surge;
  });

  const drama = generateEpisodeDramaEvents(surv, b.id, rng);
  if (state.ep3AngelEdit) {
    drama.events.unshift({
      id: `angel-edit-${b.id}`,
      title: 'Angel Edit: Simpati Pemirsa',
      detail: `Momen ${b.name} membimbing rekan timnya semalaman menyentuh hati penonton (+550 Poin Angel Edit).`,
      impact: '+550 pts',
      traineeId: b.id,
      delta: 550,
    });
    if (!b.lastEvent) b.lastEvent = 'ANGEL EDIT (+550)';
  } else if (state.ep3EvilEdit) {
    const backlash = -350;
    b.points = Math.max(100, b.points + backlash);
    drama.events.unshift({
      id: `evil-edit-${b.id}`,
      title: 'Kontroversi Evil Edit Ruang Latihan',
      detail: `Cuplikan ${b.name} bersikap keras memicu debat panas di forum netizen, namun sorotan panggungnya tetap viral.`,
      impact: '-350 vote · Viral',
      traineeId: b.id,
      delta: backlash,
    });
    if (!b.lastEvent) b.lastEvent = 'EVIL EDIT VIRAL';
  }
  drama.twists.unshift(
    `JUARA #1 KATEGORI (+100.000): Vocal ${catBest.Vocal.name}, Dance ${catBest.Dance.name}, Rap ${catBest.Rap.name}!`
  );

  const sortedSurv = surv.sort((a, c) => c.points - a.points);
  const oldElim = list.filter((t) => t.eliminated);
  balanceSupportSurvival(
    sortedSurv,
    b.id,
    state.ep3SupportIds,
    33,
    drama.twists,
    [],
    rng
  );
  sortedSurv.sort((a, c) => c.points - a.points);
  sortedSurv.forEach((t, idx) => {
    t.eliminated = idx >= 33;
    if (t.eliminated) {
      t.eliminatedEp = 4;
    } else {
      const h = [...(t.history ?? [])];
      h[1] = idx + 1;
      t.history = h;
    }
  });
  const combined = [...sortedSurv, ...oldElim];
  const eliminatedIds = combined.filter((t) => t.eliminated).map((t) => t.id);

  return {
    trainees: combined,
    state: {
      ...state,
      ep3Teams: nextTeams,
      twists: drama.twists,
      dramaEvents: drama.events,
      eliminatedIds,
      ep3Summary: {
        playerTotal: raw,
        myWonPos,
        biasPts,
        supEachPts,
        categoryWinners: catBest,
      },
    },
  };
}

/**
 * Episode 5: Concept Evaluation -> Eliminasi 22 Besar
 * - Tim Peringkat 1 mendapat total 130.000 poin (50.000 untuk member #1 + 20.000 member sisanya).
 */
export function calculateEpisode5ConceptResults(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const surv = list.filter((t) => !t.eliminated);
  surv.forEach((t, idx) => {
    t.prevRank = idx + 1;
    t.prevBonusPoints = (t.prevBonusPoints ?? 0) + (t.bonusPoints ?? 0);
    t.bonusPoints = 0;
    t.lastEvent = '';
    t.playerPoints = 0;
    const onlineV = Math.round(GRADE_BASE_POP[t.grade] * (0.7 + rng() * 0.7));
    const studioV = Math.round((t.grade === 'A' ? 360 : t.grade === 'B' ? 290 : 220) * (0.75 + rng() * 0.6));
    t.onlineVotes = onlineV;
    t.studioVotes = studioV;
    t.points += onlineV + studioV;
  });

  const b = surv.find((t) => t.id === state.biasId)!;
  let raw =
    state.ep4StudioScore +
    state.ep4RhythmScore +
    state.ep4OsuScore +
    state.ep4StageBonus +
    Math.round(state.ep4Chem * 6);
  if (state.ep4ViralClip) raw += 350;

  const nextTeams = state.ep4Teams.map((tm) => {
    const copy = { ...tm };
    if (copy.isPlayer) copy.score = raw;
    else {
      const r = teamBaseScore(list, copy.members, rng);
      copy.score = r.score + 520 + rivalBonus(state);
      copy.note = r.note;
    }
    copy.wonConcept = false;
    return copy;
  });

  const sortedTeams = nextTeams.slice().sort((a, c) => c.score - a.score);
  const winTeam = sortedTeams[0];
  winTeam.wonConcept = true;

  // Tentukan member peringkat 1 di tim pemenang: 50.000 poin; sisanya: 20.000 poin
  const winMembers = winTeam.members
    .map((id) => surv.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t))
    .sort((a, c) => {
      if (winTeam.isPlayer && a.id === b.id && state.ep4RhythmAcc >= 0.78) return -1;
      if (winTeam.isPlayer && c.id === b.id && state.ep4RhythmAcc >= 0.78) return 1;
      return (c.studioVotes ?? 0) - (a.studioVotes ?? 0);
    });

  winMembers.forEach((m, idx) => {
    const bonus = idx === 0 ? 50000 : 20000;
    m.points += bonus;
    m.bonusPoints = (m.bonusPoints ?? 0) + bonus;
    if (idx === 0) {
      winTeam.mvpName = m.name;
      m.lastEvent = 'CONCEPT #1 (+50.000)';
    } else {
      m.lastEvent = 'TIM #1 (+20.000)';
    }
  });

  const myWonConcept = winTeam.isPlayer;
  const biasPts =
    Math.round(raw * biasMult(state)) +
    (state.ep4BiasSpotlight ? 420 : 0) +
    (state.ep4ViralClip ? 450 : 0);
  const supEachPts = Math.round((raw * 0.4) / Math.max(1, state.ep4SupportIds.length));

  b.playerPoints = biasPts;
  b.points += biasPts;
  state.ep4SupportIds.forEach((id) => {
    const s = surv.find((t) => t.id === id);
    if (!s) return;
    s.playerPoints = Math.round(supEachPts * (0.6 + rng() * 0.8));
    s.points += s.playerPoints;
  });

  // Top rival frontrunners in Concept Evaluation have strong loyal voting
  const ep5TopRivals = surv
    .filter((t) => t.id !== b.id)
    .sort((a, c) => c.points - a.points)
    .slice(0, 4);

  ep5TopRivals.forEach((r, idx) => {
    const surge = Math.round((idx === 0 ? 18000 : 11000) * (0.85 + rng() * 0.3));
    r.onlineVotes = (r.onlineVotes ?? 0) + surge;
    r.points += surge;
  });

  const drama = generateEpisodeDramaEvents(surv, b.id, rng);
  drama.twists.unshift(
    `TIM KONSEP #1 (${winTeam.name}): Total 130.000 pts! ${winTeam.mvpName} raih +50.000 & anggota lainnya +20.000!`
  );

  const sortedSurv = surv.sort((a, c) => c.points - a.points);
  const oldElim = list.filter((t) => t.eliminated);
  balanceSupportSurvival(
    sortedSurv,
    b.id,
    state.ep4SupportIds,
    22,
    drama.twists,
    state.ep4ManualIds,
    rng
  );
  sortedSurv.sort((a, c) => c.points - a.points);
  sortedSurv.forEach((t, idx) => {
    t.eliminated = idx >= 22;
    if (t.eliminated) {
      t.eliminatedEp = 5;
    } else {
      const h = [...(t.history ?? [])];
      h[2] = idx + 1;
      t.history = h;
    }
  });
  const combined = [...sortedSurv, ...oldElim];
  const eliminatedIds = combined.filter((t) => t.eliminated).map((t) => t.id);

  return {
    trainees: combined,
    state: {
      ...state,
      ep4Teams: nextTeams,
      twists: drama.twists,
      dramaEvents: drama.events,
      eliminatedIds,
      ep4Summary: {
        playerTotal: raw,
        myWonConcept,
        winTitle: winTeam.title,
        winName: winTeam.name,
        biasPts,
        supEachPts,
      },
    },
  };
}

/**
 * Episode 7: Evaluasi Debut (24 Member) -> Top 11 Debut
 */
export function calculateEpisode7FinalResults(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const surv = list.filter((t) => !t.eliminated);
  surv.forEach((t, idx) => {
    t.prevRank = idx + 1;
    t.prevBonusPoints = (t.prevBonusPoints ?? 0) + (t.bonusPoints ?? 0);
    t.bonusPoints = 0;
    t.lastEvent = '';
    t.playerPoints = 0;
    const onlineV = Math.round(GRADE_BASE_POP[t.grade] * (1.2 + rng() * 1.1));
    const liveV = Math.round((t.grade === 'A' ? 950 : t.grade === 'B' ? 760 : 580) * (0.8 + rng() * 0.7));
    t.onlineVotes = onlineV;
    t.studioVotes = liveV;
    t.points += onlineV + liveV;
  });

  const b = surv.find((t) => t.id === state.biasId)!;
  let raw =
    state.ep5RhythmScore +
    state.ep5OsuScore +
    state.ep5StageBonus +
    Math.round(state.ep5Chem * 8);
  if (state.ep5HeartfeltSpeech) raw += 480;

  let myWonFinal = false;
  let rivalTotal = 0;
  const nextTeams = state.ep5Teams.map((tm) => {
    const copy = { ...tm };
    if (copy.isPlayer) copy.score = raw;
    else {
      const r = teamBaseScore(list, copy.members, rng);
      copy.score = r.score + 950 + rivalBonus(state);
      copy.note = r.note;
      rivalTotal = copy.score;
    }
    copy.wonFinal = false;
    return copy;
  });

  const biasPts =
    Math.round(raw * biasMult(state) * (0.7 / 0.55)) +
    (state.ep5BiasCenter ? 750 : 0) +
    (state.ep5HeartfeltSpeech ? 650 : 0);
  const supEachPts = Math.round((raw * 0.3) / Math.max(1, state.ep5SupportIds.length));

  b.playerPoints = biasPts;
  b.points += biasPts;
  state.ep5SupportIds.forEach((id) => {
    const s = surv.find((t) => t.id === id);
    if (!s) return;
    s.playerPoints = Math.round(supEachPts * (0.65 + rng() * 0.8));
    s.points += s.playerPoints;
  });

  // Top rival center finalists have strong live broadcast voting momentum
  const finalTopRivals = surv
    .filter((t) => t.id !== b.id)
    .sort((a, c) => c.points - a.points)
    .slice(0, 3);

  finalTopRivals.forEach((r, idx) => {
    const surge = Math.round((idx === 0 ? 28000 : 16000) * (0.85 + rng() * 0.3));
    r.onlineVotes = (r.onlineVotes ?? 0) + surge;
    r.points += surge;
  });

  // ===== LIVE VOTING MALAM DEBUT =====
  // Tiap lagu: vote penonton studio + streaming + vote online. Peringkat 1 lagu: +20.000 untuk tiap penampil.
  // Member dengan vote tertinggi di tiap lagu: +5.000.
  nextTeams.forEach((tm) => {
    const k = Math.max(800, tm.score);
    const audience = Math.round(k * (13 + rng() * 5));
    const streaming = Math.round(k * (21 + rng() * 9));
    const online = Math.round(k * (29 + rng() * 12));
    let topId = tm.members[0];
    let topV = -1;
    tm.members.forEach((id) => {
      const m = surv.find((t) => t.id === id);
      if (!m) return;
      const v = (m.onlineVotes ?? 0) + (m.studioVotes ?? 0);
      if (v > topV) {
        topV = v;
        topId = id;
      }
    });
    tm.liveBoard = {
      audience,
      streaming,
      online,
      total: audience + streaming + online,
      rank: 0,
      topMemberId: topId,
      topMemberVotes: Math.max(0, topV),
    };
  });
  const sortedF = nextTeams.slice().sort((a, c) => c.liveBoard!.total - a.liveBoard!.total);
  sortedF.forEach((tm, i) => {
    tm.liveBoard!.rank = i + 1;
  });
  const winT = sortedF[0];
  winT.wonFinal = true;
  myWonFinal = winT.isPlayer;
  rivalTotal = Math.max(rivalTotal, ...nextTeams.filter((tm) => !tm.isPlayer).map((tm) => tm.score));
  winT.members.forEach((id) => {
    const m = surv.find((t) => t.id === id);
    if (!m) return;
    m.points += 20000;
    m.bonusPoints = (m.bonusPoints ?? 0) + 20000;
    m.lastEvent = 'LAGU PERINGKAT 1 (+20.000)';
  });
  nextTeams.forEach((tm) => {
    const m = surv.find((t) => t.id === tm.liveBoard!.topMemberId);
    if (!m) return;
    m.points += 5000;
    m.bonusPoints = (m.bonusPoints ?? 0) + 5000;
    m.lastEvent = (m.lastEvent ? m.lastEvent + ' · ' : '') + 'VOTE TERTINGGI LAGU (+5.000)';
    if (tm === winT) tm.mvpName = m.name;
  });

  const drama = generateEpisodeDramaEvents(surv, b.id, rng);

  const sortedSurv = surv.sort((a, c) => c.points - a.points);
  const oldElim = list.filter((t) => t.eliminated);
  balanceSupportSurvival(
    sortedSurv,
    b.id,
    state.ep5SupportIds,
    11,
    drama.twists,
    [],
    rng
  );
  sortedSurv.sort((a, c) => c.points - a.points);
  sortedSurv.forEach((t, idx) => {
    t.eliminated = idx >= 11;
    // Kelas akhir malam debut: Top 11 = A, 12-18 = B, sisanya C
    t.oldGrade = t.grade;
    const finalGrade: Grade = idx < 11 ? 'A' : idx < 18 ? 'B' : 'C';
    t.gradeShift = GRADES_ORDER.indexOf(t.oldGrade) - GRADES_ORDER.indexOf(finalGrade);
    setGrade(t, finalGrade);
    if (t.eliminated) {
      t.eliminatedEp = 7;
    } else {
      const h = [...(t.history ?? [])];
      h[3] = idx + 1;
      t.history = h;
    }
  });
  const combined = [...sortedSurv, ...oldElim];
  const eliminatedIds = combined.filter((t) => t.eliminated).map((t) => t.id);

  return {
    trainees: combined,
    state: {
      ...state,
      ep5Teams: nextTeams,
      twists: drama.twists,
      dramaEvents: drama.events,
      eliminatedIds,
      finalFinished: true,
      ep5Summary: {
        playerTotal: raw,
        rivalTotal,
        myWonFinal,
        winTitle: winT.title,
      },
    },
  };
}

export function promoteBiasByWildcard(
  trainees: Trainee[],
  state: GameState,
  cutoff: number
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const b = list.find((t) => t.id === state.biasId);
  if (!b) return { trainees: list, state };
  if (b.eliminated) {
    const gatekeeper = list[cutoff - 1];
    if (gatekeeper) {
      gatekeeper.eliminated = true;
      b.eliminated = false;
      b.eliminatedEp = undefined;
      b.points = gatekeeper.points + 25;
    }
    list.sort((a, c) => c.points - a.points);
  }
  const eliminatedIds = list.filter((t) => t.eliminated).map((t) => t.id);
  return { trainees: list, state: { ...state, eliminatedIds } };
}
