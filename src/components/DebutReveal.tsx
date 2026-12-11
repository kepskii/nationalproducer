import React, { useEffect, useMemo, useState } from 'react';
import { Crown } from 'lucide-react';
import { buildSpeech } from '../game/drama';
import { Trainee } from '../types/game';
import { GrandStage } from './GrandStage';
import { Host, useTypewriter } from './Host';
import { playMusic, stopMusic } from '../utils/bgm';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n';
import { localizeCountry, localizePos } from '../i18n/gameData';

interface DebutRevealProps {
  trainees: Trainee[]; // urut peringkat final
  biasId: string | null;
  debutName: string;
  onDone: () => void;
}

const PINK = '#6b2a8a';
const CSS = `
.dr{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#1b072c;color:#fff;overflow-y:auto}
.dr-pyr{background:linear-gradient(180deg,#2e0b48,#4a1568);padding:10px 8px 12px;border-bottom:2px solid #f472b655;display:flex;flex-direction:column;align-items:center;gap:6px}
.dr-row{display:flex;justify-content:center;gap:6px;width:100%;max-width:740px}
.dr-slot{display:flex;flex-direction:column;align-items:center;background:#ffffff14;border:1.5px solid #ffffff30;border-radius:10px;padding:4px 5px;min-width:0;transition:all .3s}
.dr-slot.open{background:#fff;color:#24103A;border-color:#f472b6;box-shadow:0 4px 12px #0004}
.dr-slot.active{border-color:#ffd54a;box-shadow:0 0 0 2px #ffd54a}
.dr-slot img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:top;border:1.5px solid #e9d5ff}
.dr-slot.peak img{width:46px;height:46px;border-color:#ffd54a}
.dr-slot b{font-size:10px;line-height:1.1;margin-top:2px}
.dr-slot span{font-size:9px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:68px}
.dr-main{flex:1;display:flex;flex-direction:column;background:#f8effc;color:#281031}
.dr-photo{flex:1;min-height:220px;position:relative}
.dr-photo img{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(66%,280px);aspect-ratio:1;object-fit:cover;border:4px solid #fff;border-bottom:0;border-radius:999px 999px 0 0;box-shadow:0 0 30px #fff8}
.dr-speech{background:#fff;border-top:3px solid ${PINK};padding:10px 14px;font-size:13px;line-height:1.5;font-weight:600}
.dr-foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px 14px;border-top:2px solid #e6c8f1;background:#fff}
.dr-name{font-size:22px;font-weight:900;color:#6b2882}
.dr-cands{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;text-align:center}
.dr-cands-title{font-size:20px;font-weight:900;letter-spacing:.14em;color:#ffd54a;text-shadow:0 2px 10px #000a}
.dr-cands-sub{font-size:12px;font-weight:700;color:#f3e3ff;text-shadow:0 1px 6px #000a}
.dr-cands-row{display:flex;flex-wrap:nowrap;justify-content:center;gap:5px;width:100%;max-width:420px}
.dr-cand{width:calc((100% - 20px) / 5);min-width:0;background:#1b072ccc;border:2px solid #ffffff44;border-radius:12px;padding:5px;color:#fff;transition:transform .25s,box-shadow .25s,border-color .25s,opacity .25s;opacity:.7}
.dr-cand img{position:static!important;transform:none!important;width:100%!important;aspect-ratio:1;border:0!important;border-radius:8px!important;box-shadow:none!important;object-fit:cover;object-position:top}
.dr-cand span{display:block;font-size:10px;font-weight:800;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-cand.bias{border-color:#ffd54a88}
.dr-cand.hot{opacity:1;transform:scale(1.14);border-color:#ffd54a;box-shadow:0 0 18px #ffd54a}
.dr-comeback{background:linear-gradient(90deg,#fff1c2,#ffe0f0);border-top:3px solid #ffd54a;color:#7a1f4d;padding:8px 14px;font-size:12px;font-weight:800;line-height:1.4}
.dr-btn{background:${PINK};color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:800;cursor:pointer}
.dr-mc-box{margin:10px 12px;background:radial-gradient(ellipse at 50% 0%,#35114e 0%,#160526 85%);border:1.5px solid rgba(255,213,74,0.45);border-radius:16px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,0.6),inset 0 1px 0 rgba(255,255,255,0.2);display:flex;flex-direction:column;gap:8px;animation:dr-in .35s ease-out both}
@keyframes dr-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.dr-mc-head{display:flex;align-items:center;gap:10px}
.dr-mc-live{display:inline-flex;align-items:center;gap:5px;background:#e11d48;color:#fff;font-size:9.5px;font-weight:900;letter-spacing:.1em;padding:2.5px 7px;border-radius:999px;box-shadow:0 0 10px rgba(225,29,72,0.6)}
.dr-mc-dot{width:5px;height:5px;border-radius:50%;background:#fff;animation:dr-pulse .9s infinite alternate}
@keyframes dr-pulse{from{opacity:.3}to{opacity:1}}
.dr-mc-title{font-size:12.5px;font-weight:900;color:#ffd54a;letter-spacing:.04em;line-height:1.2}
.dr-mc-text{font-size:13.5px;line-height:1.6;color:#fdf4ff;font-weight:500;margin:0;min-height:56px;text-shadow:0 1px 4px rgba(0,0,0,0.7)}
.dr-mc-clues{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px}
.dr-mc-clue{background:rgba(255,213,74,0.12);border:1px solid rgba(255,213,74,0.32);color:#ffd54a;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px}
`;

/** Pengumuman Top 11 berbentuk Piramida 1-4-6: #10 -> #1, lalu kursi terakhir #11 dengan 5 kandidat. */
export const DebutReveal: React.FC<DebutRevealProps> = ({ trainees, biasId, debutName, onDone }) => {
  const { lang, tr, numLocale } = useLanguage();
  const total = Math.min(11, trainees.length);
  // Urutan pengumuman: #10 -> #1, lalu kursi terakhir #11 (diawali 5 kandidat).
  const order = useMemo(() => {
    const top = Array.from({ length: Math.max(0, total - 1) }, (_, i) => total - 1 - i);
    return total >= 11 ? [...top, 11] : top.concat(total ? [total] : []).sort((a, b) => b - a);
  }, [total]);
  const [step, setStep] = useState(0);
  const rank = order[step] ?? 1;
  const lastSeat = total >= 11 && rank === 11;
  const candidates = useMemo(() => {
    const pool = trainees.slice(10, 15);
    const arr = [...pool];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [trainees]);
  const [hot, setHot] = useState(-1);
  const [open, setOpen] = useState(false);
  const [suspense, setSuspense] = useState(false);
  const [season] = useState(() => Math.floor(Math.random() * 154));
  const t = trainees[rank - 1];
  // Grafik peringkat per episode penilaian: Ep3, Ep4, Ep5, dan Ep7 (malam debut).
  const EPS = [3, 4, 5, 7];
  const slots: (number | undefined)[] = EPS.map((_, i) => t.history?.[i]);
  const defined = slots.filter((v): v is number => typeof v === 'number');
  const maxR = Math.max(1, ...defined.map((h) => h - 1));
  const x = (i: number) => 24 + i * (252 / (EPS.length - 1));
  const y = (r: number) => 20 + ((r - 1) / maxR) * 28;
  const pts = slots.map((r, i) => (typeof r === 'number' ? { i, r } : null)).filter((p): p is { i: number; r: number } => !!p);
  const comebackFrom = t.revived && t.eliminatedFromEp ? t.eliminatedFromEp : null;

  const mcNarration = useMemo(() => {
    const nextBelow = trainees[rank];
    const gapBelow = nextBelow ? Math.max(0, t.points - nextBelow.points) : 0;
    const gapFormatted = gapBelow.toLocaleString(numLocale);
    const gapRatio = gapBelow / Math.max(1, t.points);

    const hist = t.history ?? [];
    const prevKnown = hist.length >= 2 ? hist[hist.length - 2] : t.prevRank;
    const rankSurge = typeof prevKnown === 'number' ? prevKnown - rank : 0;
    const rankDrop = typeof prevKnown === 'number' ? rank - prevKnown : 0;
    const wasClassF = t.oldGrade === 'F' || t.grade === 'F';
    const isBiasReveal = t.id === biasId;

    if (suspense) {
      return {
        title: tr(
          '🎙️ MC KENNY · MENGHITUNG SUARA FINAL...',
          '🎙️ MC KENNY · COUNTING FINAL VOTES...',
          '🎙️ MC 케니 · 최종 투표 집계 중...',
          '🎙️ MCケニー · 最終投票集計中...'
        ),
        clues: [
          tr('Penghitungan Suara Live', 'Live Vote Tally', '실시간 집계', '生放送集計'),
          debutName,
        ],
        text: tr(
          `Dan trainee yang berhasil mengamankan peringkat #${rank} dan resmi debut bersama ${debutName} adalah...`,
          `And the trainee claiming Rank #${rank} to officially debut with ${debutName} is...`,
          `그리고 #${rank}위로 ${debutName}에 정식 데뷔할 주인공은 바로...`,
          `そして第${rank}位で${debutName}として正式デビューを果たす主人公は…`
        ),
      };
    }

    if (rank === 1) {
      const top2Gap = nextBelow ? Math.max(0, t.points - nextBelow.points) : 0;
      const top2GapFmt = top2Gap.toLocaleString(numLocale);
      const top2Ratio = top2Gap / Math.max(1, t.points);
      const isClose = top2Gap <= 5000 || top2Ratio < 0.03;
      const isModerate = !isClose && (top2Gap <= 22000 || top2Ratio < 0.14);

      const gapSentence = isClose
        ? tr(
            `Selisih suara antara peringkat #1 dan #2 benar-benar setipis benang — hanya terpaut ${top2GapFmt} poin sampai detik terakhir voting ditutup!`,
            `The vote margin between #1 and #2 is genuinely razor-thin — separated by merely ${top2GapFmt} points right up to the final second!`,
            `1위와 2위의 표차는 그야말로 종이 한 장 차이, 단 ${top2GapFmt}점 차이의 초박빙 접전이었습니다!`,
            `1位と2位の票差は文字通り紙一重 — 投票締切直前までわずか${top2GapFmt}票差の大接戦でした！`
          )
        : isModerate
          ? tr(
              `Persaingan tahta #1 sempat memanas, namun ia berhasil menjaga keunggulan solid sebesar ${top2GapFmt} poin di atas runner-up!`,
              `The battle for #1 burned fiercely, yet this trainee held a decisive ${top2GapFmt}-point lead over the runner-up!`,
              `치열한 1위 쟁탈전 속에서 2위를 ${top2GapFmt}점 차로 따돌리며 확실한 우위를 지켜냈습니다!`,
              `激しい1位争いの中、2位に${top2GapFmt}票差をつけて確かなリードを守り切りました！`
            )
          : tr(
              `Dominasi mutlak yang menggetarkan panggung Kenny TV! Ia melesat jauh tak terkejar dengan selisih telak ${top2GapFmt} poin di atas peringkat kedua!`,
              `An undisputed landslide shaking the Kenny TV arena! They surged far ahead with a commanding ${top2GapFmt}-point margin over second place!`,
              `KENNY TV 아레나를 뒤흔든 압도적인 독주! 2위와 무려 ${top2GapFmt}점이라는 엄청난 격차를 벌리며 정상을 장악했습니다!`,
              `KENNY TVアリーナを揺るがす圧倒的独走！2位に${top2GapFmt}票という大差をつけて頂点を制しました！`
            );

      const dramaTag = t.revived
        ? tr(
            'Dari kursi eliminasi hingga menaklukkan puncak piramida—sebuah kisah kebangkitan paling gila sepanjang musim!',
            'From the brink of elimination to conquering the pyramid peak—the wildest comeback story of the season!',
            '탈락의 문턱에서 피라미드 정점까지 정복한 시즌 최고의 기적 같은 대서사시!',
            '脱落の淵からピラミッドの頂点まで駆け上がった、今シーズン最も劇的な逆転劇！'
          )
        : wasClassF
          ? tr(
              'Berawal dari Kelas F yang sempat diragukan mentor, kini ia berdiri paling atas membungkam semua keraguan!',
              'Starting in Class F doubted by the mentors, now standing at the very top silencing every critic!',
              '멘토들의 의심 속에 F클래스로 시작했지만, 이제는 모든 의문을 잠재우고 가장 높은 곳에 섭니다!',
              'メンターに疑問視されたFクラスから始まり、今やすべての批判を黙らせ頂点に立ちます！'
            )
          : tr(
              'Sepanjang 7 episode penuh air mata dan sorotan tajam kamera, pesonanya selalu menjadi pusat gravitasi panggung!',
              'Across 7 grueling episodes of tears and unforgiving spotlights, their aura remained the stage’s center of gravity!',
              '눈물과 치열한 경쟁으로 가득했던 7화 내내, 무대의 중심을 지켜낸 절대적 에이스입니다!',
              '涙とスポットライトに満ちた全7話を通して、常にステージの中心を輝かせ続けた絶対的エースです！'
            );

      return {
        title: tr(
          '👑 MC KENNY · PENENTUAN THE NATIONAL CENTER (#1)',
          '👑 MC KENNY · THE NATIONAL CENTER RACE (#1)',
          '👑 MC 케니 · 영광의 1위 센터 발표',
          '👑 MCケニー · 栄光の第1位センター発表'
        ),
        clues: [
          isClose
            ? tr(`Selisih Tipis: ${top2GapFmt}`, `Razor Gap: ${top2GapFmt}`, `초박빙 ${top2GapFmt}점차`, `僅差 ${top2GapFmt}票差`)
            : tr(`Unggul ${top2GapFmt} Poin`, `Lead: +${top2GapFmt} Pts`, `격차 +${top2GapFmt}점`, `リード +${top2GapFmt}票`),
          `${t.cat}-Group`,
          localizePos(t.pos, lang),
          wasClassF
            ? tr('Keajaiban Kelas F', 'Class F Miracle', 'F클래스의 기적', 'Fクラスの奇跡')
            : tr('Wajah Utama Debut', 'Face of Debut', '데뷔 그룹의 얼굴', 'デビューの顔'),
        ],
        text: tr(
          `National Producer di seluruh dunia... saat yang kita nantikan akhirnya tiba! Inilah tahta nomor 1 di puncak piramida debut ${debutName}! ${gapSentence} ${dramaTag} Siapakah THE NATIONAL CENTER?!`,
          `National Producers worldwide... the crowning moment has arrived! Seat #1 at the pinnacle of ${debutName}! ${gapSentence} ${dramaTag} Who is THE NATIONAL CENTER?!`,
          `전 세계 국민 프로듀서 여러분... 드디어 ${debutName} 피라미드의 가장 높은 자리, 영광의 1위 발표입니다! ${gapSentence} ${dramaTag} 최고의 센터는 누구일까요?!`,
          `世界中の国民プロデューサーの皆様…ついに${debutName}ピラミッドの頂点、栄光の第1位発表です！${gapSentence} ${dramaTag} 国民的センターは誰なのか？！`
        ),
      };
    }

    if (rank <= 3) {
      const rank23Drama = t.revived
        ? tr(
            `Setelah sempat tereliminasi di Episode ${t.eliminatedFromEp ?? 5}, kebangkitannya lewat Special Comeback mengantarnya langsung menembus barisan elite Top 3!`,
            `After facing elimination in Episode ${t.eliminatedFromEp ?? 5}, their Special Comeback surge launched them straight into the elite Top 3!`,
            `지난 ${t.eliminatedFromEp ?? 5}화 탈락의 아픔을 딛고 스페셜 컴백으로 부활해 단숨에 최상위 Top 3까지 치고 올라왔습니다!`,
            `第${t.eliminatedFromEp ?? 5}話で一度は脱落しながらも、スペシャルカムバックで見事復活し一気にTop 3へ駆け上がりました！`
          )
        : rankSurge >= 4
          ? tr(
              `Kejutan besar malam ini! Melesat naik ${rankSurge} peringkat dari evaluasi sebelumnya setelah penampilan klimaksnya viral di forum komunitas!`,
              `Massive upset tonight! Surging up ${rankSurge} spots since the last evaluation after a viral performance clip broke the forums!`,
              `오늘 밤 최대 이변! 지난 평가 이후 커뮤니티를 뒤흔든 레전드 무대에 힘입어 무려 ${rankSurge}계단 수직 상승했습니다!`,
              `今夜最大のサプライズ！前回の評価からコミュニティを震撼させた神パフォーマンスで一気に${rankSurge}ランク急上昇しました！`
            )
          : gapBelow > 18000
            ? tr(
                `Unggul telak ${gapFormatted} poin di atas peringkat #${rank + 1}, trainee ${t.cat}-Group ini membuktikan aura bintangnya tak tergoyahkan oleh rumor apa pun.`,
                `Commanding a ${gapFormatted}-point lead over #${rank + 1}, this ${t.cat}-Group star proved their spotlight is untouchable by any rumor.`,
                `#${rank + 1}위와 ${gapFormatted}점이라는 큰 격차를 벌리며, 온갖 루머 속에서도 흔들리지 않는 에이스의 저력을 입증했습니다.`,
                `第${rank + 1}位に${gapFormatted}票の大差をつけ、あらゆる噂を跳ね除けて不動のスター性を証明しました。`
              )
            : tr(
                `Bersaing ketat hingga terpaut hanya ${gapFormatted} poin dari kursi di bawahnya, dukungan fanatik National Producer mengamankannya di barisan depan!`,
                `Locked in a fierce race separated by just ${gapFormatted} points from the rank below, passionate fans locked them into the front row!`,
                `바로 아래 순위와 단 ${gapFormatted}점 차이의 치열한 접전 끝에, 국민 프로듀서들의 뜨거운 응원으로 프론트 라인을 지켜냈습니다!`,
                `下位とはわずか${gapFormatted}票差という熾烈な争いの末、熱い応援を受けてフロントラインの座を勝ち取りました！`
              );

      return {
        title: tr(
          `✨ MC KENNY · PENGUMUMAN BARISAN DEPAN (#${rank})`,
          `✨ MC KENNY · FRONTLINE ANNOUNCEMENT (#${rank})`,
          `✨ MC 케니 · 프론트라인 데뷔석 (#${rank}위)`,
          `✨ MCケニー · フロントライン発表 (第${rank}位)`
        ),
        clues: [
          `${t.cat}-Group`,
          localizeCountry(t.country, lang),
          localizePos(t.pos, lang),
          rankSurge >= 4
            ? tr(`Melesat +${rankSurge} Peringkat`, `Surged +${rankSurge} Ranks`, `+${rankSurge}계단 급상승`, `+${rankSurge}位急上昇`)
            : tr('Kandidat Kuat Center', 'Strong Center Contender', '강력한 센터 후보', '強力なセンター候補'),
        ],
        text: tr(
          `Kita memasuki barisan elite piramida debut—peringkat #${rank}! ${rank23Drama}`,
          `Entering the elite front row of the debut pyramid—Rank #${rank}! ${rank23Drama}`,
          `피라미드 최상단 프론트 라인—영광의 #${rank}위입니다! ${rank23Drama}`,
          `ピラミッド最上位のフロントライン——第${rank}位の発表です！${rank23Drama}`
        ),
      };
    }

    if (rank <= 5) {
      const top5Drama = wasClassF
        ? tr(
            `Siapa sangka trainee yang dulu menangis di ruang latihan Kelas F karena koreografi dasar kini menembus 5 besar? Semua usaha subuhnya terbayar lunas malam ini!`,
            `Who would have guessed a trainee once crying over basic steps in Class F would break into the Top 5? Every 3 AM rehearsal paid off tonight!`,
            `F클래스에서 기본 안무로 눈물짓던 연습생이 Top 5에 진입할 줄 누가 알았을까요? 새벽까지 흘린 땀방울이 오늘 밤 기적을 만들었습니다!`,
            `かつてFクラスで基礎練習に涙していた練習生がTop 5入りを果たすとは誰が想像したでしょう！深夜までの努力が今夜報われました！`
          )
        : rankDrop >= 3
          ? tr(
              `Sempat diterpa badai kritik dan merosot ${rankDrop} peringkat di pekan lalu, ia membungkam keraguan netizen lewat penampilan live tanpa celah malam ini!`,
              `After enduring harsh criticism and dropping ${rankDrop} ranks last week, they silenced skeptics with a flawless live stage tonight!`,
              `지난주 악성 댓글과 함께 순위가 ${rankDrop}계단 하락하는 위기를 겪었지만, 오늘 밤 완벽한 라이브로 모든 우려를 씻어냈습니다!`,
              `先週の批判と${rankDrop}ランクダウンの危機を乗り越え、今夜完璧な生ステージで懐疑的な声をすべて払拭しました！`
            )
          : tr(
              `Meski sempat bersitegang di ruang latihan saat memperebutkan part klimaks, ia membuktikan profesionalisme dan mengunci kursi emas Top 5!`,
              `Even after tense rehearsal clashes over the climax part, they proved pure professionalism and locked down a golden Top 5 seat!`,
              `연습실에서 하이라이트 파트를 두고 팽팽한 긴장감이 감돌기도 했지만, 프로다운 실력으로 당당히 Top 5 골든 시트를 차지했습니다!`,
              `練習室でクライマックスパートを巡り緊張が走る場面もありましたが、プロ意識を見せて堂々とTop 5の栄光を掴みました！`
            );

      return {
        title: tr(
          `🌟 MC KENNY · PENGUMUMAN TOP 5 BESAR (#${rank})`,
          `🌟 MC KENNY · TOP 5 ANNOUNCEMENT (#${rank})`,
          `🌟 MC 케니 · Top 5 발표 (#${rank}위)`,
          `🌟 MCケニー · Top 5発表 (第${rank}位)`
        ),
        clues: [
          `${t.cat}-Group`,
          localizeCountry(t.country, lang),
          localizePos(t.pos, lang),
          wasClassF
            ? tr('Underdog Kelas F', 'Class F Underdog', 'F클래스 반란', 'Fクラスの下剋上')
            : tr('Konsistensi Panggung', 'Stage Consistency', '무대 안정성', '安定したステージ力'),
        ],
        text: tr(
          `Peringkat #${rank}! ${top5Drama} Selamat atas kursi Top 5 di ${debutName}!`,
          `Rank #${rank}! ${top5Drama} Welcome to the Top 5 of ${debutName}!`,
          `데뷔 확정 #${rank}위! ${top5Drama} ${debutName}의 Top 5 합류를 축하합니다!`,
          `デビュー確定、第${rank}位！${top5Drama} ${debutName}のTop 5入り、おめでとうございます！`
        ),
      };
    }

    if (rank <= 10) {
      const dramaScenario = t.revived
        ? tr(
            `Peringkat #${rank}! Inilah keajaiban sejati siaran Kenny TV! Sempat tersingkir di Episode ${t.eliminatedFromEp ?? 5} dan berkemas meninggalkan asrama, ia bangkit dari abu lewat Special Comeback dan merebut tiket debut!`,
            `Rank #${rank}! A true Kenny TV miracle! Previously eliminated in Episode ${t.eliminatedFromEp ?? 5} and packing their bags, they rose through Special Comeback to claim a debut spot!`,
            `데뷔 #${rank}위! KENNY TV 역사에 남을 기적입니다! ${t.eliminatedFromEp ?? 5}화에서 탈락해 짐을 쌌던 연습생이 스페셜 컴백으로 돌아와 끝내 데뷔의 꿈을 이뤘습니다!`,
            `デビュー第${rank}位！KENNY TV史上屈指の奇跡！第${t.eliminatedFromEp ?? 5}話で一度は脱落して荷物をまとめた練習生が、スペシャルカムバックを経てついにデビューを勝ち取りました！`
          )
        : wasClassF
          ? tr(
              `Kursi debut peringkat #${rank}! Berangkat dari Kelas F yang sering terpotong screen time-nya, ketulusan dan kerja kerasnya mencuri hati pemirsa hingga menyalip banyak unggulan!`,
              `Debut seat #${rank}! Rising from Class F with barely any early screen time, their grit and sincerity stole viewers’ hearts and overtook top favorites!`,
              `데뷔 확정 #${rank}위! 방송 분량조차 적었던 F클래스 출신이지만, 진심 어린 열정과 노력으로 수많은 우승 후보들을 제치고 당당히 데뷔조에 입성했습니다!`,
              `デビュー確定、第${rank}位！当初はFクラスで放送分量も少なかったものの、ひたむきな努力で視聴者の心を掴み、有力候補を追い抜いてデビューを掴みました！`
            )
          : rankSurge >= 5
            ? tr(
                `Kuda hitam paling mengejutkan di kursi #${rank}! Sebelumnya berada di luar zona aman, satu momen ending fairy dan dukungan fanbase global melambungkannya naik ${rankSurge} peringkat sekaligus!`,
                `The ultimate dark horse takes #${rank}! Previously outside the safe zone, one unforgettable ending fairy and global fan rally rocketed them up ${rankSurge} places!`,
                `가장 극적인 다크호스 #${rank}위! 탈락 위기권에서 단 한 번의 레전드 엔딩 요정과 글로벌 팬덤의 화력으로 무려 ${rankSurge}계단을 뛰어올랐습니다!`,
                `最大のダークホースが第${rank}位に！圏外ギリギリから伝説のエンディング妖精とグローバルファンの応援で一気に${rankSurge}ランク急上昇しました！`
              )
            : isBiasReveal
              ? tr(
                  `Peringkat #${rank}! Ruang tunggu mendadak gempar—sorotan kamera langsung mengarah ke sosok yang sejak audisi awal mencuri perhatian National Producer lewat pesona khasnya!`,
                  `Rank #${rank}! The green room erupts—cameras snap toward the trainee who captured the National Producer’s eye with undeniable charisma from day one!`,
                  `데뷔 #${rank}위! 대기실이 술렁입니다! 1화 오디션부터 독보적인 매력으로 국민 프로듀서의 시선을 사로잡았던 바로 그 연습생입니다!`,
                  `デビュー第${rank}位！控室がどよめきます！第1話のオーディションから唯一無二の魅力で国民プロデューサーの視線を奪い続けた練習生です！`
                )
              : (rank + season) % 2 === 0
                ? tr(
                    `Mengumumkan peringkat #${rank}! Di balik senyumnya di panggung, ia pernah nyaris menyerah saat latihan subuh dan mengalami cedera ringan. Namun malam ini, ${localizeCountry(t.country, lang)} boleh berbangga!`,
                    `Announcing Rank #${rank}! Behind that bright stage smile, they nearly broke down during 3 AM drills and battled a minor injury. Tonight, ${localizeCountry(t.country, lang)} stands proud!`,
                    `#${rank}위 발표입니다! 화려한 미소 뒤에는 새벽 연습실의 눈물과 작은 부상을 이겨낸 투혼이 있었습니다. 오늘 밤 ${localizeCountry(t.country, lang)}의 자랑이 탄생합니다!`,
                    `第${rank}位の発表です！華やかな笑顔の裏には、深夜練習の涙や小さな怪我を乗り越えた闘志がありました。今夜、${localizeCountry(t.country, lang)}の誇りが誕生します！`
                  )
                : tr(
                    `Kursi debut #${rank} resmi terkunci! Meski sempat terseret rumor komunitas dan tekanan evaluasi bertubi-tubi, trainee ${t.cat}-Group ini menjawab semuanya lewat kualitas vokal & panggung di siaran langsung Kenny TV!`,
                    `Debut seat #${rank} is locked! Despite battling forum rumors and relentless pressure, this ${t.cat}-Group talent answered every doubter live on Kenny TV!`,
                    `데뷔석 #${rank}위 확정! 커뮤니티 루머와 혹독한 평가 속에서도 오직 무대 실력으로 모든 의심을 꺾고 KENNY TV 생방송에서 꿈을 증명해냈습니다!`,
                    `デビュー席第${rank}位確定！ネットの噂や過酷な評価のプレッシャーをすべて跳ね除け、KENNY TVの生放送で圧巻のパフォーマンスを証明しました！`
                  );

      return {
        title: tr(
          `🎙️ MC KENNY · PENGUMUMAN KURSI DEBUT #${rank}`,
          `🎙️ MC KENNY · DEBUT SEAT #${rank}`,
          `🎙️ MC 케니 · 데뷔 확정 #${rank}위 발표`,
          `🎙️ MCケニー · デビュー席発表 (第${rank}位)`
        ),
        clues: [
          `${t.cat}-Group`,
          localizeCountry(t.country, lang),
          localizePos(t.pos, lang),
          t.revived
            ? tr('Pahlawan Comeback', 'Comeback Hero', '부활의 영웅', '復活のヒロイン')
            : wasClassF
              ? tr('Keajaiban Kelas F', 'Class F Miracle', 'F클래스 기적', 'Fクラスの奇跡')
              : rankSurge >= 5
                ? tr(`Lonjakan +${rankSurge} Peringkat`, `Jump +${rankSurge} Ranks`, `+${rankSurge}계단 급상승`, `+${rankSurge}位急上昇`)
                : tr('Bertahan di Badai Rumor', 'Storm Survivor', '루머 돌파', '逆境突破'),
        ],
        text: dramaScenario,
      };
    }

    const cand12 = trainees[11];
    const gap11 = cand12 ? Math.max(0, t.points - cand12.points) : 0;
    const gap11Fmt = gap11.toLocaleString(numLocale);
    const hasRevivedCand = candidates.some((c) => c.revived);
    const hasClassFCand = candidates.some((c) => c.oldGrade === 'F' || c.grade === 'F');
    const finalSeatExtra =
      gap11 <= 4000
        ? tr(
            `Selisih dengan peringkat #12 bahkan tidak sampai ${Math.max(500, gap11 + 100).toLocaleString(numLocale)} poin—satu vote terakhir milik penonton bisa membalikkan segalanya!`,
            `The gap to #12 isn’t even ${Math.max(500, gap11 + 100).toLocaleString(numLocale)} points—a single final-minute vote could flip everything!`,
            `12위와의 표차가 단 ${gap11Fmt}점 안팎! 팬들의 마지막 한 표가 운명을 뒤집는 극적인 상황입니다!`,
            `12位との差はわずか${gap11Fmt}票前後！最後の一票が運命をひっくり返す緊迫の瞬間です！`
          )
        : hasRevivedCand
          ? tr(
              'Bahkan ada alumni Special Comeback di antara 5 kandidat ini—akankah keajaiban kedua terjadi, atau mimpi berakhir di ambang pintu debut?',
              'Even a Special Comeback survivor stands among these 5 finalists—will lightning strike twice, or end right at debut’s doorstep?',
              '심지어 5명의 후보 중에는 스페셜 컴백 생존자도 포함되어 있습니다! 두 번째 기적이 일어날까요?',
              '5名の候補の中にはスペシャルカムバック復活組もいます！二度目の奇跡は起きるのでしょうか？'
            )
          : hasClassFCand
            ? tr(
                'Air mata mulai jatuh di panggung—beberapa dari mereka berjuang dari Kelas F demi satu tiket terakhir ini!',
                'Tears are already falling on stage—several fought all the way from Class F for this one final ticket!',
                '무대 위에는 이미 눈물이 흐르고 있습니다. F클래스부터 버텨온 간절한 꿈이 이 마지막 한 자리에 걸려 있습니다!',
                'ステージ上ではすでに涙が流れています。Fクラスから這い上がってきた切実な夢が最後の1席に懸かっています！'
              )
            : tr(
                'Para finalis saling menggenggam tangan gemetar menunggu satu nama yang akan melengkapi formasi XI!',
                'Finalists grip each other’s trembling hands waiting for the one name that completes the XI lineup!',
                '떨리는 손을 맞잡은 5명의 후보들! 마침내 XI의 마지막 퍼즐을 완성할 단 한 명의 이름이 불립니다!',
                '震える手を握り合う5名の候補たち！ついにXIの最後のピースを埋める名前が呼ばれます！'
              );

    return {
      title: tr(
        '🔥 MC KENNY · PENENTUAN TIKET EMAS TERAKHIR (#11)',
        '🔥 MC KENNY · THE FINAL GOLDEN TICKET (#11)',
        '🔥 MC 케니 · 기적의 마지막 11위 티켓',
        '🔥 MCケニー · 奇跡のラスト11位チケット'
      ),
      clues: [
        tr('5 Kandidat di Layar', '5 Finalists on Screen', '화면 속 5명의 후보', 'モニターに映る5名'),
        gap11 <= 4000
          ? tr(`Selisih Tipis: ${gap11Fmt}`, `Razor Gap: ${gap11Fmt}`, `초박빙 ${gap11Fmt}점차`, `僅差 ${gap11Fmt}票差`)
          : tr(`Selisih ${gap11Fmt} Poin`, `Margin: ${gap11Fmt} Pts`, `${gap11Fmt}점 차이`, `${gap11Fmt}票差`),
        tr('Tiket Debut Terakhir', 'Final Debut Ticket', '마지막 데뷔 티켓', '最後のデビュー枠'),
      ],
      text: tr(
        `Inilah momen paling mendebarkan dalam sejarah siaran survival Kenny TV! Kursi ke-11... tiket debut terakhir untuk melengkapi ${debutName}! ${finalSeatExtra} Siapakah yang akan dipanggil?!`,
        `This is the most heart-stopping moment in Kenny TV history! The 11th and final debut ticket to complete ${debutName}! ${finalSeatExtra} Whose name will be called?!`,
        `KENNY TV 서바이벌 역사상 가장 숨 막히는 순간! ${debutName}을 완성할 마지막 11번째 티켓! ${finalSeatExtra} 과연 누가 불릴까요?!`,
        `KENNY TVサバイバル史上、最も息をのむ瞬間！${debutName}を完成させる最後の11枚目のチケット！${finalSeatExtra} 呼ばれるのは誰なのか？！`
      ),
    };
  }, [rank, t, trainees, biasId, season, suspense, lang, numLocale, debutName, candidates]);

  const [typedMcText, mcTalking] = useTypewriter(mcNarration.text);

  useEffect(() => {
    playMusic(open ? 'glory' : 'tense');
    if (open) {
      soundEngine.playCrowdCheer(0.8);
      soundEngine.playFanfare();
    } else {
      soundEngine.playCrowdCheer(0.3);
    }
    return stopMusic;
  }, [open]);

  const next = () => {
    if (!open) {
      if (suspense) return;
      if (lastSeat) {
        // Kursi terakhir: sorot kandidat satu per satu, lalu buka #11.
        setSuspense(true);
        soundEngine.playHeartbeat();
        const winnerIdx = candidates.findIndex((c) => c.id === t.id);
        const seq: number[] = [];
        for (let i = 0; i < 9; i++) seq.push(i % Math.max(1, candidates.length));
        seq.push(winnerIdx >= 0 ? winnerIdx : 0);
        seq.forEach((idx, k) => setTimeout(() => setHot(idx), 450 + k * 380));
        setTimeout(() => soundEngine.playDrumroll(2.6), 700);
        setTimeout(() => {
          setSuspense(false);
          setOpen(true);
        }, 450 + seq.length * 380 + 600);
      } else if (rank === 1) {
        setSuspense(true);
        soundEngine.playHeartbeat();
        setTimeout(() => soundEngine.playDrumroll(2.2), 600);
        setTimeout(() => {
          setSuspense(false);
          setOpen(true);
        }, 2800);
      } else if (rank <= 3) {
        setSuspense(true);
        soundEngine.playDrumroll(1.6);
        setTimeout(() => {
          setSuspense(false);
          setOpen(true);
        }, 1600);
      } else {
        soundEngine.playHeartbeat(0.18);
        setOpen(true);
      }
      return;
    }
    if (step >= order.length - 1) return onDone();
    setStep(step + 1);
    setOpen(false);
  };

  const renderSlot = (slotRank: number, isPeak = false) => {
    const member = trainees[slotRank - 1];
    if (!member) return null;
    const isRevealed = order.indexOf(slotRank) < step || (slotRank === rank && open);
    const isCurrent = slotRank === rank;
    return (
      <div
        key={slotRank}
        className={`dr-slot ${isPeak ? 'peak' : ''} ${isRevealed ? 'open' : ''} ${isCurrent ? 'active' : ''}`}
        style={{ width: isPeak ? 86 : slotRank <= 5 ? 74 : 56 }}
      >
        {isRevealed ? (
          <img src={`/portraits/${member.id}.jpg`} alt={member.name} />
        ) : (
          <div
            style={{
              width: isPeak ? 46 : 34,
              height: isPeak ? 46 : 34,
              borderRadius: '50%',
              background: '#2b0d42',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 900,
              color: '#f9a8d4',
            }}
          >
            ?
          </div>
        )}
        <b>
          {isPeak && <Crown className="inline h-3 w-3 text-amber-400 mr-0.5" />}
          #{slotRank}
        </b>
        <span>{isRevealed ? member.name : '???'}</span>
      </div>
    );
  };

  return (
    <div className="dr" role="dialog" aria-modal="true" aria-label={tr('Pengumuman debut piramida', 'Debut pyramid announcement', '데뷔 피라미드 발표')}>
      <style>{CSS}</style>

      {/* Piramida Top 11 Tersusun Sesuai Peringkat (#1 di puncak, #2-#5, #6-#11) */}
      <div className="dr-pyr">
        <div className="flex w-full max-w-3xl items-center justify-between px-2">
          <span style={{ fontWeight: 900, fontSize: 12, letterSpacing: 1.5, color: '#f9a8d4' }}>
            {tr(`PIRAMIDA TOP 11 · ${debutName}`, `TOP 11 PYRAMID · ${debutName}`, `TOP 11 피라미드 · ${debutName}`)}
          </span>
          <button
            type="button"
            className="dr-btn"
            style={{ background: '#5d2770', fontSize: 11, padding: '4px 10px' }}
            onClick={onDone}
          >
            {tr('Lewati', 'Skip', '건너뛰기')}
          </button>
        </div>

        {/* Baris 1: Peringkat #1 */}
        <div className="dr-row">{renderSlot(1, true)}</div>
        {/* Baris 2: Peringkat #2 - #5 */}
        <div className="dr-row">{[2, 3, 4, 5].map((r) => renderSlot(r))}</div>
        {/* Baris 3: Peringkat #6 - #11 */}
        <div className="dr-row">{[6, 7, 8, 9, 10, 11].map((r) => renderSlot(r))}</div>
      </div>

      {/* Stage Pengumuman Aktif */}
      <div className="dr-main">
        <div className="dr-photo">
          <GrandStage title={debutName} confetti={open} />
          {lastSeat && !open ? (
            <div className="dr-cands">
              <div className="dr-cands-title">
                {tr('KURSI TERAKHIR · #11', 'FINAL SEAT · #11', '마지막 자리 · 11위')}
              </div>
              <div className="dr-cands-sub">
                {tr('5 nama berebut satu kursi debut', '5 names fight for the last debut seat', '5명이 마지막 한 자리를 두고 경쟁')}
              </div>
              <div className="dr-cands-row">
                {candidates.map((c, i) => (
                  <div key={c.id} className={`dr-cand ${hot === i ? 'hot' : ''} ${c.id === biasId ? 'bias' : ''}`}>
                    <img src={`/portraits/${c.id}.jpg`} alt={c.name} />
                    <span>{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <img
              key={t.id}
              src={`/portraits/${t.id}.jpg`}
              alt=""
              style={{ filter: open ? 'none' : 'brightness(0) opacity(.35)' }}
            />
          )}
        </div>
        {!open && (
          <div className="dr-mc-box">
            <div className="dr-mc-head">
              <div className="shrink-0">
                <Host speaker="MC Kenny" talking={mcTalking && !suspense} size={52} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="dr-mc-live">
                    <span className="dr-mc-dot" />
                    LIVE ON AIR · KENNY TV
                  </span>
                </div>
                <div className="dr-mc-title">{mcNarration.title}</div>
              </div>
            </div>

            <p className="dr-mc-text">{typedMcText}</p>

            <div className="dr-mc-clues">
              {mcNarration.clues.map((clue, idx) => (
                <span key={idx} className="dr-mc-clue">
                  💡 {clue}
                </span>
              ))}
            </div>
          </div>
        )}
        {open && comebackFrom && (
          <div className="dr-comeback">
            {tr(
              `🔥 Sempat tereliminasi di Episode ${comebackFrom}, lalu bangkit lewat Special Comeback dan berhasil debut!`,
              `🔥 Was eliminated in Episode ${comebackFrom}, then rose again through the Special Comeback and debuted!`,
              `🔥 ${comebackFrom}화에서 탈락했지만 스페셜 컴백으로 돌아와 데뷔에 성공했어요!`
            )}
          </div>
        )}
        {open && (
          <div className="dr-speech">
            “{buildSpeech(t, rank, t.id === biasId, season)}”
          </div>
        )}
        {open && pts.length > 0 && (
          <svg viewBox="0 0 300 72" style={{ width: '100%', maxHeight: 80, flex: 'none', background: '#fff' }}>
            {pts.slice(1).map((p, k) => {
              const a = pts[k];
              const gap = p.i - a.i > 1;
              return (
                <line
                  key={k}
                  x1={x(a.i)}
                  y1={y(a.r)}
                  x2={x(p.i)}
                  y2={y(p.r)}
                  stroke={gap ? '#d4488a' : PINK}
                  strokeWidth="2"
                  strokeDasharray={gap ? '4 3' : undefined}
                />
              );
            })}
            {EPS.map((ep, i) => {
              const r = slots[i];
              return (
                <g key={ep} fontSize="9" fontWeight="700" textAnchor="middle" fill="#5d2770">
                  {typeof r === 'number' ? (
                    <>
                      <circle cx={x(i)} cy={y(r)} r="3" fill={PINK} />
                      <text x={x(i)} y={y(r) - 6}>#{r}</text>
                    </>
                  ) : (
                    t.revived && (
                      <text x={x(i)} y="36" fill="#c2255c">
                        ✕
                      </text>
                    )
                  )}
                  <text x={x(i)} y="68">{tr(`Ep ${ep}`, `Ep ${ep}`, `${ep}화`)}</text>
                </g>
              );
            })}
          </svg>
        )}
        <div className="dr-foot">
          <div>
            <div style={{ fontSize: 12, fontWeight: 800 }}>
              {tr(`Peringkat #${rank}`, `Rank #${rank}`, `${rank}위`, `第${rank}位`)}
              {open &&
                ` · ${localizeCountry(t.country, lang)} · ${t.points.toLocaleString(numLocale)} ${tr('Poin', 'Pts', '점', '票')}`}
            </div>
            <div className="dr-name">{open ? t.name : '? ? ?'}</div>
          </div>
          <button type="button" className="dr-btn" disabled={suspense} onClick={next}>
            {suspense
              ? tr('🥁 Menghitung Suara...', '🥁 Counting Votes...', '🥁 투표 집계 중...', '🥁 最終投票を集計中...')
              : !open
                ? lastSeat
                  ? tr('Umumkan Kursi Terakhir (#11)', 'Reveal the Final Seat (#11)', '마지막 자리(11위) 발표', '最後のデビュー席(第11位)を発表')
                  : tr(`Umumkan #${rank}`, `Reveal #${rank}`, `${rank}위 발표`, `第${rank}位を発表`)
                : step >= order.length - 1
                  ? tr('Menuju Panggung Debut', 'To the Debut Stage', '데뷔 무대로', 'デビューグランドステージへ')
                  : tr('Berikutnya', 'Next', '다음', '次へ')}
          </button>
        </div>
      </div>
    </div>
  );
};
