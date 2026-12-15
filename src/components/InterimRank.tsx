import React, { useEffect, useMemo, useState } from 'react';
import { Trainee } from '../types/game';
import { useLanguage } from '../i18n';
import { Confetti, CountUp } from './Fx';
import { haptic } from '../utils/fx';

/** Urutan sementara berdasarkan poin saat ini (belum ada eliminasi). */
export function interimOrder(trainees: Trainee[]): Trainee[] {
  return [...trainees].filter((t) => !t.eliminated).sort((a, b) => b.points - a.points);
}

export function interimRankOf(trainees: Trainee[], id: string | null): number {
  if (!id) return 0;
  const i = interimOrder(trainees).findIndex((t) => t.id === id);
  return i < 0 ? 0 : i + 1;
}

export type Zone = 'TOP' | 'SAFE' | 'DANGER';
export const CUT_LINE = 66;
export const TOP_N = 11;

/** Zona berdasarkan peringkat (1-based). */
export function zoneOf(rank: number): Zone {
  if (rank <= TOP_N) return 'TOP';
  if (rank <= CUT_LINE) return 'SAFE';
  return 'DANGER';
}

/**
 * Rentang baris yang ditampilkan dalam satu tab (indeks 0-based, end eksklusif).
 * Bila belum "lihat semua": jendela di sekitar bias (jika ada di tab ini), atau baris teratas.
 */
export function visibleRange(total: number, biasIdx: number, expanded: boolean, size = 12): { start: number; end: number } {
  if (expanded || total <= size) return { start: 0, end: total };
  if (biasIdx < 0) return { start: 0, end: size };
  const start = Math.max(0, Math.min(biasIdx - 4, total - size));
  return { start, end: start + size };
}

const CSS = `
.ir{position:fixed;inset:0;z-index:90;background:linear-gradient(#1a0833,#2b0f4d 60%,#160525);color:#fff;display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 16px 18px;overflow:auto;animation:ir-in .5s both}
@keyframes ir-in{from{opacity:0}to{opacity:1}}
.ir *{box-sizing:border-box}
.ir small{letter-spacing:5px;font-size:11px;color:var(--ep-a,#ffd54a)}
.ir h2{margin:0;font-size:22px;font-weight:900;background:linear-gradient(#fff4d1,#e0b85c);-webkit-background-clip:text;color:transparent}
.ir-top{position:sticky;top:0;z-index:5;width:100%;max-width:420px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 0 10px;background:linear-gradient(#1a0833 78%,transparent)}
.ir-hero{width:100%;display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;border:1.5px solid #ffd54a;background:linear-gradient(120deg,rgba(255,213,74,.18),rgba(138,75,184,.25));box-shadow:0 0 22px rgba(255,213,74,.18)}
.ir-hero img{width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid #ffd54a;flex-shrink:0}
.ir-hero .nm{flex:1;min-width:0;text-align:left}
.ir-hero .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ir-hero .nm span{font-size:12px;opacity:.85}
.ir-hero .rk{text-align:right}
.ir-hero .rk strong{display:block;font-size:34px;line-height:1;font-weight:900;color:#ffd54a;font-variant-numeric:tabular-nums}
.ir-chip{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:900}
.ir-chip.up{background:#16a34a;color:#fff}.ir-chip.down{background:#e11d48;color:#fff}.ir-chip.same{background:rgba(255,255,255,.18)}
.ir .go{background:linear-gradient(115deg,#f9e7a6,#e2b556);color:#2b0f45;border:0;border-radius:14px;padding:12px 22px;font-weight:900;font-size:14px;width:100%;flex-shrink:0;box-shadow:0 4px 16px rgba(226,181,86,.35)}
.ir-tabs{display:flex;gap:6px;width:100%;max-width:420px}
.ir-tab{flex:1;border-radius:12px;padding:8px 4px;font-size:12px;font-weight:900;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#e6d8ff;line-height:1.25}
.ir-tab em{display:block;font-style:normal;font-size:10.5px;font-weight:700;opacity:.8}
.ir-tab.on{background:linear-gradient(115deg,#f9e7a6,#e2b556);color:#2b0f45;border-color:#fff0b8}
.ir-tab.danger.on{background:linear-gradient(115deg,#fda4af,#fb7185);color:#3b0a14;border-color:#ffe4e6}
.ir .list{display:flex;flex-direction:column;gap:6px;width:100%;max-width:420px}
.ir .row{display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);animation:ir-row .45s both}
@keyframes ir-row{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
.ir .row.me{background:rgba(255,213,74,.16);border-color:#ffd54a;box-shadow:0 0 16px rgba(255,213,74,.25)}
.ir .row b{width:34px;text-align:center;font-size:16px;color:#ffd54a}
.ir .row img{width:38px;height:38px;border-radius:50%;object-fit:cover;border:1.5px solid #e0b85c}
.ir .row span{flex:1;text-align:left;font-weight:700;font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ir .row em{font-style:normal;font-size:12px;opacity:.8}
.ir .more{width:100%;border:1px dashed rgba(255,255,255,.3);background:transparent;color:#ffe9a8;border-radius:10px;padding:7px;font-size:12px;font-weight:800}
.ir .gap{text-align:center;font-size:11px;opacity:.6;margin:-2px 0}
.ir .note{font-size:12.5px;line-height:1.5;max-width:420px;color:#ffe9a8;margin:0}
.ir details{width:100%;max-width:420px;font-size:12.5px;color:#ffe9a8}
.ir summary{cursor:pointer;font-weight:800;color:#fff}
.ir .cut{text-align:center;font-size:11px;font-weight:800;letter-spacing:2px;color:#fb7185;border-top:2px dashed #fb7185;padding-top:4px;margin:2px 0}
@media (prefers-reduced-motion:reduce){.ir,.ir .row{animation:none}}
`;

export const InterimRank: React.FC<{
  trainees: Trainee[];
  biasId: string | null;
  /** peringkat sebelum Misi Variety & Fan Meeting */
  startRank: number;
  onContinue: () => void;
}> = ({ trainees, biasId, startRank, onContinue }) => {
  const { tr, numLocale } = useLanguage();
  const order = useMemo(() => interimOrder(trainees), [trainees]);
  const biasIdx = order.findIndex((t) => t.id === biasId);
  const rank = biasIdx + 1;
  const bias = biasIdx >= 0 ? order[biasIdx] : null;
  const myZone: Zone = rank ? zoneOf(rank) : 'SAFE';
  const [tab, setTab] = useState<Zone>(myZone);
  const [expanded, setExpanded] = useState(false);
  const moved = startRank && rank ? startRank - rank : 0;
  const safe = rank <= CUT_LINE;

  const zoneRows = useMemo(() => {
    const z: Record<Zone, Trainee[]> = { TOP: [], SAFE: [], DANGER: [] };
    order.forEach((t, i) => z[zoneOf(i + 1)].push(t));
    return z;
  }, [order]);

  // Perayaan: naik peringkat atau masuk Top 11
  const celebrate = rank > 0 && (moved > 0 || myZone === 'TOP') && safe;
  useEffect(() => {
    if (celebrate) haptic([40, 60, 40, 60, 90]);
    else if (rank > CUT_LINE) haptic([120, 80, 120]);
  }, [celebrate, rank]);

  const status = safe
    ? tr(
        `Posisi aman untuk Episode 3 (66 besar). Selisih ${CUT_LINE - rank} tangga dari garis eliminasi.`,
        `A safe spot for Episode 3 (Top 66), ${CUT_LINE - rank} places above the cut line.`,
        `3화(66위 이내) 안전권입니다. 탈락선까지 ${CUT_LINE - rank}계단 여유가 있어요.`,
        `第3話（66位以内）の安全圏。脱落ラインまで${CUT_LINE - rank}位の余裕があります。`
      )
    : tr(
        `Di bawah garis aman 66 besar! Naikkan ${rank - CUT_LINE} posisi di Episode 3 atau tersingkir.`,
        `Below the Top 66 safety line! Climb ${rank - CUT_LINE} places in Episode 3 or be eliminated.`,
        `66위 안전선 아래입니다! 3화에서 ${rank - CUT_LINE}계단을 올려야 탈락을 면합니다.`,
        `66位の安全ラインの下です！第3話で${rank - CUT_LINE}位上げないと脱落します。`
      );

  const tabs: { z: Zone; label: string; range: string }[] = [
    { z: 'TOP', label: tr('Top 11', 'Top 11', '상위 11', 'トップ11'), range: '1–11' },
    { z: 'SAFE', label: tr('Aman', 'Safe', '안전', '安全圏'), range: '12–66' },
    { z: 'DANGER', label: tr('Zona Bahaya', 'Danger Zone', '위험', '危険'), range: '67+' },
  ];
  const visibleTabs = tabs.filter((t) => zoneRows[t.z].length > 0);

  const rows = zoneRows[tab];
  const offset = tab === 'TOP' ? 0 : tab === 'SAFE' ? zoneRows.TOP.length : zoneRows.TOP.length + zoneRows.SAFE.length;
  const idxInTab = rows.findIndex((t) => t.id === biasId);
  const { start, end } = visibleRange(rows.length, idxInTab, expanded);

  return (
    <div className="ir" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      {celebrate && <Confetti delayMs={900} />}

      <div className="ir-top">
        <div style={{ textAlign: 'center' }}>
          <small>{tr('POSISI SEMENTARA', 'INTERIM STANDINGS', '임시 순위', '暫定順位')}</small>
          <h2>{tr('Setelah Episode 2', 'After Episode 2', '2화 이후', '第2話の後')}</h2>
        </div>
        {bias && (
          <div className="ir-hero">
            <img src={`/portraits/${bias.id}.jpg`} alt="" />
            <div className="nm">
              <b>{bias.name}</b>
              <span>{bias.points.toLocaleString(numLocale)} pts</span>
            </div>
            <div className="rk">
              <strong>
                #<CountUp from={startRank || rank} to={rank} />
              </strong>
              <span className={`ir-chip ${moved > 0 ? 'up' : moved < 0 ? 'down' : 'same'}`}>
                {moved > 0 ? `▲ ${moved}` : moved < 0 ? `▼ ${-moved}` : '—'}
              </span>
            </div>
          </div>
        )}
        <button type="button" className="go" onClick={onContinue}>
          {tr('Lanjut ke Episode 3', 'On to Episode 3', '3화로', '第3話へ')}
        </button>
      </div>

      <p className="note" style={{ color: '#fff' }}>
        {moved > 0
          ? tr(`Naik ${moved} posisi sejak Misi Variety & Fan Meeting! `, `Up ${moved} places since the Variety Mission & Fan Meeting! `, `예능 미션과 팬미팅 이후 ${moved}계단 상승! `, `バラエティミッションとファンミーティングで${moved}位アップ！ `)
          : moved < 0
            ? tr(`Turun ${-moved} posisi sejak Misi Variety & Fan Meeting. `, `Down ${-moved} places since the Variety Mission & Fan Meeting. `, `예능 미션과 팬미팅 이후 ${-moved}계단 하락. `, `バラエティミッションとファンミーティングで${-moved}位ダウン。 `)
            : ''}
        {status}
      </p>

      <details>
        <summary>{tr('Cara hitung peringkat', 'How the ranking works', '순위 계산 방법', '順位の計算方法')}</summary>
        <p className="note" style={{ marginTop: 6 }}>
          {tr(
            'Peringkat diurutkan dari total poin vote tiap trainee (audisi, Theme Song, Misi Variety, dan Fan Meeting). Poin terbanyak ada di atas, dan hanya 66 besar yang lanjut ke Episode 3.',
            'Trainees are ranked by their total vote points (audition, Theme Song, Variety Mission and Fan Meeting). The most points sit on top, and only the Top 66 move on to Episode 3.',
            '오디션, 테마송, 예능 미션, 팬미팅의 총 투표 점수 순으로 순위가 정해지며, 3화에는 상위 66명만 진출합니다.',
            'オーディション・テーマソング・バラエティミッション・ファンミーティングの合計投票ポイント順。第3話に進めるのは上位66人だけです。'
          )}
        </p>
      </details>

      <div className="ir-tabs" role="tablist">
        {visibleTabs.map((t) => (
          <button
            key={t.z}
            type="button"
            role="tab"
            aria-selected={tab === t.z}
            className={`ir-tab${t.z === 'DANGER' ? ' danger' : ''}${tab === t.z ? ' on' : ''}`}
            onClick={() => {
              setTab(t.z);
              setExpanded(false);
            }}
          >
            {t.label}
            <em>
              {t.range} · {zoneRows[t.z].length}
            </em>
          </button>
        ))}
      </div>

      <div className="list" key={`${tab}-${expanded}`}>
        {tab === 'DANGER' && (
          <div className="cut">{tr('GARIS ELIMINASI · 66 BESAR', 'CUT LINE · TOP 66', '탈락선 · 66위', '脱落ライン・66位')}</div>
        )}
        {start > 0 && (
          <div className="gap">
            ⋮ {tr(`${start} peringkat di atas`, `${start} ranks above`, `위로 ${start}명`, `上に${start}人`)}
          </div>
        )}
        {rows.slice(start, end).map((t, i) => (
          <div
            key={t.id}
            className={`row${t.id === biasId ? ' me' : ''}`}
            style={{ animationDelay: `${Math.min(i, 12) * 45}ms` }}
          >
            <b>{offset + start + i + 1}</b>
            <img src={`/portraits/${t.id}.jpg`} alt="" loading="lazy" />
            <span>{t.name}</span>
            <em>{t.points.toLocaleString(numLocale)}</em>
          </div>
        ))}
        {end < rows.length && (
          <div className="gap">
            ⋮ {tr(`${rows.length - end} peringkat di bawah`, `${rows.length - end} ranks below`, `아래로 ${rows.length - end}명`, `下に${rows.length - end}人`)}
          </div>
        )}
        {rows.length > end - start && !expanded && (
          <button type="button" className="more" onClick={() => setExpanded(true)}>
            {tr(`Lihat semua (${rows.length})`, `Show all (${rows.length})`, `전체 보기 (${rows.length})`, `すべて表示 (${rows.length})`)}
          </button>
        )}
        {tab === 'SAFE' && zoneRows.DANGER.length > 0 && (
          <div className="cut">{tr('GARIS ELIMINASI · 66 BESAR', 'CUT LINE · TOP 66', '탈락선 · 66위', '脱落ライン・66位')}</div>
        )}
      </div>
    </div>
  );
};
