import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Flame, Globe2, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n';
import { localizeArch, localizeBio, localizeCountry, localizePos } from '../i18n/gameData';
import { fetchGlobalTraineeStats, TraineeGlobalStat } from '../game/globalStats';
import { buildGlobalDebutRankings, buildGlobalPickRankings } from '../game/globalDebut';
import { RegionCode, Trainee } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { CozyCounterShell } from './CozyCounterShell';
import { haptic } from '../utils/fx';
import { IntroBubble } from './IntroBubble';
import { Coverflow } from './Coverflow';
import { SKILL_ORDER, hash32, traineeProfile } from '../game/traineeProfile';

const CAROUSEL_CSS = `
.gc-tile{position:relative;aspect-ratio:3/4.15;border-radius:22px;overflow:hidden;color:#fff;background:#12091f;border:2px solid rgba(255,255,255,.2);box-shadow:0 10px 26px rgba(20,8,38,.45)}
.gc-tile.on{border-color:#ffd54a;box-shadow:0 16px 36px rgba(36,16,58,.55),0 0 0 3px rgba(255,213,74,.4)}
.gc-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%);transform:translateX(-120%);pointer-events:none}
.gc-tile.on::after{animation:gc-shine 3.2s ease-in-out infinite}
@keyframes gc-shine{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
.gc-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0}
.gc-info{position:absolute;left:0;right:0;bottom:0;padding:46px 12px 12px;background:linear-gradient(to top,rgba(10,4,20,.96) 55%,rgba(10,4,20,.82) 72%,transparent)}
.gc-lab{display:inline-block;padding:3px 10px;border-radius:8px;background:rgba(255,255,255,.18);font-weight:900;font-size:11px;letter-spacing:1px}
.gc-ttl{margin:6px 0 2px;font-size:19px;font-weight:900;line-height:1.1}
.gc-desc{font-size:11.5px;line-height:1.4;font-weight:600;opacity:.88;margin-bottom:8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.gc-start{display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;padding:8px;font-weight:900;font-size:13px;background:linear-gradient(115deg,#f9e7a6,#e2b556);color:#2b0f45;opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s}
.gc-tile.on .gc-start{opacity:1;transform:none}
.gc-dots{display:flex;justify-content:center;gap:7px;margin-top:-6px}
.gc-dots i{width:8px;height:8px;border-radius:9999px;background:#d9c7f5;transition:all .25s}
.gc-dots i.on{width:24px;background:#e2b556}

.bc{position:relative;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#2b1250,#150a28);border:2px solid rgba(255,255,255,.16);color:#fff;box-shadow:0 10px 26px rgba(20,8,38,.45)}
.bc.on{border-color:#ffd54a;box-shadow:0 16px 36px rgba(36,16,58,.55),0 0 0 3px rgba(255,213,74,.4)}
.bc.sel{border-color:#ff6fb1;box-shadow:0 16px 36px rgba(36,16,58,.55),0 0 0 3px rgba(255,111,177,.55)}
.bc-ph{position:relative;aspect-ratio:1/1.02;background:#150f22}
.bc-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block}
.bc-ph::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(to top,#150a28,transparent)}
.bc-tags{position:absolute;top:8px;right:8px;z-index:2;display:flex;flex-direction:column;align-items:flex-end;gap:3px}
.bc-tags span{padding:2px 7px;border-radius:999px;font-size:9.5px;font-weight:900;background:rgba(255,255,255,.92);color:#2b0f45}
.bc-nm{position:absolute;left:10px;right:10px;bottom:6px;z-index:2;text-shadow:0 2px 8px #000}
.bc-nm b{display:block;font-size:19px;font-weight:900;line-height:1.1}
.bc-nm span{font-size:11.5px;font-weight:700;opacity:.92}
.bc-body{padding:8px 12px 12px}
.bc-meta{font-size:11.5px;font-weight:700;color:#e6d8ff;line-height:1.45}
.bc-bio{position:relative;margin:8px 0 0;padding:7px 30px 7px 10px;border-radius:12px;border:1px solid rgba(255,225,150,.35);background:rgba(255,255,255,.08);font-size:11px;line-height:1.4;font-style:italic;color:#f1e7ff;display:grid;min-height:0}
.bc-bio::before{content:'';position:absolute;left:14px;top:-6px;width:10px;height:10px;transform:rotate(45deg);background:#2a1347;border-left:1px solid rgba(255,225,150,.35);border-top:1px solid rgba(255,225,150,.35)}
.bc-bio-ghost,.bc-bio-live{grid-area:1/1;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.bc-bio-ghost{visibility:hidden}
.bc-listen{position:absolute;right:5px;top:5px;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;border:1px solid rgba(255,225,150,.5);background:rgba(255,200,87,.18);color:#ffe9a8;cursor:pointer}
.bc-listen:active{transform:scale(.92)}
.bc-exp{margin:6px 0 8px;font-size:11px;line-height:1.4;color:#ffe9a8;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bc-sk{display:grid;grid-template-columns:auto 1fr 26px;align-items:center;gap:3px 8px;font-size:11px;font-weight:800}
.bc-sk .bar{height:7px;border-radius:9999px;background:rgba(255,255,255,.14);overflow:hidden}
.bc-sk .bar i{display:block;height:100%;border-radius:9999px;background:linear-gradient(90deg,#c9a5ff,#ffd54a)}
.bc-sk em{font-style:normal;text-align:right;color:#fff0b8}
.bc-pick{margin-top:9px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;padding:8px;font-weight:900;font-size:13px;background:linear-gradient(115deg,#f9e7a6,#e2b556);color:#2b0f45;opacity:0;transform:translateY(5px);transition:opacity .25s,transform .25s}
.bc.on .bc-pick{opacity:1;transform:none}
.bc.sel .bc-pick{background:linear-gradient(115deg,#ff9ac9,#ff6fb1);color:#fff}
@media (prefers-reduced-motion:reduce){.gc-tile.on::after{animation:none}.gc-start,.bc-pick{transition:none}}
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
  const [biasFocus, setBiasFocus] = useState(0);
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
    // ID roster berurutan menurut kelas (A dulu), jadi urutan tampil diacak stabil agar kelas tidak terbaca
    const shuffled = [...trainees].sort((a, b) => hash32(`ord:${a.id}`) - hash32(`ord:${b.id}`));
    return shuffled.filter((t) => {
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
  const focusIdx = Math.max(0, Math.min(biasFocus, filtered.length - 1));
  const focusedT = filtered[focusIdx] ?? null;

  // masuk grup / ganti pencarian: fokus ke bias terpilih (kalau ada) atau kartu pertama
  useEffect(() => {
    const idx = filtered.findIndex((t) => t.id === biasId);
    setBiasFocus(query.trim() ? 0 : Math.max(0, idx));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegion, query]);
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
        <Coverflow
          items={regionMeta}
          index={groupFocus}
          onIndexChange={(i) => {
            haptic(8);
            setGroupFocus(i);
          }}
          onActivate={(i) => {
            setQuery('');
            onSelectRegion(regionMeta[i].code);
          }}
          getKey={(g) => g.code}
          itemWidth="min(58vw, 240px)"
          ariaLabel={tr('Pilih grup', 'Choose a group', '그룹 선택')}
          renderItem={(grp, i, on) => (
            <div className={`gc-tile${on ? ' on' : ''}`}>
              <img className="gc-img" src={`/assets/groups/group-${grp.code.toLowerCase()}.jpg`} alt={grp.title} draggable={false} />
              <div className="gc-info">
                <span className="gc-lab">{grp.groupLabel}</span>
                <span className="ml-2 text-[10.5px] font-extrabold tracking-wider text-white/80">{grp.badge}</span>
                <div className="gc-ttl">{grp.title}</div>
                <div className="gc-desc">{grp.desc}</div>
                <div className="gc-start">
                  <Sparkles className="h-4 w-4" />
                  <span>{tr('Mulai · Pilih Grup', 'Start · Select Group', '시작 · 그룹 선택')}</span>
                </div>
              </div>
            </div>
          )}
        />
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
          disabled={!focusedT}
          onClick={() => {
            if (!focusedT) return;
            if (selectedBias?.id === focusedT.id) onConfirmBias();
            else onSelectBias(focusedT.id);
          }}
          className="game-btn-pink w-full rounded-xl px-6 py-2.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {!focusedT
            ? tr('Pilih 1 Bias', 'Pick 1 Bias', '최애 1명 선택', '推しを1名選択')
            : selectedBias?.id === focusedT.id
              ? tr('Kunci Bias & Mulai Audisi!', 'Lock Bias & Start Audition!', '최애 확정 & 오디션 시작!', '推しを確定＆オーディション開始！')
              : tr(`Pilih ${focusedT.name}`, `Pick ${focusedT.name}`, `${focusedT.name} 선택`, `${focusedT.name}を選ぶ`)}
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

      <style>{CAROUSEL_CSS}</style>
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-sm font-bold text-purple-900/70">
          {tr('Tidak ada peserta yang cocok.', 'No contestants match.', '일치하는 연습생이 없습니다.', '該当する練習生がいません。')}
        </div>
      ) : (
        <Coverflow
          items={filtered}
          index={focusIdx}
          onIndexChange={(i) => {
            haptic(6);
            setBiasFocus(i);
          }}
          onActivate={(i) => onSelectBias(filtered[i].id)}
          getKey={(t) => t.id}
          itemWidth="min(58vw, 236px)"
          ariaLabel={tr('Pilih bias', 'Choose your bias', '최애 선택')}
          renderItem={(t, _i, on) => {
            const isSel = t.id === biasId;
            const dRank = debutRankMap[t.id];
            const pRank = pickRankMap[t.id];
            const prof = traineeProfile(t);
            const skillLabel: Record<string, string> = {
              dance: tr('Dance', 'Dance', '댄스', 'ダンス'),
              vocal: tr('Vokal', 'Vocal', '보컬', 'ボーカル'),
              rap: tr('Rap', 'Rap', '랩', 'ラップ'),
              stage: tr('Stage Presence', 'Stage Presence', '무대 장악력', 'ステージ力'),
            };
            return (
              <div className={`bc${on ? ' on' : ''}${isSel ? ' sel' : ''}`}>
                <div className="bc-ph">
                  <img src={`/portraits/${t.id}.jpg`} alt={t.name} loading="lazy" draggable={false} />
                  <div className="bc-tags">
                    {isSel && <span style={{ background: '#ff6fb1', color: '#fff' }}>✓ {tr('TERPILIH', 'SELECTED', '선택됨', '選択中')}</span>}
                    {dRank && dRank.rank <= 11 && <span>👑 Debut #{dRank.rank}</span>}
                    {pRank && pRank.rank <= 11 && <span>❤️ Pick #{pRank.rank}</span>}
                  </div>
                  <div className="bc-nm">
                    <b>{t.name}</b>
                    <span>
                      {t.age} {tr('thn', 'y/o', '세', '歳')} · {localizeCountry(t.country, lang)}
                    </span>
                  </div>
                </div>
                <div className="bc-body">
                  <div className="bc-meta">
                    {localizePos(t.pos, lang)} · {localizeArch(t.arch, lang)}
                  </div>
                  <IntroBubble
                    text={localizeBio(t, lang)}
                    lang={lang}
                    active={on}
                    listenLabel={tr('Dengar perkenalan', 'Hear intro', '소개 듣기', '自己紹介を聞く')}
                    stopLabel={tr('Hentikan suara', 'Stop audio', '소리 끄기', '音声を止める')}
                  />
                  <div className="bc-exp">
                    🎓{' '}
                    {tr(
                      `${prof.years} tahun berlatih`,
                      `${prof.years} yrs of training`,
                      `연습생 ${prof.years}년차`,
                      `練習生歴${prof.years}年`
                    )}
                  </div>
                  <div className="bc-sk">
                    {SKILL_ORDER.map((k) => (
                      <React.Fragment key={k}>
                        <span>{skillLabel[k]}</span>
                        <span className="bar">
                          <i style={{ width: `${prof.skills[k]}%` }} />
                        </span>
                        <em>{prof.skills[k]}</em>
                      </React.Fragment>
                    ))}
                  </div>
                  <div className="bc-pick">
                    {isSel
                      ? tr('Bias terpilih ✓', 'Bias selected ✓', '선택된 최애 ✓', '選択中の推し ✓')
                      : tr('Ketuk untuk pilih', 'Tap to pick', '탭하여 선택', 'タップして選択')}
                  </div>
                </div>
              </div>
            );
          }}
        />
      )}
      {filtered.length > 1 && (
        <div className="mt-1 text-center text-[11px] font-extrabold text-purple-900/60">
          {focusIdx + 1} / {filtered.length}
        </div>
      )}
    </CozyCounterShell>
  );
};
