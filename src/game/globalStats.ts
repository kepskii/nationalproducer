import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { producerNameFor } from './producerName';
import { isDeveloperUser } from './developer';
import { findMatchingCloudGroupIds, globalGroupDocId } from './globalDebut';
import type { HallOfFameEntry } from './achievements';
import { Difficulty, RegionCode, Trainee } from '../types/game';

export interface TraineeGlobalStat {
  traineeId: string;
  name: string;
  cat: RegionCode;
  pickCount: number;
  debutCount: number;
  centerCount: number;
}

export interface GlobalLeaderboardEntry {
  id: string;
  ownerId: string;
  producerName: string;
  mode: 'SEASON' | 'ARCADE';
  difficulty: Difficulty;
  biasId: string;
  biasName: string;
  debutName: string;
  fandomName: string;
  score: number;
  rankOrAcc: number;
  /** id 11 member debut (urut peringkat, #1 = center); kosong untuk entri lama */
  lineup?: string[];
  updatedAtMs?: number;
}

function sanitizeDisplayName(raw?: string | null): string {
  const cleaned = (raw ?? 'National Producer').trim().slice(0, 40);
  return cleaned.length > 0 ? cleaned : 'National Producer';
}

function sanitizeSafeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80) || 'track';
}

export async function fetchGlobalTraineeStats(): Promise<TraineeGlobalStat[]> {
  const path = 'traineeStats';
  try {
    const q = query(
      collection(db, path),
      where('pickCount', '>=', 0),
      orderBy('pickCount', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        traineeId: String(data.traineeId ?? d.id),
        name: String(data.name ?? d.id),
        cat: (data.cat === 'J' || data.cat === 'G' ? data.cat : 'K') as RegionCode,
        pickCount: Number(data.pickCount ?? 0),
        debutCount: Number(data.debutCount ?? 0),
        centerCount: Number(data.centerCount ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchGlobalLeaderboard(
  mode?: 'SEASON' | 'ARCADE'
): Promise<GlobalLeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      where('score', '>=', 0),
      orderBy('score', 'desc'),
      limit(150)
    );
    const snap = await getDocs(q);
    const rows: GlobalLeaderboardEntry[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? ''),
        producerName: String(data.producerName ?? 'Producer'),
        mode: data.mode === 'ARCADE' ? 'ARCADE' : 'SEASON',
        difficulty:
          data.difficulty === 'HARD' || data.difficulty === 'NIGHTMARE'
            ? data.difficulty
            : 'NORMAL',
        biasId: String(data.biasId ?? ''),
        biasName: String(data.biasName ?? ''),
        debutName: String(data.debutName ?? 'XI'),
        fandomName: String(data.fandomName ?? ''),
        score: Number(data.score ?? 0),
        rankOrAcc: Number(data.rankOrAcc ?? 0),
        lineup: Array.isArray(data.lineup) ? data.lineup.filter((x: unknown) => typeof x === 'string').slice(0, 11) : undefined,
        updatedAtMs: typeof data.updatedAt?.toMillis === 'function' ? data.updatedAt.toMillis() : undefined,
      };
    });
    return mode ? rows.filter((r) => r.mode === mode) : rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordBiasPickGlobal(trainee: Trainee): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (!/^[KJG][0-9]{2}$/.test(trainee.id)) return false;

  const statPath = `traineeStats/${trainee.id}`;
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'traineeStats', trainee.id);
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        tx.set(ref, {
          traineeId: trainee.id,
          name: trainee.name.slice(0, 60),
          cat: trainee.cat,
          pickCount: 1,
          debutCount: 0,
          centerCount: 0,
          updatedAt: serverTimestamp(),
        });
      } else {
        const cur = Number(snap.data().pickCount ?? 0);
        tx.update(ref, {
          pickCount: cur + 1,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, statPath);
  }

  const profPath = `producerProfiles/${user.uid}`;
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'producerProfiles', user.uid);
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        tx.set(ref, {
          userId: user.uid,
          displayName: sanitizeDisplayName(producerNameFor(user)),
          favoriteBiasId: trainee.id,
          seasonsCompleted: 0,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(ref, {
          displayName: sanitizeDisplayName(producerNameFor(user)),
          favoriteBiasId: trainee.id,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profPath);
  }

  return true;
}

export async function publishDebutGroupToGlobal(
  entry: HallOfFameEntry,
  opts?: { fandomName?: string; difficulty?: Difficulty }
): Promise<GlobalLeaderboardEntry> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }

  const docId = globalGroupDocId(user.uid, entry.id);
  const lbPath = `leaderboard/${docId}`;
  const producerName = sanitizeDisplayName(producerNameFor(user));
  const difficulty: Difficulty =
    opts?.difficulty === 'HARD' || opts?.difficulty === 'NIGHTMARE'
      ? opts.difficulty
      : 'NORMAL';
  const biasId = (entry.biasId || 'K01').trim().slice(0, 32) || 'K01';
  const biasName = (entry.biasName || 'Trainee').trim().slice(0, 60) || 'Trainee';
  const debutName = (entry.debutName || 'XI').trim().slice(0, 40) || 'XI';
  const fandomName = (opts?.fandomName ?? '').trim().slice(0, 30);
  const score = Math.max(0, Math.min(50000000, Math.round(Number(entry.totalVotes) || 0)));
  const rankOrAcc = Math.max(1, Math.min(96, Math.round(Number(entry.biasRank) || 1)));
  const lineup = entry.members
    .map((m) => m.id)
    .filter((id) => /^[KJG][0-9]{2}$/.test(id))
    .slice(0, 11);

  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'leaderboard', docId);
      const snap = await tx.get(ref);
      const updatable = {
        producerName,
        difficulty,
        biasId,
        biasName,
        debutName,
        fandomName,
        score,
        rankOrAcc,
        ...(lineup.length ? { lineup } : {}),
        updatedAt: serverTimestamp(),
      };
      if (!snap.exists()) {
        tx.set(ref, {
          ownerId: user.uid,
          mode: 'SEASON',
          ...updatable,
          createdAt: serverTimestamp(),
        });
      } else {
        tx.update(ref, updatable);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }

  return {
    id: docId,
    ownerId: user.uid,
    producerName,
    mode: 'SEASON',
    difficulty,
    biasId,
    biasName,
    debutName,
    fandomName,
    score,
    rankOrAcc,
    ...(lineup.length ? { lineup } : {}),
    updatedAtMs: Date.now(),
  };
}

export async function deleteDebutGroupFromGlobal(
  entry: HallOfFameEntry
): Promise<string[]> {
  const user = auth.currentUser;
  if (!user) return [];

  const dev = isDeveloperUser(user);
  const expectedId = globalGroupDocId(user.uid, entry.id);
  const targetName = entry.debutName.trim().toLowerCase();
  const targetScore = Math.round(Number(entry.totalVotes) || 0);
  const idsToDelete = new Set<string>();

  // 1. Cek dokumen arsip langsung & id legacy per-difficulty (termasuk format lama terpotong 40 char)
  const directCandidates = new Set<string>([expectedId]);
  for (const diff of ['NORMAL', 'HARD', 'NIGHTMARE'] as const) {
    const raw = `season_${user.uid}_${diff}`;
    directCandidates.add(sanitizeSafeId(raw));
    directCandidates.add(raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'track');
  }

  for (const candId of directCandidates) {
    const path = `leaderboard/${candId}`;
    try {
      const snap = await getDoc(doc(db, 'leaderboard', candId));
      if (!snap.exists()) continue;
      const data = snap.data();
      const canDelete = data.ownerId === user.uid || dev;
      if (!canDelete) continue;
      const docName = String(data.debutName ?? '').trim().toLowerCase();
      const docScore = Math.round(Number(data.score ?? 0));
      if (candId === expectedId || (docName === targetName && docScore === targetScore)) {
        idsToDelete.add(candId);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  // 2. Cek daftar SEASON leaderboard untuk menangkap entri lain yang cocok
  const seasonRows = await fetchGlobalLeaderboard('SEASON');
  for (const matchedId of findMatchingCloudGroupIds(entry, seasonRows, user.uid, dev)) {
    idsToDelete.add(matchedId);
  }

  const deletedIds: string[] = [];
  for (const id of idsToDelete) {
    const path = `leaderboard/${id}`;
    try {
      await deleteDoc(doc(db, 'leaderboard', id));
      deletedIds.push(id);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  return deletedIds;
}

export async function deleteGlobalLeaderboardEntryById(entryId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');
  const safeId = entryId.trim();
  if (!safeId) return false;
  const path = `leaderboard/${safeId}`;
  const ref = doc(db, 'leaderboard', safeId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return false;
    const dev = isDeveloperUser(user);
    if (!dev && snap.data().ownerId !== user.uid) {
      throw new Error('PERMISSION_DENIED');
    }
    await deleteDoc(ref);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateGlobalLeaderboardEntryByDev(
  entryId: string,
  patch: { debutName?: string; fandomName?: string; producerName?: string; score?: number }
): Promise<void> {
  const user = auth.currentUser;
  if (!isDeveloperUser(user)) throw new Error('DEVELOPER_ONLY');
  const safeId = entryId.trim();
  if (!safeId) return;
  const path = `leaderboard/${safeId}`;
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'leaderboard', safeId);
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const prev = snap.data();
      const nextProducer =
        patch.producerName !== undefined
          ? sanitizeDisplayName(patch.producerName)
          : String(prev.producerName ?? 'National Producer').slice(0, 40) || 'National Producer';
      const nextDebut =
        patch.debutName !== undefined
          ? (patch.debutName.trim() || 'XI').slice(0, 40)
          : String(prev.debutName ?? 'XI').slice(0, 40) || 'XI';
      const nextFandom =
        patch.fandomName !== undefined
          ? patch.fandomName.trim().slice(0, 30)
          : String(prev.fandomName ?? '').slice(0, 30);
      const nextScore =
        patch.score !== undefined
          ? Math.max(0, Math.min(50000000, Math.round(Number(patch.score) || 0)))
          : Math.max(0, Math.min(50000000, Math.round(Number(prev.score ?? 0))));

      tx.update(ref, {
        producerName: nextProducer,
        debutName: nextDebut,
        fandomName: nextFandom,
        score: nextScore,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGlobalTraineeStat(traineeId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!isDeveloperUser(user)) throw new Error('DEVELOPER_ONLY');
  if (!/^[KJG][0-9]{2}$/.test(traineeId)) return false;
  const path = `traineeStats/${traineeId}`;
  const ref = doc(db, 'traineeStats', traineeId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return false;
    await deleteDoc(ref);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateGlobalTraineeStat(
  traineeId: string,
  counts: { pickCount: number; debutCount: number; centerCount: number }
): Promise<void> {
  const user = auth.currentUser;
  if (!isDeveloperUser(user)) throw new Error('DEVELOPER_ONLY');
  if (!/^[KJG][0-9]{2}$/.test(traineeId)) return;
  const path = `traineeStats/${traineeId}`;
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'traineeStats', traineeId);
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      tx.update(ref, {
        pickCount: Math.max(0, Math.min(10000000, Math.round(counts.pickCount || 0))),
        debutCount: Math.max(0, Math.min(10000000, Math.round(counts.debutCount || 0))),
        centerCount: Math.max(0, Math.min(10000000, Math.round(counts.centerCount || 0))),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordDebutGlobal(params: {
  bias: Trainee;
  biasRank: number;
  debutName: string;
  fandomName?: string;
  difficulty?: Difficulty;
  centerScore: number;
  lineupIds?: string[];
}): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;

  const { bias, biasRank, debutName, fandomName = '', difficulty = 'NORMAL', centerScore, lineupIds } = params;
  const lineup = (lineupIds ?? []).filter((id) => /^[KJG][0-9]{2}$/.test(id)).slice(0, 11);
  const debuted = biasRank <= 11;
  const isCenter = biasRank === 1;

  if (/^[KJG][0-9]{2}$/.test(bias.id) && (debuted || isCenter)) {
    const statPath = `traineeStats/${bias.id}`;
    try {
      await runTransaction(db, async (tx) => {
        const ref = doc(db, 'traineeStats', bias.id);
        const snap = await tx.get(ref);
        if (!snap.exists()) {
          tx.set(ref, {
            traineeId: bias.id,
            name: bias.name.slice(0, 60),
            cat: bias.cat,
            pickCount: 1,
            debutCount: debuted ? 1 : 0,
            centerCount: isCenter ? 1 : 0,
            updatedAt: serverTimestamp(),
          });
        } else {
          const data = snap.data();
          tx.update(ref, {
            debutCount: Number(data.debutCount ?? 0) + (debuted ? 1 : 0),
            centerCount: Number(data.centerCount ?? 0) + (isCenter ? 1 : 0),
            updatedAt: serverTimestamp(),
          });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, statPath);
    }
  }

  const entryId = sanitizeSafeId(`season_${user.uid}_${difficulty}`);
  const lbPath = `leaderboard/${entryId}`;
  const cleanScore = Math.max(0, Math.min(50000000, Math.round(centerScore)));
  const cleanRank = Math.max(1, Math.min(96, Math.round(biasRank)));

  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'leaderboard', entryId);
      const snap = await tx.get(ref);
      const updatable = {
        producerName: sanitizeDisplayName(producerNameFor(user)),
        difficulty,
        biasId: bias.id.slice(0, 32),
        biasName: bias.name.slice(0, 60),
        debutName: (debutName.trim() || 'XI').slice(0, 40),
        fandomName: fandomName.trim().slice(0, 30),
        score: cleanScore,
        rankOrAcc: cleanRank,
        ...(lineup.length ? { lineup } : {}),
        updatedAt: serverTimestamp(),
      };
      if (!snap.exists()) {
        tx.set(ref, {
          ownerId: user.uid,
          mode: 'SEASON',
          ...updatable,
          createdAt: serverTimestamp(),
        });
      } else {
        const prevScore = Number(snap.data().score ?? 0);
        if (cleanScore >= prevScore) {
          tx.update(ref, updatable);
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }

  const localArchiveId = `${debutName}-${bias.id}-${cleanScore}`;
  const groupDocId = globalGroupDocId(user.uid, localArchiveId);
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'leaderboard', groupDocId);
      const snap = await tx.get(ref);
      const updatable = {
        producerName: sanitizeDisplayName(producerNameFor(user)),
        difficulty,
        biasId: bias.id.slice(0, 32),
        biasName: bias.name.slice(0, 60),
        debutName: (debutName.trim() || 'XI').slice(0, 40),
        fandomName: fandomName.trim().slice(0, 30),
        score: cleanScore,
        rankOrAcc: cleanRank,
        ...(lineup.length ? { lineup } : {}),
        updatedAt: serverTimestamp(),
      };
      if (!snap.exists()) {
        tx.set(ref, {
          ownerId: user.uid,
          mode: 'SEASON',
          ...updatable,
          createdAt: serverTimestamp(),
        });
      } else {
        tx.update(ref, updatable);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leaderboard/${groupDocId}`);
  }

  const profPath = `producerProfiles/${user.uid}`;
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'producerProfiles', user.uid);
      const snap = await tx.get(ref);
      const favId = /^[KJG][0-9]{2}$/.test(bias.id) ? bias.id : 'K01';
      if (!snap.exists()) {
        tx.set(ref, {
          userId: user.uid,
          displayName: sanitizeDisplayName(producerNameFor(user)),
          favoriteBiasId: favId,
          seasonsCompleted: 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        const prevSeasons = Number(snap.data().seasonsCompleted ?? 0);
        tx.update(ref, {
          displayName: sanitizeDisplayName(producerNameFor(user)),
          favoriteBiasId: favId,
          seasonsCompleted: Math.min(10000, prevSeasons + 1),
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profPath);
  }

  return true;
}

export async function recordArcadeGlobal(params: {
  trackId: string;
  trackTitle: string;
  score: number;
  accuracy: number;
  difficulty: 'NORMAL' | 'HARD' | 'NIGHTMARE';
}): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;

  const safeTrack = sanitizeSafeId(params.trackId);
  const entryId = sanitizeSafeId(`arcade_${user.uid}_${safeTrack}`);
  const lbPath = `leaderboard/${entryId}`;
  const cleanScore = Math.max(0, Math.min(50000000, Math.round(params.score)));
  const cleanAcc = Math.max(0, Math.min(100, Math.round(params.accuracy * 100)));

  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'leaderboard', entryId);
      const snap = await tx.get(ref);
      const payload = {
        ownerId: user.uid,
        producerName: sanitizeDisplayName(producerNameFor(user)),
        mode: 'ARCADE',
        difficulty: params.difficulty,
        biasId: safeTrack.slice(0, 32),
        biasName: params.trackTitle.slice(0, 60),
        debutName: `${cleanAcc}%`,
        fandomName: '',
        score: cleanScore,
        rankOrAcc: cleanAcc,
        updatedAt: serverTimestamp(),
      };
      if (!snap.exists()) {
        tx.set(ref, {
          ...payload,
          createdAt: serverTimestamp(),
        });
      } else {
        const prevScore = Number(snap.data().score ?? 0);
        if (cleanScore > prevScore) {
          tx.update(ref, payload);
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }

  return true;
}

export interface ProducerCloudProfile {
  unlockedCollectorIds: string[];
  unlockedBadgeIds: string[];
  seasonsCompleted: number;
}

export async function fetchProducerCloudProfile(
  uid: string
): Promise<ProducerCloudProfile | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.uid !== uid) return null;
  const path = `producerProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'producerProfiles', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      unlockedCollectorIds: Array.isArray(data.unlockedCollectorIds)
        ? data.unlockedCollectorIds.filter((x): x is string => typeof x === 'string').slice(0, 60)
        : [],
      unlockedBadgeIds: Array.isArray(data.unlockedBadgeIds)
        ? data.unlockedBadgeIds.filter((x): x is string => typeof x === 'string').slice(0, 30)
        : [],
      seasonsCompleted: Number(data.seasonsCompleted ?? 0),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncProducerUnlocksCloud(params: {
  uid: string;
  displayName?: string | null;
  favoriteBiasId?: string | null;
  seasonsCompleted: number;
  unlockedCollectorIds: string[];
  unlockedBadgeIds: string[];
}): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.uid !== params.uid) return false;

  const cleanCards = Array.from(
    new Set(
      params.unlockedCollectorIds
        .map((id) => id.trim().slice(0, 32))
        .filter((id) => id.length >= 1)
    )
  ).slice(0, 60);
  const cleanBadges = Array.from(
    new Set(
      params.unlockedBadgeIds
        .map((id) => id.trim().slice(0, 32))
        .filter((id) => id.length >= 1)
    )
  ).slice(0, 30);
  const favId =
    params.favoriteBiasId && /^[KJG][0-9]{2}$/.test(params.favoriteBiasId)
      ? params.favoriteBiasId
      : 'K01';
  const cleanSeasons = Math.max(0, Math.min(10000, Math.round(params.seasonsCompleted)));
  const profPath = `producerProfiles/${user.uid}`;

  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'producerProfiles', user.uid);
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        tx.set(ref, {
          userId: user.uid,
          displayName: sanitizeDisplayName(producerNameFor(user)),
          favoriteBiasId: favId,
          seasonsCompleted: cleanSeasons,
          unlockedCollectorIds: cleanCards,
          unlockedBadgeIds: cleanBadges,
          updatedAt: serverTimestamp(),
        });
      } else {
        const existingSeasons = Number(snap.data().seasonsCompleted ?? 0);
        tx.update(ref, {
          displayName: sanitizeDisplayName(producerNameFor(user)),
          favoriteBiasId: favId,
          seasonsCompleted: Math.max(existingSeasons, Math.min(existingSeasons + 1, cleanSeasons)),
          unlockedCollectorIds: cleanCards,
          unlockedBadgeIds: cleanBadges,
          updatedAt: serverTimestamp(),
        });
      }
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profPath);
  }
}
