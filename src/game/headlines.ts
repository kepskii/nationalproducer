import { PortalHeadline, PortalHeadlineTag, Trainee } from '../types/game';
import { tr } from '../i18n';

export function buildHeadlineForTag(
  tag: PortalHeadlineTag,
  bias: Trainee,
  episode: number
): PortalHeadline {
  const id = `hl-${episode}-${tag}-${Date.now()}`;
  if (tag === 'EVIL_EDIT') {
    return {
      id,
      tag,
      episode,
      outlet: tr('TheQoo · Dispatch Live', 'Allkpop · TheQoo Hot', '더쿠 HOT · 스포츠조선', 'トレンド速報 · 芸能NEWS'),
      headline: tr(
        `⚡ KONTROVERSI: Cuplikan Tegang ${bias.name} di Ruang Latihan Memicu Debat Panas!`,
        `⚡ CONTROVERSY: Intense Rehearsal Clip of ${bias.name} Sparks Viral Debate!`,
        `⚡ 논란: 연습실 ${bias.name} 냉랭한 표정 클립, 악마의 편집 의혹으로 커뮤니티 발칵`,
        `⚡ 物議：${bias.name} の練習室クリップが話題に…「悪魔の編集では？」と議論白熱！`
      ),
      subtext: tr(
        'Penggemar ramai-ramai membandingkan siaran utama dengan fancam penuh di Kenny TV untuk membela sang bias.',
        'Global producers clash in comments as fans share full behind-the-scenes clips to defend their 1-Pick.',
        '방송 직후 팬들은 풀캠을 공유하며 제작진의 악의적 편집을 정면 반박하고 있습니다.',
        '放送直後、ファンたちがフル動画を拡散し本人の優しさを証明しようと動いています。'
      ),
    };
  }
  if (tag === 'PD_PICK') {
    return {
      id,
      tag,
      episode,
      outlet: tr('Naver Ent · Pann', 'Koreaboo · Reddit', '네이트판 · 네이버 엔터', 'エンタメ速報 · SNS'),
      headline: tr(
        `👑 EKSKLUSIF: Kamera Kenny TV Tak Lepas dari ${bias.name} — Resmi Jadi "PD-Pick" Musim Ini?`,
        `👑 BUZZ: Kenny TV Cameras Lock Onto ${bias.name} — The Season's Undeniable "PD-Pick"?`,
        `👑 화제: 이번 화 주인공은 ${bias.name}? 압도적 분량으로 '피디픽' 논란과 감탄 동시 유발`,
        `👑 独占話題：カメラが追う ${bias.name}、圧倒的な存在感で今シーズンの「運営推し」筆頭に？`
      ),
      subtext: tr(
        'Netizen mengakui sorotan kamera sangat intens, namun performa panggung membuktikan daya tarik bintangnya.',
        'Viewers debate screen time distribution while admitting their stage command steals every frame.',
        '분량 집중에 대한 갑론을박 속에서도 무대 위 실력만큼은 반박할 수 없다는 반응이 쏟아집니다.',
        '放送分量の偏りが議論される一方、本番の圧巻のステージ実力に称賛の声が相次いでいます。'
      ),
    };
  }
  if (tag === 'ANGEL_EDIT') {
    return {
      id,
      tag,
      episode,
      outlet: tr('Instiz · KBS Star', 'Soompi · Global Hub', '인스티즈 · 텐아시아', 'アイドル通信 · トレンド'),
      headline: tr(
        `👼 HATI EMAS: Momen ${bias.name} Menuntun Tim Hingga Dini Hari Bikin Penonton Terharu!`,
        `👼 ANGEL EDIT: ${bias.name} Coaching Teammates Until 3 AM Melts Viewers' Hearts!`,
        `👼 훈훈: 새벽까지 팀원 다독인 ${bias.name}, "실력에 인성까지 다 갖췄다" 호평 일색`,
        `👼 神編集：深夜まで仲間を支え続けた ${bias.name} の姿に国内外の視聴者が感動の涙！`
      ),
      subtext: tr(
        'Tagar dukungan langsung melonjak naik ke posisi #1 tren komunitas musik Asia.',
        'Heartwarming leadership clips boost 1-Pick loyalty and surge across global fandom circles.',
        '방송 이후 진정성 있는 리더십이 재조명되며 1픽 지지층이 폭발적으로 늘어나고 있습니다.',
        '温かいリーダーシップがSNSで拡散され、1pick応援の輪が一気に広がっています。'
      ),
    };
  }
  return {
    id,
    tag: 'VIRAL_FANCAM',
    episode,
    outlet: tr('X Trending #1 · Kenny TV', 'Billboard FanBuzz · X', 'X 실시간 트렌드 · 더쿠', 'YouTube急上昇 · X'),
    headline: tr(
      `🔥 VIRAL 1M+: Fancam & Momen Panggung ${bias.name} di Episode ${episode} Guncang Lini Masa Global!`,
      `🔥 VIRAL SENSATION: ${bias.name}'s Episode ${episode} Stage Clip Shatters Views Worldwide!`,
      `🔥 메가 바이럴: ${bias.name} ${episode}화 무대 직캠 하루 만에 조회수 폭발… 글로벌 팬덤 대거 유입!`,
      `🔥 世界バズり中：${bias.name} 第${episode}話のステージ映像が国内外で急上昇チャート席巻！`
    ),
    subtext: tr(
      'Penonton awam ikut penasaran dan menyebut aura Center-nya siap debut besok pagi!',
      'Even casual listeners are asking who took the stage by storm—1-Pick momentum is peaking!',
      '타팬덤까지 입덕을 선언하며 차기 데뷔조 유력 센터 후보로 급부상했습니다.',
      '番組ファン以外にも広がり、次期デビュー組の中心候補として一気に注目を集めています。'
    ),
  };
}
