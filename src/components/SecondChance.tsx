import React, { useEffect, useState } from 'react';
import { drawRescued, rescueCandidates, resolveSecondChance } from '../game/secondChance';
import { Trainee } from '../types/game';
import { playMusic, stopMusic } from '../utils/bgm';
import { Farewell } from './Farewell';
import { BonusGame } from './minigames/BonusGame';

const CSS = `
.sc{min-height:100dvh;padding:20px 12px;background:linear-gradient(180deg,#1c0828,#58217b);color:#fff;text-align:center}
.sc button{border:0;border-radius:12px;font-weight:900;cursor:pointer}
.sc-cta{background:#fff;color:#471c62;padding:12px 26px;font-size:15px}
.sc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;max-width:520px;margin:14px auto}
.sc .sc-pick{background:#ffffff14;color:#fff;padding:8px 4px;border:2px solid transparent;font-size:11px}
.sc img{width:58px;height:58px;border-radius:50%;object-fit:cover;object-position:top;display:block;margin:0 auto 4px}
.sc-slot{max-width:280px;margin:16px auto;padding:18px;border-radius:18px;border:3px solid #ffd54a;background:#ffffff14}
.sc .sc-slot img{width:120px;height:120px}
`;

interface SecondChanceProps {
  trainees: Trainee[];
  biasId: string | null;
  onDone: (trainees: Trainee[]) => void;
}

export const SecondChance: React.FC<SecondChanceProps> = ({ trainees, biasId, onDone }) => {
  const [pool] = useState(() => rescueCandidates(trainees));
  const [boost, setBoost] = useState<string | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [shown, setShown] = useState(0);
  const [spin, setSpin] = useState<{ i: number; left: number } | null>(null);
  const [mission, setMission] = useState(false);
  const [result, setResult] = useState<{ trainees: Trainee[]; outIds: string[] } | null>(null);
  const [farewell, setFarewell] = useState(false);
  const byId = (id: string) => trainees.find((t) => t.id === id)!;

  useEffect(() => {
    if (farewell) return;
    playMusic(result ? 'glory' : 'tense');
    return stopMusic;
  }, [Boolean(result), farewell]);

  // Putaran undian: makin lama makin pelan, lalu berhenti di nama terpilih.
  useEffect(() => {
    if (!spin) return;
    const id = setTimeout(() => {
      if (spin.left === 0) {
        setSpin(null);
        setShown((n) => n + 1);
      } else setSpin({ i: spin.i + 1, left: spin.left - 1 });
    }, 60 + Math.max(0, 14 - spin.left) * 28);
    return () => clearTimeout(id);
  }, [spin]);

  const draw = () => {
    if (!saved.length) setSaved(drawRescued(pool, boost));
    setSpin({ i: Math.floor(Math.random() * pool.length), left: 22 });
  };

  if (mission) {
    return (
      <BonusGame
        kind="center"
        onFinish={(bonus) => {
          setResult(resolveSecondChance(trainees, saved, biasId, bonus * 2));
          setMission(false);
        }}
      />
    );
  }
  if (result && farewell) {
    return (
      <Farewell
        members={result.trainees.filter((t) => result.outIds.includes(t.id))}
        biasId={biasId}
        onDone={() => onDone(result.trainees)}
      />
    );
  }

  const current = spin ? pool[spin.i % pool.length] : shown ? byId(saved[shown - 1]) : null;

  return (
    <div className="sc">
      <style>{CSS}</style>
      <div style={{ fontSize: 12, letterSpacing: 3 }}>EPISODE 5</div>
      <h1 style={{ fontSize: 30, fontWeight: 900, margin: '4px 0' }}>Second Chance</h1>

      {result ? (
        <>
          <p>22 finalis menuju Debut Night!</p>
          <div className="sc-grid">
            {result.trainees.slice(0, 22).map((t, i) => (
              <div className="sc-pick" key={t.id} style={{ borderColor: saved.includes(t.id) ? '#ffd54a' : 'transparent' }}>
                <img src={`/portraits/${t.id}.jpg`} alt="" />
                #{i + 1} {t.name}
                {saved.includes(t.id) && <b style={{ display: 'block', color: '#ffd54a' }}>COMEBACK</b>}
              </div>
            ))}
          </div>
          <button type="button" className="sc-cta" onClick={() => setFarewell(true)}>Lanjut</button>
        </>
      ) : (
        <>
          <p style={{ fontSize: 14 }}>
            {saved.length
              ? `Mentor menyelamatkan ${shown}/3 peserta.`
              : 'Mentor akan menyelamatkan 3 dari 11 nama. Pilih satu untuk Suara Produser (peluang 2x).'}
          </p>
          {current && (
            <div className="sc-slot" aria-live="polite">
              <img src={`/portraits/${current.id}.jpg`} alt="" />
              <b style={{ fontSize: 20 }}>{current.name}</b>
              {!spin && <div style={{ color: '#ffd54a', fontWeight: 900 }}>DISELAMATKAN!</div>}
            </div>
          )}
          {shown < 3 ? (
            <button type="button" className="sc-cta" disabled={Boolean(spin)} onClick={draw}>
              {spin ? 'Mengundi…' : `Buka amplop ke-${shown + 1}`}
            </button>
          ) : (
            <button type="button" className="sc-cta" onClick={() => setMission(true)}>Mulai Misi Second Chance</button>
          )}
          <div className="sc-grid">
            {pool.map((t) => {
              const isSaved = saved.slice(0, shown).includes(t.id);
              return (
                <button
                  type="button"
                  key={t.id}
                  className="sc-pick"
                  disabled={saved.length > 0}
                  style={{ borderColor: isSaved ? '#ffd54a' : boost === t.id ? '#fff' : 'transparent' }}
                  onClick={() => setBoost(t.id)}
                >
                  <img src={`/portraits/${t.id}.jpg`} alt="" />
                  {t.name}
                  {boost === t.id && ' ★'}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
