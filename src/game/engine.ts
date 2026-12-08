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
  Ep2Match,
  Ep3Team,
  Ep4Team,
  Ep5Team,
  GameState,
  Grade,
  PositionCategory,
  Trainee,
} from '../types/game';

export function createDefaultState(jumpEp: 1 | 2 | 3 | 4 | 5 = 1): GameState {
  return {
    episode: 1,
    biasId: null,
    ep1SupportIds: [],
    ep2SupportIds: [],
    ep3SupportIds: [],
    ep4SupportIds: [],
    ep4ManualIds: [],
    ep4RandomIds: [],
    ep5SupportIds: [],
    supportIds: [],
    gradesRevealed: false,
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
    twists: [],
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
    bias.points = tmp + 80;
    list.sort((a, b) => b.points - a.points);
  }
  return list;
}

export function evaluateAuditionGrade(
  trainees: Trainee[],
  biasId: string,
  rScore: number,
  acc: number,
  rng: () => number = Math.random
): { trainees: Trainee[]; newGrade: Grade; message: string } {
  const list = cloneTrainees(trainees);
  const b = list.find((t) => t.id === biasId);
  if (!b) throw new Error('Bias not found');

  let idx = GRADES_ORDER.indexOf(b.grade);
  let msg = `Audisi ${b.name} selesai dengan akurasi ${Math.round(acc * 100)}%!`;
  if (acc >= 0.8 && idx > 0) {
    idx--;
    b.grade = GRADES_ORDER[idx];
    msg = `Kejutan! Penampilan ${b.name} (${Math.round(acc * 100)}%) menaikkan Grade ke ${b.grade}!`;
  } else if (acc < 0.45 && idx < 4) {
    idx++;
    b.grade = GRADES_ORDER[idx];
    msg = `Kesalahan koreografi (${Math.round(acc * 100)}%), juri menurunkan ke kelas ${b.grade}!`;
  } else if (idx === 0 && rng() < 0.25) {
    idx = 1;
    b.grade = 'B';
    msg = `Plot Twist! Juri menilai nada tinggi ${b.name} kurang stabil—masuk kelas B!`;
  }
  b.oldGrade = b.grade;
  return { trainees: list, newGrade: b.grade, message: msg };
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

  // Guard if extreme RNG edge leaves fewer than 5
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
  const randomIds = shuffleWithRng(pool, rng)
    .slice(0, 3)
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

  // 3 tim berisi 8 orang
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

function applyStageTwist(
  t: Trainee,
  isBias: boolean,
  riskFactor: number,
  rng: () => number
): string | null {
  t.lastEvent = '';
  const roll = rng();
  if (['F', 'D'].includes(t.grade) && roll < 0.25) {
    const b = 850 + Math.floor(rng() * 550);
    t.points += b;
    t.lastEvent = 'KEJUTAN VIRAL';
    return `${t.name} (Grade ${t.grade}) tampil memukau di luar dugaan, fancam-nya viral (+${b} pts)`;
  }
  if (['A', 'B'].includes(t.grade) && !isBias && roll < 0.22) {
    const p = 550 + Math.floor(rng() * 450);
    t.points = Math.max(200, t.points - p);
    t.lastEvent = 'VOICE CRACK';
    return `${t.name} (Grade ${t.grade}) mengalami kendala vokal di klimaks lagu (-${p} pts)`;
  }
  if (isBias && roll < riskFactor) {
    const p = 450 + Math.floor(rng() * 450);
    t.points = Math.max(200, t.points - p);
    t.lastEvent = 'INSIDEN LIVE';
    return `${t.name} (BIAS) sempat goyah karena tekanan kamera live (-${p} pts)`;
  }
  return null;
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
      .slice()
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
        `${s.name} dari tim supportmu kurang disorot kamera dan kehilangan suara di detik akhir.`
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
        `${s.name} dari tim supportmu mendadak viral lewat fancam individu dan selamat!`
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

export function calculateEpisode1Results(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const twists: string[] = [];
  const totalPts = Math.max(400, state.auditionScore + state.themeScore);
  let biasPts = Math.round(totalPts * 0.6);
  const supEachPts = Math.round(
    (totalPts - biasPts) / Math.max(1, state.ep1SupportIds.length)
  );

  const b = list.find((t) => t.id === state.biasId);
  if (b) {
    const btw = applyStageTwist(
      b,
      true,
      state.themeAcc < 0.72 ? 0.55 : 0.22,
      rng
    );
    if (btw) {
      biasPts = Math.round(biasPts * 0.65);
      twists.push(btw);
    }
    b.playerPoints = biasPts;
    b.points += biasPts;
  }

  state.ep1SupportIds.forEach((id) => {
    const s = list.find((t) => t.id === id);
    if (s) {
      s.playerPoints = supEachPts;
      s.points += supEachPts;
    }
  });

  shuffleWithRng(
    list.filter((t) => t.id !== state.biasId),
    rng
  ).forEach((t) => {
    const tw = applyStageTwist(t, false, 0, rng);
    if (tw && twists.length < 4) twists.push(tw);
  });

  list.sort((a, c) => c.points - a.points);
  list.forEach((t, i) => {
    t.prevRank = i + 1;
  });

  return {
    trainees: list,
    state: { ...state, twists },
  };
}

export function calculateEpisode2Results(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const twists: string[] = [];
  const b = list.find((t) => t.id === state.biasId);
  if (!b) throw new Error('Bias not found');

  list.forEach((t, idx) => {
    if (!t.prevRank) t.prevRank = idx + 1;
  });
  list.forEach((t) => {
    t.lastEvent = '';
    t.playerPoints = 0;
    t.points += Math.round(GRADE_BASE_POP[t.grade] * (0.45 + rng() * 0.55));
    if (t.id !== state.biasId && !state.ep2SupportIds.includes(t.id)) {
      const tw = applyStageTwist(t, false, 0, rng);
      if (tw && twists.length < 3) twists.push(tw);
    }
  });

  let raw =
    state.ep2PuzzleScore +
    state.ep2RhythmScore +
    state.ep2OsuScore +
    state.ep2StageBonus +
    Math.round(state.ep2Chem * 6);
  const btw = applyStageTwist(
    b,
    true,
    state.ep2Chem < 75 || state.ep2RhythmAcc < 0.72 ? 0.52 : 0.25,
    rng
  );
  let bMult = 1.0;
  if (btw) {
    bMult = 0.62;
    raw = Math.round(raw * 0.85);
    twists.unshift(btw);
  }

  const supEx: Record<string, number> = {};
  state.ep2SupportIds.forEach((id) => {
    const s = list.find((t) => t.id === id);
    if (!s) return;
    supEx[id] = 0;
    if (
      ['F', 'D'].includes(s.grade) &&
      rng() < (state.ep2UnderdogViral ? 0.58 : 0.35)
    ) {
      const boom = 750 + Math.floor(rng() * 550);
      supEx[id] = boom;
      s.lastEvent = 'DARK HORSE';
      raw += 240;
      twists.unshift(
        `${s.name} (Grade ${s.grade}) tampil spektakuler! (+${boom} pts)`
      );
    } else if (rng() < 0.3) {
      const drop = 380 + Math.floor(rng() * 320);
      s.points = Math.max(200, s.points - drop);
      s.lastEvent = 'SALAH NADA';
      raw = Math.max(500, raw - 180);
      twists.push(
        `${s.name} (Grade ${s.grade}) kehilangan fokus di panggung (-${drop} pts)`
      );
    }
  });

  let myWon = false;
  let rivalTotal = 0;
  let rivalNote = '';

  const nextBracket = state.ep2Bracket.map((m) => {
    const copy: Ep2Match = {
      ...m,
      teamA: { ...m.teamA },
      teamB: { ...m.teamB },
    };
    if (copy.isMyMatch) {
      copy.teamA.score = raw;
      const rRes = teamBaseScore(list, copy.teamB.members, rng);
      copy.teamB.score = rRes.score;
      copy.teamB.note = rRes.note;
      rivalTotal = rRes.score;
      rivalNote = rRes.note;
      copy.teamA.won = copy.teamA.score >= copy.teamB.score;
      copy.teamB.won = !copy.teamA.won;
      myWon = copy.teamA.won;
      if (copy.teamB.won) {
        copy.teamB.members.forEach((id) => {
          const mObj = list.find((t) => t.id === id);
          if (mObj) mObj.points += 750;
        });
      }
    } else {
      const rA = teamBaseScore(list, copy.teamA.members, rng);
      const rB = teamBaseScore(list, copy.teamB.members, rng);
      copy.teamA.score = rA.score;
      copy.teamA.note = rA.note;
      copy.teamB.score = rB.score;
      copy.teamB.note = rB.note;
      copy.teamA.won = copy.teamA.score >= copy.teamB.score;
      copy.teamB.won = !copy.teamA.won;
      const winners = copy.teamA.won ? copy.teamA.members : copy.teamB.members;
      winners.forEach((id) => {
        const mObj = list.find((t) => t.id === id);
        if (mObj) mObj.points += 750;
      });
    }
    return copy;
  });

  const ben = myWon ? 750 : 0;
  const biasPts =
    Math.round(raw * 0.6 * bMult) +
    (state.ep2BiasSpotlight && !btw ? 300 : 0) +
    ben;
  const supEachPts =
    Math.round((raw * 0.4) / Math.max(1, state.ep2SupportIds.length)) + ben;

  b.playerPoints = biasPts;
  b.points += biasPts;
  state.ep2SupportIds.forEach((id) => {
    const s = list.find((t) => t.id === id);
    if (!s) return;
    const shareMult = 0.55 + rng() * 0.9;
    s.playerPoints = Math.round(supEachPts * shareMult) + (supEx[id] || 0);
    s.points += s.playerPoints;
  });

  balanceSupportSurvival(
    list,
    b.id,
    state.ep2SupportIds,
    66,
    twists,
    [],
    rng
  );

  const eliminatedIds: string[] = [];
  list.forEach((t, idx) => {
    t.eliminated = idx >= 66;
    if (t.eliminated) eliminatedIds.push(t.id);
  });

  return {
    trainees: list,
    state: {
      ...state,
      ep2Bracket: nextBracket,
      twists,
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
      b.eliminated = false;
      b.points = r66.points + 10;
    }
    list.sort((a, c) => c.points - a.points);
    eliminatedIds = list.filter((t) => t.eliminated).map((t) => t.id);
    b = list.find((t) => t.id === state.biasId)!;
    b.lastEvent = 'WILDCARD SAVE';
  }

  const survivors = list.filter((t) => !t.eliminated);
  const scored = survivors
    .map((t, idx) => {
      t.oldGrade = t.grade;
      let sc = (66 - idx) * 2.0;
      if (t.lastEvent.includes('VIRAL') || t.lastEvent.includes('DARK HORSE'))
        sc += 52;
      if (
        t.lastEvent.includes('CRACK') ||
        t.lastEvent.includes('SALAH') ||
        t.lastEvent.includes('INSIDEN')
      )
        sc -= 48;
      if (state.ep2SupportIds.includes(t.id) && state.ep2Summary?.myWon)
        sc += 25;
      sc += rng() * 48 - 24;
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
    item.t.grade = newG;
  });

  return {
    trainees: list,
    state: {
      ...state,
      episode: 3,
      eliminatedIds,
    },
  };
}

export function calculateEpisode3Results(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const twists: string[] = [];
  const surv = list.filter((t) => !t.eliminated);
  surv.forEach((t, idx) => {
    t.prevRank = idx + 1;
    t.lastEvent = '';
    t.playerPoints = 0;
  });
  surv.forEach((t) => {
    t.points += Math.round(GRADE_BASE_POP[t.grade] * (0.45 + rng() * 0.55));
    if (t.id !== state.biasId && !state.ep3SupportIds.includes(t.id)) {
      const tw = applyStageTwist(t, false, 0, rng);
      if (tw && twists.length < 3) twists.push(tw);
    }
  });

  const b = surv.find((t) => t.id === state.biasId)!;
  let raw =
    state.ep3SeqScore +
    state.ep3RhythmScore +
    state.ep3OsuScore +
    state.ep3StageBonus +
    Math.round(state.ep3Chem * 6);
  const btw = applyStageTwist(
    b,
    true,
    state.ep3Chem < 75 || state.ep3RhythmAcc < 0.72 ? 0.5 : 0.22,
    rng
  );
  let bMult = 1.0;
  if (btw) {
    bMult = 0.65;
    raw = Math.round(raw * 0.85);
    twists.unshift(btw);
  }
  if (state.ep3AngelEdit) {
    raw += 350;
    twists.unshift(
      `ANGEL EDIT! Kebaikan ${b.name} di ruang latihan viral dan banjir pujian penonton.`
    );
  }

  const nextTeams = state.ep3Teams.map((tm) => {
    const copy = { ...tm };
    if (copy.isPlayer) {
      copy.score = raw;
    } else {
      const r = teamBaseScore(list, copy.members, rng);
      copy.score = r.score + 400;
      copy.note = r.note;
    }
    copy.wonPos = false;
    return copy;
  });

  let myWonPos = false;
  (['Vocal', 'Dance', 'Rap'] as PositionCategory[]).forEach((pos) => {
    const g = nextTeams
      .filter((t) => t.pos === pos)
      .sort((a, c) => c.score - a.score);
    if (g.length) {
      const w = g[0];
      w.wonPos = true;
      const mvpId = w.isPlayer
        ? rng() < 0.65
          ? state.biasId!
          : w.members[Math.floor(rng() * w.members.length)]
        : w.members[Math.floor(rng() * w.members.length)];
      const mvp = list.find((t) => t.id === mvpId);
      if (mvp) {
        w.mvpName = mvp.name;
        mvp.points += 1600;
        mvp.lastEvent = `MVP ${pos.toUpperCase()}`;
      }
      if (w.isPlayer) myWonPos = true;
      else
        w.members.forEach((id) => {
          const m = list.find((t) => t.id === id);
          if (m) m.points += 800;
        });
    }
  });

  const ben = myWonPos ? 800 : 0;
  const biasPts =
    Math.round(raw * 0.6 * bMult) +
    (state.ep3BiasSpotlight && !btw ? 350 : 0) +
    (state.ep3AngelEdit ? 550 : 0) +
    ben;
  const supEachPts = Math.round((raw * 0.4) / 5) + ben;

  b.playerPoints = biasPts;
  b.points += biasPts;
  state.ep3SupportIds.forEach((id) => {
    const s = surv.find((t) => t.id === id);
    if (!s) return;
    const shareMult = 0.5 + rng() * 0.95;
    const ex = ['F', 'D'].includes(s.grade) && rng() < 0.35 ? 700 : 0;
    if (ex) s.lastEvent = 'BREAKOUT';
    s.playerPoints = Math.round(supEachPts * shareMult) + ex;
    s.points += s.playerPoints;
  });

  const sortedSurv = surv.sort((a, c) => c.points - a.points);
  const oldElim = list.filter((t) => t.eliminated);
  balanceSupportSurvival(
    sortedSurv,
    b.id,
    state.ep3SupportIds,
    33,
    twists,
    [],
    rng
  );
  sortedSurv.forEach((t, idx) => {
    t.eliminated = idx >= 33;
  });
  const combined = [...sortedSurv, ...oldElim];
  const eliminatedIds = combined.filter((t) => t.eliminated).map((t) => t.id);

  return {
    trainees: combined,
    state: {
      ...state,
      ep3Teams: nextTeams,
      twists,
      eliminatedIds,
      ep3Summary: {
        playerTotal: raw,
        myWonPos,
        biasPts,
        supEachPts,
      },
    },
  };
}

export function calculateEpisode4Results(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const twists: string[] = [];
  const surv = list.filter((t) => !t.eliminated);
  surv.forEach((t, idx) => {
    t.prevRank = idx + 1;
    t.lastEvent = '';
    t.playerPoints = 0;
  });
  surv.forEach((t) => {
    t.points += Math.round(GRADE_BASE_POP[t.grade] * (0.45 + rng() * 0.65));
    if (t.id !== state.biasId && !state.ep4SupportIds.includes(t.id)) {
      const tw = applyStageTwist(t, false, 0, rng);
      if (tw && twists.length < 3) twists.push(tw);
    }
  });

  const b = surv.find((t) => t.id === state.biasId)!;
  let raw =
    state.ep4StudioScore +
    state.ep4RhythmScore +
    state.ep4OsuScore +
    state.ep4StageBonus +
    Math.round(state.ep4Chem * 6);
  const btw = applyStageTwist(
    b,
    true,
    state.ep4Chem < 75 || state.ep4RhythmAcc < 0.74 ? 0.48 : 0.22,
    rng
  );
  let bMult = 1.0;
  if (btw) {
    bMult = 0.65;
    raw = Math.round(raw * 0.86);
    twists.unshift(btw);
  }
  if (state.ep4ViralClip) {
    raw += 300;
    twists.unshift(
      `VIRAL! Klip latihan ${state.ep4GroupName} trending #1 sebelum panggung.`
    );
  }

  const nextTeams = state.ep4Teams.map((tm) => {
    const copy = { ...tm };
    if (copy.isPlayer) copy.score = raw;
    else {
      const r = teamBaseScore(list, copy.members, rng);
      copy.score = r.score + 520;
      copy.note = r.note;
    }
    copy.wonConcept = false;
    return copy;
  });

  const sortedTeams = nextTeams.slice().sort((a, c) => c.score - a.score);
  const winTeam = sortedTeams[0];
  winTeam.wonConcept = true;
  const mvpId = winTeam.isPlayer
    ? rng() < 0.65
      ? state.biasId!
      : winTeam.members[Math.floor(rng() * winTeam.members.length)]
    : winTeam.members[Math.floor(rng() * winTeam.members.length)];
  const mvpObj = list.find((t) => t.id === mvpId);
  if (mvpObj) {
    winTeam.mvpName = mvpObj.name;
    mvpObj.points += 2500;
    mvpObj.lastEvent = 'CONCEPT MVP (+2500)';
  }
  if (!winTeam.isPlayer) {
    winTeam.members.forEach((id) => {
      const m = list.find((t) => t.id === id);
      if (m) m.points += 1100;
    });
  }

  const myWonConcept = winTeam.isPlayer;
  const ben = myWonConcept ? 1100 : 0;
  const biasPts =
    Math.round(raw * 0.6 * bMult) +
    (state.ep4BiasSpotlight && !btw ? 400 : 0) +
    (state.ep4ViralClip ? 450 : 0) +
    ben;
  const supEachPts = Math.round((raw * 0.4) / 5) + ben;

  b.playerPoints = biasPts;
  b.points += biasPts;
  state.ep4SupportIds.forEach((id) => {
    const s = surv.find((t) => t.id === id);
    if (!s) return;
    const shareMult = 0.45 + rng() * 1.05;
    const ex = ['C', 'D', 'F'].includes(s.grade) && rng() < 0.35 ? 750 : 0;
    if (ex) s.lastEvent = 'CONCEPT DARK HORSE';
    s.playerPoints = Math.round(supEachPts * shareMult) + ex;
    s.points += s.playerPoints;
  });

  const sortedSurv = surv.sort((a, c) => c.points - a.points);
  const oldElim = list.filter((t) => t.eliminated);
  balanceSupportSurvival(
    sortedSurv,
    b.id,
    state.ep4SupportIds,
    22,
    twists,
    state.ep4ManualIds,
    rng
  );
  sortedSurv.forEach((t, idx) => {
    t.eliminated = idx >= 22;
  });
  const combined = [...sortedSurv, ...oldElim];
  const eliminatedIds = combined.filter((t) => t.eliminated).map((t) => t.id);

  return {
    trainees: combined,
    state: {
      ...state,
      ep4Teams: nextTeams,
      twists,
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

export function calculateEpisode5Results(
  trainees: Trainee[],
  state: GameState,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState } {
  const list = cloneTrainees(trainees);
  const twists: string[] = [];
  const surv = list.filter((t) => !t.eliminated);
  surv.forEach((t, idx) => {
    t.prevRank = idx + 1;
    t.lastEvent = '';
    t.playerPoints = 0;
  });
  surv.forEach((t) => {
    t.points += Math.round(GRADE_BASE_POP[t.grade] * (0.55 + rng() * 0.75));
    if (t.id !== state.biasId && !state.ep5SupportIds.includes(t.id)) {
      const tw = applyStageTwist(t, false, 0, rng);
      if (tw && twists.length < 3) twists.push(tw);
    }
  });

  const b = surv.find((t) => t.id === state.biasId)!;
  let raw =
    state.ep5RhythmScore +
    state.ep5OsuScore +
    state.ep5StageBonus +
    Math.round(state.ep5Chem * 8);
  const btw = applyStageTwist(
    b,
    true,
    state.ep5Chem < 75 || state.ep5RhythmAcc < 0.74 ? 0.4 : 0.18,
    rng
  );
  let bMult = 1.0;
  if (btw) {
    bMult = 0.7;
    raw = Math.round(raw * 0.88);
    twists.unshift(btw);
  }
  if (state.ep5HeartfeltSpeech) {
    raw += 380;
    twists.unshift(
      `VIRAL FINAL! Surat ${b.name} membuat jutaan National Producer tersentuh.`
    );
  }

  let myWonFinal = false;
  let rivalTotal = 0;
  const nextTeams = state.ep5Teams.map((tm) => {
    const copy = { ...tm };
    if (copy.isPlayer) copy.score = raw;
    else {
      const r = teamBaseScore(list, copy.members, rng);
      copy.score = r.score + 950;
      copy.note = r.note;
      rivalTotal = copy.score;
    }
    copy.wonFinal = false;
    return copy;
  });

  const sortedF = nextTeams.slice().sort((a, c) => c.score - a.score);
  const winT = sortedF[0];
  winT.wonFinal = true;
  myWonFinal = winT.isPlayer;

  const mvpId = winT.isPlayer
    ? rng() < 0.7
      ? state.biasId!
      : winT.members[Math.floor(rng() * winT.members.length)]
    : winT.members[Math.floor(rng() * winT.members.length)];
  const mvpObj = list.find((t) => t.id === mvpId);
  if (mvpObj) {
    winT.mvpName = mvpObj.name;
    mvpObj.points += 1800;
    mvpObj.lastEvent = 'FINAL STAGE MVP';
  }
  if (!winT.isPlayer) {
    winT.members.forEach((id) => {
      const m = list.find((t) => t.id === id);
      if (m) m.points += 900;
    });
  }

  const ben = myWonFinal ? 900 : 0;
  const biasPts =
    Math.round(raw * 0.65 * bMult) +
    (state.ep5BiasCenter && !btw ? 550 : 0) +
    (state.ep5HeartfeltSpeech ? 550 : 0) +
    ben;
  const supEachPts = Math.round((raw * 0.35) / 3) + ben;

  b.playerPoints = biasPts;
  b.points += biasPts;
  state.ep5SupportIds.forEach((id) => {
    const s = surv.find((t) => t.id === id);
    if (!s) return;
    const shareMult = 0.45 + rng() * 1.1;
    s.playerPoints = Math.round(supEachPts * shareMult);
    s.points += s.playerPoints;
  });

  const sortedSurv = surv.sort((a, c) => c.points - a.points);
  const oldElim = list.filter((t) => t.eliminated);
  balanceSupportSurvival(
    sortedSurv,
    b.id,
    state.ep5SupportIds,
    11,
    twists,
    [],
    rng
  );
  sortedSurv.forEach((t, idx) => {
    t.eliminated = idx >= 11;
  });
  const combined = [...sortedSurv, ...oldElim];
  const eliminatedIds = combined.filter((t) => t.eliminated).map((t) => t.id);

  return {
    trainees: combined,
    state: {
      ...state,
      ep5Teams: nextTeams,
      twists,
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

export function simulateQuickJump(
  trainees: Trainee[],
  state: GameState,
  jumpEp: 2 | 3 | 4 | 5,
  rng: () => number = Math.random
): { trainees: Trainee[]; state: GameState; nextEpisode: 2 | 3 | 4 | 5 } {
  let list = cloneTrainees(trainees);
  const biasId = state.biasId!;
  const pool = shuffleWithRng(
    list.filter((t) => t.id !== biasId),
    rng
  );
  const ep1SupportIds = pool.slice(0, 4).map((t) => t.id);

  list.forEach((t) => {
    if (['D', 'F'].includes(t.grade) && rng() < 0.28) {
      t.points += 1050;
      t.lastEvent = 'KEJUTAN VIRAL';
    }
    if (['A', 'B'].includes(t.grade) && rng() < 0.22) {
      t.points -= 700;
      t.lastEvent = 'VOICE CRACK';
    }
    t.points = Math.max(200, t.points);
  });
  const b = list.find((t) => t.id === biasId)!;
  b.points += 1200;
  list.sort((a, c) => c.points - a.points);
  list.forEach((t, i) => {
    t.prevRank = i + 1;
  });

  if (jumpEp === 2) {
    return {
      trainees: list,
      state: {
        ...state,
        episode: 2,
        gradesRevealed: true,
        ep1SupportIds,
      },
      nextEpisode: 2,
    };
  }

  // Simulate Ep 2 -> Top 66
  list.forEach((t) => {
    t.points += Math.round(GRADE_BASE_POP[t.grade] * (0.4 + rng() * 0.6));
  });
  list.find((t) => t.id === biasId)!.points += 1500;
  list = ensureBiasInsideCutoff(list, biasId, 66);
  list.forEach((t, idx) => {
    t.eliminated = idx >= 66;
  });
  let eliminatedIds = list.filter((t) => t.eliminated).map((t) => t.id);

  if (jumpEp === 3) {
    const reEval = performReEvaluation(
      list,
      { ...state, gradesRevealed: true, ep1SupportIds, eliminatedIds },
      rng
    );
    return {
      trainees: reEval.trainees,
      state: reEval.state,
      nextEpisode: 3,
    };
  }

  // Simulate Ep 3 -> Top 33
  const surv3 = list.filter((t) => !t.eliminated);
  surv3.forEach((t, i) => {
    const g: Grade =
      i < 8 ? 'A' : i < 18 ? 'B' : i < 25 ? 'C' : i < 30 ? 'D' : 'F';
    t.grade = g;
    t.points += Math.round(GRADE_BASE_POP[g] * (0.45 + rng() * 0.55));
  });
  list.find((t) => t.id === biasId)!.points += 1800;
  list = ensureBiasInsideCutoff(list, biasId, 33);
  list.forEach((t, idx) => {
    t.eliminated = idx >= 33;
    t.prevRank = idx + 1;
  });
  eliminatedIds = list.filter((t) => t.eliminated).map((t) => t.id);

  if (jumpEp === 4) {
    return {
      trainees: list,
      state: {
        ...state,
        episode: 4,
        gradesRevealed: true,
        ep1SupportIds,
        eliminatedIds,
      },
      nextEpisode: 4,
    };
  }

  // Simulate Ep 4 -> Top 22
  const surv4 = list.filter((t) => !t.eliminated);
  surv4.forEach((t) => {
    t.points += Math.round(GRADE_BASE_POP[t.grade] * (0.45 + rng() * 0.6));
  });
  list.find((t) => t.id === biasId)!.points += 1900;
  list = ensureBiasInsideCutoff(list, biasId, 22);
  list.forEach((t, idx) => {
    t.eliminated = idx >= 22;
    t.prevRank = idx + 1;
  });
  eliminatedIds = list.filter((t) => t.eliminated).map((t) => t.id);

  return {
    trainees: list,
    state: {
      ...state,
      episode: 5,
      gradesRevealed: true,
      ep1SupportIds,
      eliminatedIds,
    },
    nextEpisode: 5,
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
      b.points = gatekeeper.points + 20;
    }
    list.sort((a, c) => c.points - a.points);
  }
  const eliminatedIds = list.filter((t) => t.eliminated).map((t) => t.id);
  return { trainees: list, state: { ...state, eliminatedIds } };
}
