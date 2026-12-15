import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Flame, Globe2, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n';
import { localizeArch, localizeCountry, localizePos } from '../i18n/gameData';
import { fetchGlobalTraineeStats, TraineeGlobalStat } from '../game/globalStats';
import { buildGlobalDebutRankings, buildGlobalPickRankings } from '../game/globalDebut';
import { RegionCode, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { CozyCounterShell } from './CozyCounterShell';
import { haptic, reducedMotion } from '../utils/fx';

const GROUP_THEME: Record<RegionCode, [string, string]> = {
  K: ['#4263ff', '#1b1a66'],
  J: ['#e04aa8', '#561248'],
  G: ['#14b88a', '#06443a'],
};

const CAROUSEL_CSS = `
.gc{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:10px 11% 14px;margin:0 -8px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.gc::-webkit-scrollbar{display:none}
.gc-tile{flex:0 0 min(76%,300px);scroll-snap-align:center;text-align:left;border:2px solid rgba(255,255,255,.18);border-radius:22px;padding:16px 16px 14px;color:#fff;position:relative;overflow:hidden;
  transform:scale(.88);opacity:.55;filter:saturate(.7);transition:transform .35s cubic-bezier(.2,1,.3,1),opacity .3s,filter .3s,box-shadow .3s}
.gc-tile.on{transform:scale(1);opacity:1;filter:none;border-color:#ffd54a;box-shadow:0 14px 34px rgba(36,16,58,.45),0 0 0 3px rgba(255,213,74,.35)}
.gc-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%);transform:translateX(-120%);pointer-events:none}
.gc-tile.on::after{animation:gc-shine 3.2s ease-in-out infinite}
@keyframes gc-shine{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
.gc-lab{display:inline-block;padding:3px 10px;border-radius:8px;background:rgba(255,255,255,.18);font-weight:900;font-size:11px;letter-spacing:1px}
.gc-ttl{margin:12px 0 4px;font-size:22px;font-weight:900;line-height:1.1}
.gc-desc{font-size:12.5px;line-height:1.5;font-weight:600;opacity:.9;min-height:56px}
.gc-ports{display:flex;margin:12px 0 10px}
.gc-ports>div{margin-left:-10px;border-radius:9999px;box-shadow:0 0 0 2px rgba(255,255,255,.9)}
.gc-ports>div:first-child{margin-left:0}
.gc-start{display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;padding:9px;font-weight:900;font-size:13px;background:linear-gradient(115deg,#f9e7a6,#e2b556);color:#2b0f45;opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s}
.gc-tile.on .gc-start{opacity:1;transform:none}
.gc-dots{display:flex;justify-content:center;gap:7px;margin-top:-2px}
.gc-dots i{width:8px;height:8px;border-radius:9999px;background:#d9c7f5;transition:all .25s}
.gc-dots i.on{width:24px;background:#e2b556}
@media (prefers-reduced-motion:reduce){.gc-tile,.gc-start{transition:none}.gc-tile.on::after{animation:none}}
`;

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
  const [groupFocus, setGroupFocus] = useState(0);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollRaf = useRef(0);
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
              'Geser kartu, ketuk kartu yang menyala',
              'Swipe the cards, tap the highlighted one',
              '카드를 넘기고, 강조된 카드를 탭하세요'
            )}
          </div>
        }
      >
        <style>{CAROUSEL_CSS}</style>
        <div
          className="gc"
          role="listbox"
          aria-label={tr('Pilih grup', 'Choose a group', '그룹 선택')}
          onScroll={(e) => {
            const box = e.currentTarget;
            cancelAnimationFrame(scrollRaf.current);
            scrollRaf.current = requestAnimationFrame(() => {
              const mid = box.scrollLeft + box.clientWidth / 2;
              let best = 0;
              let bestD = Infinity;
              tileRefs.current.forEach((el, i) => {
                if (!el) return;
                const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
                if (d < bestD) {
                  bestD = d;
                  best = i;
                }
              });
              setGroupFocus((cur) => {
                if (cur !== best) haptic(8);
                return best;
              });
            });
          }}
        >
          {regionMeta.map((grp, i) => {
            const sampleTrainees = grp.samples
              .map((id) => trainees.find((t) => t.id === id))
              .filter((t): t is Trainee => Boolean(t));
            const [c1, c2] = GROUP_THEME[grp.code];
            const on = i === groupFocus;
            return (
              <button
                key={grp.code}
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
                type="button"
                role="option"
                aria-selected={on}
                className={`gc-tile${on ? ' on' : ''}`}
                style={{ background: `linear-gradient(160deg, ${c1}, ${c2})` }}
                onClick={() => {
                  if (on) {
                    setQuery('');
                    onSelectRegion(grp.code);
                  } else {
                    setGroupFocus(i);
                    tileRefs.current[i]?.scrollIntoView({
                      behavior: reducedMotion() ? 'auto' : 'smooth',
                      inline: 'center',
                      block: 'nearest',
                    });
                  }
                }}
              >
                <span className="gc-lab">{grp.groupLabel}</span>
                <div className="gc-ttl">{grp.title}</div>
                <div className="gc-desc">{grp.desc}</div>
                <div className="gc-ports">
                  {sampleTrainees.map((st) => (
                    <div key={st.id}>
                      <CharacterPortrait trainee={st} size="xs" />
                    </div>
                  ))}
                </div>
                <div className="mb-2 text-[11px] font-extrabold tracking-wider text-white/80">{grp.badge}</div>
                <div className="gc-start">
                  <Sparkles className="h-4 w-4" />
                  <span>{tr('Mulai · Pilih Grup', 'Start · Select Group', '시작 · 그룹 선택')}</span>
                </div>
              </button>
            );
          })}
        </div>
        <div className="gc-dots" aria-hidden="true">
          {regionMeta.map((g, i) => (
            <i key={g.code} className={i === groupFocus ? 'on' : ''} />
          ))}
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
