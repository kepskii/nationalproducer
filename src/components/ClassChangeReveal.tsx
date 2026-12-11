import React from 'react';
import { useLanguage } from '../i18n';
import { Trainee } from '../types/game';

const GRADE_COLOR: Record<string, string> = { A: '#ffd54a', B: '#7fd1ff', C: '#9be7a8', D: '#f4a261', F: '#ff8fa3' };

const Chip: React.FC<{ g: string }> = ({ g }) => (
  <b style={{ display: 'inline-block', minWidth: 24, textAlign: 'center', borderRadius: 8, padding: '2px 6px', background: GRADE_COLOR[g] ?? '#fff', color: '#2a0f47' }}>{g}</b>
);

const Row: React.FC<{ t: Trainee; bias: boolean; biasTag: string }> = ({ t, bias, biasTag }) => {
  const path = t.gradeLog && t.gradeLog.length ? t.gradeLog : [t.grade];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderTop: '1px solid #ffffff18', background: bias ? '#ffd54a22' : undefined }}>
      <img src={`/portraits/${t.id}.jpg`} alt="" loading="lazy" style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top' }} />
      <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 700 }}>{t.name}{bias ? biasTag : ''}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {path.map((g, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={{ opacity: 0.7 }}>›</span>}
            <Chip g={g} />
          </React.Fragment>
        ))}
      </span>
    </div>
  );
};

/** Jejak kelas tiap peserta selama game sampai malam debut (mis. D › B › A). */
export const ClassChangeReveal: React.FC<{ trainees: Trainee[]; biasId: string | null; onDone: () => void }> = ({ trainees, biasId, onDone }) => {
  const { tr } = useLanguage();
  const debut = trainees.slice(0, 11);
  const others = trainees.slice(11, 24);
  const biasTag = tr(' (bias)', ' (bias)', ' (최애)');
  return (
    <div role="dialog" aria-modal="true" aria-label={tr('Perubahan kelas', 'Class journey', '등급 변화')} style={{ position: 'fixed', inset: 0, zIndex: 60, overflowY: 'auto', background: 'linear-gradient(#12041f,#2a0f47)', color: '#fff', padding: '18px 12px 30px' }}>
      <div style={{ maxWidth: 480, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', letterSpacing: 4, fontSize: 11, color: '#ffd54a' }}>
          {tr('MALAM DEBUT', 'DEBUT NIGHT', '파이널 데뷔 나이트')}
        </div>
        <h2 style={{ textAlign: 'center', fontSize: 26, fontWeight: 900, margin: '2px 0 10px' }}>
          {tr('Perjalanan Kelas', 'Class Journey', '등급 변동 히스토리')}
        </h2>
        <button type="button" className="game-btn-pink" onClick={onDone} style={{ display: 'block', margin: '0 auto 12px', padding: '10px 28px', borderRadius: 14, fontWeight: 900 }}>
          {tr('Lanjut', 'Continue', '계속하기')}
        </button>
        <div style={{ background: '#ffffff12', borderRadius: 14, padding: 10, marginBottom: 12 }}>
          <b style={{ color: '#ffd54a', fontSize: 13 }}>{tr('11 Member Debut', '11 Debut Members', '11인 데뷔 멤버')}</b>
          {debut.map((t) => <Row key={t.id} t={t} bias={t.id === biasId} biasTag={biasTag} />)}
        </div>
        {others.length > 0 && (
          <div style={{ background: '#ffffff0c', borderRadius: 14, padding: 10 }}>
            <b style={{ color: '#f9a8d4', fontSize: 13 }}>{tr('Finalis Lainnya', 'Other Finalists', '기타 파이널리스트')}</b>
            {others.map((t) => <Row key={t.id} t={t} bias={t.id === biasId} biasTag={biasTag} />)}
          </div>
        )}
      </div>
    </div>
  );
};
