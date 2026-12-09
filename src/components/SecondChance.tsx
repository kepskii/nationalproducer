import React, { useEffect, useState } from 'react';
import { rescueCandidates, revive, simulateStage, StageScore } from '../game/secondChance';
import { Trainee } from '../types/game';
import { playMusic, stopMusic } from '../utils/bgm';
import { GrandStage } from './GrandStage';
import { Chibi } from './RoomScene';

const CSS = `
.sc{min-height:100dvh;padding:20px 12px;background:linear-gradient(180deg,#1c0828,#58217b);color:#fff;text-align:center}
.sc button{border:0;border-radius:12px;font-weight:900;cursor:pointer}
.sc-cta{background:#fff;color:#471c62;padding:12px 26px;font-size:15px}
.sc-cta:disabled{opacity:.45}
.sc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;max-width:560px;margin:14px auto}
.sc .sc-pick{background:#ffffff14;color:#fff;padding:8px 4px;border:2px solid transparent;font-size:11px}
.sc img{width:58px;height:58px;border-radius:50%;object-fit:cover;object-position:top;display:block;margin:0 auto 4px}
.sc-stage{position:relative;height:260px;max-width:540px;margin:12px auto;border-radius:16px;overflow:hidden;border:3px solid #fff}
.sc-dancers{position:absolute;inset:auto 0 12px 0;display:flex;justify-content:space-around;align-items:flex-end}
@keyframes sc-dance{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-16px) rotate(6deg)}}
.sc-card{max-width:540px;margin:8px auto;padding:10px 12px;border-radius:14px;background:#ffffff14;border:1px solid #ffffff28;text-align:left}
.sc-bar{display:flex;align-items:center;gap:8px;font-size:13px}
.sc-bar span{width:120px}
.sc-bar i{display:block;height:14px;border-radius:9px;background:#ffd54a;transition:width .9s ease-out}
.sc-comment{margin:6px 0 0;font-size:12px;line-height:1.45;color:#f3e8ff;font-style:italic}
.sc-win{max-width:440px;margin:10px auto;padding:14px;border-radius:16px;border:3px solid #ffd54a;background:#ffffff14}
.sc .sc-win img{width:92px;height:92px}
`;

const SPEECH = [
  'Aku sudah sempat berkemas… terima kasih sudah memanggilku kembali. Kali ini nggak akan kulepas!',
  'Kesempatan kedua ini bukan keberuntungan buatku, tapi janji. Lihat aku di malam debut Episode 7 ya!',
];

interface SecondChanceProps {
  trainees: Trainee[];
  biasId: string | null;
  onDone: (trainees: Trainee[]) => void;
}

export const SecondChance: React.FC<SecondChanceProps> = ({ trainees, onDone }) => {
  const [pool] = useState(() => rescueCandidates(trainees));
  const [picked, setPicked] = useState<string[]>([]);
  const [step, setStep] = useState<'pick' | 'perform' | 'score' | 'winner'>('pick');
  const [scores, setScores] = useState<StageScore[]>([]);
  const [filled, setFilled] = useState(false);
  const byId = (id: string) => trainees.find((t) => t.id === id)!;

  useEffect(() => {
    playMusic(step === 'winner' ? 'sad' : step === 'pick' ? 'tense' : 'glory');
    return stopMusic;
  }, [step]);

  useEffect(() => {
    if (step === 'perform') {
      const id = setTimeout(() => setStep('score'), 5000);
      return () => clearTimeout(id);
    }
    if (step === 'score') {
      const id = setTimeout(() => setFilled(true), 100);
      return () => clearTimeout(id);
    }
  }, [step]);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 5 ? [...p, id] : p));

  return (
    <div className="sc">
      <style>{CSS}</style>
      <div style={{ fontSize: 12, letterSpacing: 3, fontWeight: 800, color: '#f9a8d4' }}>
        EPISODE 6 · SPECIAL COMEBACK
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 900, margin: '4px 0' }}>Special Comeback · Episode 6</h1>

      {step === 'pick' && (
        <>
          <p style={{ fontSize: 14, maxWidth: 520, margin: '6px auto 12px' }}>
            Semua member yang sudah tereliminasi berhak ikut babak ini. Pilih 5 nama untuk dievaluasi mentor!
          </p>
          <button
            type="button"
            className="sc-cta"
            disabled={picked.length !== 5}
            onClick={() => {
              setScores(simulateStage(trainees, picked));
              setStep('perform');
            }}
          >
            Mulai Evaluasi Otomatis ({picked.length}/5)
          </button>
          <div className="sc-grid">
            {pool.map((t) => (
              <button
                type="button"
                key={t.id}
                className="sc-pick"
                aria-pressed={picked.includes(t.id)}
                style={picked.includes(t.id) ? { borderColor: '#ffd54a', background: '#ffd54a33' } : undefined}
                onClick={() => toggle(t.id)}
              >
                <img src={`/portraits/${t.id}.jpg`} alt="" />
                <div style={{ fontWeight: 800 }}>{t.name}</div>
                <div style={{ fontSize: 10, opacity: 0.75 }}>{t.country} · {t.pos}</div>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 'perform' && (
        <>
          <div className="sc-stage">
            <GrandStage title="SPECIAL COMEBACK · EP 6" />
            <div className="sc-dancers">
              {picked.map((id, i) => (
                <div key={id} style={{ animation: `sc-dance .7s ${i * 0.14}s ease-in-out infinite` }}>
                  <Chibi t={byId(id)} size={58} />
                </div>
              ))}
            </div>
          </div>
          <div style={{ color: '#ffd54a', fontWeight: 900, fontSize: 14, marginBottom: 4 }}>
            ♪ Judul Lagu Comeback: "PHOENIX (Special Comeback Anthem)"
          </div>
          <p aria-live="polite" style={{ fontWeight: 700 }}>
            5 peserta sedang tampil live dengan lagu "PHOENIX"… mentor sedang memberikan penilaian & komentar.
          </p>
        </>
      )}

      {step === 'score' && (
        <>
          <p style={{ fontWeight: 800, color: '#ffd54a' }}>
            Hasil Skor & Komentar Mentor untuk 5 Peserta Comeback
          </p>
          {scores.map((s, i) => {
            const member = byId(s.id);
            return (
              <div
                className="sc-card"
                key={s.id}
                style={i < 2 ? { borderColor: '#ffd54a', background: '#ffd54a1f' } : undefined}
              >
                <div className="sc-bar">
                  <span style={{ color: i < 2 ? '#ffd54a' : '#fff', fontWeight: 900 }}>
                    #{i + 1} {member.name}
                  </span>
                  <div style={{ flex: 1 }}>
                    <i style={{ width: filled ? `${s.score}%` : 0, opacity: i < 2 ? 1 : 0.45 }} />
                  </div>
                  <b style={{ minWidth: 36, textAlign: 'right' }}>{s.score}</b>
                </div>
                <p className="sc-comment">Mentor: {s.comment}</p>
              </div>
            );
          })}
          <button type="button" className="sc-cta" style={{ marginTop: 14 }} onClick={() => setStep('winner')}>
            Umumkan 2 Peserta Comeback
          </button>
        </>
      )}

      {step === 'winner' && (
        <>
          {scores.slice(0, 2).map((s, i) => (
            <div className="sc-win" key={s.id}>
              <img src={`/portraits/${s.id}.jpg`} alt="" />
              <b style={{ fontSize: 20 }}>{byId(s.id).name}</b>
              <div style={{ color: '#ffd54a', fontWeight: 900 }}>COMEBACK · SKOR {s.score}</div>
              <div style={{ fontSize: 12, fontWeight: 800 }}>+2.500 poin dari mentor</div>
              <p style={{ fontSize: 13, margin: '8px 0 0' }}>“{SPEECH[i]}”</p>
            </div>
          ))}
          <p style={{ marginTop: 12 }}>22 finalis + 2 comeback = <b>24 peserta siap tampil di Episode 7 Final!</b></p>
          <button
            type="button"
            className="sc-cta"
            onClick={() => onDone(revive(trainees, scores.slice(0, 2).map((s) => s.id)))}
          >
            Menuju Episode 7 · Evaluasi Debut
          </button>
        </>
      )}
    </div>
  );
};
