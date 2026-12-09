import React, { useState } from 'react';
import { Flame, MessageCircle, Send, ThumbsUp, X, Sparkles } from 'lucide-react';
import { Trainee } from '../types/game';
import { soundEngine } from '../utils/audio';

interface NetizenForumModalProps {
  open: boolean;
  onClose: () => void;
  bias?: Trainee | null;
  trainees?: Trainee[];
  episode?: number;
}

interface ForumPost {
  id: string;
  handle: string;
  tag: string;
  badge: string;
  content: string;
  time: string;
  likes: number;
  liked?: boolean;
}

const DEFAULT_POSTS: ForumPost[] = [
  {
    id: 'p1',
    handle: '@knetz_insider',
    tag: '#TrendingTopic',
    badge: 'K-Netz VIP',
    content: 'Gila sih evaluasi panggung episode ini, standar vokalnya naik drastis! Kalau formasi center seperti ini terus, fix debutnya bakal meledak di chart global.',
    time: '2 mnt lalu',
    likes: 342,
  },
  {
    id: 'p2',
    handle: '@mamah_fancam4k',
    tag: '#FancamViral',
    badge: 'Fancam Master',
    content: 'Fancam individu udah tembus 500k views dalam 2 jam! Ekspresi wajah pas nada tinggi gak ada obat, karismanya emang terlahir buat jadi idol.',
    time: '5 mnt lalu',
    likes: 218,
  },
  {
    id: 'p3',
    handle: '@tim_underdog_f',
    tag: '#SelamatkanKelasF',
    badge: 'Produser Pejuang',
    content: 'Tolong buka mata kalian, trainee dari kelas F perjuangannya tulus banget! Jangan biarkan bakat mereka tenggelam cuma gara-gara screen time dikit.',
    time: '12 mnt lalu',
    likes: 189,
  },
  {
    id: 'p4',
    handle: '@radar_survival',
    tag: '#LineupTop11',
    badge: 'Analis Survival',
    content: 'Prediksi Top 11 gue setelah episode ini: persaingan kursi #1 makin panas, selisih vote tipis banget. Yang punya tiket vote jangan disimpan, gaspol!',
    time: '18 mnt lalu',
    likes: 145,
  },
];

const TRENDING_TAGS = [
  { rank: '#1', tag: '#NationalProducerXI', count: '1.8M Cuitan' },
  { rank: '#2', tag: '#DuelCenterPuncak', count: '940K Cuitan' },
  { rank: '#3', tag: '#SelamatkanBiasKu', count: '720K Cuitan' },
  { rank: '#4', tag: '#UnderdogKelasF', count: '510K Cuitan' },
  { rank: '#5', tag: '#LineDistributionAdil', count: '390K Cuitan' },
];

export const NetizenForumModal: React.FC<NetizenForumModalProps> = ({
  open,
  onClose,
  bias,
  episode = 3,
}) => {
  const [posts, setPosts] = useState<ForumPost[]>(() => {
    const list = [...DEFAULT_POSTS];
    if (bias) {
      list.unshift({
        id: 'p-bias',
        handle: '@fandom_gariskeras',
        tag: `#Kawal${bias.name.replace(/\s+/g, '')}`,
        badge: 'Fandom Utama',
        content: `ALL IN VOTE BUAT ${bias.name.toUpperCase()}! Penampilannya semalam bener-bener definisi panggung legendaris, wajib masuk lineup Top 11 debut!`,
        time: 'Baru saja',
        likes: 580,
      });
    }
    return list;
  });

  const [inputMsg, setInputMsg] = useState('');

  if (!open) return null;

  const handleLike = (id: string) => {
    soundEngine.playTone(880, 0.08);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
              liked: !p.liked,
            }
          : p
      )
    );
  };

  const handleSendPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    soundEngine.playTone(660, 0.1);
    const newPost: ForumPost = {
      id: `p-${Date.now()}`,
      handle: '@produser_kamu',
      tag: bias ? `#Kawal${bias.name.replace(/\s+/g, '')}` : '#NationalProducerXI',
      badge: 'Produser Nasional',
      content: inputMsg.trim(),
      time: 'Baru saja',
      likes: 1,
      liked: true,
    };
    setPosts([newPost, ...posts]);
    setInputMsg('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-3xl border-2 border-pink-300 bg-[#140824] text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 bg-gradient-to-r from-pink-950 via-[#260f38] to-[#170a2a] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-600 text-white shadow-md">
              <Flame className="h-5 w-5 fill-amber-300 text-amber-200" />
            </span>
            <div>
              <h2 className="font-display text-lg font-black text-[#F6F2EB] sm:text-xl">
                Forum Gosip & Trending Netizen
              </h2>
              <div className="flex items-center gap-2 text-[11px] font-bold text-pink-300">
                <span>Siaran Ep {episode}</span>
                <span>•</span>
                <span>TheQoo & X Live Trend</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup forum"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Trending Hashtags Ticker Bar */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 bg-[#1b0a30] px-4 py-2 text-xs font-extrabold scrollbar-none">
          <span className="flex shrink-0 items-center gap-1 text-[#E5C158]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>TRENDING:</span>
          </span>
          {TRENDING_TAGS.map((t) => (
            <span
              key={t.tag}
              className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-white/90 transition-colors hover:bg-pink-600 hover:text-white cursor-pointer"
              onClick={() => setInputMsg((prev) => `${t.tag} ${prev}`)}
            >
              <strong className="text-pink-300 mr-1">{t.rank}</strong>
              {t.tag}
            </span>
          ))}
        </div>

        {/* Post Feed */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl border border-white/12 bg-[#200e36]/85 p-3.5 transition-all hover:border-pink-400/40 sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-xs font-bold text-pink-300">
                    {post.handle}
                  </span>
                  <span className="rounded bg-pink-900/60 px-1.5 py-0.5 text-[9px] font-bold text-pink-200">
                    {post.badge}
                  </span>
                  <span className="text-[10px] text-white/40">• {post.time}</span>
                </div>
                <span className="text-[11px] font-extrabold text-amber-300">
                  {post.tag}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-white/90 sm:text-sm">
                {post.content}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-xs text-white/60">
                <button
                  type="button"
                  onClick={() => handleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold transition-transform active:scale-95 ${
                    post.liked
                      ? 'bg-pink-600 text-white'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{post.likes} Dukung</span>
                </button>
                <span className="inline-flex items-center gap-1 text-[11px] text-white/50">
                  <MessageCircle className="h-3 w-3" />
                  <span>Komentar Komunitas</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Input box to participate */}
        <form
          onSubmit={handleSendPost}
          className="flex items-center gap-2 border-t border-white/15 bg-[#170a2a] p-3 sm:px-5 sm:py-3.5"
        >
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Tulis cuitan / dukungan untuk biasmu..."
            className="flex-1 rounded-xl border border-white/20 bg-black/40 px-3.5 py-2 text-xs text-white placeholder-white/40 focus:border-pink-400 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!inputMsg.trim()}
            className="game-btn-pink inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-40 sm:text-sm"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Kirim</span>
          </button>
        </form>
      </div>
    </div>
  );
};
