import React, { useMemo, useState } from 'react';
import { Lock, RotateCw, Sparkles, X } from 'lucide-react';
import {
  Album,
  COLLECTOR_PHOTOCARDS,
  DEBUT_NIGHT_PHOTOCARDS,
  FULL_BODY_UNIFORM_CARDS,
  FullBodyUniformCard,
  GROUP_PHOTOCARDS,
  photocardImageUrl,
  Rarity,
  SPECIAL_EDITION_PHOTOCARDS,
  UNIFORM_BY_REGION,
} from '../game/photocards';
import { RegionCode, Trainee } from '../types/game';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n';
import {
  localizeBio,
  localizeCountry,
  localizeFullBodyCard,
  localizePos,
  localizeRegionUniformName,
} from '../i18n/gameData';

const LABEL: Record<Rarity, string> = { N: 'N', R: 'R', SR: 'SR', SSR: 'SSR', UR: 'UR ★' };

type MainTab = 'UNIFORM' | 'ROSTER';
type FilterMode = 'ALL' | RegionCode;
type CollectorFilter = 'ALL' | 'SPECIAL' | 'GROUP' | 'DEBUT_NIGHT' | 'UNIFORM';

type InspectModalData =
  | {
      type: 'uniform';
      card: FullBodyUniformCard;
    }
  | {
      type: 'trainee';
      trainee: Trainee;
    };

export const PhotocardCollectorSection: React.FC<{
  unlockedCollectorIds?: string[];
  compactHeader?: boolean;
}> = ({ unlockedCollectorIds = [], compactHeader = false }) => {
  const { lang, tr } = useLanguage();
  const [collectorFilter, setCollectorFilter] = useState<CollectorFilter>('ALL');
  const [inspectCard, setInspectCard] = useState<FullBodyUniformCard | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [lockedHint, setLockedHint] = useState(false);
  const [fallbackIds, setFallbackIds] = useState<Record<string, boolean>>({});

  const unlockedSet = useMemo(() => new Set(unlockedCollectorIds), [unlockedCollectorIds]);
  const unlockedCollectorCount = unlockedSet.size;

  const filteredCollectorCards = useMemo(() => {
    const ordered = [
      ...SPECIAL_EDITION_PHOTOCARDS,
      ...GROUP_PHOTOCARDS,
      ...DEBUT_NIGHT_PHOTOCARDS,
      ...FULL_BODY_UNIFORM_CARDS,
    ];
    if (collectorFilter === 'SPECIAL') return SPECIAL_EDITION_PHOTOCARDS;
    if (collectorFilter === 'GROUP') return GROUP_PHOTOCARDS;
    if (collectorFilter === 'DEBUT_NIGHT') return DEBUT_NIGHT_PHOTOCARDS;
    if (collectorFilter === 'UNIFORM') return FULL_BODY_UNIFORM_CARDS;
    return ordered;
  }, [collectorFilter]);

  const openUniformCard = (card: FullBodyUniformCard) => {
    if (!unlockedSet.has(card.id)) {
      soundEngine.playTone(260, 0.08, 'triangle', 0.08);
      setLockedHint(true);
      setTimeout(() => setLockedHint(false), 2600);
      return;
    }
    soundEngine.playTone(783.99, 0.09);
    setFlipped(false);
    setInspectCard(card);
  };

  const localizedInspectUniform = inspectCard ? localizeFullBodyCard(inspectCard, lang) : null;

  return (
    <div className="mx-auto max-w-4xl">
      {!compactHeader && (
        <p className="mt-1 text-center text-xs sm:text-sm font-semibold text-purple-200">
          {unlockedCollectorCount >= COLLECTOR_PHOTOCARDS.length
            ? tr(
                `${COLLECTOR_PHOTOCARDS.length}/${COLLECTOR_PHOTOCARDS.length} Photocard Kolektor Terbuka Lengkap! Ketuk kartu untuk melihat detail`,
                `${COLLECTOR_PHOTOCARDS.length}/${COLLECTOR_PHOTOCARDS.length} All Collector Photocards Unlocked! Tap any card to inspect`,
                `컬렉터 포토카드 ${COLLECTOR_PHOTOCARDS.length}/${COLLECTOR_PHOTOCARDS.length} 전체 수집 완료! 카드를 터치해 상세 보기`,
                `コレクターフォトカード ${COLLECTOR_PHOTOCARDS.length}/${COLLECTOR_PHOTOCARDS.length} 全種コンプリート！`
              )
            : tr(
                `${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length} Photocard Kolektor Terbuka · Dapat +3 kartu acak tiap selesai Malam Debut`,
                `${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length} Collector Photocards Unlocked · Earn +3 random cards per Debut Night finish`,
                `컬렉터 포토카드 ${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length} 보유 · 데뷔 나이트 완료 시 랜덤 3장 획득`,
                `コレクターフォトカード ${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length} 獲得 · デビュー達成ごとに3枚解放`
              )}
        </p>
      )}

      {unlockedCollectorCount < COLLECTOR_PHOTOCARDS.length && (
        <div
          role="status"
          className={`mt-3 mb-4 flex items-center justify-center gap-2.5 rounded-2xl border px-4 py-3 text-center text-xs sm:text-sm font-bold transition-colors ${
            lockedHint
              ? 'border-amber-300 bg-amber-500/20 text-amber-100'
              : 'border-white/15 bg-white/5 text-purple-100'
          }`}
        >
          <Lock className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            {unlockedCollectorCount === 0
              ? tr(
                  `Selesaikan Malam Debut (Episode 7) untuk membuka 3 Photocard Kolektor pertama! Main lagi di musim baru untuk membuka +3 kartu berikutnya.`,
                  `Complete Debut Night (Episode 7) to unlock your first 3 Collector Photocards! Play another season to unlock +3 more cards each run.`,
                  `파이널 데뷔(7화)를 완료하면 첫 컬렉터 포토카드 3장이 열립니다! 새 시즌을 플레이할 때마다 +3장씩 추가 획득할 수 있어요.`,
                  `デビューナイト(第7話)完了で最初の3枚が解放！新シーズンをクリアするたびに+3枚ずつ解放されます。`
                )
              : tr(
                  `${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length} terbuka. Selesaikan Malam Debut lagi untuk membuka +3 kartu yang masih blur!`,
                  `${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length} unlocked. Finish Debut Night again to unlock +3 more blurred cards!`,
                  `${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length} 수집 완료. 다시 플레이해 데뷔에 도달하면 블러 처리된 카드 3장이 추가로 열립니다!`,
                  `${unlockedCollectorCount}/${COLLECTOR_PHOTOCARDS.length}解放済。もう一度デビューを達成して、さらに3枚のカードを開放しよう！`
                )}
          </span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        {(
          [
            [
              'ALL',
              tr(
                `Semua (${COLLECTOR_PHOTOCARDS.length})`,
                `All (${COLLECTOR_PHOTOCARDS.length})`,
                `전체 (${COLLECTOR_PHOTOCARDS.length})`,
                `すべて (${COLLECTOR_PHOTOCARDS.length})`
              ),
            ],
            [
              'SPECIAL',
              tr(
                `Spesial (${SPECIAL_EDITION_PHOTOCARDS.length})`,
                `Special (${SPECIAL_EDITION_PHOTOCARDS.length})`,
                `스페셜 (${SPECIAL_EDITION_PHOTOCARDS.length})`,
                `スペシャル (${SPECIAL_EDITION_PHOTOCARDS.length})`
              ),
            ],
            [
              'GROUP',
              tr(
                `Grup K/J/G (${GROUP_PHOTOCARDS.length})`,
                `K/J/G Groups (${GROUP_PHOTOCARDS.length})`,
                `K/J/G 단체 (${GROUP_PHOTOCARDS.length})`,
                `K/J/G グループ (${GROUP_PHOTOCARDS.length})`
              ),
            ],
            [
              'DEBUT_NIGHT',
              tr(
                `Debut Night (${DEBUT_NIGHT_PHOTOCARDS.length})`,
                `Debut Night (${DEBUT_NIGHT_PHOTOCARDS.length})`,
                `데뷔 나이트 (${DEBUT_NIGHT_PHOTOCARDS.length})`,
                `デビューナイト (${DEBUT_NIGHT_PHOTOCARDS.length})`
              ),
            ],
            [
              'UNIFORM',
              tr(
                `Seragam Resmi (${FULL_BODY_UNIFORM_CARDS.length})`,
                `Official Uniform (${FULL_BODY_UNIFORM_CARDS.length})`,
                `공식 교복 (${FULL_BODY_UNIFORM_CARDS.length})`,
                `公式制服 (${FULL_BODY_UNIFORM_CARDS.length})`
              ),
            ],
          ] as [CollectorFilter, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              soundEngine.playTone(659.25, 0.06);
              setCollectorFilter(key);
            }}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-black transition-colors cursor-pointer ${
              collectorFilter === key
                ? 'border border-amber-300/80 bg-gradient-to-r from-fuchsia-600 to-purple-700 text-white shadow-[0_4px_14px_rgba(217,70,239,0.35)]'
                : 'border border-white/20 bg-white/10 text-purple-200 hover:bg-white/15'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 sm:gap-4">
        {filteredCollectorCards.map((rawCard) => {
          const card = localizeFullBodyCard(rawCard, lang);
          const isCardUnlocked = unlockedSet.has(rawCard.id);
          const isUr = card.rarity === 'UR';
          const isSsr = card.rarity === 'SSR';
          const borderColor = !isCardUnlocked
            ? 'border-white/20 opacity-85'
            : isUr
            ? 'border-[#ffd54a] shadow-[0_0_14px_rgba(255,213,74,0.32)]'
            : isSsr
            ? 'border-[#e9a6ff] shadow-[0_0_14px_rgba(233,166,255,0.32)]'
            : 'border-[#7fe3ff] shadow-[0_0_14px_rgba(127,227,255,0.32)]';
          const isBroken = Boolean(fallbackIds[card.id]);

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => openUniformCard(rawCard)}
              className={`group relative flex flex-col rounded-2xl bg-[#19062d] p-1.5 sm:p-2 border-2 ${borderColor} cursor-pointer transition-transform duration-200 hover:-translate-y-1 text-center overflow-hidden`}
            >
              <span className="absolute top-2.5 left-2.5 z-10 rounded-md bg-[#090412]/85 border border-white/40 px-2 py-0.5 text-[10px] font-black tracking-wider text-white backdrop-blur-sm">
                {isCardUnlocked ? LABEL[card.rarity] : tr('Terkunci', 'Locked', '잠김', '未開放')}
              </span>

              <div className="relative w-full aspect-[3/4] overflow-hidden rounded-xl bg-[#120620]">
                {isBroken ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 p-3 text-center">
                    <Sparkles className="mb-2 h-7 w-7 text-amber-300" />
                    <span className="font-display text-xs font-black text-white">{card.name}</span>
                    <span className="mt-1 text-[10px] text-purple-200">{card.edition}</span>
                  </div>
                ) : (
                  <img
                    src={card.image}
                    alt={`${card.name} - ${card.edition}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setFallbackIds((prev) => ({ ...prev, [card.id]: true }))}
                    className={`h-full w-full object-cover object-top transition-transform duration-300 ${
                      isCardUnlocked
                        ? 'group-hover:scale-105'
                        : 'blur-lg brightness-40 saturate-50 scale-110'
                    }`}
                  />
                )}

                {!isCardUnlocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 p-3 text-center">
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/60 bg-black/70 text-amber-300">
                      <Lock className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-200">
                      {tr('Main & Debut Lagi', 'Play & Debut', '다시 데뷔하기', '再デビューで解放')}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-2 flex flex-col items-center px-1 pb-1">
                <div className="truncate w-full font-display text-xs sm:text-sm font-black text-white">
                  {isCardUnlocked ? card.name : card.edition}
                </div>
                <div className="truncate w-full text-[10px] sm:text-xs font-semibold text-purple-200 mt-0.5">
                  {isCardUnlocked
                    ? card.edition
                    : tr('Tamat Debut (+3/main)', 'Debut Drop (+3/run)', '데뷔 보상 (+3/회)', 'デビュー報酬 (+3/回)')}
                </div>
                <div className="w-full text-center font-mono-num text-[9.5px] sm:text-[11px] font-extrabold text-amber-300 mt-0.5 tracking-tight whitespace-nowrap">
                  {card.serial} ·{' '}
                  {card.category === 'GROUP'
                    ? tr('All Member', 'All Members', '올 멤버', '全員集合')
                    : card.category === 'DEBUT_NIGHT'
                    ? tr('Debut Night', 'Debut Night', '데뷔 나이트', 'デビューナイト')
                    : card.category === 'SPECIAL'
                    ? tr('Spesial', 'Special', '스페셜', 'スペシャル')
                    : tr('Full Body', 'Full Body', '전신', '全身')}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {inspectCard && localizedInspectUniform && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr('Detail Kartu Photocard', 'Photocard Detail', '포토카드 상세 보기', 'フォトカード詳細')}
          className="fixed inset-0 z-[130] flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setInspectCard(null)}
        >
          <div className="flex flex-col items-center gap-3.5" onClick={(e) => e.stopPropagation()}>
            <div className="flex w-full items-center justify-between gap-4 text-xs font-bold text-pink-200">
              <span>{localizedInspectUniform.edition}</span>
              <button
                type="button"
                onClick={() => setInspectCard(null)}
                aria-label={tr('Tutup detail kartu', 'Close card detail', '카드 닫기', 'カードを閉じる')}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div style={{ width: 'min(82vw, 320px)', aspectRatio: '3/4' }}>
              {!flipped ? (
                <div
                  className="relative w-full h-full rounded-2xl overflow-hidden border-2 bg-[#140724] shadow-2xl"
                  style={{ borderColor: inspectCard.rarity === 'UR' ? '#ffd54a' : '#7fe3ff' }}
                >
                  {fallbackIds[inspectCard.id] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 p-5 text-center">
                      <Sparkles className="mb-3 h-10 w-10 text-amber-300" />
                      <div className="font-display text-lg font-black text-white">{inspectCard.name}</div>
                    </div>
                  ) : (
                    <img
                      src={inspectCard.image}
                      alt={inspectCard.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFallbackIds((prev) => ({ ...prev, [inspectCard.id]: true }))}
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                  <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/40 bg-black/65 px-2 py-0.5 text-xs font-black text-amber-300 backdrop-blur-sm">
                    {LABEL[inspectCard.rarity]}
                  </div>
                  <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-white/40 bg-purple-900/80 px-2 py-0.5 text-xs font-black text-white">
                    {inspectCard.serial}
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-3.5 text-left">
                    <div className="font-display text-lg font-black text-white">{inspectCard.name}</div>
                    <div className="text-[11px] font-bold text-pink-200">{localizedInspectUniform.uniformName}</div>
                    <div className="mt-0.5 font-mono-num text-[10px] font-bold text-amber-300 tracking-wider">
                      {inspectCard.serial} ·{' '}
                      {inspectCard.category === 'GROUP'
                        ? 'ALL MEMBERS'
                        : inspectCard.category === 'DEBUT_NIGHT'
                        ? 'DEBUT NIGHT STAGE'
                        : inspectCard.category === 'SPECIAL'
                        ? 'SPECIAL EDITION'
                        : 'FULL BODY'}{' '}
                      · NATIONAL PRODUCER : XI
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-purple-400/40 bg-gradient-to-br from-[#240a3e] via-[#4a1568] to-[#19062b] p-5 text-center flex flex-col items-center justify-between shadow-2xl">
                  <div className="text-[10px] font-extrabold tracking-[0.2em] text-amber-300 uppercase">
                    Official Collector Card
                  </div>
                  <div className="flex flex-col items-center gap-2.5">
                    <img src="/logo-np.png?v=2" alt="National Producer XI" referrerPolicy="no-referrer" className="h-20 w-20 object-contain drop-shadow" />
                    <div className="font-display text-xl font-black text-white">{inspectCard.name}</div>
                    <div className="text-xs font-bold text-pink-200">{localizedInspectUniform.edition}</div>
                  </div>
                  <p className="rounded-xl border border-white/15 bg-black/30 p-3 text-xs italic leading-relaxed text-purple-100">
                    “{localizedInspectUniform.quote}”
                  </p>
                  <div className="w-full border-t border-white/15 pt-2.5 font-mono-num text-[10px] font-bold text-pink-200">
                    {localizedInspectUniform.serial} · {localizedInspectUniform.uniformName}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTone(987.77, 0.08);
                setFlipped((v) => !v);
              }}
              className="game-btn-pink inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer"
            >
              <RotateCw className="h-4 w-4" />
              <span>
                {flipped
                  ? tr('Lihat Sisi Depan', 'View Front', '앞면 보기', '表面を見る')
                  : tr('Putar Kartu', 'Flip Card', '카드 뒤집기', 'カードを裏返す')}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const PhotocardAlbum: React.FC<{
  album: Album;
  trainees: Trainee[];
  onClose: () => void;
  unlockedCollectorIds?: string[];
  /** album: koleksi photocard kolektor (+3 kartu tiap tamat debut). gallery: 96 trainee terbuka penuh. */
  mode?: 'album' | 'gallery';
}> = ({ album, trainees, onClose, unlockedCollectorIds = [], mode = 'album' }) => {
  const { lang, tr } = useLanguage();
  const isGallery = mode === 'gallery';
  const mainTab: MainTab = isGallery ? 'ROSTER' : 'UNIFORM';
  const [filter, setFilter] = useState<FilterMode>('ALL');
  const [inspectItem, setInspectItem] = useState<InspectModalData | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [fallbackIds, setFallbackIds] = useState<Record<string, boolean>>({});

  const filteredTrainees = useMemo(() => {
    if (filter === 'ALL') return trainees;
    return trainees.filter((t) => t.cat === filter);
  }, [trainees, filter]);

  const openTraineeCard = (t: Trainee) => {
    soundEngine.playTone(783.99, 0.09);
    setFlipped(false);
    setInspectItem({ type: 'trainee', trainee: t });
  };

  const localizedInspectUniform =
    inspectItem?.type === 'uniform' ? localizeFullBodyCard(inspectItem.card, lang) : null;

  const inspectKey =
    inspectItem?.type === 'uniform'
      ? inspectItem.card.id
      : inspectItem?.type === 'trainee'
      ? inspectItem.trainee.id
      : '';

  return (
    <div
      className="fixed inset-0 z-80 overflow-y-auto bg-gradient-to-b from-[#1c0633] via-[#0f021c] to-[#07010f] p-4 text-white sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={
        isGallery
          ? tr('Galeri 96 Trainee', 'Galeri 96 Trainee', '96명 연습생 갤러리', '96名練習生ギャラリー')
          : tr('Koleksi Photocard', 'Photocard Collection', '포토카드 컬렉션', 'フォトカードコレクション')
      }
    >
      <div className="mx-auto max-w-4xl pb-16">
        <div className="sticky top-0 z-10 -mx-4 mb-1 flex items-center justify-between gap-3 bg-[#1c0633]/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6">
          <h1 className="min-w-0 truncate font-display text-xl sm:text-3xl font-black text-white tracking-wide">
            {isGallery
              ? tr('Galeri 96 Trainee', 'Galeri 96 Trainee', '96명 연습생 갤러리', '96名練習生ギャラリー')
              : tr('Koleksi Photocard', 'Photocard Collection', '포토카드 컬렉션', 'フォトカードコレクション')}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup', 'Close', '닫기', '閉じる')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>{tr('Tutup', 'Close', '닫기', '閉じる')}</span>
          </button>
        </div>

        {isGallery && (
          <p className="mt-1 text-center text-xs sm:text-sm font-semibold text-purple-200">
            {tr(
              `Group K - J - G · ${trainees.length} Trainee Resmi NP:XI`,
              `Group K - J - G · ${trainees.length} Official NP:XI Trainees`,
              `Group K - J - G · NP:XI 공식 연습생 ${trainees.length}명`,
              `Group K - J - G · NP:XI 公式練習生 ${trainees.length}名`
            )}
          </p>
        )}

        {/* Collector Photocards */}
        {mainTab === 'UNIFORM' && (
          <div className="mt-2">
            <PhotocardCollectorSection unlockedCollectorIds={unlockedCollectorIds} />
          </div>
        )}

        {/* Tab 2: Galeri 96 Peserta (Terbuka Semua) */}
        {mainTab === 'ROSTER' && (
          <div className="mt-3">
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              {(
                [
                  ['ALL', tr(`Semua (${trainees.length})`, `All (${trainees.length})`, `전체 (${trainees.length})`, `すべて (${trainees.length})`)],
                  ['K', tr('K-Group (32)', 'K-Group (32)', 'K-그룹 (32)', 'K-Group (32)')],
                  ['J', tr('J-Group (32)', 'J-Group (32)', 'J-그룹 (32)', 'J-Group (32)')],
                  ['G', tr('G-Group (32)', 'G-Group (32)', 'G-그룹 (32)', 'G-Group (32)')],
                ] as [FilterMode, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    filter === key
                      ? 'border border-purple-300 bg-purple-700 text-white'
                      : 'border border-white/20 bg-white/10 text-purple-200 hover:bg-white/15'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
              {filteredTrainees.map((t) => {
                const record = album[t.id];
                const regionSpec = UNIFORM_BY_REGION[t.cat];
                const regionUniformName = localizeRegionUniformName(t.cat, regionSpec.uniformName, lang);
                const cardSrc = photocardImageUrl(t.id, 'closeup');
                const isBroken = Boolean(fallbackIds[t.id]);

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTraineeCard(t)}
                    className="group relative flex flex-col rounded-2xl bg-[#19062d] p-1.5 sm:p-2 border-2 border-white/25 hover:border-amber-300/70 cursor-pointer transition-transform duration-200 hover:-translate-y-1 text-center overflow-hidden"
                  >
                    <span className="absolute top-2.5 left-2.5 z-10 rounded-md bg-[#090412]/85 border border-white/40 px-2 py-0.5 text-[10px] font-black tracking-wider text-white backdrop-blur-sm">
                      {tr(`Kelas ${t.grade}`, `Grade ${t.grade}`, `${t.grade}반`, `${t.grade}クラス`)}
                    </span>
                    <span
                      className="absolute top-2.5 right-2.5 z-10 rounded-md px-1.5 py-0.5 text-[10px] font-black text-white border border-white/40"
                      style={{ background: regionSpec.accentColor }}
                    >
                      {t.id}
                    </span>

                    <div className="w-full aspect-[3/4] overflow-hidden rounded-xl bg-[#120620]">
                      {isBroken ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 p-3 text-center">
                          <span className="font-display text-sm font-black text-white">{t.name}</span>
                          <span className="mt-1 text-[10px] text-purple-200">{regionSpec.label}</span>
                        </div>
                      ) : (
                        <img
                          src={cardSrc}
                          alt={`${t.name} - ${regionUniformName}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => setFallbackIds((prev) => ({ ...prev, [t.id]: true }))}
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>

                    <div className="mt-2 flex flex-col items-center px-1 pb-1">
                      <div className="truncate w-full font-display text-xs sm:text-sm font-black text-white">
                        {t.name}
                      </div>
                      <div className="truncate w-full text-[10px] font-semibold text-purple-200 mt-0.5">
                        {localizeCountry(t.country, lang)} · {localizePos(t.pos, lang)}
                      </div>
                      <div className="truncate w-full font-mono-num text-[10px] font-extrabold text-amber-300 mt-0.5 tracking-wider">
                        {record
                          ? tr(
                              `Best #${record.bestRank}${record.debut ? ' · Debut' : ''}`,
                              `Best #${record.bestRank}${record.debut ? ' · Debut' : ''}`,
                              `최고 ${record.bestRank}위${record.debut ? ' · 데뷔' : ''}`,
                              `最高 ${record.bestRank}位${record.debut ? ' · デビュー' : ''}`
                            )
                          : tr(`${t.age} th · Profil Resmi`, `Age ${t.age} · Official Profile`, `${t.age}세 · 공식 프로필`, `${t.age}歳 · 公式プロフィール`)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Clean Card Inspector Modal (No 3D Hologram Effect) */}
      {inspectItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr('Detail Kartu Photocard', 'Photocard Detail', '포토카드 상세 보기', 'フォトカード詳細')}
          className="fixed inset-0 z-90 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setInspectItem(null)}
        >
          <div
            className="flex flex-col items-center gap-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between gap-4 text-xs font-bold text-pink-200">
              <span>
                {inspectItem.type === 'uniform' && localizedInspectUniform
                  ? localizedInspectUniform.edition
                  : inspectItem.type === 'trainee'
                  ? localizeRegionUniformName(
                      inspectItem.trainee.cat,
                      UNIFORM_BY_REGION[inspectItem.trainee.cat].uniformName,
                      lang
                    )
                  : ''}
              </span>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                aria-label={tr('Tutup detail kartu', 'Close card detail', '카드 닫기', 'カードを閉じる')}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div style={{ width: 'min(82vw, 320px)', aspectRatio: '3/4' }}>
              {!flipped ? (
                <div
                  className="relative w-full h-full rounded-2xl overflow-hidden border-2 bg-[#140724] shadow-2xl"
                  style={{
                    borderColor:
                      inspectItem.type === 'uniform'
                        ? inspectItem.card.rarity === 'UR'
                          ? '#ffd54a'
                          : '#7fe3ff'
                        : '#e9a6ff',
                  }}
                >
                  {fallbackIds[inspectKey] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 p-5 text-center">
                      <Sparkles className="mb-3 h-10 w-10 text-amber-300" />
                      <div className="font-display text-lg font-black text-white">
                        {inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                      </div>
                    </div>
                  ) : (
                    <img
                      src={
                        inspectItem.type === 'uniform'
                          ? inspectItem.card.image
                          : photocardImageUrl(inspectItem.trainee.id, 'closeup')
                      }
                      alt={inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        if (inspectKey) {
                          setFallbackIds((prev) => ({ ...prev, [inspectKey]: true }));
                        }
                      }}
                      className="h-full w-full object-cover object-top"
                    />
                  )}

                  <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/40 bg-black/65 px-2 py-0.5 text-xs font-black text-amber-300 backdrop-blur-sm">
                    {inspectItem.type === 'uniform'
                      ? LABEL[inspectItem.card.rarity]
                      : tr(`Kelas ${inspectItem.trainee.grade}`, `Grade ${inspectItem.trainee.grade}`, `${inspectItem.trainee.grade}반`, `${inspectItem.trainee.grade}クラス`)}
                  </div>

                  <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-white/40 bg-purple-900/80 px-2 py-0.5 text-xs font-black text-white">
                    {inspectItem.type === 'uniform'
                      ? inspectItem.card.serial
                      : `${inspectItem.trainee.id} · ${UNIFORM_BY_REGION[inspectItem.trainee.cat].label}`}
                  </div>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-3.5 text-left">
                    <div className="font-display text-lg font-black text-white">
                      {inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    </div>
                    <div className="text-[11px] font-bold text-pink-200">
                      {inspectItem.type === 'uniform' && localizedInspectUniform
                        ? localizedInspectUniform.uniformName
                        : inspectItem.type === 'trainee'
                        ? localizeRegionUniformName(
                            inspectItem.trainee.cat,
                            UNIFORM_BY_REGION[inspectItem.trainee.cat].uniformName,
                            lang
                          )
                        : ''}
                    </div>
                    <div className="mt-0.5 font-mono-num text-[10px] font-bold text-amber-300 tracking-wider">
                      {inspectItem.type === 'uniform'
                        ? `${inspectItem.card.serial} · ${
                            inspectItem.card.category === 'GROUP'
                              ? 'ALL MEMBERS'
                              : inspectItem.card.category === 'DEBUT_NIGHT'
                              ? 'DEBUT NIGHT STAGE'
                              : inspectItem.card.category === 'SPECIAL'
                              ? 'SPECIAL EDITION'
                              : 'FULL BODY'
                          } · NATIONAL PRODUCER : XI`
                        : `NPXI-${inspectItem.trainee.id} · ${localizeCountry(inspectItem.trainee.country, lang)} · NATIONAL PRODUCER : XI`}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-purple-400/40 bg-gradient-to-br from-[#240a3e] via-[#4a1568] to-[#19062b] p-5 text-center flex flex-col items-center justify-between shadow-2xl">
                  <div className="text-[10px] font-extrabold tracking-[0.2em] text-amber-300 uppercase">
                    Official Collector Card
                  </div>

                  <div className="flex flex-col items-center gap-2.5">
                    <img
                      src="/logo-np.png?v=2"
                      alt="National Producer XI"
                      referrerPolicy="no-referrer"
                      className="h-20 w-20 object-contain drop-shadow"
                    />
                    <div className="font-display text-xl font-black text-white">
                      {inspectItem.type === 'uniform' ? inspectItem.card.name : inspectItem.trainee.name}
                    </div>
                    <div className="text-xs font-bold text-pink-200">
                      {inspectItem.type === 'uniform' && localizedInspectUniform
                        ? localizedInspectUniform.edition
                        : inspectItem.type === 'trainee'
                        ? `${localizeCountry(inspectItem.trainee.country, lang)} · ${localizePos(inspectItem.trainee.pos, lang)}`
                        : ''}
                    </div>
                  </div>

                  <p className="rounded-xl border border-white/15 bg-black/30 p-3 text-xs italic leading-relaxed text-purple-100">
                    “{inspectItem.type === 'uniform' && localizedInspectUniform
                      ? localizedInspectUniform.quote
                      : inspectItem.type === 'trainee'
                      ? localizeBio(inspectItem.trainee, lang)
                      : ''}”
                  </p>

                  <div className="w-full border-t border-white/15 pt-2.5 font-mono-num text-[10px] font-bold text-pink-200">
                    {inspectItem.type === 'uniform' && localizedInspectUniform
                      ? `${localizedInspectUniform.serial} · ${localizedInspectUniform.uniformName}`
                      : inspectItem.type === 'trainee'
                      ? `NPXI-${inspectItem.trainee.id} · ${tr('Seragam Resmi National Producer : XI', 'Official National Producer : XI Uniform', 'National Producer : XI 공식 유니폼', 'National Producer : XI 公式制服')}`
                      : ''}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTone(987.77, 0.08);
                  setFlipped((v) => !v);
                }}
                className="game-btn-pink inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                <RotateCw className="h-4 w-4" />
                <span>
                  {flipped
                    ? tr('Lihat Sisi Depan', 'View Front', '앞면 보기', '表面を見る')
                    : tr('Putar Kartu', 'Flip Card', '카드 뒤집기', 'カードを裏返す')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
