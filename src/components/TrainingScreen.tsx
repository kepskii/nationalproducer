import React from 'react';
import { GameState, Trainee } from '../types/game';
import { useLanguage } from '../i18n';
import { SceneBackdrop } from './SceneStage';
import {
  SKILL_IDS,
  SKILL_MAX,
  SKILL_POINTS_PER_LEVEL,
  SKILL_POSITION_EXTRA,
  SkillId,
  nextSkillCost,
  skillLevel,
} from '../game/training';

const CSS = `
.tr{position:fixed;inset:0;z-index:90;isolation:isolate;color:#fff;display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px 16px;overflow:auto;animation:tr-in .5s both}
@keyframes tr-in{from{opacity:0}to{opacity:1}}
.tr small{letter-spacing:5px;font-size:11px;color:#ffd54a}
.tr h2{margin:0;font-size:26px;font-weight:900;background:linear-gradient(#fff4d1,#e0b85c);-webkit-background-clip:text;color:transparent}
.tr .bal{display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.35);border:1px solid #e0b85c;border-radius:999px;padding:8px 16px;font-weight:800}
.tr .bal b{color:#ffd54a;font-size:22px}
.tr .gain{font-size:12px;color:#ffe9a8}
.tr .card{width:100%;max-width:420px;border-radius:16px;padding:12px 14px;background:rgba(20,8,40,.72);border:1px solid rgba(255,213,74,.35);display:flex;align-items:center;gap:12px;text-align:left}
.tr .card .ico{font-size:30px}
.tr .card .info{flex:1;min-width:0}
.tr .card .nm{font-weight:900;font-size:15px}
.tr .card .ds{font-size:12px;opacity:.8;margin-top:2px;line-height:1.4}
.tr .pips{display:flex;gap:5px;margin-top:6px}
.tr .pip{width:22px;height:8px;border-radius:4px;background:rgba(255,255,255,.18)}
.tr .pip.on{background:linear-gradient(90deg,#ffd54a,#e0a93a)}
.tr .buy{border-radius:12px;padding:10px 12px;font-weight:800;font-size:13px;border:1px solid #e0b85c;background:linear-gradient(#5b2a8c,#3a1a5e);color:#fff;min-width:78px}
.tr .buy[disabled]{opacity:.4}
.tr .go{background:#fff;color:#471c62;border:0;border-radius:14px;padding:13px 22px;font-weight:800;font-size:14px;width:100%;max-width:420px;margin-top:4px}
.tr .note{font-size:12px;opacity:.75;max-width:420px;line-height:1.5}
`;

const ICON: Record<SkillId, string> = { vocal: '🎤', dance: '💃', rap: '🎧' };

export const TrainingScreen: React.FC<{
  bias: Trainee;
  state: GameState;
  onBuy: (id: SkillId) => void;
  onContinue: () => void;
}> = ({ bias, state, onBuy, onContinue }) => {
  const { tr } = useLanguage();
  const tp = state.trainingPoints ?? 0;
  const name: Record<SkillId, string> = {
    vocal: tr('Vokal', 'Vocal', '보컬', 'ボーカル'),
    dance: tr('Dance', 'Dance', '댄스', 'ダンス'),
    rap: tr('Rap', 'Rap', '랩', 'ラップ'),
  };
  const desc: Record<SkillId, string> = {
    vocal: tr('Suara live lebih stabil di setiap evaluasi.', 'A steadier live voice in every evaluation.', '모든 평가에서 더 안정적인 라이브 보컬.', 'どの評価でもライブ歌唱が安定します。'),
    dance: tr('Koreo lebih tajam dan penuh energi.', 'Sharper, more energetic choreography.', '더 날카롭고 에너지 넘치는 안무.', 'よりシャープで熱量のある振り付け。'),
    rap: tr('Flow rap lebih mantap dan percaya diri.', 'A tighter, more confident rap flow.', '더 단단하고 자신감 있는 랩 플로우.', 'より安定して自信のあるラップ。'),
  };
  const posNote = tr(
    `Di Episode 4, skill yang sama dengan posisi pilihanmu (Vokal/Dance/Rap) memberi bonus tambahan +${SKILL_POSITION_EXTRA.toLocaleString('id-ID')} per level.`,
    `In Episode 4, the skill matching your chosen position (Vocal/Dance/Rap) gives an extra +${SKILL_POSITION_EXTRA.toLocaleString('en-US')} per level.`,
    `4화에서는 선택한 포지션(보컬/댄스/랩)과 같은 스킬이 레벨당 +${SKILL_POSITION_EXTRA.toLocaleString('en-US')}점 추가 보너스를 줍니다.`,
    `第4話では選んだポジション（ボーカル／ダンス／ラップ）と同じスキルが1レベルごとに+${SKILL_POSITION_EXTRA.toLocaleString('en-US')}点の追加ボーナス。`
  );

  return (
    <div className="tr" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      <div style={{ position: 'fixed', inset: 0, zIndex: -1 }}>
        <SceneBackdrop kind="practice" />
      </div>
      <small>{tr('RUANG LATIHAN', 'TRAINING ROOM', '연습실', 'トレーニングルーム')}</small>
      <h2>{tr(`Poles ${bias.name}`, `Polish ${bias.name}`, `${bias.name} 연마하기`, `${bias.name}を磨く`)}</h2>
      <div className="bal">
        <span>{tr('Poin Latihan', 'Training Points', '트레이닝 포인트', 'トレーニングポイント')}</span>
        <b>{tp} TP</b>
      </div>
      {(state.lastTpGain ?? 0) > 0 && (
        <div className="gain">
          {tr(`+${state.lastTpGain} TP dari penampilan terakhirmu`, `+${state.lastTpGain} TP from your last performance`, `직전 무대에서 +${state.lastTpGain} TP`, `直前のステージで+${state.lastTpGain} TP`)}
        </div>
      )}
      {SKILL_IDS.map((id) => {
        const lv = skillLevel(state, id);
        const cost = nextSkillCost(state, id);
        return (
          <div className="card" key={id}>
            <div className="ico">{ICON[id]}</div>
            <div className="info">
              <div className="nm">{name[id]} · Lv {lv}/{SKILL_MAX}</div>
              <div className="ds">{desc[id]}</div>
              <div className="pips">
                {Array.from({ length: SKILL_MAX }, (_, k) => (
                  <span key={k} className={`pip${k < lv ? ' on' : ''}`} />
                ))}
              </div>
            </div>
            <button type="button" className="buy" disabled={cost === null || tp < cost} onClick={() => onBuy(id)}>
              {cost === null ? tr('MAKS', 'MAX', '최대', 'MAX') : `${cost} TP`}
            </button>
          </div>
        );
      })}
      <div className="note">
        {tr(
          `Tiap level skill menambah +${SKILL_POINTS_PER_LEVEL.toLocaleString('id-ID')} poin ke bias di setiap evaluasi dan mendongkrak penilaian kelas Episode 2. TP didapat dari penampilan rhythm, jadi main bagus = latihan lebih banyak.`,
          `Each skill level adds +${SKILL_POINTS_PER_LEVEL.toLocaleString('en-US')} points to your bias in every evaluation and boosts the Episode 2 class assessment. TP comes from rhythm performances, so better play means more training.`,
          `스킬 1레벨마다 모든 평가에서 최애에게 +${SKILL_POINTS_PER_LEVEL.toLocaleString('en-US')}점이 추가되며 2화 클래스 평가에도 도움이 됩니다. TP는 리듬 무대에서 얻으니 잘할수록 더 많이 연습할 수 있어요.`,
          `スキル1レベルごとに全評価で推しに+${SKILL_POINTS_PER_LEVEL.toLocaleString('en-US')}点、第2話のクラス評価にも加点。TPはリズムステージで獲得できるので、上手いほど多く練習できます。`
        )}
        {posNote ? ` ${posNote}` : ''}
      </div>
      <button type="button" className="go" onClick={onContinue}>
        {tr('Selesai Latihan, Lanjut', 'Done Training, Continue', '연습 완료, 계속', 'トレーニング完了、続ける')}
      </button>
    </div>
  );
};
