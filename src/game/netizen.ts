import { DramaEvent, Trainee } from '../types/game';

export interface NetizenComment {
  handle: string;
  badge: string;
  text: string;
  tone: 'hype' | 'shock' | 'warm';
}

export function buildRankingComments(params: {
  bias?: Trainee;
  biasRank: number;
  episode: number;
  dramaEvents: DramaEvent[];
  top1Name?: string;
}): NetizenComment[] {
  const { bias, biasRank, episode, dramaEvents, top1Name } = params;
  const out: NetizenComment[] = [];

  if (bias) {
    if (biasRank === 1) {
      out.push({
        handle: '@center_stan',
        badge: 'Trending #1',
        text: `${bias.name} kunci posisi #1 di Episode ${episode}! Aura Center-nya gak ada lawan!`,
        tone: 'hype',
      });
    } else if (biasRank <= 11) {
      out.push({
        handle: '@produser_nusantara',
        badge: 'Top 11',
        text: `${bias.name} aman di peringkat #${biasRank}. Terus kawal sampai lineup debut XI!`,
        tone: 'warm',
      });
    } else {
      out.push({
        handle: '@selamatkancenter',
        badge: 'Darurat Vote',
        text: `${bias.name} lagi di #${biasRank}, semua wajib all-out vote di misi berikutnya!`,
        tone: 'shock',
      });
    }

    if (bias.prevRank !== null && bias.prevRank - biasRank >= 4) {
      out.push({
        handle: '@kpop_radar',
        badge: `Naik ${bias.prevRank - biasRank}`,
        text: `Meroket ${bias.prevRank - biasRank} peringkat dalam satu episode?! ${bias.name} kuda hitam sejati!`,
        tone: 'hype',
      });
    } else if (bias.oldGrade === 'F' && biasRank <= 24) {
      out.push({
        handle: '@underdog_forever',
        badge: 'Kisah Kelas F',
        text: `Dari kelas F bisa tembus #${biasRank}, perjuangan ${bias.name} bikin nangis 😭`,
        tone: 'warm',
      });
    }
  }

  if (dramaEvents.length > 0) {
    out.push({
      handle: '@forum_kpop_id',
      badge: 'Hot Topic',
      text: `Episode ${episode} penuh plot twist (${dramaEvents[0].title}), untung hasil panggungnya kebayar!`,
      tone: 'shock',
    });
  }

  if (top1Name && (!bias || top1Name !== bias.name)) {
    out.push({
      handle: '@studio_livecam',
      badge: 'Fancam Viral',
      text: `Fancam ${top1Name} sebagai #1 sementara sudah tembus ratusan ribu tayangan semalam!`,
      tone: 'hype',
    });
  }

  if (out.length < 4) {
    out.push({
      handle: '@xi_officialfan',
      badge: 'Live Chat',
      text: `Kualitas peserta K·J·G musim ini gila banget, semua grup tampil niat semua!`,
      tone: 'warm',
    });
  }

  return out.slice(0, 4);
}

export function getLiveStageComment(
  biasName: string,
  combo: number,
  acc: number,
  lastJudge: string
): { handle: string; text: string } {
  if (lastJudge === 'MISS' && combo === 0) {
    return {
      handle: '@penonton_live',
      text: `Ayo ${biasName}, fokus ketukan lagi! Jangan sampai goyah di atas panggung!`,
    };
  }
  if (combo >= 25) {
    return {
      handle: '@trending_stage',
      text: `${combo}x Combo!! Penonton studio ikut loncat, ${biasName} menggila! 🔥`,
    };
  }
  if (combo >= 12) {
    return {
      handle: '@fancam_hd',
      text: `Ketukannya rapi banget (${acc}%), ekspresi panggung ${biasName} lagi on point!`,
    };
  }
  if (combo >= 5) {
    return {
      handle: '@lightstick_ungukj',
      text: `Sorakan makin kencang! Irama ${biasName} mulai menguasai panggung ✨`,
    };
  }
  return {
    handle: '@host_live',
    text: `Sorot lampu menyala — ikuti irama lagu bersama ${biasName}!`,
  };
}
