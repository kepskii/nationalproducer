import React, { useEffect, useState } from 'react';
import { useLanguage } from '../i18n';

const CSS = `
.ts{position:fixed;inset:0;z-index:90;background:#07010d;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px;animation:ts-in .5s both}
@keyframes ts-in{from{opacity:0}to{opacity:1}}
@keyframes ts-line{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.ts small{letter-spacing:6px;font-size:12px;color:#ffd54a}
.ts h2{font-size:30px;font-weight:900;margin:0}
.ts p{font-size:15px;opacity:0;animation:ts-line .7s both;margin:0;max-width:340px}
`;

export const TEASERS: Record<number, { title: string; lines: string[] }> = {
  3: { title: 'Episode 4', lines: ['Mentor baru turun tangan.', 'Kelas akan diacak ulang. Siapa yang jatuh?', 'Satu kategori akan dapat 100.000 vote.'] },
  4: { title: 'Episode 5', lines: ['33 peserta tersisa.', 'Konsep baru, tim baru, dan satu tim akan mengantongi 130.000 vote.', 'Tidak ada yang aman.'] },
  5: { title: 'Episode 6', lines: ['22 finalis sudah ditetapkan.', 'Tapi pintu belum sepenuhnya tertutup.', 'Dua orang akan kembali.'] },
};

const TEASER_LOC: Record<number, { en: { title: string; lines: string[] }; ko: { title: string; lines: string[] }; ja: { title: string; lines: string[] } }> = {
  3: {
    en: { title: 'Episode 4', lines: ['New mentors step in.', 'Classes will be reshuffled. Who falls?', 'One winner per category takes 100,000 bonus points.'] },
    ko: { title: '제4화', lines: ['새로운 멘토진이 합류합니다.', '등급이 다시 재배치됩니다. 누가 추락할까요?', '각 포지션 1위에게 100,000점의 베네핏이 주어집니다.'] },
    ja: { title: '第4話', lines: ['新たなメンターが合流。', 'クラス再編成。脱落の危機に立つのは誰だ？', '各ポジション1位に100,000票のベネフィット。'] },
  },
  4: {
    en: { title: 'Episode 5', lines: ['33 trainees remain.', 'New concepts, new teams, and one team claims 130,000 points.', 'No seat is safe.'] },
    ko: { title: '제5화', lines: ['남은 연습생은 단 33명.', '새로운 콘셉트와 새로운 팀, 우승 팀에게는 130,000점 베네핏.', '누구도 안전하지 않습니다.'] },
    ja: { title: '第5話', lines: ['生き残った練習生はわずか33名。', '新コンセプト、新チーム、勝者チームに130,000票。', '安全な席など一つもない。'] },
  },
  5: {
    en: { title: 'Episode 6', lines: ['22 finalists have been locked in.', 'Yet the door is not completely shut.', 'Two eliminated trainees will return.'] },
    ko: { title: '제6화', lines: ['22명의 파이널리스트가 확정되었습니다.', '하지만 문은 아직 완전히 닫히지 않았습니다.', '탈락자 중 두 명이 극적으로 돌아옵니다.'] },
    ja: { title: '第6話', lines: ['22名のファイナリストが確定。', 'だが、まだ扉は完全に閉ざされていない。', '脱落者から2名が奇跡の復活。'] },
  },
};

/** Cuplikan "minggu depan" sebelum masuk episode berikutnya. */
export const Teaser: React.FC<{ episode: number; onDone: () => void }> = ({ episode, onDone }) => {
  const { lang, tr } = useLanguage();
  const base = TEASERS[episode];
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!base) return onDone();
    const id = setTimeout(() => setReady(true), 2600);
    return () => clearTimeout(id);
  }, [base, onDone]);
  if (!base) return null;
  const t = lang === 'id' ? base : (TEASER_LOC[episode]?.[lang] ?? base);
  return (
    <div className="ts" role="dialog" aria-modal="true" aria-label={tr('Cuplikan episode berikutnya', 'Next episode preview', '다음 화 예고', '次回予告')}>
      <style>{CSS}</style>
      <small>{tr('MINGGU DEPAN DI NATIONAL PRODUCER', 'NEXT WEEK ON NATIONAL PRODUCER', '다음 주 NATIONAL PRODUCER 예고', '来週のNATIONAL PRODUCER')}</small>
      <h2>{t.title}</h2>
      {t.lines.map((l, i) => (
        <p key={l} style={{ animationDelay: `${0.5 + i * 0.7}s` }}>{l}</p>
      ))}
      <button type="button" className="game-btn-pink" style={{ marginTop: 14, padding: '10px 26px', borderRadius: 14, fontWeight: 900, opacity: ready ? 1 : 0.3 }} disabled={!ready} onClick={onDone}>
        {tr('Lanjut', 'Continue', '계속하기', '続ける')}
      </button>
    </div>
  );
};
