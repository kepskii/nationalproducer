import React, { useMemo, useState } from 'react';
import { useLanguage } from '../i18n';
import { localizeCountry } from '../i18n/gameData';
import { GameState, Trainee } from '../types/game';
import { EvalKind, resolveRisk, RiskOutcome, ticketValue, TICKETS } from '../game/risk';
import { soundEngine } from '../utils/audio';

const CSS = `
.tk{min-height:100dvh;padding:16px 12px 28px;background:linear-gradient(180deg,#1c0828,#4a1b69);color:#fff}
.tk h1{font-size:25px;font-weight:900;text-align:center;margin:2px 0}
.tk-box{max-width:520px;margin:10px auto;padding:12px;border-radius:14px;background:#ffffff14}
.tk-risk{border:2px solid #ffd54a}
.tk-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #ffffff18;font-size:12px}
.tk-row img{width:36px;height:36px;border-radius:50%;object-fit:cover;object-position:top;flex:none}
.tk-row span{flex:1;min-width:0}
.tk-row button{width:30px;height:30px;border:0;border-radius:9px;font-weight:900;font-size:16px;background:#fff;color:#471c62}
.tk-row button:disabled{opacity:.3}
.tk-row em{font-style:normal;font-weight:900;width:20px;text-align:center}
.tk-danger{color:#ff9db0;font-weight:900}
.tk-cta{display:block;margin:12px auto 0;border:0;border-radius:12px;background:#fff;color:#471c62;font-weight:900;padding:12px 28px}
`;

interface Props {
  trainees: Trainee[];
  state: GameState;
  kind: EvalKind;
  teamIds: string[];
  onConfirm: (tickets: Record<string, number>, outcome: RiskOutcome | null, value: number) => void;
}

/** Jam terakhir voting: tiket vote dan hasil taruhan sebelum hasil dihitung. */
export const TicketScreen: React.FC<Props> = ({ trainees, state, kind, onConfirm }) => {
  const { lang, tr, numLocale } = useLanguage();
  const value = ticketValue(kind);
  const outcome = useMemo(() => resolveRisk(state), [state]);
  const total = TICKETS[kind];
  const [tickets, setTickets] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const used = Object.values(tickets).reduce((s, n) => s + n, 0);
  const alive = useMemo(
    () => {
      // Urutan diacak (stabil selama layar terbuka) supaya posisi asli tidak terbaca
      const arr = trainees.filter((t) => !t.eliminated).map((t) => ({ t }));
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
    [trainees]
  );
  const shown = useMemo(() => {
    if (!search.trim()) return alive;
    const q = search.toLowerCase();
    return alive.filter(
      ({ t }) =>
        t.name.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q) ||
        localizeCountry(t.country, lang).toLowerCase().includes(q)
    );
  }, [alive, search, lang]);

  const change = (id: string, d: number) => {
    if (d > 0 && used >= total) return;
    soundEngine.playTone(d > 0 ? 700 : 450, 0.06);
    setTickets((p) => ({ ...p, [id]: Math.max(0, (p[id] ?? 0) + d) }));
  };

  return (
    <div className="tk">
      <style>{CSS}</style>
      <div style={{ textAlign: 'center', fontSize: 12, letterSpacing: 3 }}>
        {tr('JAM TERAKHIR VOTING', 'FINAL HOUR OF VOTING', '투표 마감 직전')}
      </div>
      <h1>{tr('Tiket Vote', 'Vote Tickets', '투표 티켓')}</h1>
      <p style={{ textAlign: 'center', fontSize: 13, margin: 0 }}>
        {tr('Kamu punya', 'You have', '보유 티켓:')} <b>{total - used}</b>{' '}
        {tr('tiket. Satu tiket =', 'tickets. One ticket =', '장 · 1장당')}{' '}
        <b>+{value.toLocaleString(numLocale)}</b> {tr('vote.', 'votes.', '표.')}
      </p>
      <p style={{ textAlign: 'center', fontSize: 11, opacity: 0.75, margin: '4px 0 0' }}>
        {tr(
          'Posisi & vote saat ini disembunyikan. Pilih peserta yang kamu yakini butuh dorongan.',
          'Current ranks & votes are hidden. Pick contestants you believe need a boost.',
          '현재 순위와 득표수는 비공개입니다. 응원이 필요한 참가자에게 투표하세요.'
        )}
      </p>

      {state.dramaResult && (
        <div className="tk-box tk-risk">
          <b>{state.dramaResult.good ? '🎭 ' : '💔 '}{state.dramaResult.title}</b>
          <div style={{ fontSize: 13, marginTop: 4 }}>{state.dramaResult.text}</div>
          {state.dramaResult.delta !== 0 && (
            <div style={{ fontWeight: 900, marginTop: 4 }} className={state.dramaResult.delta > 0 ? '' : 'tk-danger'}>
              {state.dramaResult.delta > 0 ? '+' : ''}
              {state.dramaResult.delta.toLocaleString(numLocale)} {tr('vote', 'votes', '표', '票')}
            </div>
          )}
        </div>
      )}

      {outcome && outcome.picked === 'bold' && (
        <div className="tk-box tk-risk">
          <b>
            {outcome.success
              ? tr('🎉 Taruhan berhasil', '🎉 Bold gamble succeeded', '🎉 도박 승부수 성공')
              : tr('💥 Taruhan gagal', '💥 Bold gamble failed', '💥 도박 승부수 실패')}
          </b>
          <div style={{ fontSize: 13, marginTop: 4 }}>{outcome.text}</div>
          <div style={{ fontWeight: 900, marginTop: 4 }} className={outcome.success ? '' : 'tk-danger'}>
            {outcome.delta > 0 ? '+' : ''}
            {outcome.delta.toLocaleString(numLocale)} {tr('vote', 'votes', '표', '票')}
          </div>
        </div>
      )}

      <div className="tk-box">
        <div style={{ marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#f9a8d4' }}>
            {tr(
              `Semua Peserta Tampil (${shown.length})`,
              `All Active Trainees (${shown.length})`,
              `참가자 전체 (${shown.length}명)`,
              `参加練習生全体 (${shown.length}名)`,
            )}
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr('Cari nama peserta...', 'Search trainee...', '참가자 이름 검색...', '練習生名を検索...')}
            style={{
              padding: '5px 10px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.25)',
              background: 'rgba(0,0,0,0.3)',
              color: '#fff',
              fontSize: 12,
              width: 160,
            }}
          />
        </div>

        <div style={{ maxHeight: '56vh', overflowY: 'auto', paddingRight: 4 }}>
          {shown.map(({ t }) => (
            <div className="tk-row" key={t.id} style={t.id === state.biasId ? { background: '#ffd54a2b' } : undefined}>
              <img src={`/portraits/${t.id}.jpg`} alt="" loading="lazy" />
              <span>
                {t.name}
                {t.id === state.biasId ? tr(' (bias)', ' (bias)', ' (최애)', ' (推し)') : ''}
                <br />
                <small style={{ opacity: 0.7 }}>{localizeCountry(t.country, lang)}</small>
              </span>
              <button
                type="button"
                aria-label={tr(`Kurangi tiket ${t.name}`, `Remove ticket for ${t.name}`, `${t.name} 티켓 감소`, `${t.name}のチケットを減らす`)}
                disabled={!tickets[t.id]}
                onClick={() => change(t.id, -1)}
              >
                −
              </button>
              <em>{tickets[t.id] ?? 0}</em>
              <button
                type="button"
                aria-label={tr(`Tambah tiket ${t.name}`, `Add ticket for ${t.name}`, `${t.name} 티켓 추가`, `${t.name}のチケットを増やす`)}
                disabled={used >= total}
                onClick={() => change(t.id, 1)}
              >
                +
              </button>
            </div>
          ))}
        </div>
      </div>

      <button type="button" className="tk-cta" onClick={() => onConfirm(tickets, outcome, value)}>
        {used === 0
          ? tr('Lewati, simpan tiket & Mulai Penghitungan', 'Skip, save tickets & Tally Votes', '건너뛰기 & 집계 시작', 'スキップしてチケット保存＆集計開始')
          : tr(`Pakai ${used} tiket & Mulai Penghitungan`, `Use ${used} tickets & Tally Votes`, `${used}장 사용 & 집계 시작`, `${used}枚使用して集計開始`)}
      </button>
    </div>
  );
};
