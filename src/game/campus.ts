import { GameState, ScreenId } from '../types/game';
import { tr } from '../i18n';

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
      hudText: tr('Misi: Pilih 1 Bias di Agensi', 'Mission: Pick 1 Bias at the Agency', '미션: 소속사에서 최애 1명 선택'),
      badgeText: tr('Pilih Bias!', 'Pick Bias!', '최애 선택!'),
    };
  }

  if (state.episode === 1) {
    if (!state.gradesRevealed) {
      return {
        targetBuilding: 'STAGE',
        targetScreen: 'BIAS', // triggers audition launch via App handler
        hudText: tr('Misi Ep 1: Masuk Audisi', 'Ep 1 Mission: Enter Audition', '1화 미션: 오디션 입장'),
        badgeText: tr('Audisi!', 'Audition!', '오디션!'),
      };
    }
    return {
      targetBuilding: 'PRACTICE',
      targetScreen: 'SUPPORT',
      hudText: tr('Misi Ep 1: Pilih Tim Theme Song', 'Ep 1 Mission: Pick Theme Song Team', '1화 미션: 테마송 팀 선택'),
      badgeText: tr('4–5 Support', '4–5 Support', '4~5명 지원'),
    };
  }

  if (state.episode === 2) {
    if (state.ep2SupportIds.length === 0) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'SUPPORT',
        hudText: tr('Misi Ep 2: Rekrut 5 Support', 'Ep 2 Mission: Recruit 5 Support', '2화 미션: 서포트 5명 영입'),
        badgeText: tr('Rekrut Tim', 'Recruit Team', '팀 모집'),
      };
    }
    if (state.ep2SongIdx === null) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'SONG',
        hudText: tr('Misi Ep 2: Pilih Lagu Duel', 'Ep 2 Mission: Choose Duel Song', '2화 미션: 배틀 곡 선택'),
        badgeText: tr('Pilih Lagu', 'Pick Song', '곡 선택'),
      };
    }
    return {
      targetBuilding: 'STAGE',
      targetScreen: 'BRACKET',
      hudText: tr('Misi Ep 2: Naik Panggung Duel', 'Ep 2 Mission: Enter Duel Stage', '2화 미션: 배틀 무대 입장'),
      badgeText: tr('Duel Live!', 'Duel Live!', '라이브 배틀!'),
    };
  }

  if (state.episode === 3) {
    if (state.ep3SongId === null) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'POSITION',
        hudText: tr('Misi Ep 3: Pilih Lagu Position', 'Ep 3 Mission: Pick Position Song', '3화 미션: 포지션 곡 선택'),
        badgeText: tr('Position!', 'Position!', '포지션!'),
      };
    }
    return {
      targetBuilding: 'STAGE',
      targetScreen: 'BRACKET',
      hudText: tr('Misi Ep 3: Panggung Position', 'Ep 3 Mission: Position Stage', '3화 미션: 포지션 무대'),
      badgeText: tr('Tampil!', 'Perform!', '출연!'),
    };
  }

  if (state.episode === 4) {
    if (state.ep4ConceptId === null) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'CONCEPT',
        hudText: tr('Misi Ep 4: Pilih Lagu Konsep', 'Ep 4 Mission: Pick Concept Song', '4화 미션: 콘셉트 곡 선택'),
        badgeText: tr('Konsep!', 'Concept!', '콘셉트!'),
      };
    }
    if (state.ep4SupportIds.length === 0) {
      return {
        targetBuilding: 'PRACTICE',
        targetScreen: 'SUPPORT',
        hudText: tr('Misi Ep 4: Pilih 2 Rekan Tim', 'Ep 4 Mission: Pick 2 Teammates', '4화 미션: 팀원 2명 선택'),
        badgeText: tr('Pilih Tim', 'Pick Team', '팀 선택'),
      };
    }
    return {
      targetBuilding: 'STAGE',
      targetScreen: 'BRACKET',
      hudText: tr('Misi Ep 4: Panggung Konsep', 'Ep 4 Mission: Concept Stage', '4화 미션: 콘셉트 무대'),
      badgeText: tr('Rekam & Live!', 'Rec & Live!', '녹음 & 라이브!'),
    };
  }

  // Episode 5
  if (state.finalFinished) {
    return {
      targetBuilding: 'PODIUM',
      targetScreen: 'FINAL_DEBUT',
      hudText: tr('Final Selesai! Lihat Podium XI', 'Finale Complete! View XI Podium', '파이널 종료! XI 포디움 확인'),
      badgeText: 'Top XI!',
    };
  }
  if (state.ep5SongId === null) {
    return {
      targetBuilding: 'PRACTICE',
      targetScreen: 'FINAL',
      hudText: tr('Misi Final: Pilih Lagu Debut', 'Final Mission: Pick Debut Song', '파이널 미션: 데뷔곡 선택'),
      badgeText: tr('Lagu Final!', 'Final Song!', '파이널 곡!'),
    };
  }
  if (state.ep5SupportIds.length === 0) {
    return {
      targetBuilding: 'PRACTICE',
      targetScreen: 'SUPPORT',
      hudText: tr('Misi Final: Pilih 3 Rekan Final', 'Final Mission: Pick 3 Final Mates', '파이널 미션: 파이널 동료 3명'),
      badgeText: tr('3 Finalis!', '3 Finalists!', '파이널 3인!'),
    };
  }
  return {
    targetBuilding: 'STAGE',
    targetScreen: 'BRACKET',
    hudText: tr('Misi Final: Panggung Debut XI!', 'Final Mission: Debut Stage XI!', '파이널 미션: XI 데뷔 무대!'),
    badgeText: tr('Final Live!', 'Final Live!', '파이널 라이브!'),
  };
}

export function clampWalkPosition(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.max(8, Math.min(92, x)),
    y: Math.max(20, Math.min(86, y)),
  };
}
