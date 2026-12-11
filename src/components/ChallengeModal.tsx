import React from 'react';
import { X } from 'lucide-react';
import { ProducerRecords } from '../game/achievements';
import { CAREER_CHALLENGES, RUN_CHALLENGES, careerProgress } from '../game/challenges';
import { useLanguage } from '../i18n';
import { localizeChallenge } from '../i18n/gameData';

interface ChallengeModalProps {
  records: ProducerRecords;
  onSelect: (id: string | null) => void;
  onClose: () => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({ records, onSelect, onClose }) => {
  const { lang, tr } = useLanguage();
  const prog = careerProgress(records);
  const done = (badge: string) => !!records.unlockedBadges[badge as keyof typeof records.unlockedBadges];
  const careerInfo: Record<string, string> = {
    trio_bias: tr(
      `${Math.min(prog.biases.length, 3)}/3 bias`,
      `${Math.min(prog.biases.length, 3)}/3 picks`,
      `${Math.min(prog.biases.length, 3)}/3 최애`,
      `${Math.min(prog.biases.length, 3)}/3 推し`,
    ),
    three_regions: tr(
      `${prog.regions.length}/3 wilayah (${prog.regions.join(' ') || '-'})`,
      `${prog.regions.length}/3 regions (${prog.regions.join(' ') || '-'})`,
      `${prog.regions.length}/3 지역 (${prog.regions.join(' ') || '-'})`,
      `${prog.regions.length}/3 地域 (${prog.regions.join(' ') || '-'})`,
    ),
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140826]/85 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={tr('Mode Tantangan', 'Challenge Mode', '챌린지 모드', 'チャレンジモード')}
    >
      <div className="game-panel flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b-2 border-pink-100 px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-extrabold text-[#24103A]">
              {tr('Mode Tantangan', 'Challenge Mode', '챌린지 모드', 'チャレンジモード')}
            </h2>
            <p className="text-xs font-semibold text-pink-700">
              {tr(
                'Pilih 1 tantangan untuk game baru berikutnya.',
                'Pick 1 challenge for your next new game.',
                '다음 새 게임에 적용할 챌린지 1개를 선택하세요.',
                '次の新しいゲームに適用するチャレンジを1つ選択してください。',
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup', 'Close', '닫기', '閉じる')}
            className="game-btn-coral inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {RUN_CHALLENGES.map((raw) => {
            const c = localizeChallenge(raw, lang);
            const active = records.activeChallenge === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelect(active ? null : c.id)}
                className={`flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left ${active ? 'border-amber-400 bg-amber-50' : 'border-pink-100 bg-white'}`}
              >
                <span className="text-3xl">{c.icon}</span>
                <span className="min-w-0 flex-1">
                  <b className="block text-sm text-[#24103A]">{c.title} {done(c.badge) && '✅'}</b>
                  <span className="block text-xs text-slate-600">{c.desc}</span>
                </span>
                <span className="shrink-0 text-xs font-black text-pink-700">
                  {active ? tr('AKTIF', 'ACTIVE', '활성', '有効') : tr('Pilih', 'Select', '선택', '選択')}
                </span>
              </button>
            );
          })}
          <p className="pt-2 text-[11px] font-extrabold uppercase tracking-widest text-purple-700">
            {tr('Target Karier (otomatis)', 'Career Targets (auto)', '커리어 목표 (자동)', 'キャリア目標 (自動)')}
          </p>
          {CAREER_CHALLENGES.map((raw) => {
            const c = localizeChallenge(raw, lang);
            return (
              <div key={c.id} className="flex items-center gap-3 rounded-xl border-2 border-purple-100 bg-purple-50/60 p-3">
                <span className="text-3xl">{c.icon}</span>
                <span className="min-w-0 flex-1">
                  <b className="block text-sm text-[#24103A]">{c.title} {done(c.badge) && '✅'}</b>
                  <span className="block text-xs text-slate-600">{c.desc}</span>
                </span>
                <span className="shrink-0 text-xs font-bold text-purple-700">{careerInfo[c.id]}</span>
              </div>
            );
          })}
          <button type="button" onClick={() => onSelect(null)} className="w-full pt-2 text-center text-xs font-bold text-slate-500 underline">
            {tr('Main tanpa tantangan', 'Play without challenge', '챌린지 없이 플레이', 'チャレンジなしでプレイ')}
          </button>
        </div>
      </div>
    </div>
  );
};

