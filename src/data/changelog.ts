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
    id: '2026-12-21-v1.22',
    version: 'v1.22',
    date: '21 Des 2026',
    titleId: 'Mode Latihan, Tombol Menempel, Bubble Perkenalan',
    titleEn: 'Practice Mode, Sticky Buttons, Intro Bubbles',
    titleKo: '연습 모드, 고정 버튼, 소개 말풍선',
    titleJa: '練習モード・固定ボタン・自己紹介の吹き出し',
    summaryId: 'Latih rhythm tanpa risiko dengan note lebih lambat, tombol lanjut tetap terlihat di layar panjang, dan perkenalan trainee tampil sebagai bubble yang bisa didengar.',
    summaryEn: 'Practice rhythm risk-free with slower notes, continue buttons stay visible on long screens, and trainee intros appear as speech bubbles you can listen to.',
    summaryKo: '느린 노트로 부담 없이 리듬을 연습하고, 긴 화면에서도 계속 버튼이 보이며, 연습생 소개가 들을 수 있는 말풍선으로 표시됩니다.',
    summaryJa: 'ゆっくりのノーツで気軽にリズム練習、長い画面でも続行ボタンが見え、練習生の紹介は聞ける吹き出しになりました。',
    items: [
      {
        kind: 'NEW',
        id: 'Mode Latihan di Panggung Bebas: pilih kecepatan note 0.6x, 0.8x, atau 1x. Skor latihan tidak masuk rekor dan lencana.',
        en: 'Practice Mode in Free Play: choose note speed 0.6x, 0.8x, or 1x. Practice scores do not count toward records or badges.',
        ko: '프리 플레이에 연습 모드 추가: 노트 속도를 0.6x, 0.8x, 1x 중에서 고를 수 있습니다. 연습 점수는 기록과 배지에 반영되지 않습니다.',
        ja: 'フリープレイに練習モードを追加。ノーツ速度を0.6x・0.8x・1xから選べます。練習スコアは記録やバッジに反映されません。',
      },
      {
        kind: 'IMPROVED',
        id: 'Tombol utama kini menempel di layar Peringkat, Perubahan Kelas, dan Hasil Kelas Audisi, jadi tidak perlu scroll untuk lanjut.',
        en: 'The main button now stays pinned on the Ranking, Class Change, and Audition Class Result screens, so no scrolling is needed to continue.',
        ko: '순위, 등급 변동, 오디션 등급 결과 화면에서 메인 버튼이 고정되어 스크롤 없이 계속할 수 있습니다.',
        ja: '順位・クラス変動・オーディションのクラス結果画面で、メインボタンが固定表示されスクロール不要になりました。',
      },
      {
        kind: 'NEW',
        id: 'Perkenalan trainee di kartu bias kini berupa bubble ucapan dengan efek mengetik. Ketuk ikon speaker untuk mendengarnya (jika perangkat mendukung suara bahasa tersebut).',
        en: 'Trainee intros on bias cards are now speech bubbles with a typing effect. Tap the speaker icon to hear them (if your device has a voice for that language).',
        ko: '최애 카드의 연습생 소개가 타이핑 효과가 있는 말풍선으로 바뀌었습니다. 스피커 아이콘을 누르면 들을 수 있습니다(기기가 해당 언어 음성을 지원하는 경우).',
        ja: 'バイアスカードの自己紹介が、タイピング演出つきの吹き出しになりました。スピーカーアイコンで読み上げを聞けます(端末が対応している場合)。',
      },
    ],
  },
  {
    id: '2026-12-21-v1.21',
    version: 'v1.21',
    date: '21 Des 2026',
    titleId: 'Perkenalan Trainee ala Idol',
    titleEn: 'Idol-Style Trainee Intros',
    titleKo: '아이돌 스타일 자기소개',
    titleJa: 'アイドル風の自己紹介',
    summaryId: 'Bio 96 trainee ditulis ulang jadi perkenalan diri yang manis dan personal, tanpa membocorkan kelas.',
    summaryEn: 'All 96 trainee bios rewritten as sweet, personal self-introductions that never hint at their class.',
    summaryKo: '96명 연습생의 소개 문구를 개성 있는 자기소개로 새로 썼습니다. 등급 힌트는 없습니다.',
    summaryJa: '96人の練習生の紹介文を、等級のヒントを含まない自己紹介に書き直しました。',
    items: [
      {
        kind: 'IMPROVED',
        id: 'Bio trainee kini berupa perkenalan diri dengan kalimat pembuka khas, sifat atau hobi, dan ditutup dengan memanggil nama sendiri. Tersedia dalam Indonesia, Inggris, Korea, dan Jepang.',
        en: 'Trainee bios are now self-introductions with a signature opener, a trait or hobby, and a closing call of their own name. Available in Indonesian, English, Korean, and Japanese.',
        ko: '연습생 소개가 특유의 첫 문장, 성격이나 취미, 이름을 부르는 마무리로 구성된 자기소개로 바뀌었습니다. 인도네시아어·영어·한국어·일본어로 제공됩니다.',
        ja: '練習生の紹介文を、決め台詞・性格や趣味・名前の呼びかけで締める自己紹介にしました。日本語・英語・韓国語・インドネシア語に対応しています。',
      },
      {
        kind: 'IMPROVED',
        id: 'Bio tampil di baris sendiri pada kartu pilih bias, dan tidak lagi membahas kemampuan atau kelas.',
        en: 'The bio now has its own line on bias cards and no longer mentions skill or class.',
        ko: '소개 문구가 바이어스 선택 카드에 별도 줄로 표시되며, 실력이나 등급은 더 이상 언급하지 않습니다.',
        ja: '紹介文はバイアス選択カードで独立した行に表示され、実力や等級には触れなくなりました。',
      },
    ],
  },
  {
    id: '2026-12-16-v1.20',
    version: 'v1.20',
    date: '16 Des 2026',
    titleId: 'Rhythm Lebih Ramah Layar Sentuh',
    titleEn: 'Touch-Friendlier Rhythm',
    titleKo: '터치 화면에 더 친화적인 리듬',
    titleJa: 'タッチ画面に優しいリズム',
    summaryId: 'Maksimal 2 note/jari bersamaan di semua tingkat kesulitan, dobel hanya di jalur yang tidak bersebelahan, dan kontrol sentuh lebih stabil.',
    summaryEn: 'At most 2 simultaneous notes/fingers at every difficulty, doubles only on non-adjacent lanes, and steadier touch controls.',
    summaryKo: '모든 난이도에서 동시 노트/손가락은 최대 2개, 동시 노트는 인접하지 않은 레인에만, 터치 조작이 더 안정적입니다.',
    summaryJa: '全難易度で同時ノーツ/指は最大2本、同時押しは隣り合わないレーンのみ、タッチ操作もより安定しました。',
    items: [
      {
        kind: 'IMPROVED',
        id: 'Tidak pernah ada lebih dari 2 note berbarengan. Saat note panjang ditahan, hanya boleh 1 note tap lain (tidak ada dobel atau note panjang kedua), dan ada jeda singkat setelah dobel.',
        en: 'Never more than 2 notes at once. While a hold note is held, only one other tap note can appear (no doubles or second hold), with a short breather after doubles.',
        ko: '동시에 2개를 넘는 노트는 나오지 않습니다. 롱노트를 누르는 동안에는 탭 노트 1개만 나오며(동시 노트·두 번째 롱노트 없음), 동시 노트 뒤에는 짧은 여유가 있습니다.',
        ja: '同時に3つ以上のノーツは出ません。ロングノーツを押している間は他のタップ1つだけ(同時押しや2本目のロングなし)で、同時押しの後には短い間隔を設けています。',
      },
      {
        kind: 'IMPROVED',
        id: 'Dobel hanya muncul di jalur yang tidak bersebelahan (muat untuk dua jempol). Kontrol sentuh dicegah dari gestur browser (zoom, scroll, menu tekan-lama) yang bisa melepas note panjang sendiri.',
        en: 'Doubles only appear on non-adjacent lanes (fits two thumbs). Touch controls block browser gestures (zoom, scroll, long-press menu) that could drop a hold note by themselves.',
        ko: '동시 노트는 인접하지 않은 레인에만 나옵니다(두 엄지에 알맞음). 롱노트가 저절로 풀리게 하던 브라우저 제스처(확대, 스크롤, 길게 누르기 메뉴)를 차단했습니다.',
        ja: '同時押しは隣り合わないレーンのみ(両親指で押しやすい配置)。ロングノーツが勝手に外れる原因だったブラウザのジェスチャー(ズーム・スクロール・長押しメニュー)を無効化しました。',
      },
    ],
  },
  {
    id: '2026-12-15-v1.19',
    version: 'v1.19',
    date: '15 Des 2026',
    titleId: 'Pilih Grup & Bias Efek 3D + Profil Skill',
    titleEn: '3D Group & Bias Select + Skill Profiles',
    titleKo: '3D 그룹·최애 선택 + 스킬 프로필',
    titleJa: '3Dグループ・推し選択＋スキルプロフィール',
    summaryId: 'Pilih grup dan pilih bias kini bergaya cover flow 3D. Kartu bias menampilkan nama, umur, negara, pengalaman, dan skill (Dance, Vokal, Rap, Stage Presence).',
    summaryEn: 'Group and bias select now use a 3D cover-flow. Bias cards show name, age, country, experience, and skills (Dance, Vocal, Rap, Stage Presence).',
    summaryKo: '그룹·최애 선택이 3D 커버플로 방식으로 바뀌었습니다. 최애 카드에 이름, 나이, 국가, 경력, 스킬(댄스, 보컬, 랩, 무대 장악력)이 표시됩니다.',
    summaryJa: 'グループ・推し選択が3Dカバーフロー形式に。推しカードに名前・年齢・国・経験・スキル(ダンス/ボーカル/ラップ/ステージ力)を表示。',
    items: [
      {
        kind: 'IMPROVED',
        id: 'Kelas awal trainee kini diacak tiap permainan baru (komposisi tiap grup K/J/G tetap seimbang), jadi bias favoritmu tidak selalu berkelas sama.',
        en: 'Starting classes are now shuffled every new game (each K/J/G group keeps its balance), so your favourite bias is no longer always the same class.',
        ko: '시작 등급이 새 게임마다 무작위로 섞입니다(K/J/G 그룹별 구성은 균형 유지). 좋아하는 최애가 항상 같은 등급이 아닙니다.',
        ja: '開始クラスが新しいゲームごとにシャッフルされます(K/J/Gの各グループのバランスは維持)。お気に入りの推しがいつも同じクラスとは限りません。',
      },
      {
        kind: 'IMPROVED',
        id: 'Kartu di tengah tampil besar, kartu di kiri-kanannya mengecil, miring, dan menyelip di belakang (efek 3D). Bisa digeser, atau pakai panah di komputer.',
        en: 'The centred card is large while the cards beside it shrink, tilt, and tuck behind (3D effect). Swipe, or use the arrows on desktop.',
        ko: '가운데 카드는 크게, 양옆 카드는 작아지고 기울어져 뒤로 들어갑니다(3D 효과). 스와이프하거나 PC에서는 화살표를 사용하세요.',
        ja: '中央のカードは大きく、左右のカードは小さく傾いて後ろに重なります(3D効果)。スワイプ、またはPCでは矢印キーで操作できます。',
      },
      {
        kind: 'NEW',
        id: 'Kartu bias menampilkan nama, umur, negara, lama berlatih, dan poin Dance, Vokal, Rap, serta Stage Presence. Kelas (A–F) tetap disembunyikan sampai penentuan kelas. Poin skill adalah informasi tampilan dan tidak mengubah perhitungan skor.',
        en: 'Bias cards show name, age, country, years of training, and Dance, Vocal, Rap and Stage Presence points. Class (A–F) stays hidden until the class evaluation. Skill points are for display and do not change score calculations.',
        ko: '최애 카드에 이름, 나이, 국가, 연습 기간, 댄스·보컬·랩·무대 장악력 점수가 표시됩니다. 등급(A–F)은 등급 평가 전까지 공개되지 않습니다. 스킬 점수는 표시용이며 점수 계산에는 영향이 없습니다.',
        ja: '推しカードに名前・年齢・国・練習歴、ダンス/ボーカル/ラップ/ステージ力のポイントを表示。クラス(A〜F)はクラス判定まで非公開です。スキルポイントは表示用で、スコア計算には影響しません。',
      },
    ],
  },
  {
    id: '2026-12-15-v1.18',
    version: 'v1.18',
    date: '15 Des 2026',
    titleId: 'Pilih Grup Ala Menu Konsol',
    titleEn: 'Console-Style Group Select',
    titleKo: '콘솔 메뉴식 그룹 선택',
    titleJa: 'コンソール風のグループ選択',
    summaryId: 'Layar Pilih Grup kini berupa kartu yang digeser menyamping; kartu yang menyala membesar dan tinggal diketuk untuk mulai.',
    summaryEn: 'Group select is now a swipeable card row; the highlighted card grows and you just tap it to start.',
    summaryKo: '그룹 선택이 옆으로 넘기는 카드 방식으로 바뀌었습니다. 강조된 카드를 탭하면 시작합니다.',
    summaryJa: 'グループ選択が横にスワイプするカード形式になりました。光っているカードをタップして開始します。',
    items: [
      {
        kind: 'IMPROVED',
        id: 'Pilih Grup (K/J/G) bergaya menu konsol: geser kartu, kartu di tengah membesar dan berkilau, ketuk untuk memilih. Ada getar halus tiap berpindah kartu.',
        en: 'Group select (K/J/G) in console-menu style: swipe cards, the centred card grows and shines, tap to choose. A light haptic tick on each card change.',
        ko: '그룹 선택(K/J/G)이 콘솔 메뉴처럼 바뀌었습니다. 카드를 넘기면 가운데 카드가 커지고 빛나며, 탭하면 선택됩니다. 카드 전환마다 가벼운 진동이 있습니다.',
        ja: 'グループ選択(K/J/G)をコンソールメニュー風に。カードをスワイプすると中央のカードが拡大して輝き、タップで選択。カード切替ごとに軽いバイブ。',
      },
      {
        kind: 'IMPROVED',
        id: 'Kartu grup kini memakai poster resmi 32 trainee tiap grup (K, J, G).',
        en: 'Group cards now use the official 32-trainee poster of each group (K, J, G).',
        ko: '그룹 카드에 각 그룹(K, J, G)의 32명 연습생 공식 포스터를 사용합니다.',
        ja: 'グループカードに各グループ(K・J・G)の32人の練習生ポスターを使用。',
      },
    ],
  },
  {
    id: '2026-12-15-v1.17',
    version: 'v1.17',
    date: '15 Des 2026',
    titleId: 'Tampilan Lebih Hidup',
    titleEn: 'A More Alive Look',
    titleKo: '더 생생해진 화면',
    titleJa: 'より生き生きとした画面',
    summaryId: 'Transisi antar layar, kartu episode, confetti dan getar saat momen besar, Posisi Sementara bertab, dan potret trainee saat berdialog.',
    summaryEn: 'Screen transitions, episode cards, confetti and haptics at big moments, tabbed Interim Standings, and trainee portraits in dialogue.',
    summaryKo: '화면 전환, 에피소드 카드, 큰 순간의 컨페티와 진동, 탭형 중간 순위, 대화 속 연습생 초상.',
    summaryJa: '画面遷移、エピソードカード、大事な場面の紙吹雪とバイブ、タブ式の暫定順位、会話中の練習生ポートレート。',
    items: [
      {
        kind: 'NEW',
        id: 'Tirai transisi emas tiap ganti layar dan kartu "EPISODE n" saat masuk episode baru.',
        en: 'A golden transition curtain between screens and an "EPISODE n" card when a new episode begins.',
        ko: '화면 전환 시 황금빛 커튼 효과, 새 에피소드 시작 시 "EPISODE n" 카드.',
        ja: '画面ごとに金色のトランジション、新エピソード開始時に「EPISODE n」カードを表示。',
      },
      {
        kind: 'NEW',
        id: 'Confetti dan getar HP saat bias terungkap di pengumuman peringkat, saat debut, dan saat naik peringkat di Posisi Sementara.',
        en: 'Confetti and phone haptics when your bias is revealed in the rank announcement, at debut, and when climbing in Interim Standings.',
        ko: '순위 발표에서 최애가 공개될 때, 데뷔 때, 중간 순위가 오를 때 컨페티와 진동.',
        ja: '順位発表で推しが発表される時、デビュー時、暫定順位が上がった時に紙吹雪とバイブ。',
      },
      {
        kind: 'IMPROVED',
        id: 'Posisi Sementara kini bertab (Top 11 / Aman / Zona Bahaya) dengan kartu bias di atas, angka peringkat menghitung naik, dan baris muncul bertahap.',
        en: 'Interim Standings now has tabs (Top 11 / Safe / Danger Zone), a bias card on top, a counting rank number, and rows that animate in.',
        ko: '중간 순위가 탭(상위 11 / 안전 / 위험)으로 바뀌고, 최애 카드와 숫자 카운트업, 순차 등장 효과가 추가되었습니다.',
        ja: '暫定順位がタブ式(トップ11/安全圏/危険)になり、推しカード、順位のカウントアップ、順次表示を追加。',
      },
      {
        kind: 'IMPROVED',
        id: 'Saat trainee berbicara, potretnya muncul di samping kotak dialog. Warna aksen berubah tiap episode, dan latar halaman utama bergeser halus mengikuti jari.',
        en: 'When a trainee speaks, their portrait appears beside the dialogue box. The accent colour shifts each episode, and the title background drifts gently with your finger.',
        ko: '연습생이 말할 때 대화창 옆에 초상이 나타납니다. 에피소드마다 강조 색이 바뀌고, 메인 화면 배경이 손가락을 따라 부드럽게 움직입니다.',
        ja: '練習生が話す時、ダイアログの横にポートレートを表示。エピソードごとにアクセントカラーが変わり、タイトル背景が指に合わせてゆるやかに動きます。',
      },
    ],
  },
  {
    id: '2026-12-15-v1.16',
    version: 'v1.16',
    date: '15 Des 2026',
    titleId: 'Pengaturan, Kalibrasi Rhythm & Backup Save',
    titleEn: 'Settings, Rhythm Calibration & Save Backup',
    titleKo: '설정, 리듬 보정 & 세이브 백업',
    titleJa: '設定・リズム調整・セーブバックアップ',
    summaryId: 'Tombol ⚙️ baru di halaman utama: kalibrasi delay audio, atur kecepatan note, dan backup save. Loading pertama juga lebih cepat.',
    summaryEn: 'A new ⚙️ button on the title screen: calibrate audio delay, set note speed, and back up your save. First load is faster too.',
    summaryKo: '메인 화면에 ⚙️ 버튼 추가: 오디오 지연 보정, 노트 속도, 세이브 백업. 첫 로딩도 빨라졌습니다.',
    summaryJa: 'タイトル画面に⚙️ボタンを追加：音声遅延の調整、ノーツ速度、セーブのバックアップ。初回の読み込みも高速化しました。',
    items: [
      {
        kind: 'NEW',
        id: 'Kalibrasi rhythm otomatis (8 ketukan) untuk delay audio, berguna di earphone Bluetooth, plus pengaturan kecepatan note. Penilaian dan skor tidak berubah.',
        en: 'Automatic rhythm calibration (8 taps) for audio delay, handy with Bluetooth earphones, plus a note speed setting. Judging and scoring are unchanged.',
        ko: '오디오 지연을 위한 자동 리듬 보정(8회 탭, 블루투스 이어폰에 유용)과 노트 속도 설정. 판정과 점수는 그대로입니다.',
        ja: '音声遅延の自動リズム調整(8回タップ、Bluetoothイヤホンに便利)とノーツ速度設定。判定とスコアは変わりません。',
      },
      {
        kind: 'NEW',
        id: 'Backup save: ekspor ke file atau kode teks, lalu impor di HP lain atau setelah data browser terhapus.',
        en: 'Save backup: export to a file or text code, then import on another phone or after browser data is cleared.',
        ko: '세이브 백업: 파일이나 텍스트 코드로 내보내고, 다른 폰이나 브라우저 데이터 삭제 후 가져올 수 있습니다.',
        ja: 'セーブのバックアップ：ファイルまたはテキストコードでエクスポートし、別の端末やブラウザのデータ消去後にインポートできます。',
      },
      {
        kind: 'IMPROVED',
        id: 'Tutorial bertambah 3 halaman: Latihan & Skill, Episode Spesial & Posisi Sementara, serta Pengaturan.',
        en: 'The tutorial gains 3 pages: Training & Skills, Bonus Episodes & Interim Rank, and Settings.',
        ko: '튜토리얼에 훈련과 스킬, 스페셜 에피소드와 중간 순위, 설정 3페이지가 추가되었습니다.',
        ja: 'チュートリアルに「練習とスキル」「スペシャル回と暫定順位」「設定」の3ページを追加。',
      },
      {
        kind: 'IMPROVED',
        id: 'Loading pertama lebih cepat: unduhan data dibuat paralel dan gambar poster dikompres (sekitar 4 MB lebih kecil).',
        en: 'Faster first load: downloads now run in parallel and poster images are compressed (about 4 MB smaller).',
        ko: '첫 로딩이 빨라졌습니다: 병렬 다운로드와 포스터 이미지 압축(약 4MB 감소).',
        ja: '初回読み込みを高速化：並列ダウンロードとポスター画像の圧縮(約4MB削減)。',
      },
    ],
  },
  {
    id: '2026-12-18-v1.15',
    version: 'v1.15',
    date: '18 Des 2026',
    titleId: 'Penyeimbangan Kesulitan & Nama Grup Bebas',
    titleEn: 'Difficulty Rebalance & Free Group Names',
    titleKo: '난이도 재조정 & 자유로운 그룹명 입력',
    titleJa: '難易度の再調整＆グループ名の自由入力',
    summaryId: 'Normal jauh lebih santai, Sulit dan Neraka sedikit dilonggarkan, serta nama grup kini kosong untuk kamu isi sendiri.',
    summaryEn: 'Normal is much more relaxed, Hard and Nightmare ease up a little, and group names now start blank for you to fill in.',
    summaryKo: '보통 난이도는 훨씬 여유롭게, 어려움과 지옥은 조금 완화, 그룹명은 직접 입력하도록 비워 두었습니다.',
    summaryJa: 'ノーマルをぐっと優しく、ハードとナイトメアを少し緩和。グループ名は空欄から自分で入力します。',
    items: [
      {
        kind: 'IMPROVED',
        id: 'Mode Normal: rhythm lebih lambat dan ketukan lebih jarang, jendela tekan lebih longgar, bias aman dari eliminasi, dan di malam final biasmu debut di peringkat 1-3 tergantung akurasimu.',
        en: 'Normal mode: slower, sparser rhythm with wider timing windows, your bias is safe from elimination, and on finale night they debut at #1-3 depending on your accuracy.',
        ko: '보통 난이도: 더 느리고 성긴 리듬, 넉넉한 판정, 최애는 탈락하지 않으며 파이널에서는 정확도에 따라 1~3위로 데뷔합니다.',
        ja: 'ノーマル：リズムはより遅く疎らに、判定も広め。推しは脱落せず、決勝夜は精度に応じて1〜3位でデビューします。',
      },
      {
        kind: 'IMPROVED',
        id: 'Sulit dan Neraka sedikit dilonggarkan: note panjang dan dobel lebih jarang, kecepatan dan jendela tekan lebih ramah, vote upset dan drama sedikit berkurang.',
        en: 'Hard and Nightmare are slightly easier: fewer hold notes and chords, friendlier speed and timing windows, and slightly fewer vote upsets and drama events.',
        ko: '어려움과 지옥을 소폭 완화: 롱노트와 동시치기 감소, 속도와 판정 완화, 투표 반전과 드라마 이벤트 소폭 감소.',
        ja: 'ハードとナイトメアを少し緩和：ロングノーツと同時押しを減らし、速度と判定を優しく、投票逆転とドラマも少なめに。',
      },
      {
        kind: 'FIX',
        id: 'Posisi Sementara kini konsisten dengan peringkat di Episode 3 dan menampilkan seluruh trainee beserta cara hitungnya.',
        en: 'Interim Standings now match your rank in Episode 3 and list every trainee along with how the ranking is calculated.',
        ko: '임시 순위가 3화의 순위와 일치하며 모든 연습생과 계산 방법을 보여 줍니다.',
        ja: '暫定順位が第3話の順位と一致し、全練習生と計算方法を表示します。',
      },
      {
        kind: 'IMPROVED',
        id: 'Kolom nama grup di semua episode kini kosong, tanpa nama saran. Isi sendiri sebelum lanjut.',
        en: 'Group name fields in every episode now start empty with no suggested name. Type your own before continuing.',
        ko: '모든 에피소드의 그룹명 칸이 추천 이름 없이 비어 있습니다. 직접 입력한 후 진행하세요.',
        ja: '全エピソードのグループ名欄は提案名なしで空欄に。自分で入力してから進みます。',
      },
    ],
  },
  {
    id: '2026-12-17-v1.14',
    version: 'v1.14',
    date: '17 Des 2026',
    titleId: 'Ruang Latihan: Poin Latihan & Skill Bias',
    titleEn: 'Training Room: Training Points & Bias Skills',
    titleKo: '연습실: 트레이닝 포인트 & 최애 스킬',
    titleJa: 'トレーニングルーム：トレーニングポイント＆スキル',
    summaryId: 'Dapatkan Poin Latihan dari tiap penampilan rhythm, lalu beli skill Vokal, Dance, dan Rap untuk biasmu.',
    summaryEn: 'Earn Training Points from every rhythm performance, then buy Vocal, Dance and Rap skills for your bias.',
    summaryKo: '리듬 무대마다 트레이닝 포인트를 얻고 최애의 보컬, 댄스, 랩 스킬을 구매하세요.',
    summaryJa: 'リズムステージごとにトレーニングポイントを獲得し、推しのボーカル・ダンス・ラップを強化しましょう。',
    items: [
      {
        kind: 'NEW',
        id: 'Poin Latihan (TP) didapat dari skor dan akurasi tiap penampilan rhythm. Belanjakan di Ruang Latihan antar-episode untuk skill Vokal, Dance, atau Rap (maks Lv 3).',
        en: 'Training Points (TP) come from the score and accuracy of every rhythm performance. Spend them in the Training Room between episodes on Vocal, Dance or Rap skills (max Lv 3).',
        ko: '트레이닝 포인트(TP)는 리듬 무대의 점수와 정확도로 얻습니다. 에피소드 사이 연습실에서 보컬, 댄스, 랩 스킬(최대 Lv 3)에 사용하세요.',
        ja: 'トレーニングポイント(TP)は各リズムステージのスコアと精度で獲得。エピソード間のトレーニングルームでボーカル・ダンス・ラップ（最大Lv3）に使えます。',
      },
      {
        kind: 'IMPROVED',
        id: 'Tiap level skill menambah poin bias di setiap evaluasi dan menguatkan penilaian kelas Episode 2. Di Episode 4, skill yang cocok dengan posisimu memberi bonus ekstra.',
        en: 'Each skill level adds points for your bias in every evaluation and boosts the Episode 2 class assessment. In Episode 4, the skill matching your position gives an extra bonus.',
        ko: '스킬 레벨마다 모든 평가에서 최애 점수가 오르고 2화 클래스 평가도 강화됩니다. 4화에서는 포지션과 맞는 스킬이 추가 보너스를 줍니다.',
        ja: 'スキルのレベルごとに全評価で推しに加点され、第2話のクラス評価も強化。第4話ではポジションに合うスキルに追加ボーナス。',
      },
    ],
  },
  {
    id: '2026-12-16-v1.13',
    version: 'v1.13',
    date: '16 Des 2026',
    titleId: 'Episode Baru: Misi Variety, Fan Meeting & Posisi Sementara',
    titleEn: 'New Episodes: Variety Mission, Fan Meeting & Interim Standings',
    titleKo: '새 에피소드: 예능 미션, 팬미팅 & 임시 순위',
    titleJa: '新エピソード：バラエティミッション・ファンミーティング・暫定順位',
    summaryId: 'Dua episode selingan setelah Theme Song, plus posisi sementara sebelum Episode 3.',
    summaryEn: 'Two interlude episodes after the Theme Song, plus interim standings before Episode 3.',
    summaryKo: '테마송 이후 두 개의 막간 에피소드와 3화 전 임시 순위.',
    summaryJa: 'テーマソング後に2つの幕間エピソードと、第3話前の暫定順位を追加。',
    items: [
      {
        kind: 'NEW',
        id: 'Episode 2.3 Misi Variety Kenny TV dan Episode 2.6 Fan Meeting: pilih aman atau taruhan, tanpa eliminasi, hasilnya mengubah poin biasmu.',
        en: 'Episode 2.3 Kenny TV Variety Mission and Episode 2.6 Fan Meeting: play it safe or gamble, no eliminations, and the results change your bias\'s points.',
        ko: '2.3화 케니 TV 예능 미션과 2.6화 팬미팅: 안전하게 갈지 도박할지 선택하며 탈락은 없고 결과가 최애의 점수를 바꿉니다.',
        ja: '第2.3話 Kenny TVバラエティミッションと第2.6話 ファンミーティング：安全策かギャンブルかを選択。脱落なしで、結果が推しのポイントに反映されます。',
      },
      {
        kind: 'NEW',
        id: 'Layar Posisi Sementara menampilkan Top 5, posisi biasmu, naik-turun sejak interlude, dan jarak ke garis aman 66 besar.',
        en: 'An Interim Standings screen shows the Top 5, your bias\'s position, the change since the interludes, and the distance to the Top 66 safety line.',
        ko: '임시 순위 화면에서 TOP 5, 최애의 위치, 막간 이후 변동, 66위 안전선과의 거리를 확인할 수 있습니다.',
        ja: '暫定順位画面でTOP5、推しの順位、幕間後の変動、66位の安全ラインまでの距離を確認できます。',
      },
      {
        kind: 'IMPROVED',
        id: 'Kenangan dari Misi Variety, Fan Meeting, dan posisi sementara dicatat di epilog Debut Night.',
        en: 'Memories from the Variety Mission, Fan Meeting and interim rank are recorded in the Debut Night epilogue.',
        ko: '예능 미션, 팬미팅, 임시 순위의 기억이 데뷔 나이트 에필로그에 기록됩니다.',
        ja: 'バラエティミッション、ファンミーティング、暫定順位の思い出がデビューナイトのエピローグに記録されます。',
      },
    ],
  },
  {
    id: '2026-12-15-v1.12',
    version: 'v1.12',
    date: '15 Des 2026',
    titleId: 'Malam Sebelum Final & Kartu Rekap Musim',
    titleEn: 'The Night Before the Finale & Season Recap Card',
    titleKo: '파이널 전날 밤 & 시즌 리캡 카드',
    titleJa: '決勝前夜＆シーズンリキャップカード',
    summaryId: 'Adegan sinematik malam sebelum Final dan kartu rekap musim yang bisa dibagikan.',
    summaryEn: 'A cinematic night-before-finale scene and a shareable season recap card.',
    summaryKo: '파이널 전날 밤 시네마틱 장면과 공유 가능한 시즌 리캡 카드.',
    summaryJa: '決勝前夜のシネマティックシーンと、シェアできるシーズンリキャップカード。',
    items: [
      {
        kind: 'NEW',
        id: 'Adegan malam sebelum Final: monolog bias, pesan grup trainee, dan pilihan tidur atau latihan sekali lagi.',
        en: 'New night-before-finale scene: bias monologue, trainee group chat, and a choice to sleep or practice once more.',
        ko: '파이널 전날 밤 장면 추가: 최애의 독백, 연습생 단톡방, 일찍 자기 또는 한 번 더 연습하기 선택.',
        ja: '決勝前夜のシーンを追加：推しのモノローグ、練習生グループチャット、早く寝るかもう一度練習するかの選択。',
      },
      {
        kind: 'NEW',
        id: 'Kartu Rekap Musim: grafik peringkat bias per evaluasi, perjalanan kelas, kesulitan, dan momen penting. Bisa dibagikan dari layar hasil akhir.',
        en: 'Season Recap card: your bias\'s rank per evaluation, class journey, difficulty, and highlights. Share it from the final results screen.',
        ko: '시즌 리캡 카드: 평가별 최애 순위 그래프, 클래스 여정, 난이도, 하이라이트. 최종 결과 화면에서 공유할 수 있습니다.',
        ja: 'シーズンリキャップカード：評価ごとの推しの順位グラフ、クラスの軌跡、難易度、ハイライト。最終結果画面からシェアできます。',
      },
    ],
  },
  {
    id: '2026-12-14-v1.11',
    version: 'v1.11',
    date: '14 Des 2026',
    titleId: 'Rhythm Lebih Sulit & Nama Kesulitan Seragam',
    titleEn: 'Harder Rhythm & Unified Difficulty Names',
    titleKo: '더 어려운 리듬 & 난이도 이름 통일',
    titleJa: 'リズムゲームが高難度に＆難易度名を統一',
    summaryId: 'Mode Sulit dan Neraka kini punya note panjang, dua tombol sekaligus, dan semua minigame lebih menantang.',
    summaryEn: 'Hard and Nightmare now add hold notes, two-lane chords, and tougher minigames.',
    summaryKo: '어려움과 지옥 난이도에 롱노트, 동시치기가 추가되고 모든 미니게임이 더 까다로워졌습니다.',
    summaryJa: 'ハードとナイトメアにロングノーツと同時押しを追加し、全ミニゲームを高難度化しました。',
    items: [
      {
        kind: 'NEW',
        id: 'Rhythm di mode Sulit & Neraka punya note panjang (tahan tombol) dan dua tombol sekaligus. Neraka lebih cepat dengan jendela tekan lebih ketat.',
        en: 'Rhythm on Hard & Nightmare adds hold notes and two-lane chords. Nightmare is faster with tighter timing windows.',
        ko: '어려움·지옥 난이도의 리듬 게임에 롱노트와 동시치기가 추가됩니다. 지옥은 더 빠르고 판정이 엄격합니다.',
        ja: 'ハード／ナイトメアのリズムゲームにロングノーツと同時押しを追加。ナイトメアはより速く判定も厳しくなります。',
      },
      {
        kind: 'IMPROVED',
        id: 'Puzzle, Sequence, Studio, dan Ending Fairy ikut makin menantang di Sulit & Neraka. Panggung Bebas kini punya pilihan Neraka.',
        en: 'Puzzle, Sequence, Studio and Ending Fairy are tougher on Hard & Nightmare. Free Play now offers Nightmare.',
        ko: '퍼즐, 시퀀스, 스튜디오, 엔딩 요정도 어려움·지옥에서 더 까다로워졌습니다. 프리 플레이에 지옥 난이도가 추가됩니다.',
        ja: 'パズル、シーケンス、スタジオ、エンディングフェアリーもハード／ナイトメアで難化。フリープレイにナイトメアを追加。',
      },
      {
        kind: 'FIX',
        id: 'Nama tingkat kesulitan kini seragam di seluruh game: Normal, Sulit, Neraka (EN: Normal, Hard, Nightmare).',
        en: 'Difficulty names are now consistent everywhere: Normal, Hard, Nightmare.',
        ko: '난이도 이름이 게임 전체에서 보통, 어려움, 지옥으로 통일되었습니다.',
        ja: '難易度名をゲーム全体でノーマル／ハード／ナイトメアに統一しました。',
      },
    ],
  },
  {
    id: '2026-12-13-v1.10',
    version: 'v1.10',
    date: '13 Des 2026',
    titleId: 'Profile Producer, Galeri 96 Trainee & Perbaikan Panggung',
    titleEn: 'Producer Profile, 96 Trainee Gallery & Stage Fixes',
    titleKo: '프로듀서 프로필, 96명 연습생 갤러리 & 무대 수정',
    titleJa: 'プロデューサープロフィール＆練習生ギャラリー更新',
    summaryId: 'Halaman khusus Profile Producer, tampilan utama lebih bersih, dokumen legal resmi, dan perbaikan minigame Dance Drop.',
    summaryEn: 'Dedicated Producer Profile hub, cleaner home screen, official legal docs, and Dance Drop stage fixes.',
    summaryKo: '전용 프로듀서 프로필 허브, 깔끔해진 메인 화면, 공식 약관 및 댄스 드롭 미니게임 수정.',
    summaryJa: '専用プロフィール画面の追加、ホーム画面の整理、法的文書掲載とダンスドロップ修正。',
    items: [
      {
        kind: 'NEW',
        id: 'Halaman khusus Profile Producer kini menyatukan Photocard Kolektor, Lencana Hall of Fame, Grup Debut, Rekor Arcade, dan Global Ranking dalam satu tempat.',
        en: 'Dedicated Producer Profile page now unites Collector Photocards, Hall of Fame Badges, Debut Groups, Arcade Records, and Global Rankings in one place.',
        ko: '프로듀서 프로필 전용 페이지에서 포토카드 컬렉션, 명예의 전당 배지, 데뷔 그룹, 아케이드 기록, 글로벌 랭킹을 한곳에서 볼 수 있습니다.',
        ja: 'プロデューサープロフィール画面でフォトカード、バッジ、デビュー組、アーケード記録、世界ランキングを一元管理できます。',
      },
      {
        kind: 'IMPROVED',
        id: 'Galeri kini tampil sebagai Galeri 96 Trainee (Group K - J - G), dan halaman utama lebih lega tanpa menu menumpuk.',
        en: 'Gallery is now titled Galeri 96 Trainee (Group K - J - G), alongside a cleaner, uncluttered landing screen.',
        ko: '갤러리가 96명 연습생 갤러리(Group K - J - G)로 개편되어 메인 화면이 더욱 깔끔해졌습니다.',
        ja: 'ギャラリーを「96名練習生ギャラリー（Group K - J - G）」へ改名し、ホーム画面をよりすっきり整理しました。',
      },
      {
        kind: 'NEW',
        id: 'Dokumen resmi Privacy Policy, Terms of Use, Disclaimer, serta tombol Kirim Masukkan langsung ke email Keps Development kini tersedia di game.',
        en: 'Official Privacy Policy, Terms of Use, Disclaimer, and direct Feedback submission to Keps Development are now built in.',
        ko: '공식 개인정보 처리방침, 이용약관, 면책 조항 및 Keps Development 의견 보내기 기능이 추가되었습니다.',
        ja: '公式プライバシーポリシー・利用規約・免責事項およびKeps Developmentへのフィードバック送信機能を搭載しました。',
      },
      {
        kind: 'FIX',
        id: 'Evaluasi Theme Song "PICK THE XI" kini tampil solo tanpa rekan audisi Ep 1, pengumuman kelas A–F diumumkan terlebih dahulu sebelum duel 3 Center, dan akurasi Dance Drop ditingkatkan.',
        en: 'Episode 2 "PICK THE XI" Theme Song is now a solo evaluation without Ep 1 teammates, new Classes A–F are announced before the 3-Center Duel, and Dance Drop timing was tuned.',
        ko: '2화 "PICK THE XI" 테마송 평가가 개인전으로 수정되어 A–F 등급 발표 후 3인 센터 결정전이 진행되며, 댄스 드롭 판정도 개선되었습니다.',
        ja: '第2話「PICK THE XI」をソロ評価に修正し、クラスA〜F発表後に3人センター決定戦を行う流れへ改善しました。',
      },
      {
        kind: 'NEW',
        id: 'Tombol "Posting ke Global Hub" ditambahkan di Global Debut Hub & Profile Producer agar grup debut lama maupun baru sinkron di semua perangkat.',
        en: 'Added a "Post to Global Hub" button in Global Debut Hub & Producer Profile so past and new debut groups sync across all devices.',
        ko: '글로벌 데뷔 허브와 프로듀서 프로필에 "글로벌 허브 게시" 버튼을 추가해 모든 기기에서 데뷔 그룹이 동기화됩니다.',
        ja: 'グローバルデビューハブとプロフィールに「グローバルハブへ投稿」ボタンを追加し、全端末で同期できるようになりました。',
      },
    ],
  },
  {
    id: '2026-12-12-v1.9',
    version: 'v1.9',
    date: '12 Des 2026',
    titleId: '4 Photocard Grup Baru & Perbaikan Debut Global',
    titleEn: '4 New Group Photocards & Global Debut Fixes',
    titleKo: '신규 그룹 포토카드 4종 & 글로벌 데뷔 개선',
    titleJa: '新グループフォトカード4種＆グローバル改善',
    summaryId: 'Tambahan 4 Photocard Kolektor formasi penuh serta kejelasan peringkat Debut & 1-Pick global.',
    summaryEn: 'Added 4 full-lineup Collector Photocards plus clearer global Debut vs 1-Pick rankings.',
    summaryKo: '전체 라인업 컬렉터 포토카드 4종 추가 및 글로벌 데뷔·원픽 순위 구분 개선.',
    summaryJa: 'フルラインナップのコレクターカード4種追加とグローバル順位表示を改善。',
    items: [
      {
        kind: 'NEW',
        id: '4 Photocard Kolektor baru hadir (total 51 kartu): 32 Trainees K-Group, J-Group, G-Group, dan Foto Kolosal 96 Trainees!',
        en: '4 new Collector Photocards added (51 total): 32 Trainees of K-Group, J-Group, G-Group, and All 96 Trainees!',
        ko: '새 컬렉터 포토카드 4종 추가(총 51장): K/J/G-그룹 32인 전원 및 96인 전체 단체 포토!',
        ja: '新コレクターカード4種追加（全51枚）：K/J/G-Group全32名＆96名集合フォト！',
      },
      {
        kind: 'NEW',
        id: 'Halaman utama kini bergantian menampilkan 2 poster resmi National Producer : XI setiap 5 detik.',
        en: 'The landing page now rotates between 2 official National Producer : XI posters every 5 seconds.',
        ko: '메인 화면이 5초마다 2종의 공식 National Producer : XI 포스터를 번갈아 표시합니다.',
        ja: 'ホーム画面が5秒ごとに2種類の公式ポスターを切り替えて表示します。',
      },
      {
        kind: 'IMPROVED',
        id: 'Pemilihan Bias dan Global Debut Hub kini membedakan lencana 👑 Debut vs ❤️ 1-Pick serta memiliki tab filter 1-Pick Terpopuler.',
        en: 'Bias Select and Global Debut Hub now distinguish 👑 Debut vs ❤️ 1-Pick badges and add a Top 1-Pick filter tab.',
        ko: '최애 선택과 글로벌 허브에서 👑 데뷔 순위와 ❤️ 원픽 순위를 명확히 구분하고 인기 원픽 탭을 추가했습니다.',
        ja: '推し選択とグローバルハブで👑デビュー順位と❤️1pick順位を明確に区別し、人気1pickタブを追加。',
      },
      {
        kind: 'FIX',
        id: 'Perbaikan tampilan lineup 11 member grup debut pemain lain agar seluruh member tersimpan dan muncul di Global Debut Hub.',
        en: 'Fixed saving and displaying all 11 debuted group members from other producers in Global Debut Hub.',
        ko: '다른 프로듀서가 데뷔시킨 11인 그룹 멤버 전체가 글로벌 데뷔 허브에 저장·표시되도록 수정했습니다.',
        ja: '他プロデューサーのデビュー組11名全員が保存・表示されるよう修正しました。',
      },
    ],
  },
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
