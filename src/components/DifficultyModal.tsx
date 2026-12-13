import React from 'react';
import { X } from 'lucide-react';
import { DIFFICULTIES } from '../game/difficulty';
import { tr } from '../i18n';
import { localizeDifficulty } from '../i18n/gameData';
import { Difficulty } from '../types/game';

interface DifficultyModalProps {
  onSelect: (d: Difficulty) => void;
  onClose: () => void;
}

const DIFF_TXT: Record<string, [() => string, () => string]> = {
  NORMAL: [
    () => localizeDifficulty('NORMAL'),
    () => tr(
      'Skor minigame cukup besar memengaruhi vote. Biasmu punya peluang debut yang realistis. 1× Planet Pass menyelamatkan bias dari eliminasi.',
      'Minigame scores noticeably affect votes. Your bias has a realistic shot at debuting. One Planet Pass saves your bias from elimination.',
      '미니게임 점수가 투표에 꽤 영향을 줍니다. 내 최애가 데뷔할 현실적인 기회가 있어요. 플래닛 패스 1회로 탈락을 막을 수 있습니다.',
      'ミニゲームのスコアが投票にしっかり影響します。推しがデビューできる現実的なチャンスあり。プラネットパス1回で脱落を回避できます。'
    ),
  ],
  HARD: [
    () => localizeDifficulty('HARD'),
    () => tr(
      'Skor minigame jauh lebih kecil pengaruhnya. Butuh tiket dan permainan hampir sempurna. Bias bisa tersingkir tanpa penyelamat.',
      'Minigame scores matter far less. You need tickets and near-perfect play. Your bias can be eliminated with no safety net.',
      '미니게임 점수의 영향이 훨씬 작습니다. 티켓과 거의 완벽한 플레이가 필요해요. 최애가 구제 없이 탈락할 수 있습니다.',
      'ミニゲームのスコアの影響はかなり小さめ。チケットとほぼ完璧なプレイが必要です。推しは救済なしで脱落する可能性があります。'
    ),
  ],
  NIGHTMARE: [
    () => localizeDifficulty('NIGHTMARE'),
    () => tr(
      'Hampir mustahil. Sad ending sangat mungkin. Debut di sini adalah legenda.',
      'Nearly impossible. A sad ending is very likely. Debuting here is legendary.',
      '거의 불가능. 새드 엔딩 가능성이 매우 높습니다. 여기서의 데뷔는 전설이에요.',
      'ほぼ不可能。バッドエンドの可能性大。ここでのデビューは伝説です。'
    ),
  ],
};

export const DifficultyModal: React.FC<DifficultyModalProps> = ({ onSelect, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-[#140826]/85 p-3 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-label="Pilih Kesulitan"
  >
    <div className="game-panel flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-extrabold text-[#24103A]">{tr('Pilih Kesulitan', 'Choose Difficulty', '난이도 선택', '難易度を選択')}</h2>
          <p className="text-xs font-semibold text-pink-700">{tr('Makin sulit, makin besar peluang sad ending.', 'The harder it is, the likelier a sad ending.', '어려울수록 새드 엔딩 확률이 높아집니다.', '難しいほどバッドエンドの確率が上がります。')}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={tr('Tutup', 'Close', '닫기', '閉じる')} className="game-btn-coral inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {DIFFICULTIES.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onSelect(d.id)}
            className="flex w-full items-center gap-3 rounded-xl border-2 border-pink-100 bg-white p-3 text-left hover:border-amber-400 hover:bg-amber-50"
          >
            <span className="text-3xl">{d.icon}</span>
            <span className="min-w-0 flex-1">
              <b className="block text-sm text-[#24103A]">{DIFF_TXT[d.id]?.[0]() ?? d.title}</b>
              <span className="block text-xs text-slate-600">{DIFF_TXT[d.id]?.[1]() ?? d.desc}</span>
            </span>
            <span className="shrink-0 text-xs font-black text-pink-700">{tr('Mulai', 'Start', '시작', 'スタート')}</span>
          </button>
        ))}
      </div>
    </div>
  </div>
);
