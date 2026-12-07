import { GameState, ScreenId } from '../types/game';

export type CampusBuildingId =
  | 'AGENCY'
  | 'PRACTICE'
  | 'STAGE'
  | 'DORM'
  | 'PODIUM';

export interface CampusBuilding {
  id: CampusBuildingId;
  label: string;
  tag?: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  doorX: number;
  doorY: number;
}

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  {
    id: 'AGENCY',
    label: 'Agensi Bias',
    tag: '1-Pick',
    x: 24,
    y: 28,
    doorX: 28,
    doorY: 37,
  },
  {
    id: 'PRACTICE',
    label: 'Ruang Latihan',
    tag: 'Tim & Lagu',
    x: 27,
    y: 66,
    doorX: 33,
    doorY: 57,
  },
  {
    id: 'DORM',
    label: 'Asrama 96',
    tag: 'Galeri',
    x: 74,
    y: 26,
    doorX: 69,
    doorY: 36,
  },
  {
    id: 'STAGE',
    label: 'Panggung Live',
    tag: 'Evaluasi',
    x: 74,
    y: 57,
    doorX: 68,
    doorY: 50,
  },
  {
    id: 'PODIUM',
    label: 'Peringkat XI',
    tag: 'Top XI',
    x: 76,
    y: 81,
    doorX: 70,
    doorY: 74,
  },
];

export interface CampusMission {
  targetBuilding: CampusBuildingId;
  targetScreen: ScreenId | 'GALLERY';
  hudText: string;
  badgeText: string;
}

export function getNextCampusMission(state: GameState): CampusMission {
  if (!state.biasId) {
    return {
      targetBuilding: 'AGENCY',
      targetScreen: 'BIAS',
      hudText: 'Misi: Pilih 1 Bias di Agensi',
      badgeText: 'Pilih Bias!',
    };
  }

  if (state.episode === 1) {
    if (!state.gradesRevealed) {
      return {
        targetBuilding: 'STAGE',
        targetScreen: 'BIAS', // triggers audition launch via App handler
        hudText: 'Misi Ep 1: Masuk Audisi',
        badgeText: 'Audisi!',
      };
    }
    return {
      targetBuilding: 'PRACTICE',
      targetScreen: 'SUPPORT',
      hudText: 'Misi Ep 1: Pilih Tim Theme Song',
      badgeText: '4–5 Support',
    };
  }

  if (state.episode === 2) {
    if (state.ep2SupportIds.length === 0) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'SUPPORT',
        hudText: 'Misi Ep 2: Rekrut 5 Support',
        badgeText: 'Rekrut Tim',
      };
    }
    if (state.ep2SongIdx === null) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'SONG',
        hudText: 'Misi Ep 2: Pilih Lagu Duel',
        badgeText: 'Pilih Lagu',
      };
    }
    return {
      targetBuilding: 'STAGE',
      targetScreen: 'BRACKET',
      hudText: 'Misi Ep 2: Naik Panggung Duel',
      badgeText: 'Duel Live!',
    };
  }

  if (state.episode === 3) {
    if (state.ep3SongId === null) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'POSITION',
        hudText: 'Misi Ep 3: Pilih Lagu Position',
        badgeText: 'Position!',
      };
    }
    return {
      targetBuilding: 'STAGE',
      targetScreen: 'BRACKET',
      hudText: 'Misi Ep 3: Panggung Position',
      badgeText: 'Tampil!',
    };
  }

  if (state.episode === 4) {
    if (state.ep4ConceptId === null) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'CONCEPT',
        hudText: 'Misi Ep 4: Pilih Lagu Konsep',
        badgeText: 'Konsep!',
      };
    }
    if (state.ep4SupportIds.length === 0) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'SUPPORT',
        hudText: 'Misi Ep 4: Pilih 2 Rekan Tim',
        badgeText: 'Pilih Tim',
      };
    }
    return {
      targetBuilding: 'STAGE',
      targetScreen: 'BRACKET',
      hudText: 'Misi Ep 4: Panggung Konsep',
      badgeText: 'Rekam & Live!',
    };
  }

  // Episode 5
  if (state.finalFinished) {
    return {
      targetBuilding: 'PODIUM',
      targetScreen: 'FINAL_DEBUT',
      hudText: 'Final Selesai! Lihat Podium XI',
      badgeText: 'Top XI!',
    };
  }
  if (state.ep5SongId === null) {
    return {
      targetBuilding: 'PRACTICE',
      targetScreen: 'FINAL',
      hudText: 'Misi Final: Pilih Lagu Debut',
      badgeText: 'Lagu Final!',
    };
  }
  if (state.ep5SupportIds.length === 0) {
    return {
      targetBuilding: 'PRACTICE',
      targetScreen: 'SUPPORT',
      hudText: 'Misi Final: Pilih 3 Rekan Final',
      badgeText: '3 Finalis!',
    };
  }
  return {
    targetBuilding: 'STAGE',
    targetScreen: 'BRACKET',
    hudText: 'Misi Final: Panggung Debut XI!',
    badgeText: 'Final Live!',
  };
}

export function clampWalkPosition(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.max(8, Math.min(92, x)),
    y: Math.max(20, Math.min(86, y)),
  };
}
