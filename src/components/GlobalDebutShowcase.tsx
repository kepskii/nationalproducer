import React, { useState } from 'react';
import { Globe, ChevronRight } from 'lucide-react';
import { TopCenterEntry, RecentDebutGroup, GlobalDebutTraineeEntry } from '../game/globalDebut';
import { CharacterPortrait } from './CharacterPortrait';
import { useLanguage } from '../i18n';

type Tab = 'CENTERS' | 'GROUPS' | 'MEMBERS';

interface GlobalDebutShowcaseProps {
  topCenters: TopCenterEntry[];
  recentGroups: RecentDebutGroup[];
  debutRankings: GlobalDebutTraineeEntry[];
  onOpenDetail: (initialTab: Tab) => void;
}

/** Widget ringkas "Global Debut": semua angka berasal dari data pemain sungguhan. */
export const GlobalDebutShowcase: React.FC<GlobalDebutShowcaseProps> = ({ topCenters, recentGroups, debutRankings, onOpenDetail }) => {
  const { tr } = useLanguage();
  const [tab, setTab] = useState<Tab>('CENTERS');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'CENTERS', label: `👑 ${tr('Center', 'Centers', '센터')}` },
    { id: 'GROUPS', label: `🌟 ${tr('Grup', 'Groups', '그룹')}` },
    { id: 'MEMBERS', label: `💎 ${tr('Member', 'Members', '멤버')}` },
  ];

  const empty = (
    <div className="py-5 text-center text-[12px] leading-relaxed text-purple-200/80">
      {tr(
        'Belum ada data global. Selesaikan satu musim sambil login, dan namamu jadi yang pertama di sini!',
        'No global data yet. Finish a season while signed in and be the first one here!',
        '아직 글로벌 데이터가 없습니다. 로그인한 상태로 한 시즌을 완료해 첫 번째 기록을 남겨 보세요!'
      )}
    </div>
  );

  const list = tab === 'CENTERS' ? topCenters : tab === 'MEMBERS' ? debutRankings.slice(0, 5) : [];
  const medal = ['bg-amber-400 text-[#250d42]', 'bg-slate-300 text-[#1a0f2e]', 'bg-amber-700 text-amber-100', 'bg-purple-900 text-purple-200', 'bg-purple-900 text-purple-200'];

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-amber-300/50 bg-gradient-to-b from-[#2e134f]/95 to-[#140626]/95 text-[#f6e7bd] shadow-[0_6px_24px_rgba(0,0,0,.45)]">
      <div className="flex items-center justify-between gap-2 px-3.5 pt-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <Globe className="h-4 w-4 shrink-0 text-amber-300" />
          <span className="truncate text-[13px] font-black tracking-wide text-amber-200">
            {tr('Debut Global', 'Global Debuts', '글로벌 데뷔')}
          </span>
        </div>
        <span className="rounded-full border border-amber-300/30 px-2 py-0.5 text-[9px] font-bold tracking-wider text-purple-200/80">
          {tr('DATA PEMAIN', 'PLAYER DATA', '플레이어 데이터')}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1 px-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg py-1.5 text-[11px] font-extrabold transition-colors ${
              tab === t.id ? 'bg-amber-300 text-[#250d42]' : 'bg-white/5 text-purple-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-3.5 pb-1 pt-3">
        {tab !== 'GROUPS' && list.length === 0 && empty}

        {tab !== 'GROUPS' && list.length > 0 && (
          <ol className="flex flex-col gap-1.5">
            {list.map((c, i) => {
              const count = tab === 'CENTERS' ? (c as TopCenterEntry).centerCount : (c as GlobalDebutTraineeEntry).debutCount;
              const max = tab === 'CENTERS' ? (list[0] as TopCenterEntry).centerCount : (list[0] as GlobalDebutTraineeEntry).debutCount;
              return (
                <li key={c.traineeId} onClick={() => onOpenDetail(tab)} className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-white/5 px-2 py-1.5">
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${medal[i]}`}>{i + 1}</span>
                  <CharacterPortrait trainee={c.trainee} size="sm" showCrown={i === 0 && tab === 'CENTERS'} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-extrabold text-amber-100">{c.name}</div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40">
                      <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500" style={{ width: `${Math.max(8, (count / Math.max(1, max)) * 100)}%` }} />
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-black text-amber-300">
                    {count}× {tab === 'CENTERS' ? 'Center' : 'Debut'}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        {tab === 'GROUPS' && recentGroups.length === 0 && empty}
        {tab === 'GROUPS' && recentGroups.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {recentGroups.slice(0, 3).map((g) => (
              <li key={g.id} onClick={() => onOpenDetail('GROUPS')} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-white/5 px-2.5 py-2">
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-black text-amber-200">{g.debutName}</div>
                  <div className="truncate text-[10px] text-purple-200/80">
                    Center <b className="text-amber-100">{g.centerName}</b> · {g.producerName}
                  </div>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-amber-300">{g.score.toLocaleString('id-ID')}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={() => onOpenDetail(tab)}
        className="flex w-full items-center justify-center gap-1.5 border-t border-amber-300/20 py-2.5 text-[12px] font-black text-amber-200 transition-colors hover:bg-amber-300/10"
      >
        {tr('Lihat lengkap', 'See full ranking', '전체 보기')}
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
