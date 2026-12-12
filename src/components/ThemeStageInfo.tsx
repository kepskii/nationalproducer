import React from 'react';
import { Grade, Trainee } from '../types/game';
import { useLanguage } from '../i18n';

/** Kelas → tier panggung (Tier 1 paling depan/tengah, Tier 5 paling belakang) dan detik kemunculan di video. */
export const TIER_OF: Record<Grade, number> = { A: 1, B: 2, C: 3, D: 4, F: 5 };
/** Detik kemunculan tiap tier pada video PICK THE XI (10 detik): tier atas muncul lebih dekat ke akhir sorotan. */
export const APPEAR_SECOND: Record<number, number> = { 1: 7, 2: 5, 3: 4, 4: 2, 5: 1 };

export const stageInfoFor = (grade: Grade) => {
  const tier = TIER_OF[grade] ?? 5;
  return { tier, second: APPEAR_SECOND[tier] };
};

const CSS = `
.tsi{position:fixed;inset:0;z-index:92;background:radial-gradient(ellipse at 50% 30%,#3b1a5e,#120622 70%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;overflow:auto}
.tsi small{letter-spacing:5px;font-size:11px;color:#ffd54a}
.tsi h2{font-size:26px;font-weight:900;margin:0}
.tsi p{font-size:15px;line-height:1.6;max-width:340px;margin:0}
.tsi .stage{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;max-width:340px;margin:6px 0}
.tsi .tier{height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#d9c8f0}
.tsi .tier.me{background:linear-gradient(#ffe9a8,#e0b85c);color:#2a1740;border-color:#ffd54a;box-shadow:0 0 18px rgba(255,213,74,.55)}
.tsi button{background:#fff;color:#471c62;border:0;border-radius:14px;padding:13px 30px;font-weight:900}
`;

export const ThemeStageInfo: React.FC<{ bias: Trainee; onContinue: () => void }> = ({ bias, onContinue }) => {
  const { tr } = useLanguage();
  const { tier, second } = stageInfoFor(bias.grade);
  const mm = `0:${String(second).padStart(2, '0')}`;
  // Panggung berundak: tier 1 di puncak (paling sempit), tier 5 di dasar (paling lebar)
  const width = (t: number) => `${46 + t * 11}%`;
  return (
    <div className="tsi" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      <small>{tr('POSISI PANGGUNG', 'STAGE POSITION', '무대 위치')}</small>
      <h2>{tr(`Kelas ${bias.grade}`, `Class ${bias.grade}`, `${bias.grade}클래스`)}</h2>
      <p>
        {tr(
          `${bias.name} muncul di video evaluasi pada detik ke-${second} (${mm}), di posisi panggung Tier ${tier} dari 5.`,
          `${bias.name} appears in the evaluation video at ${mm}, standing on Stage Tier ${tier} of 5.`,
          `${bias.name}는 평가 영상 ${mm} 지점에서 무대 ${tier}단(총 5단)에 서 있습니다.`
        )}
      </p>
      <div className="stage" aria-label="stage tiers">
        {[1, 2, 3, 4, 5].map((t) => (
          <div key={t} className={`tier${t === tier ? ' me' : ''}`} style={{ width: width(t) }}>
            Tier {t} · {tr('Kelas', 'Class', '클래스')} {(['A', 'B', 'C', 'D', 'F'] as const)[t - 1]}
            {t === tier ? ` · ${bias.name.split(' ')[0]}` : ''}
          </div>
        ))}
      </div>
      <p style={{ opacity: 0.7, fontSize: 13 }}>
        {tr(
          'Semakin tinggi kelasnya, semakin dekat ke pusat panggung dan sorotan kamera.',
          'The higher the class, the closer to center stage and the camera spotlight.',
          '클래스가 높을수록 센터와 카메라 조명에 가깝습니다.'
        )}
      </p>
      <button type="button" onClick={onContinue}>
        {tr('Lanjut Episode 3 · Group Battle', 'Continue to Episode 3 · Group Battle', '3화로 이동 · 그룹 배틀')}
      </button>
    </div>
  );
};
