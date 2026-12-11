import React, { useEffect } from 'react';
import { useLanguage } from '../i18n';
import { Trainee } from '../types/game';
import { playMusic, stopMusic } from '../utils/bgm';

const CSS = `
.fw{position:fixed;inset:0;z-index:55;overflow:auto;background:#1c0828;color:#fff;padding:20px 12px 40px;text-align:center}
.fw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-width:760px;margin:14px auto}
.fw-card{background:#ffffff12;border:1px solid #ffffff2e;border-radius:14px;padding:10px;animation:fw-in .7s both}
.fw-card img{width:72px;height:72px;border-radius:50%;object-fit:cover;object-position:top;filter:grayscale(.7)}
.fw-hug{max-width:560px;margin:6px auto;padding:8px 12px;border-radius:12px;background:#ffffff14;font-size:13px;animation:fw-in .7s both}
.fw-e{position:absolute;right:8px;top:6px;font-size:18px}
.fw-card{position:relative}
.fw button{background:#8a4bb8;color:#fff;border:0;border-radius:12px;padding:12px 28px;font-weight:900}
@keyframes fw-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
`;

/** Layar perpisahan untuk peserta yang gugur. */
export const Farewell: React.FC<{ members: Trainee[]; biasId: string | null; onDone: () => void }> = ({ members, biasId, onDone }) => {
  const { tr } = useLanguage();
  useEffect(() => {
    playMusic('sad');
    return stopMusic;
  }, []);
  const words = [
    tr('Panggung ini selesai, mimpimu belum.', 'This stage ends, but your dream is not over.', '이 무대는 끝났지만 꿈은 끝나지 않았어요.'),
    tr('Peringkat hanya mencatat malam ini, bukan seberapa jauh kamu bisa pergi.', 'Rankings only record tonight, never how far you will go.', '순위는 오늘 밤의 기록일 뿐, 앞으로 나아갈 길을 정하진 못해요.'),
    tr('Kamu pulang membawa suara yang lebih berani.', 'You walk away with a braver voice than before.', '이전보다 훨씬 단단해진 목소리를 안고 돌아갑니다.'),
    tr('Air matamu bukti kamu sudah memberi semuanya.', 'Your tears prove you gave every ounce of yourself.', '흘린 눈물은 최선을 다했다는 가장 뜨거운 증거예요.'),
    tr('Sampai jumpa di panggung berikutnya.', 'See you again on the next stage.', '다음 무대에서 꼭 다시 만나요.'),
    tr('Ada orang yang mulai bermimpi karena melihatmu.', 'Someone out there started dreaming because of you.', '당신을 보며 새로운 꿈을 꾸기 시작한 사람이 있어요.'),
    tr('Istirahat dulu, jangan berhenti.', 'Take a breath, then keep moving forward.', '잠시 쉬어가더라도 절대 멈추지 마세요.'),
    tr('Bakatmu tidak ikut tereliminasi.', 'Your talent was never eliminated.', '당신의 재능까지 탈락한 것은 아니에요.'),
    tr('Terima kasih sudah membuat musim ini berwarna.', 'Thank you for filling this season with your colors.', '이번 시즌을 아름답게 빛내줘서 고마워요.'),
    tr('Mentor akan ingat kerja kerasmu.', 'The mentors will always remember how hard you worked.', '멘토들도 당신의 노력을 영원히 기억할 거예요.'),
    tr('Jalanmu berbeda, bukan berakhir.', 'Your path simply turns, it never ends.', '조금 다른 길로 갈 뿐, 끝이 아닙니다.'),
  ];
  const hugs = [
    tr('berpelukan sambil menangis', 'shared a tearful hug', '눈물 속에서 서로를 끌어안았습니다'),
    tr('saling menguatkan', 'comforted each other', '서로에게 따뜻한 위로를 건넸습니다'),
    tr('berjanji bertemu lagi di panggung lain', 'promised to meet again on another stage', '다른 무대에서 꼭 다시 만나자고 약속했습니다'),
    tr('berfoto terakhir bersama', 'took one last photo together', '마지막 기념사진을 함께 찍었습니다'),
  ];
  const list = [...members].sort((a, b) => Number(b.id === biasId) - Number(a.id === biasId));
  return (
    <div className="fw" role="dialog" aria-modal="true" aria-label={tr('Perpisahan', 'Farewell', '작별 인사', '別れの時')}>
      <style>{CSS}</style>
      <h2 style={{ fontSize: 28, fontWeight: 900, margin: 0 }}>{tr('Sampai Jumpa', 'Until Next Time', '다시 만날 날까지', 'また会う日まで')}</h2>
      <p style={{ opacity: 0.8, fontSize: 14 }}>
        {tr(
          `${list.length} peserta mengakhiri perjalanannya di sini.`,
          `${list.length} trainees conclude their journey here.`,
          `${list.length}명의 참가자가 이곳에서 여정을 마무리합니다.`,
          `${list.length}名の練習生がここで旅を終えます。`,
        )}
      </p>
      <button type="button" onClick={onDone}>{tr('Lanjut', 'Continue', '계속하기', '続ける')}</button>
      {list.length >= 2 &&
        Array.from({ length: Math.min(3, Math.floor(list.length / 2)) }, (_, k) => (
          <div className="fw-hug" key={k} style={{ animationDelay: `${0.4 + k * 0.5}s` }}>
            🤗 {list[k * 2].name} {tr('dan', 'and', '과(와)', 'と')} {list[k * 2 + 1].name} {hugs[k % hugs.length]}
          </div>
        ))}
      <div className="fw-grid">
        {list.map((t, i) => (
          <div className="fw-card" key={t.id} style={{ animationDelay: `${Math.min(i, 12) * 0.18}s` }}>
            <span className="fw-e" aria-hidden="true">{['😢', '🥹', '💜', '🤍'][i % 4]}</span>
            <img src={`/portraits/${t.id}.jpg`} alt="" />
            <div style={{ fontWeight: 900, fontSize: 14 }}>{t.name}</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>“{words[i % words.length]}”</div>
          </div>
        ))}
      </div>
    </div>
  );
};
