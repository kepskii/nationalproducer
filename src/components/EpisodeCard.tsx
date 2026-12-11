import React, { useEffect } from 'react';
import { EpisodePhase } from '../types/game';
import { useLanguage } from '../i18n';

export const EPISODE_INFO: Record<EpisodePhase, { n: number; title: string; sub: string }> = {
  AUDITION: { n: 1, title: 'Audisi', sub: 'Mimpi 96 peserta dimulai dari sini.' },
  THEME: { n: 2, title: 'Evaluasi Theme Song', sub: 'Siapa yang berhak jadi Center PICK THE XI?' },
  BATTLE: { n: 3, title: 'Group Battle', sub: '96 peserta, hanya 66 yang bertahan.' },
  POSITION: { n: 4, title: 'Position Evaluation', sub: '33 kursi. Tidak ada yang aman.' },
  CONCEPT: { n: 5, title: 'Concept Evaluation', sub: 'Tersisa 22 finalis. Tim terbaik membawa pulang 130.000 poin.' },
  COMEBACK: { n: 6, title: 'Special Comeback', sub: 'Pintu belum tertutup. Dua orang akan kembali.' },
  FINAL: { n: 7, title: 'Debut Evaluation', sub: '24 finalis. 11 kursi debut.' },
};

const EP_LOC: Record<EpisodePhase, { title: [string, string, string]; sub: [string, string, string] }> = {
  AUDITION: {
    title: ['Audition', '오디션', 'オーディション'],
    sub: ['The dreams of 96 trainees begin here.', '96명 연습생의 꿈이 지금 여기서 시작됩니다.', '96名の練習生の夢がここから始まります。'],
  },
  THEME: {
    title: ['Theme Song Evaluation', '테마송 평가', 'テーマ曲評価'],
    sub: ['Who deserves to be the PICK THE XI Center?', 'PICK THE XI의 영광스러운 센터는 누가 될까요?', 'PICK THE XIの栄光あるセンターは誰の手に？'],
  },
  BATTLE: {
    title: ['Group Battle', '그룹 배틀', 'グループバトル'],
    sub: ['96 trainees enter—only 66 survive.', '96명 중 단 66명만이 살아남습니다.', '96名中、生き残れるのはわずか66名。'],
  },
  POSITION: {
    title: ['Position Evaluation', '포지션 평가', 'ポジション評価'],
    sub: ['33 seats. No one is safe.', '단 33석. 누구도 안심할 수 없습니다.', '残された席は33席。誰も油断はできない。'],
  },
  CONCEPT: {
    title: ['Concept Evaluation', '콘셉트 평가', 'コンセプト評価'],
    sub: ['22 finalists remain. The top team claims 130,000 pts.', '남은 파이널리스트는 22명. 1위 팀은 130,000점을 획득합니다.', '生き残ったファイナリストは22名。1位チームは130,000点を獲得。'],
  },
  COMEBACK: {
    title: ['Special Comeback', '스페셜 컴백', 'スペシャルカムバック'],
    sub: ['The door isn’t closed yet. Two will return.', '문은 아직 닫히지 않았습니다. 두 명이 다시 돌아옵니다.', '扉はまだ閉ざされていない。2名が再び戻ってくる。'],
  },
  FINAL: {
    title: ['Debut Evaluation', '파이널 데뷔 평가', '最終デビュー評価'],
    sub: ['24 finalists. 11 debut seats.', '24명의 파이널리스트. 단 11개의 데뷔석.', '24名のファイナリスト。デビュー席はわずか11席。'],
  },
};

const CSS = `
.epc{position:fixed;inset:0;z-index:95;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:24px;background:radial-gradient(circle at 50% 40%,#4a1b69,#0b0214 75%);color:#fff;animation:epc-in .4s both}
@keyframes epc-in{from{opacity:0}to{opacity:1}}
@keyframes epc-pop{0%{opacity:0;transform:scale(.6)}60%{transform:scale(1.08)}100%{opacity:1;transform:none}}
@keyframes epc-line{from{width:0}to{width:180px}}
.epc small{letter-spacing:8px;font-size:13px;color:#ffd54a;animation:epc-pop .7s both}
.epc b{font-size:96px;line-height:1;font-weight:900;background:linear-gradient(#fff6d8,#e2b556);-webkit-background-clip:text;background-clip:text;color:transparent;animation:epc-pop .8s .15s both}
.epc h2{font-family:var(--font-luxe);letter-spacing:.08em;color:#f6e7bd;font-size:24px;font-weight:800;margin:0;animation:epc-pop .8s .4s both}
.epc i{display:block;height:3px;background:#ffd54a;border-radius:3px;animation:epc-line .9s .5s both}
.epc p{font-size:14px;opacity:0;margin:0;max-width:300px;animation:epc-pop .8s .8s both;animation-fill-mode:both}
`;

/** Kartu judul tiap masuk episode baru. Otomatis tertutup, bisa disentuh untuk lewati. */
export const EpisodeCard: React.FC<{ phase: EpisodePhase; onDone: () => void }> = ({ phase, onDone }) => {
  const { lang, tr } = useLanguage();
  const info = EPISODE_INFO[phase];
  useEffect(() => {
    const id = setTimeout(onDone, 3200);
    return () => clearTimeout(id);
  }, [onDone]);
  if (!info) return null;
  const loc = EP_LOC[phase];
  const title = lang === 'id' ? info.title : lang === 'en' ? loc.title[0] : lang === 'ko' ? loc.title[1] : (loc.title[2] || loc.title[0]);
  const sub = lang === 'id' ? info.sub : lang === 'en' ? loc.sub[0] : lang === 'ko' ? loc.sub[1] : (loc.sub[2] || loc.sub[0]);

  return (
    <div className="epc" role="dialog" aria-label={tr(`Episode ${info.n}`, `Episode ${info.n}`, `${info.n}화`, `第${info.n}話`)} onClick={onDone}>
      <style>{CSS}</style>
      <small>{tr('EPISODE', 'EPISODE', 'EPISODE', 'EPISODE')}</small>
      <b>{info.n}</b>
      <i />
      <h2>{title}</h2>
      <p style={{ animationName: 'epc-pop', opacity: 1 }}>{sub}</p>
    </div>
  );
};
