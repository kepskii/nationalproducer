import React, { useState } from 'react';
import { Crown, Sparkles, Globe, ChevronRight } from 'lucide-react';
import { Trainee } from '../types/game';
import { ProducerRecords } from '../game/achievements';
import {
  TopCenterEntry,
  RecentDebutGroup,
  GlobalDebutTraineeEntry,
} from '../game/globalDebut';
import { CharacterPortrait } from './CharacterPortrait';
import { useLanguage } from '../i18n';

interface GlobalDebutShowcaseProps {
  topCenters: TopCenterEntry[];
  recentGroups: RecentDebutGroup[];
  debutRankings: GlobalDebutTraineeEntry[];
  onOpenDetail: (initialTab: 'CENTERS' | 'GROUPS' | 'MEMBERS') => void;
}

export const GlobalDebutShowcase: React.FC<GlobalDebutShowcaseProps> = ({
  topCenters,
  recentGroups,
  debutRankings,
  onOpenDetail,
}) => {
  const { tr } = useLanguage();
  const [activeTab, setActiveTab] = useState<'CENTERS' | 'GROUPS' | 'MEMBERS'>('CENTERS');

  const latestGroup = recentGroups[0];
  const topDebutMember = debutRankings[0];

  return (
    <div className="w-full rounded-2xl border border-[#e2b55699] bg-gradient-to-b from-[#2e134f]/90 via-[#1e0c38]/90 to-[#140626]/95 p-3.5 text-[#f6e7bd] shadow-[0_4px_20px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-md transition-all">
      {/* Title & Quick Switcher */}
      <div className="flex items-center justify-between gap-2 border-b border-amber-300/20 pb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Globe className="h-4 w-4 text-amber-300 shrink-0 animate-pulse" />
          <span className="font-display text-xs font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-400 truncate">
            {tr('Global Debut Live', 'Global Debut Live', '글로벌 데뷔 라이브')}
          </span>
        </div>

        <div className="flex gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('CENTERS')}
            className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition-all ${
              activeTab === 'CENTERS'
                ? 'bg-amber-300 text-[#250d42] shadow'
                : 'text-purple-200 hover:bg-white/10'
            }`}
          >
            👑 {tr('Top Center', 'Top Center', '센터')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('GROUPS')}
            className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition-all ${
              activeTab === 'GROUPS'
                ? 'bg-amber-300 text-[#250d42] shadow'
                : 'text-purple-200 hover:bg-white/10'
            }`}
          >
            🌟 {tr('Grup Baru', 'New Groups', '신규 그룹')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('MEMBERS')}
            className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition-all ${
              activeTab === 'MEMBERS'
                ? 'bg-amber-300 text-[#250d42] shadow'
                : 'text-purple-200 hover:bg-white/10'
            }`}
          >
            💎 {tr('Member', 'Members', '멤버')}
          </button>
        </div>
      </div>

      {/* Content Preview */}
      <div className="py-2.5">
        {/* PREVIEW 1: TOP 5 CENTER */}
        {activeTab === 'CENTERS' && (
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-200 mb-2">
              <span>{tr('👑 5 Member Center Paling Sering Menang:', '👑 Top 5 Frequent Center Trainees:', '👑 최다 센터 달성 Top 5:')}</span>
              <span className="text-[10px] text-purple-300/70">#1 Center</span>
            </div>

            <div className="grid grid-cols-5 gap-1.5 items-center">
              {topCenters.slice(0, 5).map((c, i) => (
                <div
                  key={c.traineeId}
                  onClick={() => onOpenDetail('CENTERS')}
                  className="flex flex-col items-center cursor-pointer group"
                >
                  <div className="relative">
                    <CharacterPortrait
                      trainee={c.trainee}
                      size="sm"
                      showCrown={i === 0}
                      className="group-hover:scale-105 transition-transform"
                    />
                    <span
                      className={`absolute -top-1.5 -left-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-black shadow ${
                        i === 0
                          ? 'bg-amber-400 text-[#250d42]'
                          : i === 1
                          ? 'bg-slate-300 text-[#1a0f2e]'
                          : i === 2
                          ? 'bg-amber-700 text-amber-100'
                          : 'bg-purple-900 text-purple-200'
                      }`}
                    >
                      {i + 1}
                    </span>
                  </div>
                  <span className="mt-1 text-[10px] font-extrabold text-amber-100 truncate w-full text-center">
                    {c.name.split(' ')[0]}
                  </span>
                  <span className="text-[9px] font-bold text-amber-300/80">
                    {c.centerCount}x
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PREVIEW 2: RECENT DEBUT GROUPS */}
        {activeTab === 'GROUPS' && latestGroup && (
          <div
            onClick={() => onOpenDetail('GROUPS')}
            className="rounded-xl border border-amber-300/30 bg-purple-950/40 p-2.5 cursor-pointer hover:border-amber-300/60 transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-lg">🌟</span>
                <div className="min-w-0">
                  <div className="font-display font-black text-xs text-amber-200 truncate">
                    {latestGroup.debutName}
                  </div>
                  <div className="text-[10px] text-purple-200/80 truncate">
                    Center: <b className="text-amber-100">{latestGroup.centerName}</b> · {latestGroup.producerName}
                  </div>
                </div>
              </div>
              <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300 shrink-0">
                {latestGroup.score.toLocaleString()} pts
              </span>
            </div>
          </div>
        )}

        {/* PREVIEW 3: TOP DEBUT TRAINEE */}
        {activeTab === 'MEMBERS' && topDebutMember && (
          <div
            onClick={() => onOpenDetail('MEMBERS')}
            className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/30 bg-purple-950/40 p-2 cursor-pointer hover:border-amber-300/60 transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CharacterPortrait trainee={topDebutMember.trainee} size="sm" showCrown />
              <div className="min-w-0">
                <div className="text-xs font-black text-amber-100 truncate">
                  🥇 {topDebutMember.name} ({topDebutMember.cat}-Group)
                </div>
                <div className="text-[10px] text-purple-300/80 truncate">
                  {tr('Paling Sering Masuk Top 11 Debut', 'Most Frequent Top 11 Finalist', '최다 Top 11 데뷔')}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono-num text-xs font-black text-amber-300">
                {topDebutMember.debutCount}x Debut
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Button to Open Full Modal */}
      <button
        type="button"
        onClick={() => onOpenDetail(activeTab)}
        className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300/40 bg-gradient-to-r from-amber-400/20 via-purple-900/40 to-amber-400/20 py-2 text-xs font-black tracking-wide text-amber-200 hover:bg-amber-400/30 transition-all cursor-pointer"
      >
        <span>{tr('Cek Lengkap Debut Global & Top Center', 'Check Global Debuts & Top Centers', '글로벌 데뷔 및 센터 전체 보기')}</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
