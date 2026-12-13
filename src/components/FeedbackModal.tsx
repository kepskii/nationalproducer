import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Mail, Send, X } from 'lucide-react';
import { LATEST_RELEASE } from '../data/changelog';
import { useLanguage } from '../i18n';

interface FeedbackModalProps {
  open: boolean;
  producerName?: string | null;
  onClose: () => void;
}

const FEEDBACK_EMAIL = 'Kevinsetyawanvevo@gmail.com';

type FeedbackCategory = 'SUGGESTION' | 'BUG' | 'APPRECIATION' | 'PRIVACY';

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  open,
  producerName,
  onClose,
}) => {
  const { tr } = useLanguage();
  const [category, setCategory] = useState<FeedbackCategory>('SUGGESTION');
  const [senderName, setSenderName] = useState(producerName ?? '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState<'email' | 'all' | null>(null);

  useEffect(() => {
    if (producerName && !senderName) {
      setSenderName(producerName);
    }
  }, [producerName, senderName]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const categories: { id: FeedbackCategory; label: string }[] = [
    { id: 'SUGGESTION', label: tr('Saran Fitur', 'Suggestion', '기능 제안', '機能提案') },
    { id: 'BUG', label: tr('Laporan Bug', 'Bug Report', '버그 제보', '不具合報告') },
    { id: 'APPRECIATION', label: tr('Kesan & Dukungan', 'Review', '응원·후기', '感想') },
    { id: 'PRIVACY', label: tr('Akun & Privasi', 'Account / Privacy', '계정·개인정보', 'アカウント') },
  ];

  const categoryLabel = categories.find((c) => c.id === category)?.label ?? 'Feedback';

  const composedSubject = useMemo(() => {
    const clean = subject.trim();
    return clean
      ? `[NP:XI - ${categoryLabel}] ${clean}`
      : `[NP:XI - ${categoryLabel}] Feedback dari ${senderName.trim() || 'National Producer'}`;
  }, [subject, categoryLabel, senderName]);

  const composedBody = useMemo(() => {
    const cleanMsg = message.trim();
    const lines = [
      `Game: NATIONAL PRODUCER: XI (${LATEST_RELEASE.version})`,
      `Kategori: ${categoryLabel}`,
      `Producer: ${senderName.trim() || '-'}`,
      '',
      cleanMsg || tr(
        '(Tulis masukkan, saran, atau laporan kendala Anda di sini)',
        '(Write your feedback, suggestion, or issue report here)',
        '(여기에 의견, 제안 또는 버그 내용을 작성해 주세요)',
        '(こちらにご意見・ご要望・不具合内容をご記入ください)'
      ),
    ];
    return lines.join('\n');
  }, [categoryLabel, message, senderName, tr]);

  const mailtoHref = useMemo(() => {
    return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(composedSubject)}&body=${encodeURIComponent(composedBody)}`;
  }, [composedSubject, composedBody]);

  if (!open) return null;

  const copyText = async (text: string, mode: 'email' | 'all') => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopied(mode);
      window.setTimeout(() => setCopied((cur) => (cur === mode ? null : cur)), 2000);
    } catch {
      // ignore clipboard errors if denied
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-[146] flex items-center justify-center bg-[#080210]/85 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-[#e2b556] bg-gradient-to-b from-[#34145c] via-[#220c3d] to-[#150728] text-[#f6e7bd] shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="relative border-b border-[#e2b556]/30 bg-gradient-to-r from-[#451b77]/70 via-[#2e1053]/80 to-[#451b77]/70 px-5 pt-5 pb-4">
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup', 'Close', '닫기', '閉じる')}
            className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#e2b556]/40 bg-black/25 text-amber-200 transition hover:border-amber-300 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-black tracking-wide text-amber-200">
            <Mail className="h-3.5 w-3.5" />
            <span>{tr('KIRIM MASUKKAN', 'SEND FEEDBACK', '의견 보내기', 'ご意見・お問い合わせ')}</span>
          </div>

          <h2
            id="feedback-modal-title"
            className="mt-2 bg-gradient-to-b from-[#fff7dc] to-[#e2b556] bg-clip-text text-xl font-black leading-tight text-transparent"
          >
            {tr('Kirim Masukkan ke Developer', 'Send Feedback to Developer', '개발자에게 의견 보내기', '開発者へフィードバック送信')}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-purple-100/85">
            {tr(
              'Punya saran fitur, laporan bug, atau pertanyaan? Kirim langsung ke email Keps Development.',
              'Have feature suggestions, bug reports, or questions? Send directly to Keps Development.',
              '기능 제안, 버그 제보 또는 문의 사항이 있다면 Keps Development 이메일로 보내주세요.',
              '機能のリクエストや不具合報告など、Keps Development宛に直接メールでお送りいただけます。'
            )}
          </p>
        </div>

        {/* Form Body */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-4 text-left">
          {/* Email tujuan */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e2b556]/30 bg-black/30 px-3.5 py-2.5 text-xs">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-200/75">
                {tr('Email Tujuan', 'Recipient Email', '받는 이메일', '送信先メール')}
              </div>
              <div className="truncate font-extrabold text-amber-200">{FEEDBACK_EMAIL}</div>
            </div>
            <button
              type="button"
              onClick={() => copyText(FEEDBACK_EMAIL, 'email')}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#e2b556]/40 bg-[#2d124f] px-2.5 py-1.5 text-[11px] font-bold text-amber-100 transition hover:border-amber-300 cursor-pointer"
            >
              {copied === 'email' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied === 'email' ? tr('Tersalin', 'Copied', '복사됨', 'コピー済') : tr('Salin', 'Copy', '복사', 'コピー')}</span>
            </button>
          </div>

          {/* Kategori */}
          <div>
            <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-200/90">
              {tr('Kategori', 'Category', '분류', 'カテゴリー')}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                      active
                        ? 'border-amber-300 bg-amber-400/20 text-amber-100 shadow-sm'
                        : 'border-white/15 bg-black/20 text-purple-200/85 hover:border-white/30'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nama Produser */}
          <div>
            <label htmlFor="fb-sender" className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-amber-200/90">
              {tr('Nama Produser (Opsional)', 'Producer Name (Optional)', '프로듀서 이름 (선택)', 'プロデューサー名（任意）')}
            </label>
            <input
              id="fb-sender"
              type="text"
              maxLength={40}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={tr('mis. Producer Aurora', 'e.g. Producer Aurora', '예: Producer Aurora', '例: Producer Aurora')}
              className="w-full rounded-xl border border-[#e2b556]/40 bg-black/35 px-3.5 py-2 text-xs font-bold text-white outline-none placeholder:text-purple-300/45 focus:border-amber-300"
            />
          </div>

          {/* Judul */}
          <div>
            <label htmlFor="fb-subject" className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-amber-200/90">
              {tr('Judul / Topik', 'Subject', '제목', '件名')}
            </label>
            <input
              id="fb-subject"
              type="text"
              maxLength={80}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={tr('Contoh: Saran minigame atau lapor bug', 'e.g. Minigame idea or bug report', '예: 미니게임 제안 또는 오류 제보', '例：ミニゲーム提案や不具合報告')}
              className="w-full rounded-xl border border-[#e2b556]/40 bg-black/35 px-3.5 py-2 text-xs font-bold text-white outline-none placeholder:text-purple-300/45 focus:border-amber-300"
            />
          </div>

          {/* Isi Masukkan */}
          <div>
            <label htmlFor="fb-message" className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-amber-200/90">
              {tr('Isi Masukkan', 'Your Feedback', '의견 내용', 'メッセージ')}
            </label>
            <textarea
              id="fb-message"
              rows={4}
              maxLength={1200}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={tr(
                'Tulis kritik, saran, atau kendala yang kamu temui saat bermain...',
                'Write your feedback, suggestions, or issues you encountered...',
                '게임을 플레이하며 느낀 점이나 개선 아이디어를 적어주세요...',
                'ゲームのご感想や改善のご要望をご記入ください...'
              )}
              className="w-full resize-none rounded-xl border border-[#e2b556]/40 bg-black/35 px-3.5 py-2.5 text-xs leading-relaxed text-white outline-none placeholder:text-purple-300/45 focus:border-amber-300"
            />
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex flex-col gap-2 border-t border-[#e2b556]/25 bg-[#160729]/90 px-5 py-3.5">
          <a
            href={mailtoHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] via-[#fff1b8] to-[#d29a38] px-5 py-3 text-xs font-black uppercase tracking-wider text-[#2b0f45] no-underline shadow-[0_6px_20px_rgba(226,181,86,0.4)] transition hover:brightness-105 active:scale-[0.98]"
          >
            <Send className="h-4 w-4" />
            <span>{tr('Kirim ke Email', 'Send via Email', '이메일로 보내기', 'メールアプリで送信')}</span>
          </a>

          <button
            type="button"
            onClick={() => copyText(`To: ${FEEDBACK_EMAIL}\nSubject: ${composedSubject}\n\n${composedBody}`, 'all')}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-[11.5px] font-bold text-purple-100 transition hover:border-amber-300/40 hover:bg-white/10 cursor-pointer"
          >
            {copied === 'all' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            <span>
              {copied === 'all'
                ? tr('Pesan & Email Tersalin!', 'Message & Email Copied!', '내용 및 이메일 복사됨!', '内容をコピーしました！')
                : tr('Salin Isi Pesan (Cadangan)', 'Copy Message (Fallback)', '내용 복사하기', '内容をコピー')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
