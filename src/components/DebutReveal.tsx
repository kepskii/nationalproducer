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
    if (suspense) {
      return {
        title: tr(
          '🎙️ MC KENNY · MENGHITUNG SUARA FINAL...',
          '🎙️ MC KENNY · COUNTING FINAL VOTES...',
          '🎙️ MC 케니 · 최종 투표 집계 중...',
          '🎙️ MCケニー · 最終投票集計中...'
        ),
        clues: [
          tr('Penghitungan Suara Ketat', 'Tight Vote Count', '치열한 집계', '大激戦の集計'),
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
      return {
        title: tr(
          '👑 MC KENNY · PENENTUAN THE NATIONAL CENTER (#1)',
          '👑 MC KENNY · THE NATIONAL CENTER RACE (#1)',
          '👑 MC 케니 · 영광의 1위 센터 발표',
          '👑 MCケニー · 栄光の第1位センター発表'
        ),
        clues: [
          tr('Puncak Piramida', 'Pyramid Peak', '피라미드 정점', 'ピラミッド頂点'),
          `${t.cat}-Group`,
          localizePos(t.pos, lang),
          tr('Wajah Utama Debut', 'Face of Debut', '데뷔 그룹의 얼굴', 'デビューの顔'),
        ],
        text: tr(
          `National Producer di seluruh dunia... saat yang kita nantikan akhirnya tiba! Inilah tahta nomor 1 di puncak piramida debut ${debutName}! Selisih suara antara peringkat satu dan dua sangatlah tipis. Trainee ini telah memimpin dengan pesona luar biasa dan dedikasi penuh sejak awal. Siapakah yang berhak menyandang gelar THE NATIONAL CENTER?!`,
          `National Producers worldwide... the crowning moment has arrived! Seat #1 at the pinnacle of the debut pyramid for ${debutName}! The vote margin between first and second place was razor-thin. This trainee led with unmatched charisma and dedication from day one. Who will be crowned THE NATIONAL CENTER?!`,
          `전 세계 국민 프로듀서 여러분... 드디어 기다리던 피라미드의 가장 높은 자리, 영광의 1위 센터 발표 순간입니다! 1위와 2위 후보 간의 표차는 그 어느 때보다 치열했습니다. 데뷔 그룹의 얼굴이 될 최고의 센터는 누구일까요?!`,
          `世界中の国民プロデューサーの皆様…ついにピラミッドの頂点、栄光の第1位センター発表の瞬間です！1位と2位の票差は極めて僅差の激戦でした。${debutName}の顔となる国民的センターは誰なのか？！`
        ),
      };
    }

    if (rank <= 3) {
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
          tr('Kandidat Kuat Center', 'Strong Center Contender', '강력한 센터 후보', '強力なセンター候補'),
        ],
        text: tr(
          `Kita berada di barisan teratas piramida debut! Peringkat #${rank}! Trainee dari ${t.cat}-Group (${localizeCountry(t.country, lang)}) ini selalu menjadi magnet panggung di setiap evaluasi. Dengan keunggulan di posisi ${localizePos(t.pos, lang)}, ia berhasil mengantongi dukungan masif dari National Producer!`,
          `We are at the absolute peak tier of the debut pyramid! Rank #${rank}! Hailing from ${t.cat}-Group (${localizeCountry(t.country, lang)}), this trainee has been a stage magnet across every evaluation. Excelling in their role as ${localizePos(t.pos, lang)}, they secured massive support!`,
          `피라미드의 최상단 라인! #${rank}위의 주인공입니다! ${t.cat}-그룹(${localizeCountry(t.country, lang)}) 출신으로, 뛰어난 ${localizePos(t.pos, lang)} 실력으로 무대를 압도하며 국민 프로듀서들의 열광적인 투표를 이끌어냈습니다!`,
          `ピラミッド最上位ライン！第${rank}位の主人公です！${t.cat}-Group (${localizeCountry(t.country, lang)})出身、卓越した${localizePos(t.pos, lang)}力でステージを圧倒し、国民プロデューサーから絶大な支持を集めました！`
        ),
      };
    }

    if (rank <= 5) {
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
          tr('Konsistensi Panggung', 'Stage Consistency', '무대 안정성', '安定したステージ力'),
        ],
        text: tr(
          `Peringkat #${rank}! Dari evaluasi ke evaluasi, trainee ini membuktikan bahwa dedikasi tak pernah mengkhianati hasil. Dengan performa vokal dan tarian yang semakin matang, ia sukses mengunci kursi emas Top 5 debut!`,
          `Rank #${rank}! Across every evaluation, this trainee demonstrated that relentless dedication yields triumph. With increasingly polished stage presence, they locked down a golden Top 5 debut seat tonight!`,
          `데뷔 확정 #${rank}위 발표입니다! 매 라운드마다 눈부신 성장과 흔들림 없는 실력으로 국민 프로듀서의 신뢰를 쟁취하며 당당히 Top 5 골든 시트를 차지했습니다!`,
          `デビュー確定、第${rank}位の発表です！毎回の評価で目覚ましい成長と安定した実力を見せ、国民プロデューサーの信頼を掴んでTop 5の栄光を手にしました！`
        ),
      };
    }

    if (rank <= 10) {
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
            : tr('Pesona Luar Biasa', 'Vibrant Energy', '독보적 매력', '圧倒的エネルギー'),
        ],
        text: t.revived
          ? tr(
              `Peringkat #${rank}! Trainee ini sempat merasakan getirnya eliminasi, namun bangkit kembali lewat panggung Special Comeback dan membuktikan kualitasnya di hadapan jutaan pemirsa siaran langsung Kenny TV!`,
              `Rank #${rank}! This trainee once tasted bitter elimination, but roared back through the Special Comeback stage to prove their undeniable caliber live on Kenny TV!`,
              `데뷔 #${rank}위! 한때 탈락의 아픔을 겪었지만, 스페셜 컴백 무대를 통해 당당히 부활하여 오늘 밤 KENNY TV 생방송에서 기적을 증명해냈습니다!`,
              `デビュー第${rank}位！一度は脱落の苦杯を味わいながらも、スペシャルカムバックで見事に復活し、今夜KENNY TVの生放送で奇跡を証明した練習生です！`
            )
          : tr(
              `Mengumumkan kursi debut peringkat #${rank}! Trainee berbakat asal ${localizeCountry(t.country, lang)} dari ${t.cat}-Group yang memiliki karisma panggung unik. Latihan keras tanpa henti membawanya mewujudkan mimpi debut malam ini!`,
              `Announcing debut seat #${rank}! A gifted performer from ${localizeCountry(t.country, lang)} in ${t.cat}-Group with unique magnetism. Countless hours in the practice studio have brought them to this glorious debut moment tonight!`,
              `데뷔 확정 #${rank}위입니다! ${t.cat}-그룹(${localizeCountry(t.country, lang)}) 출신으로 독보적인 무대 매력을 지닌 연습생입니다. 끊임없는 연습과 열정으로 오늘 밤 마침내 데뷔의 꿈을 이룹니다!`,
              `デビュー確定、第${rank}位の発表です！${t.cat}-Group (${localizeCountry(t.country, lang)})出身、独自の輝きを放つ実力者。惜しみない努力が、今夜ついにデビューという最高の結実を迎えました！`
            ),
      };
    }

    return {
      title: tr(
        '🔥 MC KENNY · PENENTUAN TIKET EMAS TERAKHIR (#11)',
        '🔥 MC KENNY · THE FINAL GOLDEN TICKET (#11)',
        '🔥 MC 케니 · 기적의 마지막 11위 티켓',
        '🔥 MCケニー · 奇跡のラスト11位チケット'
      ),
      clues: [
        tr('5 Nama di Layar', '5 Trainees on Screen', '화면 속 5명의 후보', 'モニターに映る5名の候補'),
        tr('Hanya Selisih Tipis', 'Razor-thin Vote Gap', '초박빙 표차', '超僅差の争い'),
        tr('Satu Tiket Terakhir', 'Final Golden Ticket', '마지막 데뷔 티켓', '最後のデビュー枠'),
      ],
      text: tr(
        `Inilah momen paling mendebarkan dalam sejarah siaran survival Kenny TV! Kursi ke-11... tiket debut terakhir! 10 kursi telah terisi dan kini 5 kandidat tersisa berdiri menahan napas di hadapan jutaan pemirsa. Hanya selisih tipis vote yang menentukan siapa yang akan dipanggil untuk melengkapi formasi debut ${debutName}!`,
        `This is the most heart-stopping moment in Kenny TV survival history! The 11th and final debut ticket! With 10 seats already claimed, 5 remaining candidates stand holding their breath. A microscopic vote margin decides who will complete the ${debutName} lineup!`,
        `KENNY TV 서바이벌 역사상 가장 숨 막히는 순간! 마지막 11번째 데뷔 티켓입니다! 10석이 모두 채워진 지금, 화면 속 5명의 후보가 숨을 죽이고 있습니다. 기적처럼 마지막으로 ${debutName}에 합류할 주인공은 누구일까요?!`,
        `KENNY TVサバイバル史上、最も息をのむ瞬間！最後の11枚目のデビューチケット発表です！10席が埋まり、モニターに映る5名の候補が息を呑んで待っています。奇跡のラスト1人として${debutName}に加わるのは誰なのか？！`
      ),
    };
  }, [rank, t, suspense, lang, debutName]);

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
