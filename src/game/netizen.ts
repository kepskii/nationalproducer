import { DramaEvent, PortalHeadlineTag, Trainee } from '../types/game';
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
  portalTag?: PortalHeadlineTag;
}): NetizenComment[] {
  const { bias, biasRank, episode, dramaEvents, top1Name, portalTag } = params;
  const out: NetizenComment[] = [];

  if (portalTag === 'EVIL_EDIT' && bias) {
    out.push({
      handle: tr('@menfess_kpop', '@allkpop_forum', '@더쿠_핫게', '@トレンド速報'),
      badge: tr('Bela Bias', 'Anti Evil-Edit', '악편 반박', '悪編への反論'),
      text: tr(
        `Kelihatan banget Kenny TV motong ekspresi ${bias.name} biar kelihatan galak! Untung full cam-nya buktiin dia sebenernya ngerangkul tim!`,
        `Kenny TV literally spliced ${bias.name}'s clip out of context for drama! Thank goodness the full behind-cam shows them comforting the team!`,
        `제작진 악마의 편집 티 너무 난다;; 풀캠 보니까 ${bias.name} 팀원들 끝까지 챙기던데 순위 떨어질까 봐 걱정됨 ㅠ`,
        `KENNY TVの悪魔の編集露骨すぎる！フル動画見たら ${bias.name} めっちゃメンバー気遣ってたのに…絶対守らなきゃ！`
      ),
      tone: 'shock',
    });
  } else if (portalTag === 'PD_PICK' && bias) {
    out.push({
      handle: tr('@analisis_chart', '@reddit_r_kpop', '@판녀_실시간', '@考察オタク'),
      badge: tr('Sorotan PD-Pick', 'PD-Pick Buzz', '피디픽 논란', '運営推し話題'),
      text: tr(
        `Screen time ${bias.name} minggu ini dominan banget ala PD-Pick, tapi jujur panggungnya emang ngasih bukti kenapa kamera terus ngikutin dia!`,
        `Feels like ${bias.name} got heavy PD-Pick screentime this week, but tbh with stage skills like that I totally get why cameras love them!`,
        `${bias.name} 이번 화 분량 피디픽 소리 나올 만한데, 솔직히 무대 퀄리티랑 직캠 화제성 보면 안 잡을 수가 없긴 함 ㅋㅋ`,
        `今週の ${bias.name} 運営推し感すごいけど、正直あのパフォーマンス見たらカメラが追うのも納得だわ`
      ),
      tone: 'hype',
    });
  } else if (portalTag === 'VIRAL_FANCAM' && bias) {
    out.push({
      handle: tr('@fancam_4k_id', '@stan_x_viral', '@인스티즈_실트', '@チッケム沼'),
      badge: tr('Fancam Pecah', 'Viral Fancam', '레전드 직캠', '伝説チッケム'),
      text: tr(
        `Fancam ${bias.name} tembus ratusan ribu views semalam! Non-fans di medsos aja pada tanya "itu siapa yang tengah?!"`,
        `${bias.name}'s solo fancam crossed viral numbers overnight! Even locals on X are asking "WAIT WHO IS IN THE CENTER?!"`,
        `${bias.name} 직캠 하룻밤 새 조회수 미쳤네; 타팬들도 "저기 센터 누구야?" 하면서 입덕하는 중 ㅋㅋ`,
        `${bias.name} のチッケム一夜でバズりすぎ！他界隈からも「センターの子誰！？」ってリプ殺到してる`
      ),
      tone: 'hype',
    });
  } else if (portalTag === 'ANGEL_EDIT' && bias) {
    out.push({
      handle: tr('@knetz_soft', '@global_onepick', '@더쿠_천사편집', '@尊い推し活'),
      badge: tr('Angel Edit', 'Angel Edit', '서사 맛집', '神編集'),
      text: tr(
        `Nangis liat ketulusan ${bias.name} bantuin rekan timnya sebelum naik panggung! Definisi idol yang punya hati dan skill sekaligus.`,
        `Tearing up seeing how sincerely ${bias.name} supported teammates backstage! Idol character and talent in one package.`,
        `무대 전 팀원 다독이는 ${bias.name} 모습 보고 바로 원픽 박음… 인성까지 완벽하면 어떡해 😭`,
        `ステージ前に仲間を支える ${bias.name} の優しさに涙出た…実力も人柄も完璧すぎて1pick確定😭`
      ),
      tone: 'warm',
    });
  }

  if (bias) {
    if (biasRank === 1) {
      out.push({
        handle: tr('@center_stan', '@center_agenda', '@센터_총공팀', '@センター推し'),
        badge: tr('Trending #1', 'Trending #1', '실시간 1위', 'リアルタイム1位'),
        text: tr(
          `${bias.name} kunci takhta #1 di Episode ${episode}! Aura Center Nasional-nya gak ada lawan!`,
          `${bias.name} locks the #1 throne in Episode ${episode}! True National Center aura!`,
          `${bias.name} ${episode}화 부동의 1위 굳혔다!! 역시 내셔널 센터는 다르네 클라스 미쳤음`,
          `${bias.name} が第${episode}話で圧倒的1位キープ！これぞ国民的センターの風格！`
        ),
        tone: 'hype',
      });
    } else if (biasRank <= 11) {
      out.push({
        handle: tr('@produser_nusantara', '@onepick_alliance', '@국프_생방사수', '@デビュー守り隊'),
        badge: 'Top 11',
        text: tr(
          `${bias.name} aman di zona debut #${biasRank}. Kawal terus 1-pick jangan lengah sebelum final!`,
          `${bias.name} is holding Top 11 at #${biasRank}. Guard that 1-pick vote—no complacency before finale!`,
          `${bias.name} 현재 ${biasRank}위 데뷔권! 아직 방심 금물, 파이널까지 원픽 투표 절대 풀지 말자!`,
          `${bias.name} 現在第${biasRank}位でデビュー圏内！ファイナルまで1pickの手を緩めないで！`
        ),
        tone: 'warm',
      });
    } else {
      out.push({
        handle: tr('@selamatkancenter', '@panic_voting_hq', '@투표_비상대책', '@救済投票班'),
        badge: tr('Darurat Vote', 'Vote Emergency', '투표 비상', '緊急投票'),
        text: tr(
          `PANIK! ${bias.name} ada di #${biasRank} di luar Top 11—wajib all-out vote di episode berikutnya!`,
          `RED ALERT! ${bias.name} fell to #${biasRank} outside Top 11—time for emergency global 1-pick voting!`,
          `비상!! ${bias.name} ${biasRank}위로 데뷔권 밖임;; 다음 라운드 무조건 총공 들어가야 해 제발 ㅠㅠ`,
          `緊急事態！！${bias.name} が第${biasRank}位でデビュー圏外…次こそ全員で総攻撃しよう！！`
        ),
        tone: 'shock',
      });
    }

    if (bias.prevRank !== null && bias.prevRank - biasRank >= 4) {
      const jump = bias.prevRank - biasRank;
      out.push({
        handle: tr('@kpop_radar', '@chart_watcher_g', '@떡상_레이더', '@急上昇ウォッチャー'),
        badge: tr(`Naik ${jump}`, `Up ${jump}`, `${jump}계단 떡상`, `${jump}ランク急上昇`),
        text: tr(
          `Meroket ${jump} peringkat dalam semalam?! ${bias.name} kuda hitam sejati musim ini!`,
          `Skyrocketed ${jump} spots in ONE episode?! ${bias.name} is the season's unstoppable dark horse!`,
          `한 회 만에 ${jump}계단 수직 상승 실화냐?! ${bias.name} 완전 서바이벌 정석 다크호스!`,
          `1話で${jump}位も大躍進！？${bias.name} マジで今シーズンのシンデレラストーリー！`
        ),
        tone: 'hype',
      });
    } else if (bias.oldGrade === 'F' && biasRank <= 24) {
      out.push({
        handle: tr('@underdog_forever', '@class_f_stans', '@F반_기적서사', '@Fクラス応援'),
        badge: tr('Kisah Kelas F', 'Class F Miracle', 'F클래스 기적', 'Fクラスの奇跡'),
        text: tr(
          `Dari kelas F sampai tembus #${biasRank}, perjuangan ${bias.name} beneran bikin merinding & nangis 😭`,
          `From Class F all the way to #${biasRank}—${bias.name}'s redemption arc has everyone emotional 😭`,
          `F반에서 ${biasRank}위까지 올라온 ${bias.name} 성장 서사… 이거 보고 안 울면 사람 아님 😭`,
          `Fクラスから第${biasRank}位まで這い上がった ${bias.name} の成長物語、涙なしには見られない 😭`
        ),
        tone: 'warm',
      });
    }
  }

  if (dramaEvents.length > 0) {
    out.push({
      handle: tr('@forum_kpop_id', '@reddit_thread', '@네이트판_핫톡', '@SNSトレンド'),
      badge: tr('Hot Topic', 'Hot Topic', '핫토픽', 'ホット話題'),
      text: tr(
        `Episode ${episode} penuh plot twist (${dramaEvents[0].title}), untung hasil panggungnya kebayar tuntas!`,
        `Episode ${episode} chaos (${dramaEvents[0].title}) had timelines shaking—glad the stage slapped!`,
        `${episode}화 반전 드라마(${dramaEvents[0].title}) 때문에 심장 떨어질 뻔 ㅋㅋ 무대로 제대로 증명함!`,
        `第${episode}話の波乱(${dramaEvents[0].title})すごかったけど、本番のステージでしっかり実力を証明したね！`
      ),
      tone: 'shock',
    });
  }

  if (top1Name && (!bias || top1Name !== bias.name)) {
    out.push({
      handle: tr('@studio_livecam', '@fancam_archive', '@직캠_장인', '@現場レポ'),
      badge: tr('Fancam Viral', 'Viral Fancam', '직캠 화제', 'バズチッケム'),
      text: tr(
        `Fancam ${top1Name} sebagai #1 sementara sudah tembus ratusan ribu tayangan semalam!`,
        `Provisional #1 ${top1Name}'s fancam already hit massive numbers overnight!`,
        `잠정 1위 ${top1Name} 직캠 조회수 하룻밤 새 폭발 중, 실력 체감되네`,
        `暫定1位 ${top1Name} のチッケム再生数が一夜で爆伸びしてる！`
      ),
      tone: 'hype',
    });
  }

  if (out.length < 4) {
    out.push({
      handle: tr('@xi_officialfan', '@global_producers', '@국프_라운지', '@ファンラウンジ'),
      badge: tr('Live Chat', 'Live Chat', '실시간 반응', 'ライブ反応'),
      text: tr(
        'Kualitas peserta K·J·G musim ini gila banget, setiap evaluasi serasa nonton konser debut!',
        'K·J·G talent depth this season is stacked—every mission feels like an award show finale!',
        '이번 시즌 K·J·G 참가자들 수준 역대급이라 매 라운드가 연말 시상식 무대 같음!',
        '今シーズンのK・J・G練習生レベル高すぎて、毎回デビューコンサート見てるみたい！'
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
      handle: tr('@penonton_live', '@live_audience', '@현장_관객', '@会場ファン'),
      text: tr(
        `Ayo ${biasName}, kunci ketukannya lagi! Jangan goyah di atas panggung!`,
        `C'mon ${biasName}, lock right back into the beat! Don't lose momentum!`,
        `${biasName}, 다시 박자 잡고 집중해! 무대 끝까지 흔들리지 마!`,
        `${biasName}、もう一回リズムに集中して！最後まで諦めないで！`
      ),
    };
  }
  if (combo >= 25) {
    return {
      handle: tr('@trending_stage', '@stage_slayer', '@실트_1위각', '@神パフォ速報'),
      text: tr(
        `${combo}x Combo!! Penonton studio histeris—${biasName} menggila! 🔥`,
        `${combo}x Combo!! Arena is shaking—${biasName} ATE the stage! 🔥`,
        `${combo}x 콤보!! 현장 관객 기립 박수 중, ${biasName} 오늘 무대 찢었다! 🔥`,
        `${combo}x コンボ！！会場総立ちで熱狂中、${biasName} 圧巻のステージ！🔥`
      ),
    };
  }
  if (combo >= 12) {
    return {
      handle: tr('@fancam_hd', '@fancam_4k', '@고화질_직캠', '@4Kチッケム'),
      text: tr(
        `Ketukannya bersih banget (${acc}%), ekspresi panggung ${biasName} lagi on point!`,
        `Clean sync (${acc}%), ${biasName}'s stage charisma is locked in!`,
        `칼박자 실화냐(${acc}%)! ${biasName} 표정 연기까지 완벽 그 자체!`,
        `シンクロ率抜群 (${acc}%)！${biasName} の表情管理まで完璧すぎる！`
      ),
    };
  }
  if (combo >= 5) {
    return {
      handle: tr('@lightstick_ungu', '@arena_lightstick', '@응원봉_물결', '@ペンライト海'),
      text: tr(
        `Sorakan makin kencang! Irama ${biasName} mulai menguasai panggung ✨`,
        `Fanchants getting louder! ${biasName} is owning the spotlight ✨`,
        `현장 떼창 터졌다! ${biasName} 무대 장악력 미쳤네 ✨`,
        `歓声がどんどん大きくなる！${biasName} がステージを完全に支配してる ✨`
      ),
    };
  }
  return {
    handle: tr('@host_live', '@kenny_tv_live', '@KENNY_TV_생중계', '@KENNY_TV中継'),
    text: tr(
      `Sorot lampu menyala — ikuti irama lagu bersama ${biasName}!`,
      `Spotlights up — hit every beat alongside ${biasName}!`,
      `스포트라이트 ON — ${biasName}과 함께 완벽한 리듬을 완성하세요!`,
      `スポットライト点灯 — ${biasName} と一緒に最高のリズムを刻もう！`
    ),
  };
}
