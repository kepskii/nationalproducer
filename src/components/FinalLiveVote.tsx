import React, { useEffect, useState } from 'react';
import { useLanguage } from '../i18n';
import { Ep5Team, Trainee } from '../types/game';

const IMG: Record<number, string> = {
  0: '/assets/performances/np-perf-starlight.webp',
  1: '/assets/performances/np-perf-crown.webp',
  2: '/assets/performances/np-perf-moonlit.webp',
};

/** Foto penampilan: coba muat, ulangi sekali dengan cache-bust, lalu pakai latar gradasi bila tetap gagal. */
const PerfImage: React.FC<{ songId: number }> = ({ songId }) => {
  const base = IMG[songId] ?? IMG[0];
  const [src, setSrc] = useState(base);
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 30%,#6a2bb0,#1c0a38 70%)' }} />;
  }
  return (
    <img
      src={src}
      alt=""
      decoding="async"
      onError={() => (src === base ? setSrc(`${base}?r=${Date.now()}`) : setFailed(true))}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  );
};

const CSS = `
.flv{position:fixed;inset:0;z-index:70;overflow-y:auto;background:radial-gradient(circle at 50% 0,#3a1766,#0b0214 70%);color:#fff;padding:14px 12px 36px;font-family:var(--font-sans)}
.flv-in{max-width:520px;margin:0 auto}
.flv-top{position:sticky;top:0;z-index:3;display:flex;justify-content:center;padding:6px 0 10px;background:linear-gradient(#0b0214f0,#0b021400)}
.flv-btn{border:1px solid #fff0b8;border-radius:999px;padding:10px 26px;font-weight:900;color:#2b0f45;cursor:pointer;
 background:linear-gradient(115deg,#f9e7a6,#e2b556 45%,#fff1b8 60%,#c8942f);box-shadow:0 6px 20px #e2b55655}
.flv-btn.ghost{background:#ffffff18;color:#f6e7bd;border-color:#e2b55688;box-shadow:none}
.flv h2{font-family:var(--font-luxe);letter-spacing:.08em;text-align:center;margin:0;font-size:22px;color:#f6e7bd}
.flv small.k{display:block;text-align:center;letter-spacing:6px;font-size:11px;color:#ffd54a;margin-top:2px}
.flv-card{position:relative;border-radius:16px;overflow:hidden;margin:14px 0;border:1px solid #e2b55666;background:#150528;box-shadow:0 10px 30px #0008;animation:flv-up .6s both}
.flv-card.win{border-color:#ffe08a;box-shadow:0 0 0 1px #ffe08a,0 0 34px #e2b55688}
.flv-img{height:150px;background-size:cover;background-position:center;position:relative}
.flv-img::after{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 40%,#150528)}
.flv-rank{position:absolute;left:10px;top:10px;z-index:2;width:46px;height:56px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;
 background:linear-gradient(#fff6d8,#e2b556);color:#2b0f45;border:2px solid #2b0f45;animation:flv-pop .6s both}
.flv-rank.r2,.flv-rank.r3{background:linear-gradient(#fff,#b9b3c9)}
.flv-title{position:absolute;left:12px;right:12px;bottom:8px;z-index:2;font-weight:900;font-size:17px;text-shadow:0 2px 8px #000}
.flv-title small{display:block;font-weight:600;font-size:11px;opacity:.85}
.flv-rows{padding:4px 12px 12px}
.flv-row{display:flex;justify-content:space-between;align-items:center;padding:7px 10px;margin-top:5px;border-radius:8px;background:#fff;color:#2b0f45;font-size:13px;font-weight:700}
.flv-row b{font-family:var(--font-mono);color:#c2185b;font-size:14px}
.flv-row.tot{background:linear-gradient(90deg,#3a1766,#6a2bb0);color:#fff7dc;font-weight:900}
.flv-row.tot b{color:#ffe08a;font-size:17px}
.flv-bonus{margin:8px 12px 0;padding:8px 10px;border-radius:10px;background:#ffd54a22;border:1px solid #ffd54a66;font-size:12px;font-weight:700;color:#ffe9a8}
.flv-top-m{display:flex;align-items:center;gap:8px;margin:8px 12px 12px;font-size:12px}
.flv-top-m img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:top;border:1.5px solid #ffd54a}
@keyframes flv-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@keyframes flv-pop{0%{transform:scale(0)}70%{transform:scale(1.2)}100%{transform:scale(1)}}
`;

/** Hitung naik 0 -> value */
const Count: React.FC<{ to: number; run: boolean; ms?: number; locale: string }> = ({ to, run, ms = 1300, locale }) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) { setV(0); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run, ms]);
  return <>{v.toLocaleString(locale)}</>;
};

interface Props {
  teams: Ep5Team[];
  trainees: Trainee[];
  biasId: string | null;
  onDone: () => void;
}

/** Pengumuman live voting & skor lagu malam debut (sebelum piramida Top 11). */
export const FinalLiveVote: React.FC<Props> = ({ teams, trainees, biasId, onDone }) => {
  const { tr, numLocale } = useLanguage();
  // urutan tampil: peringkat 3 -> 2 -> 1
  const ordered = [...teams].sort((a, b) => (b.liveBoard?.rank ?? 9) - (a.liveBoard?.rank ?? 9));
  const [step, setStep] = useState(0); // jumlah kartu yang sudah tampil
  const done = step >= ordered.length;

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setStep((s) => s + 1), step === 0 ? 700 : 3600);
    return () => clearTimeout(id);
  }, [step, done]);

  useEffect(() => {
    if (step < 2) return;
    const el = document.querySelectorAll('.flv-card')[step - 1];
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [step]);

  const nameOf = (id: string) => trainees.find((t) => t.id === id)?.name ?? '-';

  return (
    <div className="flv" role="dialog" aria-modal="true" aria-label={tr('Live voting malam debut', 'Debut night live voting', '데뷔 밤 실시간 투표')}>
      <style>{CSS}</style>
      <div className="flv-in">
        <div className="flv-top">
          {done ? (
            <button type="button" className="flv-btn" onClick={onDone}>
              {tr('Lanjut ke Piramida Debut', 'Continue to Debut Pyramid', '데뷔 피라미드로 이동')}
            </button>
          ) : (
            <button type="button" className="flv-btn ghost" onClick={() => setStep(ordered.length)}>
              {tr('Lewati ›', 'Skip ›', '건너뛰기 ›')}
            </button>
          )}
        </div>
        <small className="k">{tr('MALAM DEBUT', 'DEBUT NIGHT', '파이널 데뷔 나이트')}</small>
        <h2>{tr('LIVE VOTING & SKOR LAGU', 'LIVE VOTING & SONG SCORES', '실시간 투표 & 곡별 점수')}</h2>

        {ordered.slice(0, step).map((tm) => {
          const b = tm.liveBoard!;
          const win = b.rank === 1;
          const latest = ordered[step - 1] === tm;
          return (
            <div key={tm.songId} className={`flv-card ${win ? 'win' : ''}`}>
              <div className="flv-img">
                <PerfImage songId={tm.songId} />
                <div className={`flv-rank r${b.rank}`}>{b.rank}</div>
                <div className="flv-title">
                  {tm.title}
                  <small>
                    {tm.isPlayer
                      ? tr(`${tm.name} (tim kamu)`, `${tm.name} (your team)`, `${tm.name} (내 팀)`, `${tm.name} (あなたのチーム)`)
                      : tm.name}
                  </small>
                </div>
              </div>
              <div className="flv-rows">
                <div className="flv-row">
                  <span>{tr('Vote Penonton Studio', 'Studio Audience Votes', '현장 관객 투표', 'スタジオ現場投票')}</span>
                  <b><Count to={b.audience} run={latest || done} locale={numLocale} /></b>
                </div>
                <div className="flv-row">
                  <span>{tr('Hasil Streaming', 'Streaming Score', '음원 스트리밍 점수', 'ストリーミングスコア')}</span>
                  <b><Count to={b.streaming} run={latest || done} locale={numLocale} /></b>
                </div>
                <div className="flv-row">
                  <span>{tr('Vote Online', 'Online Votes', '온라인 투표', 'オンライン投票')}</span>
                  <b><Count to={b.online} run={latest || done} locale={numLocale} /></b>
                </div>
                <div className="flv-row tot">
                  <span>{tr('TOTAL', 'TOTAL', '총점', '合計')}</span>
                  <b><Count to={b.total} run={latest || done} locale={numLocale} /></b>
                </div>
              </div>
              {win && (
                <div className="flv-bonus">
                  {tr(
                    '🏆 LAGU PERINGKAT 1! Setiap penampil mendapat bonus +20.000 poin.',
                    '🏆 #1 SONG! Every performer receives a +20,000 pts bonus.',
                    '🏆 1위 곡! 해당 무대 전원 +20,000점 보너스 획득.',
                    '🏆 1位楽曲！全出演者に+20,000点ボーナス。',
                  )}
                </div>
              )}
              <div className="flv-top-m">
                <img src={`/portraits/${b.topMemberId}.jpg`} alt="" />
                <span>
                  {tr('Vote tertinggi lagu ini:', 'Song’s top-voted member:', '곡 내 최다 득표자:', '楽曲内最多得票者:')}{' '}
                  <b>{nameOf(b.topMemberId)}</b>
                  {b.topMemberId === biasId ? tr(' (bias kamu!)', ' (your bias!)', ' (내 최애!)', ' (あなたの推し!)') : ''} ·{' '}
                  <b style={{ color: '#ffe08a' }}>+5{tr('.000', ',000', ',000', ',000')}</b>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
