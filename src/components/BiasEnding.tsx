import React, { useEffect } from 'react';
import { tr, useLanguage } from '../i18n';
import { Trainee } from '../types/game';
import { playMusic, stopMusic } from '../utils/bgm';

export function endingFor(rank: number) {
  if (rank === 1)
    return {
      tag: 'TRUE ENDING',
      title: tr('Sang Center', 'The National Center', '최고의 센터', '国民的センター'),
      text: (n: string, g: string) =>
        tr(
          `Lampu paling terang malam ini milik ${n}. Sebelum lagu debut ${g} diputar, dia mencarimu di antara penonton: "Producer, kita berhasil sampai paling atas."`,
          `Tonight’s brightest spotlight belongs to ${n}. Right before ${g}’s debut track plays, she locks eyes with you in the crowd: "Producer, we made it to the very top."`,
          `오늘 밤 가장 눈부신 조명은 ${n}의 것입니다. ${g}의 데뷔곡이 울려 퍼지기 직전, 그녀가 객석의 당신을 바라보며 말합니다. "프로듀서님, 우리가 결국 정상을 해냈어요."`,
          `今夜最も眩しいスポットライトは${n}のもの。${g}のデビュー曲が流れる直前、彼女は客席のあなたを見つめて言いました。「プロデューサー、私たちはついに頂点に立ちました。」`
        ),
    };
  if (rank <= 5)
    return {
      tag: 'GOOD ENDING',
      title: tr('Garis Depan', 'Front Line Star', '프론트 라인 데뷔', 'フロントラインデビュー'),
      text: (n: string, g: string) =>
        tr(
          `${n} debut bersama ${g} di barisan depan. "Peringkat ${rank}! Tahun depan aku kejar posisi Center, kamu masih dukung, kan?"`,
          `${n} debuts with ${g} right in the front row. "Rank #${rank}! Next year I’m aiming for Center—you’ll keep cheering for me, right?"`,
          `${n}이(가) ${g}의 핵심 멤버로 당당히 데뷔했습니다. "최종 ${rank}위! 다음엔 꼭 센터 자리까지 노릴 테니 계속 응원해 주실 거죠?"`,
          `${n}が${g}のフロントメンバーとして堂々デビュー。「最終${rank}位！来年は絶対にセンターの座を狙うから、ずっと応援してくれますよね？」`
        ),
    };
  if (rank <= 11)
    return {
      tag: 'DEBUT ENDING',
      title: tr('Kursi Terakhir Pun Berharga', 'Every Seat Counts', '마지막까지 지켜낸 꿈', 'ラストシートの奇跡'),
      text: (n: string, g: string) =>
        tr(
          `Nama ${n} masuk ${g}, nyaris saja terlewat. Di belakang panggung dia menangis lega: "Satu suaramu mungkin yang menentukan."`,
          `${n} narrowly claims a spot in ${g}. Backstage, she cries tears of relief: "Your single vote might have been the one that saved me."`,
          `아슬아슬하게 ${g}의 막차에 합류한 ${n}. 무대 뒤에서 안도의 눈물을 흘리며 말합니다. "프로듀서님의 그 한 표가 제 운명을 바꾼 것 같아요."`,
          `接戦の末、${g}の最後の枠を勝ち取った${n}。舞台裏で安堵の涙を流しながら言いました。「プロデューサーのその1票が、私の運命を変えてくれたんだと思います。」`
        ),
    };
  return {
    tag: 'BITTERSWEET ENDING',
    title: tr('Belum Saatnya', 'Not Yet Our Time', '아쉬운 작별, 새로운 시작', 'また会う日まで'),
    text: (n: string, g: string) =>
      tr(
        `${n} tidak masuk ${g}. Dia tetap membungkuk paling lama. Seminggu kemudian sebuah pesan datang: "Aku mulai latihan lagi. Tunggu aku, ya."`,
        `${n} misses the final ${g} lineup, yet bows longer than anyone else. A week later, a message arrives: "I’m back in the practice room. Wait for me."`,
        `아쉽게도 ${g} 최종 데뷔조에는 들지 못한 ${n}. 누구보다 깊이 고개 숙여 인사한 그녀에게 일주일 뒤 메시지가 도착합니다. "다시 연습 시작했어요. 꼭 기다려 주세요."`,
        `惜しくも${g}のデビュー組には届かなかった${n}。誰よりも深くお辞儀をした彼女から、1週間後にメッセージが届きました。「もう練習を再開しました。必ず待っていてくださいね。」`
      ),
  };
}

const CSS = `
.be{position:fixed;inset:0;z-index:54;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center;color:#fff;background:radial-gradient(circle at 50% 25%,#7b3a99,#1c0828 70%)}
.be img{width:180px;height:180px;border-radius:50%;object-fit:cover;object-position:top;border:5px solid #fff;animation:be-in 1.2s both}
.be p{max-width:420px;line-height:1.6;margin:0;animation:be-in 1.2s .5s both}
.be button{background:#fff;color:#471c62;border:0;border-radius:12px;padding:12px 28px;font-weight:900}
@keyframes be-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
`;

/** Epilog yang berbeda tergantung peringkat akhir bias. */
export const BiasEnding: React.FC<{ bias: Trainee; rank: number; debutName: string; extra?: string[]; onDone: () => void }> = ({ bias, rank, debutName, extra = [], onDone }) => {
  const { tr: tLang } = useLanguage();
  const end = endingFor(rank);
  useEffect(() => {
    playMusic(rank <= 5 ? 'glory' : 'sad');
    return stopMusic;
  }, []);
  return (
    <div className="be" role="dialog" aria-modal="true" aria-label={tLang('Epilog bias', 'Bias epilogue', '최애 에필로그', '推しのエピローグ')}>
      <style>{CSS}</style>
      <div style={{ fontSize: 12, letterSpacing: 3, color: '#ffd54a', fontWeight: 900 }}>{end.tag}</div>
      <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0, filter: 'none' }}>{end.title}</h2>
      <img src={`/portraits/${bias.id}.jpg`} alt="" style={rank > 11 ? { filter: 'grayscale(.6)' } : undefined} />
      <b>{bias.name} · {tLang(`Peringkat #${rank}`, `Rank #${rank}`, `최종 ${rank}위`, `最終 ${rank}位`)}</b>
      <p>{end.text(bias.name, debutName)}</p>
      {extra.map((line) => (
        <p key={line} style={{ opacity: 0.8, fontSize: 14 }}>{line}</p>
      ))}
      <button type="button" onClick={onDone}>
        {tLang('Lihat Formasi Debut', 'View Debut Formation', '데뷔 포메이션 보기', 'デビューフォーメーションを見る')}
      </button>
    </div>
  );
};
