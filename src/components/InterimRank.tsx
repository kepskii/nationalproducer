import React, { useMemo } from 'react';
import { Trainee } from '../types/game';
import { useLanguage } from '../i18n';

/** Urutan sementara berdasarkan poin saat ini (belum ada eliminasi). */
export function interimOrder(trainees: Trainee[]): Trainee[] {
  return [...trainees].filter((t) => !t.eliminated).sort((a, b) => b.points - a.points);
}

export function interimRankOf(trainees: Trainee[], id: string | null): number {
  if (!id) return 0;
  const i = interimOrder(trainees).findIndex((t) => t.id === id);
  return i < 0 ? 0 : i + 1;
}

const CSS = `
.ir{position:fixed;inset:0;z-index:90;background:linear-gradient(#1a0833,#2b0f4d 60%,#160525);color:#fff;display:flex;flex-direction:column;align-items:center;gap:12px;padding:18px 16px;overflow:auto;animation:ir-in .5s both}
@keyframes ir-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ir small{letter-spacing:5px;font-size:11px;color:#ffd54a}
.ir h2{margin:0;font-size:24px;font-weight:900;background:linear-gradient(#fff4d1,#e0b85c);-webkit-background-clip:text;color:transparent}
.ir .go{background:#fff;color:#471c62;border:0;border-radius:14px;padding:13px 22px;font-weight:800;font-size:14px;width:100%;max-width:420px}
.ir .row{display:flex;align-items:center;gap:10px;width:100%;max-width:420px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1)}
.ir .row.me{background:rgba(255,213,74,.16);border-color:#ffd54a}
.ir .row b{width:34px;text-align:center;font-size:16px;color:#ffd54a}
.ir .row img{width:38px;height:38px;border-radius:50%;object-fit:cover;border:1.5px solid #e0b85c}
.ir .row span{flex:1;text-align:left;font-weight:700;font-size:14px}
.ir .row em{font-style:normal;font-size:12px;opacity:.8}
.ir .note{font-size:13px;line-height:1.5;max-width:420px;color:#ffe9a8}
.ir .gap{font-size:12px;opacity:.6}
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
  const rank = order.findIndex((t) => t.id === biasId) + 1;
  const me = order[rank - 1];
  const top = order.slice(0, 5);
  const moved = startRank && rank ? startRank - rank : 0;
  const safe = rank <= 66;

  const status = safe
    ? tr(
        `Posisi aman untuk Episode 3 (66 besar). Selisih ${66 - rank} tangga dari garis eliminasi.`,
        `A safe spot for Episode 3 (Top 66), ${66 - rank} places above the cut line.`,
        `3화(66위 이내) 안전권입니다. 탈락선까지 ${66 - rank}계단 여유가 있어요.`,
        `第3話（66位以内）の安全圏。脱落ラインまで${66 - rank}位の余裕があります。`
      )
    : tr(
        `Di bawah garis aman 66 besar! Naikkan ${rank - 66} posisi di Episode 3 atau tersingkir.`,
        `Below the Top 66 safety line! Climb ${rank - 66} places in Episode 3 or be eliminated.`,
        `66위 안전선 아래입니다! 3화에서 ${rank - 66}계단을 올려야 탈락을 면합니다.`,
        `66位の安全ラインの下です！第3話で${rank - 66}位上げないと脱落します。`
      );

  return (
    <div className="ir" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      <small>{tr('POSISI SEMENTARA', 'INTERIM STANDINGS', '임시 순위', '暫定順位')}</small>
      <h2>{tr('Setelah Episode 2', 'After Episode 2', '2화 이후', '第2話の後')}</h2>
      {top.map((t, i) => (
        <div key={t.id} className={`row${t.id === biasId ? ' me' : ''}`}>
          <b>{i + 1}</b>
          <img src={`/portraits/${t.id}.jpg`} alt="" />
          <span>{t.name}</span>
          <em>{t.points.toLocaleString(numLocale)}</em>
        </div>
      ))}
      {rank > 5 && me && (
        <>
          <div className="gap">⋮</div>
          <div className="row me">
            <b>{rank}</b>
            <img src={`/portraits/${me.id}.jpg`} alt="" />
            <span>{me.name}</span>
            <em>{me.points.toLocaleString(numLocale)}</em>
          </div>
        </>
      )}
      <p className="note">
        {moved > 0
          ? tr(`Naik ${moved} posisi sejak Misi Variety & Fan Meeting! `, `Up ${moved} places since the Variety Mission & Fan Meeting! `, `예능 미션과 팬미팅 이후 ${moved}계단 상승! `, `バラエティミッションとファンミーティングで${moved}位アップ！ `)
          : moved < 0
            ? tr(`Turun ${-moved} posisi sejak Misi Variety & Fan Meeting. `, `Down ${-moved} places since the Variety Mission & Fan Meeting. `, `예능 미션과 팬미팅 이후 ${-moved}계단 하락. `, `バラエティミッションとファンミーティングで${-moved}位ダウン。 `)
            : ''}
        {status}
      </p>
      <button type="button" className="go" onClick={onContinue}>
        {tr('Lanjut ke Episode 3', 'On to Episode 3', '3화로', '第3話へ')}
      </button>
    </div>
  );
};
