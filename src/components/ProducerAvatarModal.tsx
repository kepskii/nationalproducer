import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Check, ImagePlus, Upload, X } from 'lucide-react';
import {
  compressProducerPhoto,
  PRODUCER_AVATARS,
  type ProducerAvatarId,
  resolveProducerAvatarSrc,
  setProducerAvatar,
} from '../game/producerAvatar';
import { useProducerAvatar } from './ProducerAvatar';
import { useLanguage } from '../i18n';

interface ProducerAvatarModalProps {
  open: boolean;
  onClose: () => void;
  uid?: string | null;
  producerName?: string | null;
}

export const ProducerAvatarModal: React.FC<ProducerAvatarModalProps> = ({
  open,
  onClose,
  uid,
  producerName,
}) => {
  const { lang, tr } = useLanguage();
  const activeAvatar = useProducerAvatar(uid);
  const [mode, setMode] = useState<'VIEW' | 'PICK'>('VIEW');
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setMode('VIEW');
      setNotice(null);
      setUploading(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode === 'PICK' && !uploading) {
          setMode('VIEW');
        } else if (!uploading) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mode, uploading, onClose]);

  if (!open) return null;

  const currentSrc = resolveProducerAvatarSrc(activeAvatar);

  const handleSelectPreset = (id: ProducerAvatarId) => {
    setProducerAvatar(uid, id);
    setMode('VIEW');
    setNotice({
      type: 'ok',
      text: tr(
        'Foto profil berhasil diperbarui.',
        'Profile photo updated.',
        '프로필 사진이 변경되었습니다.',
        'プロフィール写真を変更しました。'
      ),
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setNotice(null);
    try {
      const result = await compressProducerPhoto(file, { maxDimension: 256, maxBytes: 52 * 1024 });
      setProducerAvatar(uid, result.dataUrl);
      const kb = Math.max(1, Math.round(result.sizeBytes / 1024));
      setMode('VIEW');
      setNotice({
        type: 'ok',
        text: tr(
          `Foto profil diperbarui (dikompres menjadi ${kb} KB).`,
          `Profile photo updated (compressed to ${kb} KB).`,
          `프로필 사진 적용 완료 (${kb} KB로 경량 압축됨).`,
          `プロフィール写真を更新しました (${kb} KBに圧縮済み)。`
        ),
      });
    } catch {
      setNotice({
        type: 'err',
        text: tr(
          'Gagal memproses gambar. Pilih file foto (JPG, PNG, atau WebP) yang valid.',
          'Could not process image. Please choose a valid JPG, PNG, or WebP photo.',
          '이미지를 처리할 수 없습니다. 올바른 사진 파일을 선택하세요.',
          '画像を処理できませんでした。有効な画像ファイルを選択してください。'
        ),
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Foto Profil Produser', 'Producer Profile Photo', '프로듀서 프로필 사진', 'プロデューサー写真')}
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={() => {
        if (!uploading) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#e2b556]/55 bg-gradient-to-b from-[#2b104b] via-[#1c0935] to-[#130525] p-5 text-[#f6e7bd] shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          {mode === 'PICK' ? (
            <button
              type="button"
              disabled={uploading}
              onClick={() => setMode('VIEW')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-extrabold text-[#ffe9a8] hover:bg-white/10 disabled:opacity-50 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{tr('Kembali', 'Back', '뒤로', '戻る')}</span>
            </button>
          ) : (
            <span className="text-xs font-extrabold tracking-wide text-amber-300">
              {tr('Foto Profil Produser', 'Producer Photo', '프로듀서 사진', 'プロフィール写真')}
            </span>
          )}

          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            aria-label={tr('Tutup', 'Close', '닫기', '閉じる')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className={`mt-3 rounded-xl border px-3.5 py-2 text-xs font-bold ${
              notice.type === 'ok'
                ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                : 'border-rose-400/50 bg-rose-950/60 text-rose-100'
            }`}
          >
            {notice.text}
          </div>
        )}

        {mode === 'VIEW' ? (
          <div className="mt-5 flex flex-col items-center text-center">
            <div className="h-44 w-44 overflow-hidden rounded-3xl border-2 border-[#e2b556]/80 bg-[#140626] shadow-[0_12px_36px_rgba(0,0,0,0.6)] sm:h-52 sm:w-52">
              <img
                src={currentSrc}
                alt={producerName || 'Producer'}
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover object-top"
              />
            </div>

            <div className="mt-3.5 font-display text-lg font-black text-white">
              {producerName || tr('National Producer', 'National Producer', '국민 프로듀서', '国民プロデューサー')}
            </div>

            <div className="mt-5 flex w-full gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 text-xs font-extrabold text-purple-100 hover:bg-white/10 cursor-pointer"
              >
                {tr('Tutup', 'Close', '닫기', '閉じる')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setNotice(null);
                  setMode('PICK');
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] to-[#e2b556] px-4 text-xs font-black text-[#250d42] shadow-sm transition hover:brightness-105 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>{tr('Ganti Foto', 'Change Photo', '사진 변경', '写真を変更')}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div>
              <h3 className="text-sm font-black text-white">
                {tr('Pilih Foto Default', 'Choose Default Photo', '기본 사진 선택', 'デフォルト写真を選択')}
              </h3>
              <p className="mt-0.5 text-xs text-purple-200/80">
                {tr(
                  'Gunakan foto produser bawaan atau unggah foto milikmu sendiri.',
                  'Pick a built-in producer portrait or upload your own photo.',
                  '기본 프로듀서 사진을 고르거나 직접 사진을 업로드하세요.',
                  'デフォルト写真を選ぶか、自分の写真をアップロードできます。'
                )}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-3">
                {(['male', 'female'] as ProducerAvatarId[]).map((id) => {
                  const opt = PRODUCER_AVATARS[id];
                  const selected = activeAvatar === id;
                  const label =
                    lang === 'en'
                      ? opt.labelEn
                      : lang === 'ko'
                        ? opt.labelKo
                        : lang === 'ja'
                          ? opt.labelJa
                          : opt.labelId;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={uploading}
                      onClick={() => handleSelectPreset(id)}
                      className={`group relative flex flex-col items-center gap-2 rounded-2xl border p-2.5 transition cursor-pointer ${
                        selected
                          ? 'border-amber-300 bg-amber-300/15 shadow-[0_0_18px_rgba(226,181,86,0.28)]'
                          : 'border-white/15 bg-black/25 hover:border-amber-300/60 hover:bg-white/5'
                      }`}
                    >
                      <div className="aspect-square w-full overflow-hidden rounded-xl">
                        <img
                          src={opt.src}
                          alt={label}
                          referrerPolicy="no-referrer"
                          className="block h-full w-full object-cover object-top transition duration-200 group-hover:scale-[1.03]"
                        />
                      </div>
                      <span className="flex items-center gap-1 text-xs font-extrabold text-[#ffe9a8]">
                        {selected && <Check className="h-3.5 w-3.5 text-emerald-300" />}
                        <span>{label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handleFileChange(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#e2b556]/60 bg-white/10 px-4 py-2.5 text-xs font-black text-[#fff3c4] transition hover:bg-white/15 disabled:opacity-60 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Upload className="h-4 w-4 animate-bounce" />
                    <span>{tr('Mengompres & menyimpan foto…', 'Compressing & saving photo…', '사진 압축 및 저장 중…', '圧縮・保存中…')}</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-4 w-4 text-amber-300" />
                    <span>{tr('Upload Foto Sendiri', 'Upload Your Own Photo', '직접 사진 업로드', '自分の写真をアップロード')}</span>
                  </>
                )}
              </button>
              <p className="mt-1.5 text-center text-[11px] text-purple-200/70">
                {tr(
                  'Foto otomatis dipotong persegi & dikompres ringan agar aplikasi tetap cepat.',
                  'Photos are automatically square-cropped and compressed to stay lightweight.',
                  '업로드된 사진은 가볍고 빠르게 유지되도록 자동 압축됩니다.',
                  '画像は自動的に正方形へ調整・軽量圧縮されます。'
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
