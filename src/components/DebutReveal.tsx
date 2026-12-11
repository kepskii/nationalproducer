import React, { useEffect, useMemo, useState } from 'react';
import { Crown } from 'lucide-react';
import { buildSpeech } from '../game/drama';
import { Trainee } from '../types/game';
import { GrandStage } from './GrandStage';
import { playMusic, stopMusic } from '../utils/bgm';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n';
import { localizeCountry } from '../i18n/gameData';

interface DebutRevealProps {
  trainees: Trainee[]; // urut peringkat final
  biasId: string | null;
  debutName: string;
  onDone: () => void;
}

const PINK = '#6b2a8a';
const CSS = `
.dr{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#1b072c;color:#fff;overflow-y:auto}
.dr-pyr{background:linear-gradient(180deg,#2e0b48,#4a1568);padding:10px 8px 12px;border-bottom:2px solid #f472b655;display:flex;flex-direction:column;align-items:center;gap:6px}
.dr-row{display:flex;justify-content:center;gap:6px;width:100%;max-width:740px}
.dr-slot{display:flex;flex-direction:column;align-items:center;background:#ffffff14;border:1.5px solid #ffffff30;border-radius:10px;padding:4px 5px;min-width:0;transition:all .3s}
.dr-slot.open{background:#fff;color:#24103A;border-color:#f472b6;box-shadow:0 4px 12px #0004}
.dr-slot.active{border-color:#ffd54a;box-shadow:0 0 0 2px #ffd54a}
.dr-slot img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:top;border:1.5px solid #e9d5ff}
.dr-slot.peak img{width:46px;height:46px;border-color:#ffd54a}
.dr-slot b{font-size:10px;line-height:1.1;margin-top:2px}
.dr-slot span{font-size:9px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:68px}
.dr-main{flex:1;display:flex;flex-direction:column;background:#f8effc;color:#281031}
.dr-photo{flex:1;min-height:220px;position:relative}
.dr-photo img{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(66%,280px);aspect-ratio:1;object-fit:cover;border:4px solid #fff;border-bottom:0;border-radius:999px 999px 0 0;box-shadow:0 0 30px #fff8}
.dr-speech{background:#fff;border-top:3px solid ${PINK};padding:10px 14px;font-size:13px;line-height:1.5;font-weight:600}
.dr-foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px 14px;border-top:2px solid #e6c8f1;background:#fff}
.dr-name{font-size:22px;font-weight:900;color:#6b2882}
.dr-cands{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;text-align:center}
.dr-cands-title{font-size:20px;font-weight:900;letter-spacing:.14em;color:#ffd54a;text-shadow:0 2px 10px #000a}
.dr-cands-sub{font-size:12px;font-weight:700;color:#f3e3ff;text-shadow:0 1px 6px #000a}
.dr-cands-row{display:flex;flex-wrap:nowrap;justify-content:center;gap:5px;width:100%;max-width:420px}
.dr-cand{width:calc((100% - 20px) / 5);min-width:0;background:#1b072ccc;border:2px solid #ffffff44;border-radius:12px;padding:5px;color:#fff;transition:transform .25s,box-shadow .25s,border-color .25s,opacity .25s;opacity:.7}
.dr-cand img{position:static!important;transform:none!important;width:100%!important;aspect-ratio:1;border:0!important;border-radius:8px!important;box-shadow:none!important;object-fit:cover;object-position:top}
.dr-cand span{display:block;font-size:10px;font-weight:800;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dr-cand.bias{border-color:#ffd54a88}
.dr-cand.hot{opacity:1;transform:scale(1.14);border-color:#ffd54a;box-shadow:0 0 18px #ffd54a}
.dr-comeback{background:linear-gradient(90deg,#fff1c2,#ffe0f0);border-top:3px solid #ffd54a;color:#7a1f4d;padding:8px 14px;font-size:12px;font-weight:800;line-height:1.4}
.dr-btn{background:${PINK};color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:800;cursor:pointer}
`;

/** Pengumuman Top 11 berbentuk Piramida 1-4-6: #10 -> #1, lalu kursi terakhir #11 dengan 5 kandidat. */
export const DebutReveal: React.FC<DebutRevealProps> = ({ trainees, biasId, debutName, onDone }) => {
  const { lang, tr, numLocale } = useLanguage();
  const total = Math.min(11, trainees.length);
  // Urutan pengumuman: #10 -> #1, lalu kursi terakhir #11 (diawali 5 kandidat).
  const order = useMemo(() => {
    const top = Array.from({ length: Math.max(0, total - 1) }, (_, i) => total - 1 - i);
    return total >= 11 ? [...top, 11] : top.concat(total ? [total] : []).sort((a, b) => b - a);
  }, [total]);
  const [step, setStep] = useState(0);
  const rank = order[step] ?? 1;
  const lastSeat = total >= 11 && rank === 11;
  const candidates = useMemo(() => {
    const pool = trainees.slice(10, 15);
    const arr = [...pool];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [trainees]);
  const [hot, setHot] = useState(-1);
  const [open, setOpen] = useState(false);
  const [suspense, setSuspense] = useState(false);
  const [season] = useState(() => Math.floor(Math.random() * 154));
  const t = trainees[rank - 1];
  // Grafik peringkat per episode penilaian: Ep3, Ep4, Ep5, dan Ep7 (malam debut).
  const EPS = [3, 4, 5, 7];
  const slots: (number | undefined)[] = EPS.map((_, i) => t.history?.[i]);
  const defined = slots.filter((v): v is number => typeof v === 'number');
  const maxR = Math.max(1, ...defined.map((h) => h - 1));
  const x = (i: number) => 24 + i * (252 / (EPS.length - 1));
  const y = (r: number) => 20 + ((r - 1) / maxR) * 28;
  const pts = slots.map((r, i) => (typeof r === 'number' ? { i, r } : null)).filter((p): p is { i: number; r: number } => !!p);
  const comebackFrom = t.revived && t.eliminatedFromEp ? t.eliminatedFromEp : null;

  useEffect(() => {
    playMusic(open ? 'glory' : 'tense');
    if (open) {
      soundEngine.playCrowdCheer(0.8);
      soundEngine.playFanfare();
    } else {
      soundEngine.playCrowdCheer(0.3);
    }
    return stopMusic;
  }, [open]);

  const next = () => {
    if (!open) {
      if (suspense) return;
      if (lastSeat) {
        // Kursi terakhir: sorot kandidat satu per satu, lalu buka #11.
        setSuspense(true);
        soundEngine.playHeartbeat();
        const winnerIdx = candidates.findIndex((c) => c.id === t.id);
        const seq: number[] = [];
        for (let i = 0; i < 9; i++) seq.push(i % Math.max(1, candidates.length));
        seq.push(winnerIdx >= 0 ? winnerIdx : 0);
        seq.forEach((idx, k) => setTimeout(() => setHot(idx), 450 + k * 380));
        setTimeout(() => soundEngine.playDrumroll(2.6), 700);
        setTimeout(() => {
          setSuspense(false);
          setOpen(true);
        }, 450 + seq.length * 380 + 600);
      } else if (rank === 1) {
        setSuspense(true);
        soundEngine.playHeartbeat();
        setTimeout(() => soundEngine.playDrumroll(2.2), 600);
        setTimeout(() => {
          setSuspense(false);
          setOpen(true);
        }, 2800);
      } else if (rank <= 3) {
        setSuspense(true);
        soundEngine.playDrumroll(1.6);
        setTimeout(() => {
          setSuspense(false);
          setOpen(true);
        }, 1600);
      } else {
        soundEngine.playHeartbeat(0.18);
        setOpen(true);
      }
      return;
    }
    if (step >= order.length - 1) return onDone();
    setStep(step + 1);
    setOpen(false);
  };

  const renderSlot = (slotRank: number, isPeak = false) => {
    const member = trainees[slotRank - 1];
    if (!member) return null;
    const isRevealed = order.indexOf(slotRank) < step || (slotRank === rank && open);
    const isCurrent = slotRank === rank;
    return (
      <div
        key={slotRank}
        className={`dr-slot ${isPeak ? 'peak' : ''} ${isRevealed ? 'open' : ''} ${isCurrent ? 'active' : ''}`}
        style={{ width: isPeak ? 86 : slotRank <= 5 ? 74 : 56 }}
      >
        {isRevealed ? (
          <img src={`/portraits/${member.id}.jpg`} alt={member.name} />
        ) : (
          <div
            style={{
              width: isPeak ? 46 : 34,
              height: isPeak ? 46 : 34,
              borderRadius: '50%',
              background: '#2b0d42',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 900,
              color: '#f9a8d4',
            }}
          >
            ?
          </div>
        )}
        <b>
          {isPeak && <Crown className="inline h-3 w-3 text-amber-400 mr-0.5" />}
          #{slotRank}
        </b>
        <span>{isRevealed ? member.name : '???'}</span>
      </div>
    );
  };

  return (
    <div className="dr" role="dialog" aria-modal="true" aria-label={tr('Pengumuman debut piramida', 'Debut pyramid announcement', '데뷔 피라미드 발표')}>
      <style>{CSS}</style>

      {/* Piramida Top 11 Tersusun Sesuai Peringkat (#1 di puncak, #2-#5, #6-#11) */}
      <div className="dr-pyr">
        <div className="flex w-full max-w-3xl items-center justify-between px-2">
          <span style={{ fontWeight: 900, fontSize: 12, letterSpacing: 1.5, color: '#f9a8d4' }}>
            {tr(`PIRAMIDA TOP 11 · ${debutName}`, `TOP 11 PYRAMID · ${debutName}`, `TOP 11 피라미드 · ${debutName}`)}
          </span>
          <button
            type="button"
            className="dr-btn"
            style={{ background: '#5d2770', fontSize: 11, padding: '4px 10px' }}
            onClick={onDone}
          >
            {tr('Lewati', 'Skip', '건너뛰기')}
          </button>
        </div>

        {/* Baris 1: Peringkat #1 */}
        <div className="dr-row">{renderSlot(1, true)}</div>
        {/* Baris 2: Peringkat #2 - #5 */}
        <div className="dr-row">{[2, 3, 4, 5].map((r) => renderSlot(r))}</div>
        {/* Baris 3: Peringkat #6 - #11 */}
        <div className="dr-row">{[6, 7, 8, 9, 10, 11].map((r) => renderSlot(r))}</div>
      </div>

      {/* Stage Pengumuman Aktif */}
      <div className="dr-main">
        <div className="dr-photo">
          <GrandStage title={debutName} confetti={open} />
          {lastSeat && !open ? (
            <div className="dr-cands">
              <div className="dr-cands-title">
                {tr('KURSI TERAKHIR · #11', 'FINAL SEAT · #11', '마지막 자리 · 11위')}
              </div>
              <div className="dr-cands-sub">
                {tr('5 nama berebut satu kursi debut', '5 names fight for the last debut seat', '5명이 마지막 한 자리를 두고 경쟁')}
              </div>
              <div className="dr-cands-row">
                {candidates.map((c, i) => (
                  <div key={c.id} className={`dr-cand ${hot === i ? 'hot' : ''} ${c.id === biasId ? 'bias' : ''}`}>
                    <img src={`/portraits/${c.id}.jpg`} alt={c.name} />
                    <span>{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <img
              key={t.id}
              src={`/portraits/${t.id}.jpg`}
              alt=""
              style={{ filter: open ? 'none' : 'brightness(0) opacity(.35)' }}
            />
          )}
        </div>
        {open && comebackFrom && (
          <div className="dr-comeback">
            {tr(
              `🔥 Sempat tereliminasi di Episode ${comebackFrom}, lalu bangkit lewat Special Comeback dan berhasil debut!`,
              `🔥 Was eliminated in Episode ${comebackFrom}, then rose again through the Special Comeback and debuted!`,
              `🔥 ${comebackFrom}화에서 탈락했지만 스페셜 컴백으로 돌아와 데뷔에 성공했어요!`
            )}
          </div>
        )}
        {open && (
          <div className="dr-speech">
            “{buildSpeech(t, rank, t.id === biasId, season)}”
          </div>
        )}
        {open && pts.length > 0 && (
          <svg viewBox="0 0 300 72" style={{ width: '100%', maxHeight: 80, flex: 'none', background: '#fff' }}>
            {pts.slice(1).map((p, k) => {
              const a = pts[k];
              const gap = p.i - a.i > 1;
              return (
                <line
                  key={k}
                  x1={x(a.i)}
                  y1={y(a.r)}
                  x2={x(p.i)}
                  y2={y(p.r)}
                  stroke={gap ? '#d4488a' : PINK}
                  strokeWidth="2"
                  strokeDasharray={gap ? '4 3' : undefined}
                />
              );
            })}
            {EPS.map((ep, i) => {
              const r = slots[i];
              return (
                <g key={ep} fontSize="9" fontWeight="700" textAnchor="middle" fill="#5d2770">
                  {typeof r === 'number' ? (
                    <>
                      <circle cx={x(i)} cy={y(r)} r="3" fill={PINK} />
                      <text x={x(i)} y={y(r) - 6}>#{r}</text>
                    </>
                  ) : (
                    t.revived && (
                      <text x={x(i)} y="36" fill="#c2255c">
                        ✕
                      </text>
                    )
                  )}
                  <text x={x(i)} y="68">{tr(`Ep ${ep}`, `Ep ${ep}`, `${ep}화`)}</text>
                </g>
              );
            })}
          </svg>
        )}
        <div className="dr-foot">
          <div>
            <div style={{ fontSize: 12, fontWeight: 800 }}>
              {tr(`Peringkat #${rank}`, `Rank #${rank}`, `${rank}위`)}
              {open &&
                ` · ${localizeCountry(t.country, lang)} · ${t.points.toLocaleString(numLocale)} ${tr('Poin', 'Pts', '점')}`}
            </div>
            <div className="dr-name">{open ? t.name : '? ? ?'}</div>
          </div>
          <button type="button" className="dr-btn" disabled={suspense} onClick={next}>
            {suspense
              ? tr('🥁 Menghitung Suara...', '🥁 Counting Votes...', '🥁 투표 집계 중...')
              : !open
                ? lastSeat
                  ? tr('Umumkan Kursi Terakhir (#11)', 'Reveal the Final Seat (#11)', '마지막 자리(11위) 발표')
                  : tr(`Umumkan #${rank}`, `Reveal #${rank}`, `${rank}위 발표`)
                : step >= order.length - 1
                  ? tr('Menuju Panggung Debut', 'To the Debut Stage', '데뷔 무대로')
                  : tr('Berikutnya', 'Next', '다음')}
          </button>
        </div>
      </div>
    </div>
  );
};
