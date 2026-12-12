import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Flame, Globe2, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n';
import { localizeArch, localizeCountry, localizePos } from '../i18n/gameData';
import { fetchGlobalTraineeStats, TraineeGlobalStat } from '../game/globalStats';
import { buildGlobalDebutRankings, buildGlobalPickRankings } from '../game/globalDebut';
import { RegionCode, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { CozyCounterShell } from './CozyCounterShell';

interface BiasSelectScreenProps {
  trainees: Trainee[];
  selectedRegion: RegionCode | null;
  biasId: string | null;
  onSelectRegion: (region: RegionCode | null) => void;
  onSelectBias: (id: string) => void;
  onConfirmBias: () => void;
  onBack?: () => void;
}

export const BiasSelectScreen: React.FC<BiasSelectScreenProps> = ({
  trainees,
  selectedRegion,
  biasId,
  onSelectRegion,
  onSelectBias,
  onConfirmBias,
  onBack,
}) => {
  const { lang, tr, numLocale } = useLanguage();
  const [query, setQuery] = useState('');
  const [cloudStats, setCloudStats] = useState<TraineeGlobalStat[]>([]);

  useEffect(() => {
    let alive = true;
    fetchGlobalTraineeStats()
      .then((rows) => {
        if (!alive) return;
        setCloudStats(rows);
      })
      .catch(() => {
        // offline or unavailable gracefully ignored on local bias picker
      });
    return () => {
      alive = false;
    };
  }, []);

  const { debutRankMap, pickRankMap } = useMemo(() => {
    const debutRows = buildGlobalDebutRankings(cloudStats, trainees, 'ALL');
    const pickRows = buildGlobalPickRankings(cloudStats, trainees, 'ALL');
    const dMap: Record<string, { rank: number; count: number }> = {};
    const pMap: Record<string, { rank: number; count: number }> = {};
    debutRows.forEach((r) => {
      dMap[r.traineeId] = { rank: r.rank, count: r.debutCount };
    });
    pickRows.forEach((r) => {
      pMap[r.traineeId] = { rank: r.rank, count: r.pickCount };
    });
    return { debutRankMap: dMap, pickRankMap: pMap };
  }, [cloudStats, trainees]);

  const regionMeta = useMemo(
    () => [
      {
        code: 'K' as RegionCode,
        groupLabel: tr('K-GROUP', 'K-GROUP', 'K-그룹'),
        title: tr('Korea (K-Group)', 'Korea (K-Group)', '한국 (K-그룹)'),
        badge: tr('32 KONTESTAN', '32 CONTESTANTS', '32명의 연습생'),
        desc: tr(
          'Vokal solid, rap tajam, & sinkronisasi dance standar K-Pop.',
          'Solid vocals, razor-sharp rap, & standard K-Pop dance synchronization.',
          '탄탄한 보컬, 날카로운 랩, 그리고 완벽한 K-POP 칼군무 실력파.'
        ),
        accent: 'from-blue-600 to-indigo-700',
        samples: ['K01', 'K02', 'K03', 'K04'],
      },
      {
        code: 'J' as RegionCode,
        groupLabel: tr('J-GROUP', 'J-GROUP', 'J-그룹'),
        title: tr('Jepang (J-Group)', 'Japan (J-Group)', '일본 (J-그룹)'),
        badge: tr('32 KONTESTAN', '32 CONTESTANTS', '32명의 연습생'),
        desc: tr(
          'Pesona panggung ikonik, ekspresi menawan, & mental idol klasik.',
          'Iconic stage charm, captivating expressions, & classic idol mentality.',
          '아이코닉한 무대 매력, 다채로운 표정 연기, 그리고 정통 아이돌 정신.'
        ),
        accent: 'from-pink-600 to-rose-600',
        samples: ['J01', 'J02', 'J03', 'J04'],
      },
      {
        code: 'G' as RegionCode,
        groupLabel: tr('G-GROUP', 'G-GROUP', 'G-그룹'),
        title: tr('Global (G-Group)', 'Global (G-Group)', '글로벌 (G-그룹)'),
        badge: tr('32 KONTESTAN', '32 CONTESTANTS', '32명의 연습생'),
        desc: tr(
          'Talenta multinasional (Indonesia, Thailand, Filipina, USA, Eropa).',
          'Multinational talent (Indonesia, Thailand, Philippines, USA, Europe).',
          '다국적 글로벌 인재 (인도네시아, 태국, 필리핀, 미국, 유럽 등).'
        ),
        accent: 'from-emerald-600 to-teal-700',
        samples: ['G01', 'G02', 'G03', 'G09'],
      },
    ],
    [tr]
  );

  const filtered = useMemo(() => {
    if (!selectedRegion) return [];
    const q = query.trim().toLowerCase();
    return trainees.filter((t) => {
      if (t.cat !== selectedRegion) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        localizeCountry(t.country, lang).toLowerCase().includes(q) ||
        t.pos.toLowerCase().includes(q) ||
        localizePos(t.pos, lang).toLowerCase().includes(q)
      );
    });
  }, [trainees, selectedRegion, query, lang]);

  const selectedBias = trainees.find((t) => t.id === biasId && t.cat === selectedRegion) ?? null;
  const activeRegionMeta = regionMeta.find((r) => r.code === selectedRegion) ?? null;

  if (!selectedRegion || !activeRegionMeta) {
    return (
      <CozyCounterShell
        actionsAt="bottom"
        title={tr(
          'Episode 1 · Pilih Grup Dukungan',
          'Episode 1 · Choose Support Group',
          '1화 · 응원 그룹 선택'
        )}
        subtitle={tr(
          'Pilih grup yang ingin kamu dukung: Korea (K), Jepang (J), atau Global (G).',
          'Select the group you want to support: Korea (K), Japan (J), or Global (G).',
          '응원할 그룹을 선택하세요: 한국(K-그룹), 일본(J-그룹), 또는 글로벌(G-그룹).'
        )}
        coachQuote={tr(
          'Belum ada voting maupun peringkat! Tentukan grup pilihanmu dulu sebelum audisi.',
          'No voting or rankings yet! Pick your group first before auditions begin.',
          '아직 투표도 순위도 없습니다! 오디션 전에 먼저 그룹을 선택해 주세요.'
        )}
        onBack={onBack}
        bottomLeft={
          <div className="flex items-center gap-2 text-xs font-extrabold text-purple-900/80">
            <Globe2 className="h-4 w-4 text-pink-600" />
            <span>
              {tr(
                'Tahap 1/2 · Pilih Grup Audisi',
                'Step 1/2 · Choose Audition Group',
                '1/2단계 · 오디션 그룹 선택'
              )}
            </span>
          </div>
        }
        bottomRight={
          <div className="text-xs font-extrabold text-pink-700">
            {tr(
              'Ketuk salah satu kartu grup di atas',
              'Tap one of the group cards above',
              '위 그룹 카드 중 하나를 선택하세요'
            )}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {regionMeta.map((grp) => {
            const sampleTrainees = grp.samples
              .map((id) => trainees.find((t) => t.id === id))
              .filter((t): t is Trainee => Boolean(t));

            return (
              <button
                key={grp.code}
                type="button"
                onClick={() => {
                  setQuery('');
                  onSelectRegion(grp.code);
                }}
                className="group flex flex-col justify-between rounded-2xl border-2 border-purple-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-pink-500 hover:shadow-lg active:scale-95"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-lg bg-gradient-to-r ${grp.accent} px-2.5 py-1 font-mono-num text-[11px] font-extrabold text-white shadow-sm`}
                    >
                      {grp.groupLabel}
                    </span>
                    <span className="font-mono-num text-[11px] font-extrabold text-purple-700">
                      {grp.badge}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-extrabold text-[#24103A] group-hover:text-pink-700">
                    {grp.title}
                  </h2>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-purple-900/75">
                    {grp.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-purple-100 pt-3">
                  <div className="flex -space-x-2">
                    {sampleTrainees.map((st) => (
                      <div key={st.id} className="rounded-full ring-2 ring-white">
                        <CharacterPortrait trainee={st} size="xs" />
                      </div>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-pink-600">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{tr('Pilih Grup →', 'Select Group →', '그룹 선택 →')}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </CozyCounterShell>
    );
  }

  return (
    <CozyCounterShell
      title={tr(
        `Pilih 1 Bias · ${activeRegionMeta.title}`,
        `Pick 1 Bias · ${activeRegionMeta.title}`,
        `최애 1명 선택 · ${activeRegionMeta.title}`
      )}
      subtitle={tr(
        'Tahap Audisi Awal · Belum ada rank & vote. Bias akan mendapat 3–4 anggota random.',
        'Initial Audition Stage · No rank & votes yet. Your bias gets 3–4 random teammates.',
        '1차 오디션 단계 · 아직 순위와 투표가 없습니다. 3~4명의 팀원이 랜덤 배정됩니다.'
      )}
      coachQuote={
        selectedBias
          ? tr(
              `${selectedBias.name} siap audisi! Kunci pilihanmu untuk mengacak anggota tim audisi.`,
              `${selectedBias.name} is ready to audition! Lock in your pick to randomize audition teammates.`,
              `${selectedBias.name} 오디션 준비 완료! 선택을 확정하면 오디션 팀원이 배정됩니다.`
            )
          : tr(
              `Pilih 1 Bias andalanmu dari ${activeRegionMeta.title}!`,
              `Pick your 1 favorite Bias from ${activeRegionMeta.title}!`,
              `${activeRegionMeta.title}에서 나만의 최애 1명을 선택하세요!`
            )
      }
      onBack={() => onSelectRegion(null)}
      bottomLeft={
        selectedBias ? (
          <div className="flex items-center gap-2.5">
            <CharacterPortrait trainee={selectedBias} size="xs" showCrown />
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-[#24103A]">
                <span>{selectedBias.name} ({localizeCountry(selectedBias.country, lang)})</span>
                {debutRankMap[selectedBias.id] && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">
                    👑 {tr(`Debut #${debutRankMap[selectedBias.id].rank}`, `Debut #${debutRankMap[selectedBias.id].rank}`, `데뷔 #${debutRankMap[selectedBias.id].rank}`)} ({debutRankMap[selectedBias.id].count.toLocaleString(numLocale)}x)
                  </span>
                )}
                {pickRankMap[selectedBias.id] && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-black text-pink-800">
                    <Flame className="h-3 w-3 text-pink-600" />
                    {tr(`1-Pick #${pickRankMap[selectedBias.id].rank}`, `1-Pick #${pickRankMap[selectedBias.id].rank}`, `원픽 #${pickRankMap[selectedBias.id].rank}`)} ({pickRankMap[selectedBias.id].count.toLocaleString(numLocale)})
                  </span>
                )}
              </div>
              <div className="text-xs font-semibold text-pink-700">
                {localizePos(selectedBias.pos, lang)} · {localizeArch(selectedBias.arch, lang)}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs font-bold text-purple-900/70">
            {tr(
              `Belum ada Bias dipilih di ${activeRegionMeta.code}-Group (0/1)`,
              `No Bias selected in ${activeRegionMeta.code}-Group yet (0/1)`,
              `${activeRegionMeta.groupLabel}에서 아직 최애를 선택하지 않았습니다 (0/1)`,
              `${activeRegionMeta.groupLabel}でまだ推しが選ばれていません (0/1)`
            )}
          </div>
        )
      }
      bottomRight={
        <button
          type="button"
          disabled={!selectedBias}
          onClick={onConfirmBias}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {selectedBias
            ? tr('Kunci Bias & Mulai Audisi!', 'Lock Bias & Start Audition!', '최애 확정 & 오디션 시작!', '推しを確定＆オーディション開始！')
            : tr('Pilih 1 Bias', 'Pick 1 Bias', '최애 1명 선택', '推しを1名選択')}
        </button>
      }
    >
      {/* Switch Group + Search Row */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onSelectRegion(null)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-extrabold text-purple-900 hover:bg-purple-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{tr(`Ganti Grup (${activeRegionMeta.code})`, `Switch Group (${activeRegionMeta.code})`, `그룹 변경 (${activeRegionMeta.code})`, `グループ変更 (${activeRegionMeta.code})`)}</span>
        </button>

        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-500" />
          <label htmlFor="bias-search-input" className="sr-only">
            {tr('Cari peserta', 'Search contestants', '연습생 검색', '練習生検索')}
          </label>
          <input
            id="bias-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr(
              `Cari nama / posisi di ${activeRegionMeta.title}...`,
              `Search name / position in ${activeRegionMeta.title}...`,
              `${activeRegionMeta.title} 이름 / 포지션 검색...`,
              `${activeRegionMeta.title} 名前・ポジション検索...`
            )}
            className="w-full rounded-xl border-2 border-pink-200 bg-white py-1.5 pl-9 pr-3 text-sm font-semibold text-[#24103A] placeholder-purple-400 focus:border-pink-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Visual Portrait Card Grid */}
      <div className="grid max-h-[54dvh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
        {filtered.map((t) => {
          const isSel = t.id === biasId;
          const dRank = debutRankMap[t.id];
          const pRank = pickRankMap[t.id];
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectBias(t.id)}
              className={`relative flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-transform active:scale-95 ${
                isSel
                  ? 'border-pink-500 bg-pink-50 shadow-md ring-2 ring-pink-300'
                  : 'border-purple-100 bg-white hover:border-pink-300 hover:bg-pink-50/40'
              }`}
            >
              {dRank && dRank.rank <= 11 ? (
                <span className="absolute right-2 top-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-1.5 py-0.5 text-[9px] font-black text-[#250d42] shadow-sm">
                  👑 Debut #{dRank.rank}
                </span>
              ) : pRank && pRank.rank <= 11 ? (
                <span className="absolute right-2 top-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-1.5 py-0.5 text-[9px] font-black text-white shadow-sm">
                  ❤️ Pick #{pRank.rank}
                </span>
              ) : null}
              <CharacterPortrait trainee={t} size="md" showCrown={isSel} />
              <div className="mt-2 flex w-full items-center justify-center gap-1">
                <span className="truncate text-xs font-extrabold text-[#24103A] sm:text-sm">
                  {t.name}
                </span>
                {isSel && <Check className="h-3.5 w-3.5 shrink-0 text-pink-600" />}
              </div>
              <div className="mt-0.5 w-full truncate text-[11px] font-semibold text-purple-800/75">
                {localizeCountry(t.country, lang)} · {localizePos(t.pos, lang)}
              </div>
            </button>
          );
        })}
      </div>
    </CozyCounterShell>
  );
};
