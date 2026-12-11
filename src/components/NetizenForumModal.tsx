import React, { useEffect, useMemo, useState } from 'react';
import { Flame, MessageCircle, Send, Sparkles, ThumbsUp, X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { DramaEvent, Trainee } from '../types/game';
import { soundEngine } from '../utils/audio';

interface NetizenForumModalProps {
  open: boolean;
  onClose: () => void;
  bias?: Trainee | null;
  trainees?: Trainee[];
  episode?: number;
  dramaEvents?: DramaEvent[];
  angelEdit?: boolean;
  evilEdit?: boolean;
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

export const NetizenForumModal: React.FC<NetizenForumModalProps> = ({
  open,
  onClose,
  bias,
  trainees = [],
  episode = 3,
  dramaEvents = [],
  angelEdit = false,
  evilEdit = false,
}) => {
  const { lang, tr, numLocale } = useLanguage();

  const trendingTags = useMemo(
    () => [
      { rank: '#1', tag: '#NationalProducerXI' },
      { rank: '#2', tag: '#PickTheXI' },
      { rank: '#3', tag: tr('#DuelCenterPuncak', '#CenterDuelShowdown', '#센터대결정상', '#センター頂上決戦') },
      { rank: '#4', tag: tr('#SelamatkanBiasKu', '#SaveMyBias', '#최애를지켜줘', '#推しを守って') },
      { rank: '#5', tag: tr('#UnderdogKelasF', '#ClassFUnderdog', '#F반언더독', '#Fクラス下克上') },
    ],
    [lang]
  );

  const initialPosts = useMemo(() => {
    const list: ForumPost[] = [];
    const top1 = trainees[0];

    if (evilEdit && bias) {
      list.push({
        id: 'p-evil',
        handle: '@theqoo_hot',
        tag: '#StopEvilEditing',
        badge: tr('Debat Panas', 'Hot Debate', '핫 이슈'),
        content: tr(
          `Netizen terbelah soal cuplikan tegas ${bias.name} di ruang latihan! Banyak fans membela itu bentuk kedisiplinan tim—apalagi panggung live-nya tetap pecah!`,
          `Netizens are divided over ${bias.name}'s strict clip in the practice room! Many fans defend it as team discipline—especially since the live stage slayed!`,
          `연습실에서의 ${bias.name} 엄격한 장면을 두고 네티즌 의견이 갈렸네요! 많은 팬들은 팀 규율이었다고 옹호하고—무대 라이브는 완벽했어요!`,
        ),
        time: tr('1 mnt lalu', '1m ago', '1분 전'),
        likes: 640,
      });
    } else if (angelEdit && bias) {
      list.push({
        id: 'p-angel',
        handle: '@kpop_tears',
        tag: '#AngelEditViral',
        badge: tr('Trending #1', 'Trending #1', '실시간 1위'),
        content: tr(
          `Nangis banget lihat ${bias.name} sabar ngajarin timnya sampai larut malam! Ini baru definisi idol sekaligus leader sejati!`,
          `So emotional watching ${bias.name} patiently teach the team late into the night! That's the true definition of an idol and leader!`,
          `밤늦게까지 팀원들을 차분히 가르치는 ${bias.name} 모습에 감동받았어요! 이게 바로 진정한 아이돌이자 리더죠!`,
        ),
        time: tr('1 mnt lalu', '1m ago', '1분 전'),
        likes: 715,
      });
    }

    dramaEvents.slice(0, 2).forEach((ev, idx) => {
      list.push({
        id: `p-drama-${ev.id}-${idx}`,
        handle: idx === 0 ? '@pann_nate_live' : '@fancam_alert',
        tag: '#PlotTwistEp' + episode,
        badge: ev.delta >= 0 ? tr('Klip Viral', 'Viral Clip', '화제 클립') : tr('Isu Panas', 'Hot Topic', '뜨거운 논쟁'),
        content: `${ev.title}: ${ev.detail} (${ev.impact})`,
        time: tr(`${idx + 2} mnt lalu`, `${idx + 2}m ago`, `${idx + 2}분 전`),
        likes: 310 - idx * 45,
      });
    });

    if (bias) {
      list.push({
        id: 'p-bias',
        handle: '@fandom_gariskeras',
        tag: `#${tr('Kawal', 'Vote', '투표')}${bias.name.replace(/[^a-zA-Z0-9]/g, '')}`,
        badge: tr('Fandom Utama', 'Core Fandom', '메인 팬덤'),
        content: tr(
          `ALL IN VOTE BUAT ${bias.name.toUpperCase()}! Penampilannya di Episode ${episode} wajib mengantar dia ke lineup Top 11 debut!`,
          `ALL IN VOTES FOR ${bias.name.toUpperCase()}! Their Episode ${episode} stage must send them into the Top 11 debut lineup!`,
          `${bias.name.toUpperCase()}에게 올인 투표! ${episode}화 무대로 꼭 TOP 11 데뷔조에 보내자!`,
        ),
        time: tr('Baru saja', 'Just now', '방금 전'),
        likes: 580,
      });
    }

    if (top1 && (!bias || top1.id !== bias.id)) {
      list.push({
        id: 'p-top1',
        handle: '@chart_watcher_xi',
        tag: `#${top1.name.replace(/[^a-zA-Z0-9]/g, '')}`,
        badge: tr('Peringkat #1', 'Rank #1', '1위'),
        content: tr(
          `Aura ${top1.name} di kursi puncak #1 (${top1.points.toLocaleString(numLocale)} pts) beneran bikin persaingan Ep ${episode} makin menegangkan!`,
          `${top1.name}'s aura on the #1 throne (${top1.points.toLocaleString(numLocale)} pts) is making Ep ${episode} competition intense!`,
          `1위 자리의 ${top1.name} 아우라(${top1.points.toLocaleString(numLocale)}점) 덕분에 ${episode}화 경쟁이 정말 치열하네요!`,
        ),
        time: tr('4 mnt lalu', '4m ago', '4분 전'),
        likes: 412,
      });
    }

    const defaultPosts: ForumPost[] = [
      {
        id: 'p1',
        handle: '@knetz_insider',
        tag: '#TrendingTopic',
        badge: 'K-Netz VIP',
        content: tr(
          'Gila sih evaluasi panggung episode ini, standar vokalnya naik drastis! Kalau formasi center seperti ini terus, fix debutnya bakal meledak di chart global.',
          "This episode's stage evaluation is insane—the vocal standard jumped! If the center formation stays this strong, their debut will top global charts.",
          '이번 화 무대 평가 대박이네요, 보컬 수준이 확 올라갔어요! 센터 조합이 계속 이렇다면 데뷔하자마자 글로벌 차트 올킬 확정!',
        ),
        time: tr('2 mnt lalu', '2m ago', '2분 전'),
        likes: 342,
      },
      {
        id: 'p2',
        handle: '@mamah_fancam4k',
        tag: '#FancamViral',
        badge: tr('Fancam Master', 'Fancam Master', '직캠 장인'),
        content: tr(
          'Fancam individu udah tembus 500k views dalam 2 jam! Ekspresi wajah pas nada tinggi gak ada obat, karismanya emang terlahir buat jadi idol.',
          'Solo fancam already hit 500k views in 2 hours! Those high-note facial expressions are unreal—pure born-to-be-idol charisma.',
          '개인 직캠이 2시간 만에 50만 뷰 돌파! 고음 파트 표정 연기 미쳤어요, 타고난 아이돌 카리스마 그 자체.',
        ),
        time: tr('5 mnt lalu', '5m ago', '5분 전'),
        likes: 218,
      },
      {
        id: 'p3',
        handle: '@tim_underdog_f',
        tag: tr('#SelamatkanKelasF', '#SaveClassF', '#F반구하기'),
        badge: tr('Produser Pejuang', 'Devoted Producer', '열혈 프로듀서'),
        content: tr(
          'Tolong buka mata kalian, trainee dari kelas F perjuangannya tulus banget! Jangan biarkan bakat mereka tenggelam cuma gara-gara screen time dikit.',
          "Please don't sleep on Class F trainees—their grit is so genuine! Don't let their talent get buried just because of low screen time.",
          'F반 연습생들의 진심 어린 노력 좀 봐주세요! 분량이 적다고 실력이 묻히게 두지 맙시다.',
        ),
        time: tr('12 mnt lalu', '12m ago', '12분 전'),
        likes: 189,
      },
      {
        id: 'p4',
        handle: '@radar_survival',
        tag: '#LineupTop11',
        badge: tr('Analis Survival', 'Survival Analyst', '서바이벌 분석가'),
        content: tr(
          'Prediksi Top 11 gue setelah episode ini: persaingan kursi #1 makin panas, selisih vote tipis banget. Yang punya tiket vote jangan disimpan, gaspol!',
          "My post-episode Top 11 prediction: the race for #1 is razor-thin. Don't hoard your vote tickets—drop them all now!",
          '이번 화 이후 TOP 11 예상: 1위 경쟁이 진짜 박빙이에요. 투표권 아끼지 말고 지금 바로 투표하세요!',
        ),
        time: tr('18 mnt lalu', '18m ago', '18분 전'),
        likes: 145,
      },
    ];

    return [...list, ...defaultPosts];
  }, [bias, trainees, episode, dramaEvents, angelEdit, evilEdit, lang, numLocale]);

  const [posts, setPosts] = useState<ForumPost[]>(initialPosts);
  const [inputMsg, setInputMsg] = useState('');

  useEffect(() => {
    setPosts(initialPosts);
  }, [initialPosts]);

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
      handle: tr('@produser_kamu', '@your_producer', '@나만의프로듀서'),
      tag: bias ? `#${tr('Kawal', 'Vote', '투표')}${bias.name.replace(/[^a-zA-Z0-9]/g, '')}` : '#NationalProducerXI',
      badge: tr('Produser Nasional', 'National Producer', '국민 프로듀서'),
      content: inputMsg.trim(),
      time: tr('Baru saja', 'Just now', '방금 전'),
      likes: 1,
      liked: true,
    };
    setPosts((prev) => [newPost, ...prev]);
    setInputMsg('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Forum Gosip dan Trending Netizen', 'Netizen Buzz & Trending Forum', '네티즌 반응 & 실시간 트렌드', 'ネチズン反応＆トレンドフォーラム')}
      className="fixed inset-0 z-70 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-pink-300 bg-[#140824] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 bg-gradient-to-r from-pink-950 via-[#260f38] to-[#170a2a] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-600 text-white shadow-md">
              <Flame className="h-5 w-5 fill-amber-300 text-amber-200" />
            </span>
            <div>
              <h2 className="font-display text-lg font-black text-[#F6F2EB] sm:text-xl">
                {tr('Forum Gosip & Trending Netizen', 'Netizen Buzz & Trending Forum', '네티즌 반응 & 실시간 트렌드', 'ネチズン反応＆トレンドフォーラム')}
              </h2>
              <div className="flex items-center gap-2 text-[11px] font-bold text-pink-300">
                <span>{tr(`Siaran Episode ${episode}`, `Episode ${episode} Broadcast`, `${episode}화 방송`, `第${episode}話 放送`)}</span>
                <span aria-hidden="true">·</span>
                <span>TheQoo & X Live Trend</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup forum', 'Close forum', '포럼 닫기', 'フォーラムを閉じる')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Trending Hashtags */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 bg-[#1b0a30] px-4 py-2 text-xs font-extrabold no-scrollbar">
          <span className="flex shrink-0 items-center gap-1 text-[#E5C158]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{tr('TRENDING:', 'TRENDING:', '트렌드:', 'トレンド:')}</span>
          </span>
          {trendingTags.map((t) => (
            <button
              key={t.tag}
              type="button"
              onClick={() => setInputMsg((prev) => `${t.tag} ${prev}`)}
              className="shrink-0 cursor-pointer rounded-full bg-white/10 px-2.5 py-0.5 text-white/90 transition-colors hover:bg-pink-600 hover:text-white"
            >
              <strong className="mr-1 text-pink-300">{t.rank}</strong>
              {t.tag}
            </button>
          ))}
        </div>

        {/* Post Feed */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl border border-white/15 bg-[#200e36]/85 p-3.5 transition-colors hover:border-pink-400/40 sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-xs font-bold text-pink-300">
                    {post.handle}
                  </span>
                  <span className="text-[10px] font-bold text-pink-200/80">
                    · {post.badge}
                  </span>
                  <span className="text-[10px] text-white/45">· {post.time}</span>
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
                  <span className="tabular-nums">{post.likes} {tr('Dukung', 'Likes', '공감', '応援')}</span>
                </button>
                <span className="inline-flex items-center gap-1 text-[11px] text-white/50">
                  <MessageCircle className="h-3 w-3" />
                  <span>{tr('Komentar Komunitas', 'Community Replies', '커뮤니티 댓글', 'コミュニティコメント')}</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Input box */}
        <form
          onSubmit={handleSendPost}
          className="flex items-center gap-2 border-t border-white/15 bg-[#170a2a] p-3 sm:px-5 sm:py-3.5"
        >
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder={tr(
              'Tulis cuitan / dukungan untuk biasmu...',
              'Write a cheer / post for your pick...',
              '최애를 위한 응원 글을 남겨보세요...',
              '推しへの応援ツイートを投稿...',
            )}
            className="flex-1 rounded-xl border border-white/20 bg-black/40 px-3.5 py-2 text-xs text-white placeholder-white/40 focus:border-pink-400 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!inputMsg.trim()}
            className="game-btn-pink inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-40 sm:text-sm"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{tr('Kirim', 'Post', '등록', '送信')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

