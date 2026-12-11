import { DramaEvent, Trainee } from '../types/game';
import { tr } from '../i18n';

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
        badge: tr('Trending #1', 'Trending #1', '실시간 1위'),
        text: tr(
          `${bias.name} kunci posisi #1 di Episode ${episode}! Aura Center-nya gak ada lawan!`,
          `${bias.name} locks down #1 in Episode ${episode}! Her Center aura is unmatched!`,
          `${bias.name}님이 ${episode}화 1위를 굳혔습니다! 센터 아우라가 넘사벽이네요!`
        ),
        tone: 'hype',
      });
    } else if (biasRank <= 11) {
      out.push({
        handle: '@produser_nusantara',
        badge: 'Top 11',
        text: tr(
          `${bias.name} aman di peringkat #${biasRank}. Terus kawal sampai lineup debut XI!`,
          `${bias.name} sits safely at #${biasRank}. Keep guarding her spot into the Final XI lineup!`,
          `${bias.name}님이 ${biasRank}위로 안정권입니다! 최종 11인 데뷔조까지 끝까지 지켜줘요!`
        ),
        tone: 'warm',
      });
    } else {
      out.push({
        handle: '@selamatkancenter',
        badge: tr('Darurat Vote', 'Vote Emergency', '투표 비상'),
        text: tr(
          `${bias.name} lagi di #${biasRank}, semua wajib all-out vote di misi berikutnya!`,
          `${bias.name} is down at #${biasRank}—everyone must go all-out on votes next round!`,
          `${bias.name}님이 현재 ${biasRank}위입니다! 다음 미션에서 총공 투표가 절실해요!`
        ),
        tone: 'shock',
      });
    }

    if (bias.prevRank !== null && bias.prevRank - biasRank >= 4) {
      const jump = bias.prevRank - biasRank;
      out.push({
        handle: '@kpop_radar',
        badge: tr(`Naik ${jump}`, `Up ${jump}`, `${jump}계단 상승`),
        text: tr(
          `Meroket ${jump} peringkat dalam satu episode?! ${bias.name} kuda hitam sejati!`,
          `Skyrocketing ${jump} spots in a single episode?! ${bias.name} is a true dark horse!`,
          `한 회 만에 ${jump}계단이나 급상승?! ${bias.name}님 진정한 다크호스 인정!`
        ),
        tone: 'hype',
      });
    } else if (bias.oldGrade === 'F' && biasRank <= 24) {
      out.push({
        handle: '@underdog_forever',
        badge: tr('Kisah Kelas F', 'Class F Story', 'F클래스 서사'),
        text: tr(
          `Dari kelas F bisa tembus #${biasRank}, perjuangan ${bias.name} bikin nangis 😭`,
          `Climbing from Class F all the way to #${biasRank}—${bias.name}'s journey has me in tears 😭`,
          `F클래스에서 ${biasRank}위까지 올라오다니, ${bias.name}님 성장 서사 눈물 나네요 😭`
        ),
        tone: 'warm',
      });
    }
  }

  if (dramaEvents.length > 0) {
    out.push({
      handle: '@forum_kpop_id',
      badge: tr('Hot Topic', 'Hot Topic', '핫토픽'),
      text: tr(
        `Episode ${episode} penuh plot twist (${dramaEvents[0].title}), untung hasil panggungnya kebayar!`,
        `Episode ${episode} was packed with plot twists (${dramaEvents[0].title}), glad the live stage paid off!`,
        `${episode}화 반전 드라마(${dramaEvents[0].title}) 대박이었네요. 무대로 다 증명해 냈습니다!`
      ),
      tone: 'shock',
    });
  }

  if (top1Name && (!bias || top1Name !== bias.name)) {
    out.push({
      handle: '@studio_livecam',
      badge: tr('Fancam Viral', 'Viral Fancam', '직캠 화제'),
      text: tr(
        `Fancam ${top1Name} sebagai #1 sementara sudah tembus ratusan ribu tayangan semalam!`,
        `Provisional #1 ${top1Name}'s fancam already crossed hundreds of thousands of views overnight!`,
        `잠정 1위 ${top1Name}님의 직캠 조회수가 하룻밤 사이에 수십만 회를 돌파했어요!`
      ),
      tone: 'hype',
    });
  }

  if (out.length < 4) {
    out.push({
      handle: '@xi_officialfan',
      badge: tr('Live Chat', 'Live Chat', '실시간 채팅'),
      text: tr(
        'Kualitas peserta K·J·G musim ini gila banget, semua grup tampil niat semua!',
        'The talent across K·J·G this season is unreal—every single unit brought their A-game!',
        '이번 시즌 K·J·G 참가자들 실력이 미쳤네요. 모든 팀 무대 퀄리티가 역대급이에요!'
      ),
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
      text: tr(
        `Ayo ${biasName}, fokus ketukan lagi! Jangan sampai goyah di atas panggung!`,
        `Come on ${biasName}, lock back into the beat! Don't lose focus on stage!`,
        `${biasName}님, 다시 박자에 집중해요! 무대 위에서 흔들리지 마세요!`
      ),
    };
  }
  if (combo >= 25) {
    return {
      handle: '@trending_stage',
      text: tr(
        `${combo}x Combo!! Penonton studio ikut loncat, ${biasName} menggila! 🔥`,
        `${combo}x Combo!! The entire arena is jumping—${biasName} is on fire! 🔥`,
        `${combo}x 콤보!! 현장 관객들 다 열광 중, ${biasName}님 무대 찢었다! 🔥`
      ),
    };
  }
  if (combo >= 12) {
    return {
      handle: '@fancam_hd',
      text: tr(
        `Ketukannya rapi banget (${acc}%), ekspresi panggung ${biasName} lagi on point!`,
        `Super clean timing (${acc}%), ${biasName}'s stage expressions are completely on point!`,
        `박자 칼같이 맞고(${acc}%), ${biasName}님 표정 연기까지 완벽해요!`
      ),
    };
  }
  if (combo >= 5) {
    return {
      handle: '@lightstick_ungukj',
      text: tr(
        `Sorakan makin kencang! Irama ${biasName} mulai menguasai panggung ✨`,
        `Cheers are getting louder! ${biasName} is taking command of the stage ✨`,
        `함성이 점점 커지고 있어요! ${biasName}님이 무대를 장악하기 시작했습니다 ✨`
      ),
    };
  }
  return {
    handle: '@host_live',
    text: tr(
      `Sorot lampu menyala — ikuti irama lagu bersama ${biasName}!`,
      `Spotlights are blazing — hit the rhythm alongside ${biasName}!`,
      `스포트라이트 점등! ${biasName}님과 함께 리듬에 몸을 맡겨보세요!`
    ),
  };
}
