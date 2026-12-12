import React, { useEffect, useMemo, useState } from 'react';
import { Trainee } from '../types/game';
import { useLanguage } from '../i18n';
import { SceneBackdrop } from './SceneStage';

export interface HomecomingResult {
  /** perubahan poin bias (positif/negatif) */
  delta: number;
  /** kenangan yang dipanggil lagi di epilog akhir */
  memory: string;
}

const CSS = `
.hc{position:fixed;inset:0;z-index:90;isolation:isolate;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;overflow:auto;animation:hc-in .6s both}
@keyframes hc-in{from{opacity:0}to{opacity:1}}
@keyframes hc-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.hc small{letter-spacing:6px;font-size:12px;color:#ffd54a}
.hc h2{font-size:28px;font-weight:900;margin:0;background:linear-gradient(#fff4d1,#e0b85c);-webkit-background-clip:text;color:transparent}
.hc img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:2px solid #ffd54a;box-shadow:0 0 28px rgba(255,213,74,.35)}
.hc p{font-size:15px;line-height:1.6;max-width:340px;margin:0;animation:hc-up .7s both}
.hc .ch{display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px;animation:hc-up .7s .2s both}
.hc button{border-radius:14px;padding:13px 16px;font-weight:800;font-size:14px;border:1px solid #e0b85c;background:linear-gradient(#5b2a8c,#3a1a5e);color:#fff}
.hc button small{display:block;letter-spacing:0;font-size:11px;font-weight:500;color:#ffe9a8;margin-top:3px}
.hc .go{background:#fff;color:#471c62;border:0}
.hc .dots{font-size:11px;opacity:.6;letter-spacing:3px}
`;

interface Choice { gamble?: boolean; label: string; hint: string; delta: number; memory: string; result: string }
interface Scene { title: string; text: string; choices?: Choice[] }

/** Interlude "Pulang Kampung" antara Ep5 dan Ep6. */
export const Homecoming: React.FC<{ bias: Trainee; friend: Trainee | null; onDone: (r: HomecomingResult) => void }> = ({ bias, friend, onDone }) => {
  const { tr } = useLanguage();
  const n = bias.name;
  const f = friend?.name ?? tr('sahabatmu', 'your closest friend', '가장 친한 친구');
  const scenes: Scene[] = useMemo(() => [
    {
      title: tr('Libur Satu Hari', 'One Day Off', '하루 휴가'),
      text: tr(
        `22 finalis sudah ditetapkan. Produser memberi satu hari libur sebelum pertarungan berikutnya. ${n} pulang ke ${bias.country}, ke rumah yang sudah berbulan-bulan tak ia lihat.`,
        `The 22 finalists are set. The producers grant one day off. ${n} heads back to ${bias.country}, to a home she hasn't seen in months.`,
        `22명의 파이널리스트가 확정되었습니다. 제작진은 하루 휴가를 줍니다. ${n}는 몇 달 만에 ${bias.country}의 집으로 돌아갑니다.`
      ),
    },
    {
      title: tr('Telepon di Teras', 'Phone Call on the Porch', '현관 앞 전화'),
      text: tr(
        `Ibu menyiapkan masakan favorit ${n}. Di teras, ponselnya bergetar: nama ${f} muncul. ${f} sudah tersingkir, dan sudah berhari-hari tak ada kabar.`,
        `Mom cooked ${n}'s favorite dish. On the porch her phone buzzes: ${f}'s name. ${f} was eliminated, and there's been no news for days.`,
        `어머니가 ${n}가 좋아하는 음식을 차려 주셨습니다. 현관에서 휴대폰이 울립니다. ${f}의 이름이 떠 있습니다.`
      ),
      choices: [
        {
          label: tr(`Angkat & dengarkan ${f}`, `Pick up and listen to ${f}`, `${f}의 전화를 받는다`),
          hint: tr('💜 +4.000 poin · ikatan persahabatan', '💜 +4,000 pts · bond of friendship', '💜 +4,000점 · 우정'),
          delta: 4000,
          memory: tr(`Malam itu ${n} mengangkat telepon ${f}. "Debut-lah untuk kita berdua," kata ${f}.`, `That night ${n} picked up ${f}'s call. "Debut for both of us," ${f} said.`, `그날 밤 ${n}는 ${f}의 전화를 받았습니다. "우리 둘 몫까지 데뷔해 줘."`),
          result: tr(`${f} menangis lega. "Jangan menyerah, ya." Beban di dada ${n} terasa lebih ringan.`, `${f} cried with relief. "Don't give up." The weight on ${n}'s chest felt lighter.`, `${f}는 안도하며 울었습니다. "포기하지 마." ${n}의 마음이 한결 가벼워졌습니다.`),
        },
        {
          label: tr('Biarkan berdering', 'Let it ring', '받지 않는다'),
          hint: tr('😶 −3.000 poin · rasa bersalah menghantui', '😶 −3,000 pts · guilt lingers', '😶 −3,000점 · 죄책감'),
          delta: -3000,
          memory: tr(`${n} tidak pernah mengangkat telepon ${f} malam itu, dan masih menyesalinya.`, `${n} never answered ${f}'s call that night, and still regrets it.`, `${n}는 그날 ${f}의 전화를 받지 않았고, 지금도 후회합니다.`),
          result: tr(`Dering berhenti. ${n} menatap layar gelap dan makan malam dalam diam.`, `The ringing stops. ${n} stares at the dark screen and eats in silence.`, `벨소리가 멈췄습니다. ${n}는 어두운 화면을 바라보며 말없이 식사했습니다.`),
        },
      ],
    },
    {
      title: tr('Tengah Malam', 'Midnight', '한밤중'),
      text: tr(
        `Semua tidur. ${n} duduk di kamar masa kecilnya, menatap lagu debut yang belum sempurna. Besok pagi ia harus kembali.`,
        `Everyone is asleep. ${n} sits in her childhood room, staring at a debut song that isn't perfect yet. She must head back at dawn.`,
        `모두 잠든 밤. ${n}는 어린 시절 방에 앉아 아직 완벽하지 않은 데뷔곡을 바라봅니다. 내일 새벽에 돌아가야 합니다.`
      ),
      choices: [
        {
          label: tr('Tidur nyenyak di rumah', 'Sleep soundly at home', '집에서 푹 잔다'),
          hint: tr('🛡️ +2.000 poin · pasti & aman', '🛡️ +2,000 pts · safe', '🛡️ +2,000점 · 안전'),
          delta: 2000,
          memory: tr(`Malam di rumah itu jadi tidur paling tenang ${n} sepanjang audisi.`, `That night at home was ${n}'s calmest sleep of the entire audition.`, `집에서의 그 밤은 오디션 내내 가장 평온한 잠이었습니다.`),
          result: tr('Bangun segar. Aroma masakan ibu mengantarnya kembali ke asrama.', "She wakes refreshed. Mom's cooking sends her back to the dorm.", '개운하게 일어났습니다. 어머니의 음식 냄새가 배웅해 줍니다.'),
        },
        {
          label: tr('Latihan diam-diam sampai subuh', 'Secretly practice until dawn', '새벽까지 몰래 연습'),
          hint: tr('🎲 TARUHAN · 50% +9.000 / 50% −6.000 (kelelahan)', '🎲 GAMBLE · 50% +9,000 / 50% −6,000 (exhaustion)', '🎲 도박 · 50% +9,000 / 50% −6,000'),
          gamble: true,
          delta: 0,
          memory: tr(`${n} berlatih sendirian di kamar masa kecilnya sampai subuh.`, `${n} practiced alone in her childhood room until dawn.`, `${n}는 어린 시절 방에서 새벽까지 혼자 연습했습니다.`),
          result: '',
        },
      ],
    },
    {
      title: tr('Surat dari Ibu', "Mom's Letter", '어머니의 편지'),
      text: tr(
        `Sebelum berangkat, Ibu menyelipkan sepucuk surat ke tas ${n}: "Debut atau tidak, kamu tetap anak kebanggaan Ibu."`,
        `Before leaving, Mom tucks a letter into ${n}'s bag: "Debut or not, you're still my pride."`,
        `떠나기 전, 어머니가 ${n}의 가방에 편지를 넣어 줍니다. "데뷔하든 못 하든, 넌 엄마의 자랑이야."`
      ),
    },
  ], [n, f, bias.country, tr]);

  const [i, setI] = useState(0);
  const [total, setTotal] = useState(0);
  const [mem, setMem] = useState<string[]>([]);
  const [shown, setShown] = useState<string | null>(null);
  const [intro, setIntro] = useState(true);
  useEffect(() => { const t = setTimeout(() => setIntro(false), 2200); return () => clearTimeout(t); }, []);

  const scene = scenes[i];
  const last = i === scenes.length - 1;

  const pick = (c: Choice) => {
    let d = c.delta;
    let result = c.result;
    if (c.gamble) {
      const win = Math.random() < 0.5;
      d = win ? 9000 : -6000;
      result = win
        ? tr(`Gerakan terakhir akhirnya menyatu. ${n} tersenyum saat matahari terbit.`, `The last move finally clicks. ${n} smiles as the sun rises.`, `마지막 동작이 마침내 맞아떨어졌습니다. 해가 뜨며 ${n}가 미소 짓습니다.`)
        : tr(`Tubuh ${n} menyerah. Ia pulang dengan mata sembab dan kaki gemetar.`, `${n}'s body gives out. She returns with swollen eyes and trembling legs.`, `${n}의 몸이 한계에 달했습니다. 퉁퉁 부은 눈과 떨리는 다리로 돌아갑니다.`);
    }
    setTotal((x) => x + d);
    setMem((m) => [...m, c.memory]);
    setShown(`${result}  (${d > 0 ? '+' : ''}${d.toLocaleString('id-ID')})`);
  };

  const next = () => {
    if (last) { onDone({ delta: total, memory: mem[0] ?? '' }); return; }
    setShown(null);
    setI(i + 1);
  };

  if (intro) {
    return (
      <div className="hc"><style>{CSS}</style>
        <small>{tr('EPISODE 5.5', 'EPISODE 5.5', '에피소드 5.5')}</small>
        <h2>{tr('Pulang Kampung', 'Homecoming', '고향으로')}</h2>
        <p>{tr('Sebelum panggung terakhir, ada rumah yang menunggu.', 'Before the last stage, a home is waiting.', '마지막 무대 전, 집이 기다립니다.')}</p>
      </div>
    );
  }

  return (
    <div className="hc" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      <div style={{ position: 'fixed', inset: 0, zIndex: -1 }}><SceneBackdrop kind={i === 0 ? 'home' : i === 2 ? 'friend' : 'dorm'} /></div>
      <small>{tr('PULANG KAMPUNG', 'HOMECOMING', '고향으로')}</small>
      <img src={`/portraits/${bias.id}.jpg`} alt="" />
      <h2>{scene.title}</h2>
      <p>{scene.text}</p>
      {shown && <p style={{ color: '#ffe9a8' }}>{shown}</p>}
      {scene.choices && !shown && (
        <div className="ch">
          {scene.choices.map((c) => (
            <button key={c.label} type="button" onClick={() => pick(c)}>{c.label}<small>{c.hint}</small></button>
          ))}
        </div>
      )}
      {(!scene.choices || shown) && (
        <button type="button" className="go" onClick={next}>
          {last ? tr('Kembali ke Asrama', 'Back to the Dorm', '숙소로 돌아가기') : tr('Lanjut', 'Next', '계속')}
        </button>
      )}
      <div className="dots">{scenes.map((_, k) => (k === i ? '●' : '○')).join(' ')}</div>
    </div>
  );
};
