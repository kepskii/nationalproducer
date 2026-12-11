import React, { useEffect, useMemo, useState } from 'react';
import { Flame, MessageCircle, Newspaper, Send, Sparkles, ThumbsUp, X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { DramaEvent, PortalHeadline, PortalHeadlineTag, Trainee } from '../types/game';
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
  portalTag?: PortalHeadlineTag;
  headlineLog?: PortalHeadline[];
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
  portalTag,
  headlineLog = [],
}) => {
  const { lang, tr, numLocale } = useLanguage();

  const trendingTags = useMemo(
    () => [
      { rank: '#1', tag: '#NationalProducerXI' },
      { rank: '#2', tag: '#PickTheXI' },
      { rank: '#3', tag: tr('#DuelCenterPuncak', '#CenterDuelShowdown', '#센터대결정상', '#センター頂上決戦') },
      { rank: '#4', tag: tr('#SelamatkanBiasKu', '#SaveMyOnePick', '#원픽을지켜줘', '#推しを守って') },
      { rank: '#5', tag: tr('#UnderdogKelasF', '#ClassFUnderdog', '#F반언더독', '#Fクラス下克上') },
    ],
    [lang]
  );

  const initialPosts = useMemo(() => {
    const list: ForumPost[] = [];
    const top1 = trainees[0];

    if ((evilEdit || portalTag === 'EVIL_EDIT') && bias) {
      list.push({
        id: 'p-evil',
        handle: tr('@menfess_kpop', '@allkpop_forum', '@더쿠_핫게', '@トレンド速報'),
        tag: '#StopEvilEditing',
        badge: tr('Debat Panas', 'Hot Debate', '핫 이슈', '激論'),
        content: tr(
          `Netizen terbelah soal cuplikan tegas ${bias.name} di ruang latihan! Banyak fans membela itu bentuk kedisiplinan tim—apalagi panggung live-nya tetap pecah!`,
          `Netizens are split over ${bias.name}'s out-of-context practice room clip! Fans are posting full rehearsal proof showing how supportive they really are!`,
          `연습실 ${bias.name} 악마의 편집 두고 더쿠·판 난리남;; 풀캠 보니까 팀원들 챙기는 훈훈한 리더였는데 무대까지 찢어서 반박 불가 ㅋㅋ`,
          `練習室での ${bias.name} の切り抜き映像でSNSが騒然！フル動画で優しさが証明されたうえに本番のライブも完璧だった！`
        ),
        time: tr('1 mnt lalu', '1m ago', '1분 전', '1分前'),
        likes: 640,
      });
    } else if (portalTag === 'PD_PICK' && bias) {
      list.push({
        id: 'p-pdpick',
        handle: tr('@analisis_chart', '@reddit_kpop', '@판녀_실시간', '@考察オタク'),
        tag: '#PDPickOrRealTalent',
        badge: tr('Berita Portal', 'Portal Buzz', '피디픽 화제', '運営推し議論'),
        content: tr(
          `Sorotan kamera ke ${bias.name} minggu ini bikin diskusi panas soal 'PD-Pick', tapi skill vokal dan karismanya memang layak jadi sorotan utama!`,
          `${bias.name} getting major spotlight has timelines arguing "PD-Pick," yet that live stage literally proved why cameras stay glued to them!`,
          `${bias.name} 이번 주 분량 피디픽 소리 들으면서도 무대 실력으로 다 납득시켜 버림; 이 정도 아우라면 분량 줄 수밖에`,
          `${bias.name} の放送分量が運営推しと話題になってるけど、実力と華があるからカメラが追うのも当然という意見が多数！`
        ),
        time: tr('1 mnt lalu', '1m ago', '1분 전', '1分前'),
        likes: 695,
      });
    } else if (portalTag === 'VIRAL_FANCAM' && bias) {
      list.push({
        id: 'p-viralcam',
        handle: tr('@fancam_4k_id', '@stan_x_global', '@인스티즈_실트', '@チッケム職人'),
        tag: '#ViralFancam',
        badge: tr('Trending #1', 'Trending #1', '실트 1위', 'トレンド1位'),
        content: tr(
          `Fancam ${bias.name} langsung meledak di X dan TikTok! Non-fans berbondong-bondong cari tahu siapa peserta berkharisma ini!`,
          `${bias.name}'s solo fancam exploded overnight on X & TikTok! Locals keep quoting "who is THIS center?!"`,
          `${bias.name} 개인 직캠 밤사이 50만 뷰 돌파!! 타팬덤까지 "저 멤버 이름 뭐냐"며 입덕 행렬 이어지는 중`,
          `${bias.name} のソロチッケムがXとTikTokで一夜にして大バズり！他ファンからも「この子誰！？」と大反響！`
        ),
        time: tr('1 mnt lalu', '1m ago', '1분 전', '1分前'),
        likes: 782,
      });
    } else if ((angelEdit || portalTag === 'ANGEL_EDIT') && bias) {
      list.push({
        id: 'p-angel',
        handle: tr('@kpop_tears', '@stan_warmth', '@더쿠_서사맛집', '@尊い記録'),
        tag: '#AngelEditViral',
        badge: tr('Trending #1', 'Trending #1', '실시간 1위', 'リアルタイム1位'),
        content: tr(
          `Nangis banget lihat ${bias.name} sabar ngajarin timnya sampai larut malam! Ini baru definisi idol sekaligus leader sejati!`,
          `So emotional watching ${bias.name} patiently coach teammates late into the night! True idol & leader energy!`,
          `밤늦게까지 팀원 하나하나 맞춰주는 ${bias.name} 보고 감동해서 원픽 확정함; 인성·실력 다 갖춘 진짜 아이돌`,
          `深夜まで仲間に寄り添って教える ${bias.name} の姿に涙…これが本当のアイドルでありリーダーだ！`
        ),
        time: tr('1 mnt lalu', '1m ago', '1분 전', '1分前'),
        likes: 715,
      });
    }

    dramaEvents.slice(0, 2).forEach((ev, idx) => {
      list.push({
        id: `p-drama-${ev.id}-${idx}`,
        handle: idx === 0
          ? tr('@pann_nate_id', '@pannchoa_live', '@네이트판_실시간', '@トレンド速報')
          : tr('@fancam_alert', '@chart_alerts', '@직캠_알리미', '@チッケム速報'),
        tag: '#PlotTwistEp' + episode,
        badge: ev.delta >= 0
          ? tr('Klip Viral', 'Viral Clip', '화제 클립', 'バズクリップ')
          : tr('Isu Panas', 'Hot Topic', '뜨거운 논쟁', '注目トピック'),
        content: `${ev.title}: ${ev.detail} (${ev.impact})`,
        time: tr(`${idx + 2} mnt lalu`, `${idx + 2}m ago`, `${idx + 2}분 전`, `${idx + 2}分前`),
        likes: 310 - idx * 45,
      });
    });

    if (bias) {
      list.push({
        id: 'p-bias',
        handle: tr('@fandom_gariskeras', '@onepick_global', '@원픽_총공계정', '@1pick全力応援'),
        tag: `#${tr('Kawal', 'Vote', '투표', '投票')}${bias.name.replace(/[^a-zA-Z0-9]/g, '')}`,
        badge: tr('Fandom Utama', 'Core Fandom', '코어 팬덤', 'コアファンダム'),
        content: tr(
          `ALL IN VOTE BUAT ${bias.name.toUpperCase()}! Penampilannya di Episode ${episode} wajib mengantar dia ke lineup Top 11 debut!`,
          `ALL IN 1-PICK VOTES FOR ${bias.name.toUpperCase()}! Episode ${episode} proved they MUST debut in Top 11!`,
          `${bias.name.toUpperCase()}에게 올인 총공!! ${episode}화 레전드 무대로 무조건 TOP 11 데뷔조 입성시키자!`,
          `${bias.name.toUpperCase()} に全力投票！！第${episode}話のステージで絶対にTOP11デビュー組へ送り出そう！`
        ),
        time: tr('Baru saja', 'Just now', '방금 전', 'たった今'),
        likes: 580,
      });
    }

    if (top1 && (!bias || top1.id !== bias.id)) {
      list.push({
        id: 'p-top1',
        handle: tr('@chart_watcher_xi', '@kpop_rankings', '@순위_분석가', '@ランキング観察'),
        tag: `#${top1.name.replace(/[^a-zA-Z0-9]/g, '')}`,
        badge: tr('Peringkat #1', 'Rank #1', '1위', '第1位'),
        content: tr(
          `Aura ${top1.name} di kursi puncak #1 (${top1.points.toLocaleString(numLocale)} pts) beneran bikin persaingan Ep ${episode} makin menegangkan!`,
          `${top1.name}'s grip on the #1 crown (${top1.points.toLocaleString(numLocale)} pts) makes Episode ${episode} competition razor-sharp!`,
          `1위 왕좌를 지키는 ${top1.name}(${top1.points.toLocaleString(numLocale)}점) 포스 대박이네… ${episode}화 경쟁 진짜 치열하다`,
          `1位の座を守る ${top1.name}(${top1.points.toLocaleString(numLocale)}票) のオーラが凄まじくて第${episode}話の競い合いがアツい！`
        ),
        time: tr('4 mnt lalu', '4m ago', '4분 전', '4分前'),
        likes: 412,
      });
    }

    const defaultPosts: ForumPost[] = [
      {
        id: 'p1',
        handle: tr('@knetz_insider', '@reddit_kpop_op', '@더쿠_스퀘어', '@KPOP掲示板'),
        tag: '#TrendingTopic',
        badge: 'TheQoo HOT',
        content: tr(
          'Gila sih evaluasi panggung episode ini, standar vokalnya naik drastis! Kalau formasi center seperti ini terus, fix debutnya bakal meledak di chart global.',
          "This episode's live vocals actually cleared—no backtrack hiding anywhere. If this Top 11 lineup debuts together, they're sweeping Rookie of the Year!",
          '이번 화 라이브 퀄리티 미쳤네; 음원 씹어먹는 보컬 수준 실화냐? 이 조합 그대로 데뷔하면 신인상 올킬 각이다',
          '今話のライブ評価ヤバすぎ、歌唱力レベルが一気に上がった！このセンター陣ならデビュー即グローバルチャート席巻確実！'
        ),
        time: tr('2 mnt lalu', '2m ago', '2분 전', '2分前'),
        likes: 342,
      },
      {
        id: 'p2',
        handle: tr('@mamah_fancam4k', '@fancam_queen', '@직캠장인_4K', '@チッケム専門'),
        tag: '#FancamViral',
        badge: tr('Fancam Master', 'Fancam Master', '직캠 장인', 'チッケム職人'),
        content: tr(
          'Fancam individu udah tembus 500k views dalam 2 jam! Ekspresi wajah pas nada tinggi gak ada obat, karismanya emang terlahir buat jadi idol.',
          'Individual 4K fancam just smashed 500K views in 2 hours! Those high-note facials gave me chills—pure born-to-be-idol charisma.',
          '개인 4K 직캠 2시간 만에 50만 뷰 돌파 ㅋㅋ 고음 지를 때 표정 연기 찢었음, 진짜 천상 아이돌',
          '個人チッケムが2時間で50万回再生突破！高音パートの表情管理が天才すぎて完全にアイドルになるべくして生まれた逸材。'
        ),
        time: tr('5 mnt lalu', '5m ago', '5분 전', '5分前'),
        likes: 218,
      },
      {
        id: 'p3',
        handle: tr('@tim_underdog_f', '@save_class_f', '@F반_살려조', '@Fクラス応援隊'),
        tag: tr('#SelamatkanKelasF', '#SaveClassF', '#F반구하기', '#Fクラスを守れ'),
        badge: tr('Produser Pejuang', 'Devoted Producer', '열혈 국프', '熱血プロデューサー'),
        content: tr(
          'Tolong buka mata kalian, trainee dari kelas F perjuangannya tulus banget! Jangan biarkan bakat mereka tenggelam cuma gara-gara screen time dikit.',
          "Don't sleep on Class F trainees—their grit is unreal! Stop letting editing erase raw talent with low screen time.",
          '제발 F반 연습생들 성장 서사 좀 봐주세요! 분량 적다고 이 실력을 묻히게 둘 수 없음, 눈물 나네',
          'Fクラスの練習生たちの本気の努力を見てほしい！放送分量が少ないだけで才能を埋もれさせないで。'
        ),
        time: tr('12 mnt lalu', '12m ago', '12분 전', '12分前'),
        likes: 189,
      },
      {
        id: 'p4',
        handle: tr('@radar_survival', '@survival_stats', '@서바이벌_예측단', '@サバ番分析班'),
        tag: '#LineupTop11',
        badge: tr('Analis Survival', 'Survival Analyst', '순위 분석가', 'サバ番アナリスト'),
        content: tr(
          'Prediksi Top 11 gue setelah episode ini: persaingan kursi #1 makin panas, selisih vote tipis banget. Yang punya tiket vote jangan disimpan, gaspol!',
          "Post-episode Top 11 math: the battle around #1 and #11 cutoff is knife-edge tight. Don't hoard your vote tickets—drop them now!",
          '이번 화 기준 TOP 11 컷라인 피 튀기네;; 1위부터 11위 턱걸이까지 표 차이 얼마 안 남. 티켓 아끼지 말고 지금 다 쓰자!',
          '今話後のTOP11予想：1位争いも11位ボーダーも超接戦！投票チケット温存してる場合じゃない、今すぐ全力投下！'
        ),
        time: tr('18 mnt lalu', '18m ago', '18분 전', '18分前'),
        likes: 145,
      },
    ];

    return [...list, ...defaultPosts];
  }, [bias, trainees, episode, dramaEvents, angelEdit, evilEdit, portalTag, lang, numLocale, tr]);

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
      handle: tr('@produser_kamu', '@your_producer', '@나만의프로듀서', '@マイプロデューサー'),
      tag: bias ? `#${tr('Kawal', 'Vote', '투표', '投票')}${bias.name.replace(/[^a-zA-Z0-9]/g, '')}` : '#NationalProducerXI',
      badge: tr('Produser Nasional', 'National Producer', '국민 프로듀서', '国民プロデューサー'),
      content: inputMsg.trim(),
      time: tr('Baru saja', 'Just now', '방금 전', 'たった今'),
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
                <span>TheQoo · Pann · X Live Trend</span>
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
          {headlineLog.length > 0 && (
            <div className="rounded-2xl border border-amber-400/50 bg-gradient-to-br from-amber-950/60 via-[#2a103d] to-[#1a0a2e] p-3.5 shadow-inner">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-amber-300">
                <Newspaper className="h-3.5 w-3.5" />
                <span>{tr('BERITA PORTAL HIBURAN TERKINI', 'ENTERTAINMENT PORTAL HEADLINES', '연예 포털 실시간 속보', '芸能ニュース速報')}</span>
              </div>
              <div className="space-y-2">
                {headlineLog.slice(0, 3).map((item) => (
                  <div key={item.id} className="rounded-xl border border-white/10 bg-black/35 px-3 py-2">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-black text-pink-300">
                      <span>{item.outlet} · Ep {item.episode}</span>
                      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-amber-200">{item.tag.replace('_', ' ')}</span>
                    </div>
                    <div className="mt-1 text-xs font-extrabold text-white">{item.headline}</div>
                    <div className="mt-0.5 text-[11px] text-white/75">{item.subtext}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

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

