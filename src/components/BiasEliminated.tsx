import React, { useState } from 'react';
import { Trainee } from '../types/game';
import { useLanguage } from '../i18n';
import { SceneBackdrop } from './SceneStage';

const CSS = `
.bo{position:fixed;inset:0;z-index:95;isolation:isolate;color:#fff;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;padding:28px 20px;overflow:auto;animation:bo-in .8s both}
@keyframes bo-in{from{opacity:0}to{opacity:1}}
@keyframes bo-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.bo small{letter-spacing:5px;font-size:11px;color:#ffd54a;margin-top:8vh}
.bo h2{font-size:26px;font-weight:900;margin:0}
.bo .pic{width:120px;height:120px;border-radius:50%;object-fit:cover;filter:grayscale(1) brightness(.85);border:2px solid #777}
.bo p{font-size:15px;line-height:1.65;max-width:340px;margin:0;animation:bo-up .8s both}
.bo .list{display:flex;flex-direction:column;gap:8px;width:100%;max-width:360px;animation:bo-up .8s .3s both}
.bo .row{display:flex;align-items:center;gap:10px;border:1px solid #e0b85c;border-radius:14px;padding:8px 12px;background:linear-gradient(#3a1a5e,#25103d);color:#fff;text-align:left;font-weight:800}
.bo .row img{width:44px;height:44px;border-radius:50%;object-fit:cover}
.bo .row span{display:block;font-size:11px;font-weight:500;color:#ffe9a8}
.bo .go{background:#fff;color:#2a1740;border:0;border-radius:14px;padding:13px 28px;font-weight:900;margin-top:6px}
`;

/** Bias tersingkir: perpisahan, lalu pemain memilih bias pengganti dari peserta yang masih bertahan. */
export const BiasEliminated: React.FC<{
  bias: Trainee;
  episode: number;
  survivors: Trainee[];
  onPick: (t: Trainee) => void;
}> = ({ bias, episode, survivors, onPick }) => {
  const { tr } = useLanguage();
  const [step, setStep] = useState<'bye' | 'pick'>('bye');
  const candidates = survivors.slice(0, 8);
  const cutText = episode <= 3 ? 66 : episode === 4 ? 33 : 22;
  return (
    <div className="bo" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      <div style={{ position: 'fixed', inset: 0, zIndex: -1 }}><SceneBackdrop kind="eliminated" /></div>
      <small>{tr('TERSINGKIR', 'ELIMINATED', '탈락')}</small>
      <img className="pic" src={`/portraits/${bias.id}.jpg`} alt="" />
      <h2>{bias.name}</h2>
      {step === 'bye' ? (
        <>
          <p>
            {tr(
              `Namanya tidak dipanggil. Kursi ${cutText} besar tidak cukup untuk ${bias.name}. Ia membungkuk dalam-dalam di depan kamera, lalu menatapmu: "Terima kasih sudah percaya padaku sampai sini, Producer."`,
              `Her name is never called. The Top ${cutText} wasn't enough for ${bias.name}. She bows deeply to the camera, then looks at you: "Thank you for believing in me this far, Producer."`,
              `이름이 불리지 않았습니다. ${bias.name}에게 ${cutText}위의 문은 열리지 않았습니다. 카메라에 깊이 고개를 숙이고 당신을 바라봅니다. "여기까지 믿어 줘서 고마워요, 프로듀서."`
            )}
          </p>
          <p style={{ opacity: 0.7, fontSize: 13, animationDelay: '.4s' }}>
            {tr(
              'Perjalanan belum berakhir. Kamu masih bisa memilih peserta lain untuk didukung sampai malam debut.',
              'Your journey is not over. You can pick another trainee to support all the way to debut night.',
              '여정은 끝나지 않았습니다. 데뷔의 밤까지 응원할 다른 연습생을 고를 수 있습니다.'
            )}
          </p>
          <button type="button" className="go" onClick={() => setStep('pick')}>
            {tr('Pilih Bias Baru', 'Choose a New Bias', '새 최애 고르기')}
          </button>
        </>
      ) : (
        <>
          <p>{tr('Siapa yang akan kamu dukung sekarang?', 'Who will you support now?', '이제 누구를 응원할까요?')}</p>
          <div className="list">
            {candidates.map((t, i) => (
              <button key={t.id} type="button" className="row" onClick={() => onPick(t)}>
                <img src={`/portraits/${t.id}.jpg`} alt="" />
                <div>
                  #{i + 1} {t.name}
                  <span>{t.grade}-{tr('kelas', 'class', '클래스')} · {t.country}</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
