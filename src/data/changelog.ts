import { tr } from '../i18n';

export type ChangeKind = 'NEW' | 'IMPROVED' | 'FIX';

export interface ChangeItem {
  kind: ChangeKind;
  id: string;
  en: string;
  ko: string;
  ja: string;
}

export interface ReleaseNote {
  /** Ganti ID ini setiap kali merilis update baru agar popup "Apa yang Baru" tampil sekali untuk semua pemain. */
  id: string;
  version: string;
  date: string;
  titleId: string;
  titleEn: string;
  titleKo: string;
  titleJa: string;
  summaryId: string;
  summaryEn: string;
  summaryKo: string;
  summaryJa: string;
  items: ChangeItem[];
}

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    id: '2026-12-12-v1.8',
    version: 'v1.8',
    date: '12 Des 2026',
    titleId: 'Login Lebih Mudah & Info Update Otomatis',
    titleEn: 'Easier Sign-In & In-App Update Notes',
    titleKo: '더 쉬워진 로그인 & 업데이트 안내',
    titleJa: 'サインイン改善＆アップデート情報',
    summaryId: 'Pembaruan tampilan halaman utama, Debut Global, dan perbaikan koneksi akun.',
    summaryEn: 'Landing page improvements, Global Debut showcase, and account sync fixes.',
    summaryKo: '메인 화면 개선, 글로벌 데뷔 쇼케이스 및 계정 연결 수정.',
    summaryJa: 'ホーム画面の改善、グローバルデビュー表示、アカウント接続修正。',
    items: [
      {
        kind: 'NEW',
        id: 'Minigame Bonus baru "Dance Drop": tahan energi hingga lingkaran emas lalu lepas untuk memicu pose killing part!',
        en: 'New "Dance Drop" bonus minigame: hold to charge energy and release on the gold ring to nail the killing part!',
        ko: '새 보너스 미니게임 "댄스 드롭": 에너지를 모았다가 골드 링에 맞춰 떼며 킬링 파트를 완성하세요!',
        ja: '新ボーナスミニゲーム「ダンスドロップ」：長押しで溜めて金色リングで離し、キリングパートを決めよう！',
      },
      {
        kind: 'NEW',
        id: 'Jendela Info Update: setiap ada pembaruan baru, kamu langsung mendapat ringkasan fitur & perbaikan terbaru.',
        en: 'What\'s New modal: whenever a new update arrives, you will see a summary of new features and fixes.',
        ko: '업데이트 안내 창: 새 업데이트마다 새로운 기능과 수정 사항을 바로 확인할 수 있습니다.',
        ja: 'アップデート情報モーダル：更新のたびに新機能や修正内容をすぐ確認できます。',
      },
      {
        kind: 'IMPROVED',
        id: 'Tombol Masuk dengan Google dipindah ke atas tombol Mulai agar pemain baru langsung melihat dan bisa menyimpan progres.',
        en: 'Google Sign-In moved right above the Start button so players can sign in immediately and save progress.',
        ko: 'Google 로그인 버튼을 시작 버튼 바로 위로 이동해 누구나 쉽게 로그인하고 진행도를 저장할 수 있습니다.',
        ja: 'Googleサインインを開始ボタンのすぐ上に配置し、すぐログインして進行状況を保存できるようになりました。',
      },
      {
        kind: 'NEW',
        id: 'Debut Global di halaman utama: cek Top 5 Member Center, grup yang baru debut, dan peringkat debut global trainee.',
        en: 'Global Debut showcase on the landing page: check Top 5 Center members, newly debuted groups, and trainee debut rankings.',
        ko: '메인 화면 글로벌 데뷔 쇼케이스: Top 5 센터, 최근 데뷔 그룹, 글로벌 데뷔 순위를 확인할 수 있습니다.',
        ja: 'グローバルデビュー一覧：Top 5センター、最新デビューグループ、グローバルデビュー順位を確認できます。',
      },
      {
        kind: 'IMPROVED',
        id: 'Penyeimbangan mekanik Kelas C–F, bonus chemistry tim, dan kejutan Vote Upset di malam eliminasi.',
        en: 'Rebalanced Class C–F teammate rules, team chemistry bonuses, and elimination Vote Upset moments.',
        ko: 'C–F 등급 팀원 규칙, 팀 케미 보너스 및 탈락식 역전 이벤트를 조정했습니다.',
        ja: 'C〜Fクラス編成ルール、ケミストリーボーナス、脱落式の番狂わせ演出を調整しました。',
      },
      {
        kind: 'FIX',
        id: 'Perbaikan koneksi Firestore & token autentikasi saat memuat profil Produser dan leaderboard global.',
        en: 'Fixed Firestore connection and auth token errors when loading Producer profiles and global leaderboards.',
        ko: '프로듀서 프로필 및 글로벌 리더보드 로딩 시 발생하던 Firestore 인증 오류를 수정했습니다.',
        ja: 'プロデューサープロフィールやランキング読み込み時のFirestore認証エラーを修正しました。',
      },
    ],
  },
  {
    id: '2026-12-05-v1.7',
    version: 'v1.7',
    date: '5 Des 2026',
    titleId: 'Mode Tantangan, Kembalinya Trainee & 47 Photocard',
    titleEn: 'Challenge Mode, Comeback Stage & 47 Photocards',
    titleKo: '챌린지 모드, 컴백 스테이지 & 포토카드 47종',
    titleJa: 'チャレンジモード・カムバック・フォトカード47種',
    summaryId: 'Peluang kedua di Episode 6, mode New Game+, dan koleksi photocard diperluas.',
    summaryEn: 'Second chance comeback in Episode 6, New Game+ challenges, and expanded photocard album.',
    summaryKo: '6화 부활전, New Game+ 챌린지, 확장된 포토카드 앨범이 추가되었습니다.',
    summaryJa: '第6話の復活戦、New Game+チャレンジ、フォトカード47種への拡張を実施。',
    items: [
      {
        kind: 'NEW',
        id: 'Babak Special Comeback di Episode 6: 2 trainee terbaik yang gugur berkesempatan kembali bergabung ke Top 24.',
        en: 'Episode 6 Special Comeback: top 2 eliminated trainees can earn a second chance back into the Top 24.',
        ko: '6화 스페셜 컴백: 탈락한 연습생 중 상위 2명이 Top 24로 복귀할 수 있습니다.',
        ja: '第6話スペシャルカムバック：脱落練習生から上位2名がTop 24に復帰可能になりました。',
      },
      {
        kind: 'NEW',
        id: 'Mode Tantangan (New Game+) & 16 lencana Hall of Fame setelah menamatkan musim pertama.',
        en: 'Challenge Mode (New Game+) and 16 Hall of Fame badges unlocked after completing your first season.',
        ko: '첫 시즌 완료 후 챌린지 모드(New Game+)와 명예의 전당 배지 16종이 해금됩니다.',
        ja: '初シーズン完走後にチャレンジモード（New Game+）と16種のバッジが解放されます。',
      },
      {
        kind: 'IMPROVED',
        id: 'Album Photocard diperluas menjadi 47 kartu koleksi termasuk edisi spesial debut dan grup.',
        en: 'Expanded the Photocard Album to 47 collectible cards including debut night and group editions.',
        ko: '포토카드 앨범이 데뷔 나이트 및 그룹 스페셜을 포함해 47종으로 확장되었습니다.',
        ja: 'フォトカードアルバムをデビューナイトやグループ版を含む全47種に拡張しました。',
      },
    ],
  },
];

export const LATEST_RELEASE = RELEASE_NOTES[0];

const SEEN_RELEASE_KEY = 'npxi_seen_release_v1';

export function getSeenReleaseId(): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(SEEN_RELEASE_KEY) : null;
  } catch {
    return null;
  }
}

export function markReleaseSeen(id: string = LATEST_RELEASE.id): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SEEN_RELEASE_KEY, id);
    }
  } catch {
    // abaikan jika storage penuh/diblokir
  }
}

export function hasUnseenRelease(): boolean {
  return getSeenReleaseId() !== LATEST_RELEASE.id;
}

export function localizeReleaseTitle(r: ReleaseNote): string {
  return tr(r.titleId, r.titleEn, r.titleKo, r.titleJa);
}

export function localizeReleaseSummary(r: ReleaseNote): string {
  return tr(r.summaryId, r.summaryEn, r.summaryKo, r.summaryJa);
}

export function localizeChangeItem(item: ChangeItem): string {
  return tr(item.id, item.en, item.ko, item.ja);
}
