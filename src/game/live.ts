import { Trainee } from '../types/game';
import { getLang, Lang, tr } from '../i18n';

const HANDLES_BY_LANG: Record<Lang, string[]> = {
  id: [
    '@nasi_goreng_stan',
    '@bias_wrecker_id',
    '@lightstick_id',
    '@fancam_hunter',
    '@produser_gercep',
    '@vote_squad',
    '@menfess_kpop',
    '@center_hunter',
    '@knetz_garis_keras',
    '@jpop_nusantara',
    '@glow_up_daily',
    '@tim_all_in',
  ],
  en: [
    '@stan_central',
    '@allkpop_tea',
    '@reddit_kpop',
    '@onepick_nation',
    '@fancam_archive',
    '@voting_team_hq',
    '@debutation_pls',
    '@center_agenda',
    '@global_netz',
    '@main_vocal_stan',
    '@aura_check_xi',
    '@kpop_chartwatch',
  ],
  ko: [
    '@더쿠_핫플',
    '@판녀_실시간',
    '@네티즌_총공',
    '@원픽_직캠러',
    '@국프_본방사수',
    '@올인_투표단',
    '@인스티즈_덕후',
    '@센터_소취',
    '@입덕_모먼트',
    '@엔딩요정_앓이',
    '@메보_인정',
    '@실트_알리미',
  ],
  ja: [
    '@推ししか勝たん',
    '@日プ_視聴者',
    '@チッケム職人',
    '@国民プロデューサー',
    '@投票全力隊',
    '@センター祈願',
    '@リアタイ実況班',
    '@沼落ち確定',
    '@ビジュ爆発bot',
    '@デビュー圏内守り隊',
  ],
};

const CHAT: ((n: string) => string)[] = [
  (n) => tr(
    `${n} AAAAA pecah parah 😭😭`,
    `${n} ATE AND LEFT NO CRUMBS 😭😭`,
    `${n} 무대 진짜 찢었다 레전드 😭😭`,
    `${n} パフォ神すぎて無理 😭😭`
  ),
  (n) => tr(
    `kawal vote ${n} jangan sampai kendor!!`,
    `lock in votes for ${n}, DO NOT slack now!!`,
    `${n} 원픽 총공 멈추지 말고 끝까지 가자!!`,
    `${n} への投票、最後まで絶対緩めないで！！`
  ),
  (n) => tr(
    `${n} auranya beda banget malam ini`,
    `${n}'s stage presence is unreal tonight`,
    `${n} 오늘 밤 아우라 진짜 미쳤다 입덕각`,
    `${n} 今夜のオーラが完全に別格…！`
  ),
  (n) => tr(
    `siapa yang masih belum vote ${n}?!`,
    `if you haven't dropped your 1-pick for ${n}, do it NOW?!`,
    `아직도 ${n} 투표 안 한 국프 누구야 당장 해!!`,
    `まだ ${n} に投票してない人いないよね？！`
  ),
  (n) => tr(
    `${n} tolong jangan gugur, harus debut 🙏`,
    `${n} debutation MUST happen, please survive 🙏`,
    `${n} 제발 데뷔조 지켜줘 내 원픽 🙏`,
    `${n} 絶対脱落しないで、デビューしよう 🙏`
  ),
  (n) => tr(
    `ini mah ${n} fix aura Center sejati`,
    `${n} IS the National Center agenda, period`,
    `이건 완전 ${n} 국프 센터 각이다 소름`,
    `これは間違いなく ${n} がセンターの器`
  ),
  (n) => tr(
    `merinding nonton ekspresi ${n}`,
    `got full-body chills watching ${n}'s ending fairy`,
    `${n} 엔딩요정 보고 기절할 뻔 실물 미쳤네`,
    `${n} のエンディング妖精で鳥肌立った…`
  ),
  (n) => tr(
    `${n} naik terus, kuda hitam musim ini!`,
    `${n} is surging up the ranks—ultimate dark horse!`,
    `${n} 떡상 중! 이번 시즌 진정한 다크호스다`,
    `${n} 急上昇中！今シーズンの真のダークホース！`
  ),
  (n) => tr(
    `all-in tiket vote ke ${n} malam ini`,
    `dumping EVERY vote ticket into ${n} tonight!`,
    `오늘 보유 티켓 전부 ${n}한테 몰빵한다!`,
    `今夜の投票チケット全部 ${n} に突っ込む！`
  ),
  (n) => tr(
    `fancam ${n} udah ku-loop 20x lebih`,
    `already looped ${n}'s 4K fancam 20 times today`,
    `${n} 4K 직캠만 벌써 20번째 무한 재생 중`,
    `${n} のチッケム今日だけで20回以上ループしてる`
  ),
  (n) => tr(
    `${n} nangis, satu timeline ikut mewek`,
    `${n} teared up and now the whole TL is sobbing`,
    `${n} 우니까 탐라 국프들 다 같이 오열 중`,
    `${n} が泣いたらタイムライン全員泣いてる`
  ),
  (n) => tr(
    `PROTES! ${n} layak rank lebih tinggi lagi`,
    `ROBBED!! ${n} deserves way higher than this!`,
    `말도 안 돼! ${n} 분량만 더 있었어도 TOP 5인데!`,
    `ありえない！${n} はもっと上位にふさわしい！`
  ),
];

const MOOD = ['🔥', '😭', '👏', '💜', '✨', '😱', '🎉'];

export interface ChatLine { id: number; handle: string; text: string }

let seq = 0;
const pick = <T,>(a: T[], rng: () => number) => a[Math.floor(rng() * a.length)];

export function chatLine(names: string[], rng: () => number = Math.random): ChatLine {
  const lang = getLang();
  const handles = HANDLES_BY_LANG[lang] ?? HANDLES_BY_LANG.en;
  const name = names.length ? pick(names, rng) : tr('dia', 'them', '그녀', '彼女');
  return {
    id: ++seq,
    handle: pick(handles, rng),
    text: `${pick(CHAT, rng)(name)} ${pick(MOOD, rng)}`,
  };
}

/** Berita berjalan berdasarkan peserta yang sedang hangat. */
export function tickerItems(trainees: Trainee[], biasId: string | null, rng: () => number = Math.random): string[] {
  const alive = trainees.filter((t) => !t.eliminated);
  const names = () => (alive.length ? pick(alive, rng).name : 'Center');
  const bias = alive.find((t) => t.id === biasId);
  const items = [
    tr(
      `BREAKING · Fancam ${names()} trending #1 di komunitas & X`,
      `BREAKING · ${names()}'s stage fancam hits #1 on X & Reddit`,
      `[속보] ${names()} 직캠 더쿠·X 실시간 트렌드 1위 점령`,
      `【速報】${names()} のステージチッケムが日韓トレンド1位を席巻`
    ),
    tr(
      `Studio memanas: fans ${names()} bawa ratusan lightstick ke Kenny TV`,
      `Arena packed: ${names()}'s global union brings 300+ lightsticks to Kenny TV`,
      `현장 열기 후끈: ${names()} 팬덤 응원봉 300개 들고 KENNY TV 집결`,
      `会場ヒートアップ：${names()} のファンがKENNY TVへ300本以上のペンライトを持参`
    ),
    tr(
      `Tagar #PickTheXI & #SaveMyOnePick tembus 2 juta cuitan`,
      `#PickTheXI & #OnePickGlobal shatter 2 million live posts`,
      `해시태그 #원픽을지켜라 #PickTheXI 실시간 트윗 200만 돌파`,
      `#PickTheXI と #推しを守って がリアルタイム200万投稿突破`
    ),
    tr(
      `Mentor: "Malam ini papan peringkat bisa terjungkir total. Jangan berkedip."`,
      `Mentor: "Tonight's rankings could flip upside down. Don't blink."`,
      `멘토: "오늘 밤 순위표가 완전히 뒤집힐 수 있습니다. 끝까지 지켜보세요."`,
      `メンター：「今夜、順位表が大逆転するかもしれない。一瞬も目を離すな。」`
    ),
    tr(
      `Voting global real-time dibuka tanpa henti hingga detik penutupan`,
      `Global real-time voting remains open nonstop until final bell`,
      `글로벌 실시간 투표, 파이널 마감 직전까지 쉼 없이 진행 중`,
      `グローバルリアルタイム投票、締切直前までノンストップで受付中`
    ),
    tr(
      `${names()} dikabarkan berlatih koreografi hingga subuh di studio Kenny TV`,
      `${names()} spotted drilling vocals & choreo until 4 AM at Kenny TV`,
      `${names()}, 완성도 위해 KENNY TV 연습실서 3일 밤샘 연습 포착`,
      `${names()}、完璧なステージのためKENNY TV練習室で連日深夜まで猛特訓`
    ),
  ];
  if (bias) {
    items.unshift(
      tr(
        `Sorotan · Fandom ${bias.name} kuasai kolom komentar siaran langsung`,
        `Spotlight · ${bias.name}'s 1-pick army floods global broadcast chat`,
        `스포트라이트 · ${bias.name} 코어 팬덤, 생방송 실시간 채팅 도배`,
        `注目 · ${bias.name} のファンダムが番組チャット欄を席巻中`
      )
    );
  }
  return items;
}
