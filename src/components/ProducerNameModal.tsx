import React, { useState } from 'react';
import { cleanProducerName } from '../game/producerName';
import { useLanguage } from '../i18n';

/** Muncul sekali setelah sign in pertama: pemain memilih nama produser sendiri (bukan nama Google). */
export const ProducerNameModal: React.FC<{ initial?: string; canSkip?: boolean; onSave: (name: string) => void; onClose?: () => void }> = ({
  initial = '',
  canSkip = false,
  onSave,
  onClose,
}) => {
  const { tr } = useLanguage();
  const [v, setV] = useState(initial);
  const clean = cleanProducerName(v);
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (clean) onSave(clean);
        }}
        className="w-full max-w-sm rounded-3xl border border-amber-300/60 bg-gradient-to-b from-[#34165a] to-[#170a2c] p-6 text-center text-[#f6e7bd] shadow-[0_12px_50px_rgba(0,0,0,.6)]"
      >
        <div className="text-[11px] font-bold tracking-[4px] text-amber-300">{tr('SELAMAT DATANG', 'WELCOME', '환영합니다')}</div>
        <h2 className="mt-1 text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#fff4d1] to-[#e0b85c]">
          {tr('Nama Produser', 'Producer Name', '프로듀서 이름')}
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-purple-100/90">
          {tr(
            'Nama ini tampil di papan peringkat global. Pakai nama panggung, bukan nama asli, agar privasimu aman.',
            'This name appears on the global leaderboard. Use a stage name, not your real name, to keep your privacy.',
            '이 이름은 글로벌 순위표에 표시됩니다. 개인정보 보호를 위해 실명 대신 활동명을 사용하세요.'
          )}
        </p>
        <input
          autoFocus
          value={v}
          maxLength={20}
          onChange={(e) => setV(e.target.value)}
          placeholder={tr('mis. Producer Aurora', 'e.g. Producer Aurora', '예: Producer Aurora')}
          className="mt-4 w-full rounded-xl border border-amber-300/50 bg-black/40 px-4 py-3 text-center text-base font-bold text-white outline-none focus:border-amber-300"
        />
        <div className="mt-1 text-[10px] text-purple-300/70">{clean.length}/20</div>
        <button
          type="submit"
          disabled={!clean}
          className="mt-4 w-full rounded-xl bg-gradient-to-b from-amber-200 to-amber-400 py-3 text-sm font-black text-[#250d42] disabled:opacity-40"
        >
          {tr('Simpan Nama', 'Save Name', '이름 저장')}
        </button>
        {canSkip && onClose && (
          <button type="button" onClick={onClose} className="mt-2 text-xs text-purple-300 underline">
            {tr('Batal', 'Cancel', '취소')}
          </button>
        )}
      </form>
    </div>
  );
};
