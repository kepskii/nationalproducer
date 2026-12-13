import React, { useState } from 'react';
import { cleanProducerName } from '../game/producerName';
import { useLanguage } from '../i18n';
import { ProducerAvatar } from './ProducerAvatar';
import { ProducerAvatarModal } from './ProducerAvatarModal';

/** Muncul setelah sign in atau saat edit profil: pemain melihat/mengganti foto profil & nama produser. */
export const ProducerNameModal: React.FC<{
  uid?: string | null;
  initial?: string;
  canSkip?: boolean;
  onSave: (name: string) => void;
  onClose?: () => void;
}> = ({
  uid,
  initial = '',
  canSkip = false,
  onSave,
  onClose,
}) => {
  const { tr } = useLanguage();
  const [v, setV] = useState(initial);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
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
          if (clean) {
            onSave(clean);
          }
        }}
        className="w-full max-w-sm rounded-3xl border border-amber-300/60 bg-gradient-to-b from-[#34165a] to-[#170a2c] p-6 text-center text-[#f6e7bd] shadow-[0_12px_50px_rgba(0,0,0,.6)]"
      >
        <div className="text-[11px] font-bold tracking-[4px] text-amber-300">
          {tr('SELAMAT DATANG', 'WELCOME', '환영합니다', 'ようこそ')}
        </div>
        <h2 className="mt-1 text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#fff4d1] to-[#e0b85c]">
          {tr('Profil Produser', 'Producer Profile', '프로듀서 프로필', 'プロデューサー設定')}
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-purple-100/90">
          {tr(
            'Atur foto profil & nama panggung yang tampil di papan peringkat global.',
            'Set your producer photo and stage name for the global leaderboard.',
            '글로벌 랭킹에 표시될 프로필 사진과 활동명을 설정하세요.',
            'グローバルランキングに表示される写真と活動名を設定します。'
          )}
        </p>

        <div className="mt-4 flex flex-col items-center">
          <ProducerAvatar
            uid={uid}
            size="lg"
            editable
            onClick={() => setAvatarModalOpen(true)}
            alt={tr(
              'Lihat atau ganti foto profil',
              'View or change profile photo',
              '프로필 사진 보기 또는 변경',
              'プロフィール写真を見る・変更'
            )}
          />
          <span className="mt-2 text-[11px] font-semibold text-purple-200/75">
            {tr(
              'Klik foto untuk melihat atau ganti',
              'Tap photo to view or change',
              '사진을 눌러 확인 또는 변경',
              '写真をタップして確認・変更'
            )}
          </span>
        </div>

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
          className="mt-4 w-full rounded-xl bg-gradient-to-b from-amber-200 to-amber-400 py-3 text-sm font-black text-[#250d42] disabled:opacity-40 cursor-pointer"
        >
          {tr('Simpan Profil', 'Save Profile', '프로필 저장', '保存する')}
        </button>
        {canSkip && onClose && (
          <button type="button" onClick={onClose} className="mt-2 text-xs text-purple-300 underline cursor-pointer">
            {tr('Batal', 'Cancel', '취소', 'キャンセル')}
          </button>
        )}
      </form>

      <ProducerAvatarModal
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        uid={uid}
        producerName={clean || null}
      />
    </div>
  );
};
