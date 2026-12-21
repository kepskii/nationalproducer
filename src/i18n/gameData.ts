import { Archetype, Ep2Song, Ep3Song, Ep4Concept, Ep5Song, PositionCategory, RegionCode, Trainee } from '../types/game';
import { getLang, Lang, tr } from './index';

type Quadruplet = [string, string, string, string]; // [id, en, ko, ja]

export const REGION_NAME_MAP: Record<RegionCode, Quadruplet> = {
  K: ['K-Group (Korea)', 'K-Group (Korea)', 'K-그룹 (한국)', 'K-Group (韓国)'],
  J: ['J-Group (Jepang)', 'J-Group (Japan)', 'J-그룹 (일본)', 'J-Group (日本)'],
  G: ['G-Group (Global)', 'G-Group (Global)', 'G-그룹 (글로벌)', 'G-Group (グローバル)'],
};

export function localizeRegionLabel(cat: RegionCode, lang = getLang()): string {
  const row = REGION_NAME_MAP[cat];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : `${cat}-Group`;
}

export const COUNTRY_MAP: Record<string, Quadruplet> = {
  Korea: ['Korea', 'South Korea', '한국', '韓国'],
  Jepang: ['Jepang', 'Japan', '일본', '日本'],
  Indonesia: ['Indonesia', 'Indonesia', '인도네시아', 'インドネシア'],
  Thailand: ['Thailand', 'Thailand', '태국', 'タイ'],
  Filipina: ['Filipina', 'Philippines', '필리핀', 'フィリピン'],
  Tiongkok: ['Tiongkok', 'China', '중국', '中国'],
  USA: ['USA', 'USA', '미국', 'アメリカ'],
  Brasil: ['Brasil', 'Brazil', '브라질', 'ブラジル'],
  Malaysia: ['Malaysia', 'Malaysia', '말레이시아', 'マレーシア'],
  Vietnam: ['Vietnam', 'Vietnam', '베트남', 'ベトナム'],
  Singapura: ['Singapura', 'Singapore', '싱가포르', 'シンガポール'],
  Taiwan: ['Taiwan', 'Taiwan', '대만', '台湾'],
  Prancis: ['Prancis', 'France', '프랑스', 'フランス'],
  'Hong Kong': ['Hong Kong', 'Hong Kong', '홍콩', '香港'],
  'USA/Meksiko': ['USA/Meksiko', 'USA/Mexico', '미국/멕시코', 'アメリカ/メキシコ'],
  Kanada: ['Kanada', 'Canada', '캐나다', 'カナダ'],
  UK: ['UK', 'UK', '영국', 'イギリス'],
  Australia: ['Australia', 'Australia', '호주', 'オーストラリア'],
  Kazakhstan: ['Kazakhstan', 'Kazakhstan', '카자흐스탄', 'カザフスタン'],
  Rusia: ['Rusia', 'Russia', '러시아', 'ロシア'],
};

export function localizeCountry(country: string, lang = getLang()): string {
  const row = COUNTRY_MAP[country];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : country;
}

export const POS_MAP: Record<string, Quadruplet> = {
  'All-Rounder': ['All-Rounder', 'All-Rounder', '올라운더', 'オールラウンダー'],
  'Visual/All-Rounder': ['Visual/All-Rounder', 'Visual / All-Rounder', '비주얼/올라운더', 'ビジュアル/オールラウンダー'],
  Dance: ['Dance', 'Dance', '댄스', 'ダンス'],
  'Dance/All-Rounder': ['Dance/All-Rounder', 'Dance / All-Rounder', '댄스/올라운더', 'ダンス/オールラウンダー'],
  Vocal: ['Vocal', 'Vocal', '보컬', 'ボーカル'],
  'Vocal/All-Rounder': ['Vocal/All-Rounder', 'Vocal / All-Rounder', '보컬/올라운더', 'ボーカル/オールラウンダー'],
  Rap: ['Rap', 'Rap', '랩', 'ラップ'],
  Visual: ['Visual', 'Visual', '비주얼', 'ビジュアル'],
  'Visual/Dance': ['Visual/Dance', 'Visual / Dance', '비주얼/댄스', 'ビジュアル/ダンス'],
  'Visual/Vocal': ['Visual/Vocal', 'Visual / Vocal', '비주얼/보컬', 'ビジュアル/ボーカル'],
};

export function localizePos(pos: string, lang = getLang()): string {
  const row = POS_MAP[pos];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : pos;
}

export const ARCH_MAP: Record<Archetype, Quadruplet> = {
  Ace: ['Ace', 'Ace', '에이스', 'エース'],
  Leader: ['Leader', 'Leader', '리더', 'リーダー'],
  Perfectionist: ['Perfectionist', 'Perfectionist', '완벽주의자', '完璧主義者'],
  'Shy Genius': ['Shy Genius', 'Shy Genius', '수줍은 천재', 'シャイな天才'],
  'Ice Princess': ['Ice Princess', 'Ice Princess', '얼음 공주', '氷のプリンセス'],
  Veteran: ['Veteran', 'Veteran', '베테랑', 'ベテラン'],
  Sunshine: ['Sunshine', 'Sunshine', '햇살 매력', 'サンシャイン'],
  Quirky: ['Quirky', 'Quirky', '4차원 매력', '四次元の魅力'],
  Underdog: ['Underdog', 'Underdog', '언더독', 'アンダードッグ'],
};

export function localizeArch(arch: Archetype, lang = getLang()): string {
  const row = ARCH_MAP[arch];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : arch;
}

// [English bio, Korean bio, Japanese bio] keyed by trainee ID
const ROSTER_BIO_EN_KO: Record<string, [string, string, string]> = {
  K01: ['Rainy-day playlist, hot coffee, and you. That\'s my recipe for a perfect day. Hi, I\'m Ri-an!', '비 오는 날의 플레이리스트, 따뜻한 커피, 그리고 너. 완벽한 하루의 레시피! 안녕, 리안이야!', '雨の日のプレイリスト、あったかいコーヒー、そしてあなた。それが私の完璧な一日のレシピ。こんにちは、リアンです！'],
  K02: ['Calm is contagious, so I share it with everyone. Min Ji, your teammate!', '차분함은 전염되니까 모두에게 나눠줄게요. 팀 동료 민지예요!', '落ち着きは伝染するから、みんなにおすそ分け。チームメイトのミンジです！'],
  K03: ['Tidy is my lifestyle: desk, schedule, even playlist. Messy? Call me, Ji-woo!', '정리정돈은 내 라이프스타일! 책상, 일정, 플레이리스트까지. 어지러우면 나를 불러줘, 지우!', '整理整頓は私のライフスタイル。机もスケジュールもプレイリストも。散らかったら呼んでね、ジウです！'],
  K04: ['I\'m shy, but my notebook is full of stories about you. Take it slow, I\'m Yoo-na.', '부끄럼이 많지만 내 노트엔 너에 대한 이야기가 가득해. 천천히 알아가자, 유나야.', '恥ずかしがりだけど、ノートはあなたの話でいっぱい。ゆっくりね、ユナです。'],
  K05: ['I look cold, but I\'m warm like freshly brewed tea. I\'m Ye-jin, come closer slowly!', '차가워 보여도 갓 우린 차처럼 따뜻해. 예진이야, 천천히 다가와줘!', '冷たそうに見えて、淹れたてのお茶みたいにあったかいの。イェジンです、ゆっくり近づいてね！'],
  K06: ['The camera may turn off, but my smile stays on. Hi, it\'s Chae-won!', '카메라가 꺼져도 내 미소는 계속 켜져 있어! 안녕, 채원이야!', 'カメラが止まっても、私の笑顔はつけっぱなし。こんにちは、チェウォンです！'],
  K07: ['I love quiet, I love rain, and I love you for sitting still with me. I\'m Min-seo.', '고요함도, 빗소리도, 나와 조용히 앉아주는 너도 좋아. 민서야.', '静けさも雨音も、そばで静かに座ってくれるあなたも好き。ミンソです。'],
  K08: ['I\'ve fallen and risen, yet my heart still races when the stage lights come on. Da-hye, your unnie!', '넘어지고 일어서도 조명이 켜질 때마다 심장은 여전히 두근거려. 다혜 언니야!', '転んでも立ち上がって、照明がつくたびに胸が高鳴るの。ダヘお姉さんです！'],
  K09: ['My battery never runs out because I charge it with your cheers! Maknae Ha-rin!', '내 배터리는 네 응원으로 충전돼서 절대 안 닳아! 막내 하린이야!', '私の電池は切れません、あなたの応援で充電してるから！末っ子のハリンです！'],
  K10: ['I love building things from scratch: plans, ideas, and laughter. Let\'s start, Eun-bi!', '계획도 아이디어도 웃음도 처음부터 만드는 게 좋아. 같이 시작하자, 은비야!', '計画もアイデアも笑顔も、ゼロから作るのが好き。さあ始めよう、ウンビです！'],
  K11: ['The world feels big, so I hide in a corner of the studio. But you can say hi. Hye-rin.', '세상이 너무 넓어서 연습실 구석에 숨어 있어. 그래도 인사해도 돼. 혜린이야.', '世界が広すぎて、練習室の隅っこに隠れてるの。でも話しかけてもいいよ。ヘリンです。'],
  K12: ['Fell twice, rose three times. Weird math? Who cares! Bo-ram, never giving up!', '두 번 넘어지고 세 번 일어났어. 계산이 이상해? 어때! 포기 모르는 보람이야!', '二回転んで三回起き上がった。計算がおかしい？いいの！あきらめないボラムです！'],
  K13: ['Have you eaten yet? That\'s my first line to everyone. The eldest sister, Na-young!', '밥은 먹었어? 누구에게나 건네는 첫마디! 맏언니 나영이야.', 'ごはん食べた？これが誰にでも言う私の第一声。最年長のナヨンです！'],
  K14: ['They say I look like a classic painting. Truth is, I snack at midnight. Su-jin!', '고전 명화 같다는데 사실 한밤중 야식러야. 수진이야!', '古典絵画みたいって言われるけど、本当は夜中にお菓子を食べてるの。スジンです！'],
  K15: ['Smiles are free, so I hand them out until you\'re sick of them. Ga-eul, the smile spreader!', '미소는 공짜니까 질릴 때까지 나눠줄게! 미소 전도사 가을이야.', '笑顔はタダだから、飽きるまで配っちゃう！スマイル係のガウルです。'],
  K16: ['Ribbons, candy, and rosy cheeks: that\'s my world. Come in, Ah-reum is waiting!', '리본, 사탕, 발그레한 볼, 이게 내 세상! 놀러 와, 아름이가 기다릴게!', 'リボンにキャンディ、ほんのり赤いほっぺ、それが私の世界。おいで、アルムが待ってるよ！'],
  K17: ['My faces keep turning into memes and I\'m proud! Go ahead and laugh, I\'m Ye-seo!', '내 표정이 자꾸 밈이 되는데 자랑스러워! 맘껏 웃어, 예서야!', '私の変顔、すぐミームになるけど誇りなの！笑っていいよ、イェソです！'],
  K18: ['I write words in the dead of night, all of them about dreams. Seul-gi, the quiet writer.', '한밤중에 쓴 문장들은 전부 꿈 이야기야. 몰래 쓰는 사람, 슬기야.', '真夜中に綴る言葉は、全部夢のこと。こっそり書く人、スルギです。'],
  K19: ['Life is a stage and I love every act. Curtain up! I\'m Tae-yeon.', '인생은 무대고 나는 모든 막이 좋아. 막이 올랐어요! 태연이에요.', '人生はステージ、どの幕も大好き。幕が上がります！テヨンです。'],
  K20: ['I love rain, old books, and the smell of coffee. Slow but steady, I\'m Ha-na!', '비, 오래된 책, 커피 향이 좋아. 느리지만 꾸준히, 하나야!', '雨と古い本とコーヒーの香りが好き。ゆっくりでも着実に、ハナです！'],
  K21: ['I\'m hard on myself but gentle with you. Promise! So-young.', '나한테는 엄격하지만 너한테는 다정해. 약속! 소영이야.', '自分には厳しいけど、あなたにはやさしいよ。約束！ソヨンです。'],
  K22: ['Neat schedule, calm heart, snacks stocked. Leave it to me, Ji-hye!', '일정은 깔끔, 마음은 평온, 간식은 완비! 나한테 맡겨, 지혜야!', 'スケジュールはきっちり、心は穏やか、おやつも完備。任せて、ジヘです！'],
  K23: ['My cat says I\'m adorable. Do you agree? Meow... I mean, I\'m Yu-ri!', '우리 고양이가 나 귀엽대. 너도 그렇게 생각해? 야옹... 아니, 유리야!', 'うちの猫が私のこと可愛いって。あなたもそう思う？にゃーん…じゃなくて、ユリです！'],
  K24: ['Three guitar chords, one small song, and one nervous heart. I\'m Dan-bi.', '기타 코드 세 개, 작은 노래 하나, 그리고 떨리는 마음 하나. 단비야.', 'ギターのコード三つ、小さな歌ひとつ、ドキドキの心ひとつ。タンビです。'],
  K25: ['My dreams are big, so my sleep is small. Let\'s fight together, Mi-rae!', '꿈이 커서 잠은 적어. 같이 달려보자, 미래야!', '夢が大きいから睡眠は少なめ。一緒に走ろう、ミレです！'],
  K26: ['I often forget my umbrella, but never my smile. Eun-chae!', '우산은 자주 깜빡해도 미소는 절대 안 잊어! 은채야!', '傘はよく忘れるけど、笑顔は絶対忘れない！ウンチェです！'],
  K27: ['I just need a little push. Will you be my wind? I\'m Jin-joo.', '살짝만 밀어주면 돼. 네가 바람이 되어줄래? 진주야.', 'ちょっと背中を押してほしいだけ。風になってくれる？ジンジュです。'],
  K28: ['I act aloof, but I remember your birthday. Kyung-min, quietly caring.', '무심한 척해도 네 생일은 외우고 있어. 몰래 챙기는 경민이야.', 'そっけなく見えて、あなたの誕生日は覚えてるよ。こっそり気づかうキョンミンです。'],
  K29: ['Go, go! One, two, three, you\'ve got this! Se-ri, your personal cheer squad!', '파이팅! 하나, 둘, 셋, 넌 할 수 있어! 응원단장 세리야!', 'ファイト！ワン、ツー、スリー、あなたならできる！専属応援団長のセリです！'],
  K30: ['Walking alone is quiet, but the view is all mine. Jin-sol, the solo adventurer!', '혼자 걷는 길은 조용하지만 풍경은 온전히 내 것! 독립 모험가 진솔이야.', '一人で歩く道は静かだけど、景色は私だけのもの。ひとり冒険家のジンソルです。'],
  K31: ['Only three months in, but my courage is mountain-sized. Hyun-ji, the fearless newbie!', '시작한 지 석 달, 그래도 배짱은 산만 해! 겁 없는 신입 현지야.', '始めてまだ三か月、でも度胸は山のように大きいの！怖いもの知らずの新人、ヒョンジです。'],
  K32: ['They say I look like a doll, but I love naps. Yeon-woo, the sleepyhead!', '인형 같다는 말 듣지만 사실 낮잠 마니아야. 잠꾸러기 연우!', 'お人形みたいって言われるけど、本当はお昼寝が大好き。ねぼすけのヨヌです！'],
  J01: ['The scent of sakura follows wherever I go. Hello, I\'m Sakura!', '벚꽃 향기가 어디든 나를 따라와요. 안녕하세요, 사쿠라예요!', '桜の香りが、どこへ行ってもついてくるの。こんにちは、サクラです！'],
  J02: ['Fiery, fearless, and I never back down from the spiciest ramen. I\'m Rin!', '뜨겁고 대담하고 제일 매운 라멘도 지지 않아! 린이야!', '熱くて大胆、世界一辛いラーメンにも負けません。リンです！'],
  J03: ['Morning green tea and a tidy schedule, that\'s my ritual. Let\'s be friends, Mio!', '아침 녹차와 정돈된 일정이 나의 루틴. 친구가 되어요, 미오예요!', '朝の緑茶ときちんとしたスケジュールが私の日課。友達になろうね、ミオです！'],
  J04: ['Fresh as yuzu, bright as the morning sun! Hello, I\'m Yuzu!', '유자처럼 상큼하고 아침 햇살처럼 눈부시게! 안녕, 유즈야!', 'ゆずみたいにさわやかで、朝日みたいにまぶしく！こんにちは、ユズです！'],
  J05: ['Konnichiwa and hello, I speak both! Ritsuki, the entertainer of two countries!', '곤니치와도 할로도 둘 다 가능! 두 나라의 분위기 메이커 리츠키야!', 'こんにちはもハローも、どっちもOK！二つの国をつなぐムードメーカー、リツキです！'],
  J06: ['I secretly know all your favorite K-pop songs. Keep it between us? I\'m Yui.', '네가 좋아하는 K-POP 노래, 몰래 다 외웠어. 비밀이야! 유이야.', 'あなたの好きなK-POP、実はこっそり全部覚えてるの。内緒だよ？ユイです。'],
  J07: ['Two languages, three accents, a thousand jokes! I\'m Sora, the lively one!', '두 개 언어, 세 가지 억양, 천 가지 농담! 분위기 메이커 소라야!', '二つの言語、三つのなまり、千のジョーク！にぎやか担当のソラです！'],
  J08: ['Fashion is my language. Want to talk trends? I\'m Reina.', '패션은 나의 언어. 트렌드 얘기해볼래? 레이나야.', 'ファッションは私の言葉。トレンドの話、しない？レイナです。'],
  J09: ['Discipline is how I show love. Let\'s look after each other! Nanami, your captain.', '규율은 나의 애정 표현이야. 서로 챙겨주자! 여러분의 캡틴, 나나미야.', '規律は私なりの愛情表現。お互い支え合おうね！キャプテンのナナミです。'],
  J10: ['Since childhood I\'ve loved classic things: old pianos, old books. I\'m Riko.', '어릴 때부터 낡은 피아노, 오래된 책 같은 클래식이 좋았어. 리코야.', '小さい頃から古いピアノや古い本みたいな、クラシックなものが好き。リコです。'],
  J11: ['Leap first, think later! I\'m Tsubasa, the adventure chaser!', '일단 뛰고 생각은 나중에! 모험 사냥꾼 츠바사야!', 'まず飛び込んで、考えるのはあと！冒険ハンターのツバサです！'],
  J12: ['With me, every day feels like a summer festival! Kanon!', '나랑 있으면 매일이 여름 축제! 카논이야!', '私といれば、毎日が夏祭り！カノンです！'],
  J13: ['My heart is full for you. Kokoro means heart, you know! Hello, Kokoro!', '내 마음은 너로 가득해. 코코로는 마음이라는 뜻이야! 안녕, 코코로야!', '私の心はあなたでいっぱい。ココロは「心」って意味だよ！こんにちは、ココロです！'],
  J14: ['My face has a thousand expressions, and I find every one cute. Mei!', '내 얼굴엔 표정이 천 개, 전부 귀엽다고 생각해! 메이야!', '私の顔には千の表情、どれも可愛いと思ってる！メイです！'],
  J15: ['I bloom anytime, anywhere. Hana means flower, remember that!', '언제 어디서든 피어나요. 하나는 꽃이라는 뜻, 기억해줘요!', 'いつでもどこでも咲いちゃう。ハナは「花」の意味、覚えてね！'],
  J16: ['Pocket dictionary in my bag, spirit in my chest. Let\'s learn together, Natsuki!', '가방엔 포켓 사전, 가슴엔 열정! 같이 배우자, 나츠키야!', 'かばんには携帯辞書、胸には情熱。一緒に学ぼう、ナツキです！'],
  J17: ['I\'m quiet, but my heart is so loud. Listen closely, I\'m Kotone.', '말은 없지만 마음은 엄청 시끄러워. 귀 기울여줘, 코토네야.', '口数は少ないけど、心はとってもにぎやか。耳をすましてね、コトネです。'],
  J18: ['From snowy Hokkaido, I bring both the cold and the warmth. I\'m Yurika.', '눈 내리는 홋카이도에서 차가움과 따뜻함을 함께 가져왔어. 유리카야.', '雪の北海道から、冷たさとぬくもりを一緒に連れてきました。ユリカです。'],
  J19: ['Learning a new style, slow but sure. Cheer me on, Chihiro!', '새로운 스타일을 배우는 중, 느리지만 확실하게. 응원해줘, 치히로야!', '新しいスタイルを勉強中、ゆっくりでも確実に。応援してね、チヒロです！'],
  J20: ['My bookshelf is tidy, my closet is tidy, but my stomach is always empty. Treat me to onigiri! Nao!', '책장도 옷장도 정리 완벽, 하지만 배는 늘 비어 있어. 주먹밥 사줘! 나오야!', '本棚もクローゼットもきれいなのに、お腹はいつもペコペコ。おにぎりおごってね！ナオです！'],
  J21: ['If there\'s a misunderstanding, call me. Warm tea and a chat are always ready! Akari.', '오해가 생기면 나를 불러. 따뜻한 차와 대화가 준비돼 있어! 아카리야.', '誤解があったら私を呼んで。温かいお茶とおしゃべりを用意してるよ！アカリです。'],
  J22: ['Good morning, afternoon, and night, I greet everyone! Yuna!', '좋은 아침, 점심, 저녁, 모두에게 인사할게! 유나야!', 'おはよう、こんにちは、こんばんは、みんなにごあいさつ！ユナです！'],
  J23: ['Colorful and layered, that\'s my Harajuku style! Runa, eccentric but lovable!', '알록달록 겹겹이, 이게 나의 하라주쿠 스타일! 개성파 루나야!', 'カラフルで重ね着いっぱい、それが私の原宿スタイル！個性派だけど愛されキャラ、ルナです！'],
  J24: ['My Korean isn\'t fluent yet, but smiles are universal! Ayaka!', '한국어는 아직 서툴지만 미소는 만국 공통어! 아야카야!', '韓国語はまだ苦手だけど、笑顔は世界共通語！アヤカです！'],
  J25: ['Hug first, introductions later! Your little sister, Momoka!', '일단 안아주고 소개는 나중에! 모두의 막내 모모카야!', 'まずハグ、自己紹介はそのあと！みんなの妹、モモカです！'],
  J26: ['Fall down seven times, stand up eight. I never give up, I\'m Mana!', '일곱 번 넘어져도 여덟 번 일어나! 포기 모르는 마나야.', '七回転んでも八回起きる！あきらめないマナです。'],
  J27: ['Sometimes I mishear things, but I always laugh first! Suzu, the lovably confused!', '가끔 잘못 알아듣지만 일단 웃고 봐! 엉뚱 소녀 스즈야!', 'たまに聞き間違えるけど、まず笑っちゃう！うっかり者のスズです！'],
  J28: ['This is my last chance, so I treat every day as special. Misaki!', '마지막 기회라서 매일이 특별해. 미사키야!', 'これが最後のチャンスだから、毎日が特別。ミサキです！'],
  J29: ['My heart pounds a lot, but I keep stepping forward. Shiori.', '심장은 자주 두근거리지만 그래도 한 걸음씩. 시오리야.', '胸はよくドキドキするけど、それでも一歩ずつ。シオリです。'],
  J30: ['Everything new is scary and exciting at once. Hold my hand? Koharu.', '새로운 건 무섭고도 신나. 손 잡아줄래? 코하루야.', '新しいことは怖いけどワクワクもする。手をつないでくれる？コハルです。'],
  J31: ['Better than yesterday, that\'s my goal. Hina, inching forward!', '어제보다 오늘 더 나은 것, 그게 내 목표. 한 걸음씩 히나야!', '昨日より少しずつ良く、それが私の目標。ゆっくり前進のヒナです！'],
  J32: ['Starting from zero is fun because everything is new! Himari!', '처음부터 시작하면 전부 새로워서 신나! 히마리야!', 'ゼロからスタートって楽しい、全部が新しいから！ヒマリです！'],
  G01: ['From the Island of the Gods, with all my heart. Om swastiastu, I\'m Carissa!', '신들의 섬 발리에서 마음을 가득 담아. 옴 스와스티아스투, 카리사예요!', '神々の島から、心をこめて。オム・スワスティアストゥ、カリッサです！'],
  G02: ['Sawasdee! From Bangkok with a sweet and spicy spirit. I\'m Praewa!', '싸왓디! 방콕에서 달콤 매콤한 열정을 안고 왔어요. 프라와예요!', 'サワッディー！バンコクから甘辛い情熱を込めて。プラワです！'],
  G03: ['Mabuhay! A big heart and even bigger love. I\'m Pyona!', '마부하이! 큰 마음과 더 큰 사랑을 담아, 퓨나예요!', 'マブハイ！大きな心と、もっと大きな愛をこめて。ピョナです！'],
  G04: ['Soft as a lotus petal, calm as a still lake. I\'m Xiao-mei.', '연꽃잎처럼 부드럽고 호수처럼 고요하게. 샤오메이예요.', '蓮の花びらのようにやわらかく、湖のように静かに。シャオメイです。'],
  G05: ['Jasmine tea, starry nights, and you. Ni hao, I\'m Zi-yan!', '자스민 차, 별이 가득한 밤, 그리고 너. 니하오, 쯔옌이야!', 'ジャスミン茶、星空の夜、そしてあなた。ニーハオ、ズーヤンです！'],
  G06: ['Hey hey! From America with all my soul. Maya, ready to meet you!', '헤이 헤이! 미국에서 온 영혼 가득 마야, 만나서 반가워!', 'ヘイヘイ！アメリカから魂いっぱいで来たよ。マヤです、よろしくね！'],
  G07: ['My notebook is full of words, and you\'re on the newest page. Skylar.', '내 노트엔 말들이 가득하고 네가 가장 새로운 페이지야. 스카일러야.', '私のノートは言葉でいっぱい、あなたは一番新しいページ。スカイラーです。'],
  G08: ['Oi! From Brazil, I carry the sun wherever I go. Camila, always happy!', '오이! 브라질에서 온 햇살을 가득 안고. 늘 행복한 카밀라야!', 'オイ！ブラジルから、太陽を持ち歩いてます。いつもハッピーなカミラです！'],
  G09: ['Hello everyone, let\'s eat first! From Jakarta with a warm hug, I\'m Ci Gre!', '다들 안녕, 일단 밥부터 먹자! 자카르타에서 온 따뜻한 포옹, 씨 그레야!', 'みんなこんにちは、まずはごはんにしよう！ジャカルタからあたたかいハグ、チ・グレです！'],
  G10: ['They say I look like an anime character, but I really just love sleeping. I\'m Maeng.', '애니 캐릭터 같다지만 사실 잠이 제일 좋아. 맹이에요.', 'アニメのキャラみたいって言われるけど、本当は寝るのが一番好き。メンです。'],
  G11: ['Smile first, story later. I\'m Freia, let\'s start the day!', '먼저 웃고, 이야기는 그다음! 프레이아야, 하루를 시작하자!', 'まず笑って、お話はそのあと。フレイアです、一日を始めよう！'],
  G12: ['From Malaysia with teh tarik and a smile. Harmony matters! Yi Shyan.', '말레이시아에서 떼 따릭과 미소를 가득 안고. 조화가 제일! 이샨이야.', 'マレーシアからテタレと笑顔を込めて。ハーモニーが大事！イーシャンです。'],
  G13: ['Being diligent is a habit, not a burden. Let\'s cheer each other on, I\'m Nelli!', '성실은 부담이 아니라 습관! 같이 힘내자, 넬리야!', '努力は負担じゃなくて習慣。一緒にがんばろう、ネリです！'],
  G14: ['Sa-wat-dee... I\'m Mint, fresh but shy. Chat with me slowly, okay?', '싸왓디... 민트예요, 상큼하지만 수줍어요. 천천히 말 걸어줘요.', 'サ・ワッ・ディー…ミントです、さわやかだけど恥ずかしがり屋。ゆっくりおしゃべりしてね。'],
  G15: ['The party starts wherever I am! Mabuhay, I\'m Kyla!', '내가 있는 곳이 곧 파티! 마부하이, 카일라야!', '私のいるところがパーティー会場！マブハイ、カイラです！'],
  G16: ['Courage is my capital and passion is my packed lunch. Xin chao, I\'m Linh!', '밑천은 배짱, 도시락은 열정! 씬짜오, 린이야!', '元手は度胸、お弁当は情熱！シンチャオ、リンです！'],
  G17: ['Two languages, one heart. Singapore says hi! I\'m Chloe.', '두 개 언어, 하나의 마음. 싱가포르에서 인사해요! 클로이예요.', '二つの言葉、一つの心。シンガポールからこんにちは！クロエです。'],
  G18: ['I know the stage, but my heart still flutters. Let\'s get acquainted slowly, Yu-tong.', '무대는 익숙해도 여전히 설레요. 천천히 알아가요, 위통이에요.', 'ステージには慣れても、胸はいつもドキドキ。ゆっくり知り合おうね、ユートンです。'],
  G19: ['Bubble tea in hand, smile on my face! From Taiwan, I\'m Pei-shan!', '손엔 버블티, 얼굴엔 미소! 대만에서 온 페이산이야!', '手にはタピオカ、顔には笑顔！台湾から来ました、ペイシャンです！'],
  G20: ['Bonjour! Croissant in the morning, a stroll in the afternoon. Chloe, lover of style.', '봉쥬르! 아침엔 크루아상, 오후엔 산책. 스타일을 사랑하는 클로에야.', 'ボンジュール！朝はクロワッサン、午後はお散歩。おしゃれが大好きなクロエです。'],
  G21: ['Dim sum, new languages, and new friends. Wing-yan, the team\'s bridge!', '딤섬, 새로운 언어, 새로운 친구들. 팀의 다리 윙얀이야!', '点心、新しい言葉、新しい友達。チームの架け橋、ウィンヤンです！'],
  G22: ['Hola! Two countries in one heart, and both are warm. Elena!', '올라! 한 마음에 두 나라, 둘 다 따뜻해. 엘레나야!', 'オラ！一つの心に二つの国、どっちもあったかい。エレナです！'],
  G23: ['Korea in my heart, Canada at home. Let\'s be one big family, Hannah!', '마음엔 한국, 집엔 캐나다. 한 가족이 되자, 해나야!', '心には韓国、家にはカナダ。みんなで家族になろう、ハンナです！'],
  G24: ['Cheerio! They say my accent is funny. Take it slow, I\'m Sienna.', '치어리오! 내 억양이 웃기대요. 천천히 알아가요, 시에나예요.', 'チェリオ！私のなまり、面白いって言われるの。ゆっくりね、シエナです。'],
  G25: ['G\'day! Full of surprises, like a kangaroo. Get ready, I\'m Mila!', '굿데이! 캥거루처럼 놀라움 가득! 준비해, 밀라야!', 'グッダイ！カンガルーみたいにサプライズいっぱい。覚悟してね、ミラです！'],
  G26: ['From the steppes of Kazakhstan, I flow like the wind. I\'m Alina.', '카자흐스탄 초원에서 바람처럼 흘러왔어요. 알리나예요.', 'カザフスタンの草原から、風のように流れてきました。アリナです。'],
  G27: ['My height is always the joke, but my heart is as warm as borscht! Daria.', '키는 자주 놀림감이지만 마음은 보르시치처럼 따뜻해! 다리아야.', '身長はよくネタにされるけど、心はボルシチみたいにあったかい！ダリアです。'],
  G28: ['I joke until your stomach hurts! Sawasdee, I\'m Baimai!', '배가 아플 때까지 웃겨줄게! 싸왓디, 바이마이야!', 'お腹が痛くなるまで笑わせちゃう！サワッディー、バイマイです！'],
  G29: ['My bedroom was my first stage. Ola, I\'m Beatriz!', '내 방이 첫 무대였어요. 올라, 베아트리스예요!', '私の部屋が最初のステージでした。オラ、ベアトリスです！'],
  G30: ['The youngest maknae from Australia! Ruby, the cheerful gem!', '호주에서 온 막내! 반짝이는 보석 루비야!', 'オーストラリアから来た最年少の末っ子！きらきらの宝石、ルビーです！'],
  G31: ['I used to make videos in my room, and now I\'m here! Ting-wei!', '방에서 영상 찍던 내가 여기까지! 팅웨이야!', '部屋で動画を撮ってた私が、ここまで来たよ！ティンウェイです！'],
  G32: ['Messy but happy, that\'s my motto! Olivia, the laugh maker!', '엉망이어도 행복하면 그만! 웃음 제조기 올리비아야!', '散らかってても幸せならOK、それが私のモットー！笑いの製造機、オリビアです！'],
};

export function localizeBio(trainee: Trainee, lang = getLang()): string {
  if (lang === 'id') return trainee.bio;
  const pair = ROSTER_BIO_EN_KO[trainee.id];
  if (!pair) return trainee.bio;
  return lang === 'en' ? pair[0] : lang === 'ko' ? pair[1] : pair[2];
}

// Episode 2 Songs localized genre
const EP2_GENRE_EN_KO: Record<number, [string, string]> = {
  0: ['Girl Crush / EDM', '걸크러시 / EDM'],
  1: ['Pure / Cute Pop', '청순 / 큐트 팝'],
  2: ['Power Vocal / Ballad', '파워 보컬 / 발라드'],
  3: ['Futuristic Hyperpop', '퓨처리스틱 하이퍼팝'],
  4: ['Dreamy J-K Fusion', '몽환 J-K 퓨전'],
  5: ['Retro Disco', '레트로 디스코'],
  6: ['Hip-Hop / Swag', '힙합 / 스웨그'],
  7: ['Teen Crush / Energetic', '틴크러시 / 에너제틱'],
  8: ['Dark Rock Pop', '다크 록 팝'],
};

export function localizeEp2Song(song: Ep2Song, lang = getLang()): Ep2Song {
  if (lang === 'id') return song;
  const g = EP2_GENRE_EN_KO[song.id];
  return g ? { ...song, genre: lang === 'en' ? g[0] : g[1] } : song;
}

// Episode 3 Songs localized desc
const EP3_DESC_EN_KO: Record<number, [string, string]> = {
  0: ['Emotional ballad featuring a soaring 3-octave high note', '3옥타브 고음이 돋보이는 감성 발라드'],
  1: ['Harmonic acoustic pop arranged for 6 distinct voices', '6인의 하모니가 어우러지는 어쿠스틱 팝'],
  2: ['Soulful R&B track packed with dramatic vocal ad-libs', '드라마틱한 애드리브가 가득한 소울풀 R&B'],
  3: ['Orchestral anthem built for powerhouse vocal projection', '압도적인 성량을 보여주는 오케스트라 앤섬'],
  4: ['Intense hip-hop choreography requiring razor synchronization', '칼군무 싱크로가 핵심인 강렬한 힙합 댄스'],
  5: ['Urban dance showcase with a rapid-fire dance break', '빠른 댄스 브레이크가 빛나는 어반 댄스'],
  6: ['Full-throttle girl crush power choreography', '폭발적인 에너지의 걸크러시 파워 댄스'],
  7: ['Sensual contemporary routine with stage acrobatics', '아크로바틱이 가미된 관능적 컨템포러리 댄스'],
  8: ['Hard-hitting boom-bap with self-written proving lyrics', '자기 증명의 가사를 담은 묵직한 붐뱁 랩'],
  9: ['High-tempo trap track built for relay rap verses', '릴레이 랩이 몰아치는 하이템포 트랩'],
  10: ['Swag-filled hip-hop anthem with an addictive hook', '중독성 강한 훅이 돋보이는 스웨그 힙합'],
};

export function localizeEp3Song(song: Ep3Song, lang = getLang()): Ep3Song {
  if (lang === 'id') return song;
  const d = EP3_DESC_EN_KO[song.id];
  return d ? { ...song, desc: lang === 'en' ? d[0] : d[1] } : song;
}

// Episode 4 Concepts localized
const EP4_EN_KO: Record<number, { concept: [string, string]; desc: [string, string] }> = {
  0: {
    concept: ['Elegant / Dreamy', '엘레강스 / 몽환'],
    desc: ['Graceful orchestral pop paired with mesmerizing choreography.', '우아한 오케스트라 팝과 매혹적인 퍼포먼스.'],
  },
  1: {
    concept: ['Cyber Girl Crush', '사이버 걸크러시'],
    desc: ['Aggressive electronic beats with a lethal rap & dance break.', '공격적인 일렉트로닉 비트와 치명적 랩·댄스 브레이크.'],
  },
  2: {
    concept: ['Bright / Refreshing', '청량 / 상큼'],
    desc: ['Vibrant cheerful concept overflowing with sweet fan service.', '다채로운 컬러와 달콤한 팬서비스가 가득한 청량 콘셉트.'],
  },
  3: {
    concept: ['Royal / Majestic', '로열 / 웅장'],
    desc: ['Regal stage-queen aura crowned by epic high notes.', '웅장한 여왕 아우라와 압도적인 고음이 어우러진 무대.'],
  },
  4: {
    concept: ['Emotional / Sentimental', '감성 / 서정'],
    desc: ['Melancholic pop that tugs directly at the audience’s heartstrings.', '관객의 마음 깊은 곳을 울리는 서정적인 감성 팝.'],
  },
  5: {
    concept: ['Summer Funk / Groove', '서머 펑크 / 그루브'],
    desc: ['Energetic funk rhythm bursting with summer charisma.', '여름의 열기와 카리스마가 폭발하는 에너제틱 펑크.'],
  },
};

export function localizeEp4Concept(c: Ep4Concept, lang = getLang()): Ep4Concept {
  if (lang === 'id') return c;
  const entry = EP4_EN_KO[c.id];
  if (!entry) return c;
  return {
    ...c,
    concept: lang === 'en' ? entry.concept[0] : entry.concept[1],
    desc: lang === 'en' ? entry.desc[0] : entry.desc[1],
  };
}

// Episode 5 Songs localized
const EP5_EN_KO: Record<number, { concept: [string, string]; desc: [string, string] }> = {
  0: {
    concept: ['Anthem / Inspirational', '앤섬 / 감동'],
    desc: ['A farewell and new beginning filled with orchestral harmony and soaring notes.', '오케스트라 하모니와 웅장한 고음이 어우러진 새로운 시작의 앤섬.'],
  },
  1: {
    concept: ['Power Pop / Iconic', '파워 팝 / 아이코닉'],
    desc: ['Explosive finale beat packed with charisma, rapid dance breaks, and iconic rap.', '카리스마 넘치는 비트, 댄스 브레이크, 아이코닉한 랩의 파이널 무대.'],
  },
  2: {
    concept: ['Dreamy / Fairytale', '몽환 / 동화'],
    desc: ['Sparkling soft melody with graceful choreo and a spine-tingling ending.', '반짝이는 선율과 우아한 안무, 전율을 선사하는 동화 같은 엔딩.'],
  },
};

export function localizeEp5Song(s: Ep5Song, lang = getLang()): Ep5Song {
  if (lang === 'id') return s;
  const entry = EP5_EN_KO[s.id];
  if (!entry) return s;
  return {
    ...s,
    concept: lang === 'en' ? entry.concept[0] : entry.concept[1],
    desc: lang === 'en' ? entry.desc[0] : entry.desc[1],
  };
}

// Badges localized
const BADGE_EN_KO: Record<string, { title: [string, string, string]; desc: [string, string, string] }> = {
  debut_hard: {
    title: ['Hard Mode Debut', '어려움 모드 데뷔', 'ハードモードデビュー'],
    desc: ['Debut your bias on Hard or Nightmare difficulty.', '어려움 또는 지옥 난이도에서 최애를 데뷔시키세요.', 'ハードまたはナイトメア難易度で推しをデビューさせましょう。'],
  },
  debut_nightmare: {
    title: ['Nightmare Legend', '지옥의 전설', 'ナイトメアの伝説'],
    desc: ['Debut your bias on Nightmare difficulty.', '지옥 난이도에서 최애를 데뷔시키세요.', 'ナイトメア難易度で推しをデビューさせましょう。'],
  },
  center_debut: {
    title: ['National Center #1', '내셔널 센터 #1', 'ナショナルセンター #1'],
    desc: ['Debut your bias at the #1 peak of the pyramid.', '최애 연습생을 피라미드 최정상 1위로 데뷔시키세요.', '推し練習生をピラミッドの頂点（1位）でデビューさせましょう。'],
  },
  debut_xi: {
    title: ['The Final XI Lineup', '파이널 XI 데뷔', 'ファイナルXIデビュー'],
    desc: ['Bring your bias into the official Top 11 debut lineup.', '최애 연습생을 최종 11인 데뷔 라인업에 올리세요.', '推し練習生を最終11人のデビュー組に入れましょう。'],
  },
  miracle_f: {
    title: ['Grade F Miracle', 'F클래스의 기적', 'Fクラスの奇跡'],
    desc: ['Debut a trainee who started auditions in Grade F.', '오디션에서 F등급으로 시작한 연습생을 데뷔시키세요.', 'オーディションでFクラスからスタートした練習生をデビューさせましょう。'],
  },
  comeback_king: {
    title: ['Ep 6 Comeback Miracle', '6화 부활의 주역', '第6話 復活の主役'],
    desc: ['Finish a season after going through Episode 6 Special Comeback.', '6화 스페셜 컴백을 거쳐 시즌을 완주하세요.', '第6話のスペシャルカムバックを経てシーズンを完走しましょう。'],
  },
  pick_center: {
    title: ['PICK THE XI Center', 'PICK THE XI 센터', 'PICK THE XI センター'],
    desc: ['Claim the Center spot in the Episode 2 Theme Song.', '2화 테마송 평가에서 센터 자리를 차지하세요.', '第2話のテーマ曲評価でセンターを獲得しましょう。'],
  },
  perfect_stage: {
    title: ['Flawless Stage', '퍼펙트 스테이지', 'パーフェクトステージ'],
    desc: ['Achieve 95%+ accuracy on any Rhythm stage.', '리듬 게임 스테이지에서 정확도 95% 이상을 달성하세요.', 'リズムゲームステージで正解率95%以上を達成しましょう。'],
  },
  combo_master: {
    title: ['25x Combo Machine', '25x 콤보 마스터', '25x コンボマスター'],
    desc: ['Hit a 25x streak without missing on a Rhythm stage.', '리듬 게임에서 미스 없이 25연속 콤보를 달성하세요.', 'リズムゲームでミスなく25連続コンボを達成しましょう。'],
  },
  arcade_pro: {
    title: ['Free Stage Star', '프리 플레이 스타', 'フリープレイスター'],
    desc: ['Clear a Hard track in Free Play with ≥ 85% accuracy.', '프리 플레이 하드 모드에서 정확도 85% 이상으로 클리어하세요.', 'フリープレイのハードモードで正解率85%以上でクリアしましょう。'],
  },
  ch_no_ticket: {
    title: ['Challenge: No Tickets', '챌린지: 무티켓 데뷔', 'チャレンジ: ノーチケット'],
    desc: ['Debut your bias without spending a single vote ticket.', '투표 티켓을 단 한 장도 쓰지 않고 최애를 데뷔시키세요.', '投票チケットを1枚も使わずに推しをデビューさせましょう。'],
  },
  ch_double_center: {
    title: ['Challenge: Double Center', '챌린지: 더블 센터', 'チャレンジ: ダブルセンター'],
    desc: ['Win the PICK THE XI center duel and debut at #1.', '테마송 센터 대결에서 승리하고 최종 데뷔 1위(#1)를 차지하세요.', 'テーマ曲センター対決で勝利し、最終1位でデビューさせましょう。'],
  },
  ch_comeback_hero: {
    title: ['Challenge: Comeback Hero', '챌린지: 부활의 영웅', 'チャレンジ: 復活の英雄'],
    desc: ['Have your bias eliminated, return via Special Comeback, then debut.', '최애가 탈락한 뒤 스페셜 컴백으로 부활해 데뷔에 성공하세요.', '一度脱落した推しをスペシャルカムバックで復活させてデビューさせましょう。'],
  },
  ch_song_king: {
    title: ['Challenge: Song Monarch', '챌린지: 음원 제왕', 'チャレンジ: 音源の覇者'],
    desc: ['Your team song ranks #1 in live voting with your bias as top scorer.', '라이브 투표 팀 곡 1위와 해당 곡 개인 투표 1위를 동시에 달성하세요.', 'ライブ投票でチーム曲1位と個人最多得票を同時に達成しましょう。'],
  },
  ch_trio_bias: {
    title: ['Three Different Biases', '3인 3색 최애 데뷔', '3人3色の推しデビュー'],
    desc: ['Debut 3 different biases across multiple seasons.', '서로 다른 최애 연습생 3명을 데뷔시키세요.', 'それぞれ異なる推し練習生3人をデビューさせましょう。'],
  },
  ch_three_regions: {
    title: ['All Three Regions', 'K·J·G 그랜드 슬램', 'K·J·G グランドスラム'],
    desc: ['Debut biases from K-Group, J-Group, and G-Group.', 'K-그룹, J-그룹, G-그룹 출신 최애를 모두 데뷔시키세요.', 'K・J・G各グループ出身の推しを全員デビューさせましょう。'],
  },
};

export function localizeBadge<T extends { id: string; title: string; desc: string }>(b: T, lang = getLang()): T {
  if (lang === 'id') return b;
  const entry = BADGE_EN_KO[b.id];
  if (!entry) return b;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...b,
    title: entry.title[idx] || entry.title[0],
    desc: entry.desc[idx] || entry.desc[0],
  };
}

const CHALLENGE_EN_KO: Record<string, { title: [string, string, string]; desc: [string, string, string] }> = {
  no_ticket: {
    title: ['No Tickets', '무티켓 도전', 'ノーチケット'],
    desc: ['Debut your bias without using a single vote ticket.', '투표 티켓을 전혀 사용하지 않고 최애를 데뷔시키세요.', '投票チケットを1枚も使わずに推しをデビューさせましょう。'],
  },
  double_center: {
    title: ['Double Center', '더블 센터', 'ダブルセンター'],
    desc: ['Win the PICK THE XI center duel, then debut at #1.', 'PICK THE XI 센터 대결 우승 후 최종 데뷔 #1을 차지하세요.', 'PICK THE XI センター対決で勝利し、最終1位でデビューさせましょう。'],
  },
  comeback_hero: {
    title: ['Comeback Hero', '부활의 영웅', '復活の英雄'],
    desc: ['Your bias must be eliminated first, return in Special Comeback, then debut.', '최애가 먼저 탈락한 뒤 스페셜 컴백으로 돌아와 데뷔하세요.', '一度脱落した推しをスペシャルカムバックで復活させてデビューさせましょう。'],
  },
  song_king: {
    title: ['Song Monarch', '음원 제왕', '音源の覇者'],
    desc: ['Your team song wins #1 live voting and your bias tops its votes.', '팀 곡이 라이브 투표 1위를 차지하고 최애가 곡 내 최다 득표를 기록하세요.', 'チーム曲がライブ投票1位を獲得し、推しが個人最多得票を達成しましょう。'],
  },
  trio_bias: {
    title: ['Three Different Biases', '서로 다른 3명의 최애', '3人の異なる推し'],
    desc: ['Debut 3 different bias trainees.', '서로 다른 최애 연습생 3명을 데뷔시키세요.', '異なる推し練習生3人をデビューさせましょう。'],
  },
  three_regions: {
    title: ['All Three Regions', '3개 권역 정복', '3大地域制覇'],
    desc: ['Debut biases from K-Group, J-Group, and G-Group.', 'K-그룹, J-그룹, G-그룹에서 각각 최애를 데뷔시키세요.', 'K・J・G各グループからそれぞれ推しをデビューさせましょう。'],
  },
};

export function localizeChallenge<T extends { id: string; title: string; desc: string }>(c: T, lang = getLang()): T {
  if (lang === 'id') return c;
  const entry = CHALLENGE_EN_KO[c.id];
  if (!entry) return c;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...c,
    title: entry.title[idx] || entry.title[0],
    desc: entry.desc[idx] || entry.desc[0],
  };
}

// Photocards full-body cards localized
const FULLBODY_EN_KO: Record<string, { edition: [string, string, string]; uniformName: [string, string, string]; quote: [string, string, string] }> = {
  FB_GALA_02: {
    edition: ['Final Debut Gala XI · II', 'Final Debut Gala XI · II', 'Final Debut Gala XI · II'],
    uniformName: ['Pearl White & Plum Epaulettes Gala II', 'Pearl White & Plum Epaulettes Gala II', 'Pearl White & Plum Epaulettes Gala II'],
    quote: ['Gold-and-pearl coronation gown under the grand spotlights.', '황금빛 레이스와 진주빛 화이트 대관식 드레스, 눈부신 조명 아래에서.', '金のレースとパールホワイトの戴冠ドレス、華やかなスポットライトの下で。'],
  },
  FB_GALA_04: {
    edition: ['Final Debut Gala XI · IV', 'Final Debut Gala XI · IV', 'Final Debut Gala XI · IV'],
    uniformName: ['Pearl White & Plum Epaulettes Gala IV', 'Pearl White & Plum Epaulettes Gala IV', 'Pearl White & Plum Epaulettes Gala IV'],
    quote: ['The grand coronation night of The Final XI, captured in formal gala attire.', '더 파이널 XI의 대관식 밤, 격식 있는 갈라 의상으로 남긴 순간.', 'ザ・ファイナルXI戴冠の夜を、正装のガラ衣装で収めた一枚。'],
  },
  SP_PRACTICE_DUO_K03: {
    edition: ['Duo Practice · Mirror Harmony', 'Duo Practice · Mirror Harmony', 'Duo Practice · Mirror Harmony'],
    uniformName: ['Starlight Trainee Crop Hoodie · Practice Room', 'Starlight Trainee Crop Hoodie · Practice Room', 'Starlight Trainee Crop Hoodie · Practice Room'],
    quote: ['Duo choreography practice before the big mirror—matching every step until they move as one.', '큰 거울 앞에서 둘이 맞추는 안무 연습—모든 동작이 하나가 될 때까지.', '大きな鏡の前で二人で振り付け練習——一歩一歩が揃うまで。'],
  },
  SP_MIDNIGHT_PRACTICE_ALL: {
    edition: ['Late Night · Full Team Sweat', 'Late Night · Full Team Sweat', 'Late Night · Full Team Sweat'],
    uniformName: ['Midnight Practice Tracksuits · Spotlight Arena', 'Midnight Practice Tracksuits · Spotlight Arena', 'Midnight Practice Tracksuits · Spotlight Arena'],
    quote: ['Midnight in the practice room—nonstop hard work and the sweat of the road to debut.', '한밤중의 연습실—쉼 없는 노력과 데뷔를 향한 땀방울.', '真夜中の練習室——休みなく積み重ねる努力と、デビューへ向かう汗。'],
  },
  SP_EXECUTIVE_ACE_K01: {
    edition: ['Executive Ace Edition I', 'Executive Ace Edition I', 'Executive Ace Edition I'],
    uniformName: ['Deep Plum Velvet & Gold Embroidery Blazer', 'Deep Plum Velvet & Gold Embroidery Blazer', 'Deep Plum Velvet & Gold Embroidery Blazer'],
    quote: ['A special executive edition in plum velvet with lavish gold embroidery.', '플럼 벨벳과 화려한 금자수가 어우러진 특별 이그제큐티브 에디션.', 'プラムのベルベットと豪華な金の刺繍をまとった特別エグゼクティブエディション。'],
  },
  SP_DEBUT_STAGE_1: {
    edition: ['Debut Night · Crown Ignition', 'Debut Night · Crown Ignition', 'Debut Night · Crown Ignition'],
    uniformName: ['Crown Ignition Group Performance & Laser Lights', 'Crown Ignition Group Performance & Laser Lights', 'Crown Ignition Group Performance & Laser Lights'],
    quote: ['A spectacular Crown Ignition performance on debut night with grand staging and pyrotechnics.', '웅장한 무대와 불꽃 연출이 어우러진 데뷔의 밤 Crown Ignition 스페셜 무대.', '壮大なステージ演出と花火が彩るデビューの夜のCrown Ignition。'],
  },
  SP_DEBUT_STAGE_3: {
    edition: ['Debut Night · Moonlit Promise', 'Debut Night · Moonlit Promise', 'Debut Night · Moonlit Promise'],
    uniformName: ['Moonlit Promise Grand Arena & Fireworks', 'Moonlit Promise Grand Arena & Fireworks', 'Moonlit Promise Grand Arena & Fireworks'],
    quote: ['The grand peak of Moonlit Promise, with magnificent fireworks over the main concert arena.', '메인 콘서트 아레나에 장대한 불꽃이 터지는 Moonlit Promise의 절정.', 'メインアリーナに壮大な花火が上がるMoonlit Promiseのクライマックス。'],
  },
  FB_K01: {
    edition: ['Official K-Group Uniform', 'K-그룹 공식 교복', 'K-Group 公式制服'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group', '로열 네이비 & 실버 블레이저 · K-그룹', 'ロイヤルネイビー＆シルバーブレザー · K-Group'],
    quote: ['From K-Group practice halls to the global stage summit, every step proves hard work.', 'K-그룹 연습실에서 글로벌 무대 정상까지, 모든 걸음이 노력의 증거입니다.', 'K-Groupの練習室からグローバルステージの頂点まで、すべての歩みが努力の証です。'],
  },
  FB_J01: {
    edition: ['Official J-Group Uniform', 'J-그룹 공식 교복', 'J-Group 公式制服'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group', '버건디 & 로즈 파이핑 블레이저 · J-그룹', 'バーガンディ＆ローズパイピングブレザー · J-Group'],
    quote: ['Experience is never a reason to stop dreaming—let us shine together in National Producer : XI!', '경험은 꿈을 멈출 이유가 아닙니다—National Producer : XI에서 함께 빛나요!', '経験は夢を諦める理由にはならない—National Producer : XIで一緒に輝きましょう！'],
  },
  FB_G01: {
    edition: ['Official G-Group Uniform', 'G-그룹 공식 교복', 'G-Group 公式制服'],
    uniformName: ['Emerald Green & Gold Crest · G-Group', '에메랄드 그린 & 골드 크레스트 · G-그룹', 'エメラルドグリーン＆ゴールドクレスト · G-Group'],
    quote: ['Carrying the spirit of Nusantara and the world onto the XI debut stage!', '인도네시아와 전 세계의 열정을 XI 데뷔 무대 위로!', '世界とインドネシアの情熱を胸に、XIデビューのステージへ！'],
  },
  FB_PICKXI: {
    edition: ['Theme Song "PICK THE XI"', '테마송 "PICK THE XI"', 'テーマ曲「PICK THE XI」'],
    uniformName: ['Royal Violet & Champagne Gold Ribbon', '로열 바이올렛 & 샴페인 골드 리본', 'ロイヤルバイオレット＆シャンパンゴールドリボン'],
    quote: ['The theme song PICK THE XI unites 96 dreams into a single stage rhythm.', '테마송 PICK THE XI가 96개의 꿈을 하나의 무대 리듬으로 잇습니다.', 'テーマ曲PICK THE XIが96の夢をひとつのステージリズムで繋ぎます。'],
  },
  FB_DEBUT: {
    edition: ['Final Debut Gala XI', '파이널 데뷔 갈라 XI', 'ファイナルデビューガラ XI'],
    uniformName: ['Pearl White & Plum Epaulettes Gala', '펄 화이트 & 플럼 견장 갈라 수트', 'パールホワイト＆プラム肩章ガラスーツ'],
    quote: ['Eleven chosen stars, one new chapter at the coronation of The Final XI.', '선택받은 11명의 별, 파이널 XI 대관식의 새로운 역사.', '選ばれし11の星、ファイナルXI戴冠式が刻む新たな歴史。'],
  },
  FB_EXEC: {
    edition: ['Executive Ace Edition', '이그제큐티브 에이스 에디션', 'エグゼクティブ・エース・エディション'],
    uniformName: ['Deep Plum Velvet & Gold Filigree', '딥 플럼 벨벳 & 골드 필리그리', 'ディーププラムベルベット＆ゴールドフィリグリー'],
    quote: ['Exclusive collector’s edition of National Producer : XI with official gold embroidery.', '공식 골드 자수가 수놓아진 National Producer : XI 한정 컬렉터 에디션.', '公式ゴールド刺繍が施されたNational Producer : XI限定コレクターズエディション。'],
  },
  DN_CROWN_K03: {
    edition: ['Debut Night · Crown Ignition', '데뷔 나이트 · Crown Ignition', 'デビューナイト · Crown Ignition'],
    uniformName: ['Royal Purple Velvet & Gold Epaulettes · Main Dancer Stage', '로열 퍼플 벨벳 & 골드 견장 · 메인 댄서 무대', 'ロイヤルパープルベルベット＆ゴールド肩章 · メインダンサー舞台'],
    quote: ['Every beat on the Crown Ignition stage proves who truly deserves the crown.', 'Crown Ignition 무대 위의 모든 스텝이 왕관의 주인을 증명합니다.', 'Crown Ignitionのステージでの一歩一歩が、王冠にふさわしい存在を証明する。'],
  },
  DN_CROWN_J02: {
    edition: ['Debut Night · Crown Ignition', '데뷔 나이트 · Crown Ignition', 'デビューナイト · Crown Ignition'],
    uniformName: ['Plum & Black Leather Studded Stage · Ending Fairy', '플럼 & 블랙 레더 스터드 · 엔딩 요정 에디션', 'プラム＆ブラックレザー · エンディング妖精エディション'],
    quote: ['Golden spotlights and debut-night fireworks—an unforgettable ending fairy moment.', '황금빛 조명과 데뷔 밤의 불꽃놀이 속에서 완성된 잊지 못할 엔딩 요정.', '黄金のスポットライトとデビュー夜の花火が彩る、忘れられないエンディング妖精の瞬間。'],
  },
  DN_STAR_K04: {
    edition: ['Debut Night · Starlight Symphony', '데뷔 나이트 · Starlight Symphony', 'デビューナイト · Starlight Symphony'],
    uniformName: ['Pearl Chiffon & Silver Star Dress · High-Note Solo', '펄 쉬폰 & 실버 스타 드레스 · 고음 솔로 무대', 'パールシフォン＆シルバースタードレス · ハイノートソロ舞台'],
    quote: ['Stage nerves turned into my clearest voice beneath a sea of National Producer starlight.', '긴장마저 국민 프로듀서님들의 별빛 아래 가장 맑은 목소리로 피어났어요.', '緊張さえも国民プロデューサーの星の海の下で、一番澄んだ歌声へと変わりました。'],
  },
  DN_STAR_G02: {
    edition: ['Debut Night · Starlight Symphony', '데뷔 나이트 · Starlight Symphony', 'デビューナイト · Starlight Symphony'],
    uniformName: ['Celestial Ivory Satin & Pearl Chain · Spotlight Stage', '아이보리 새틴 & 진주 체인 · 스포트라이트 무대', 'アイボリーサテン＆パールチェーン · スポットライト舞台'],
    quote: ['From Bangkok to the Kenny TV finale—Starlight Symphony shines for all of us together.', '방콕에서 케니 TV 파이널까지—Starlight Symphony의 빛은 우리 모두의 것입니다.', 'バンコクからKenny TVファイナルへ—Starlight Symphonyの光は私たち全員のものです。'],
  },
  DN_MOON_J04: {
    edition: ['Debut Night · Moonlit Promise', '데뷔 나이트 · Moonlit Promise', 'デビューナイト · Moonlit Promise'],
    uniformName: ['Lilac & Champagne Gold Blazer · Crescent Center', '라일락 & 샴페인 골드 블레이저 · 초승달 센터', 'ライラック＆シャンパンゴールド · クレセントセンター'],
    quote: ['Under the Moonlit Promise crescent, I vow to repay every single 1-Pick vote.', '초승달이 뜬 Moonlit Promise 무대 위에서, 보내주신 1픽 응원에 꼭 보답하겠습니다.', 'Moonlit Promiseの三日月の下で、いただいた1pickの応援に必ず応えると誓います。'],
  },
  DN_MOON_G09: {
    edition: ['Debut Night · Moonlit Promise', '데뷔 나이트 · Moonlit Promise', 'デビューナイト · Moonlit Promise'],
    uniformName: ['Lavender & Gold Satin Gala · Final Debut Waltz', '라벤더 & 골드 새틴 갈라 · 파이널 데뷔 왈츠', 'ラベンダー＆ゴールドサテンガラ · ファイナルワルツ'],
    quote: ['Golden confetti falling on Debut Night—thank you for walking with us all the way here!', '데뷔 밤에 쏟아진 황금빛 꽃가루—여기까지 함께 걸어와 주셔서 감사합니다!', 'デビューの夜に舞う黄金の紙吹雪—ここまで一緒に歩んでくれてありがとう！'],
  },
  GRP_K: {
    edition: ['Official Group Photo · K-Group (Unit I)', '공식 단체 포토 · K-그룹 (유닛 I)', '公式グループフォト · K-Group (I)'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group Lineup I', '로열 네이비 & 실버 블레이저 · K-그룹 I', 'ロイヤルネイビー＆シルバー · K-Group I'],
    quote: ['Precision choreography, powerhouse vocals, and K-Group pride united in our opening group frame.', '완벽한 칼군무와 탄탄한 보컬, K-그룹의 시작을 담은 첫 번째 공식 단체 포토.', '精密なダンスと力強い歌声、K-Groupの幕開けを収めた第1公式集合フォト。'],
  },
  GRP_K2: {
    edition: ['Official Group Photo · K-Group (Unit II)', '공식 단체 포토 · K-그룹 (유닛 II)', '公式グループフォト · K-Group (II)'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group Lineup II', '로열 네이비 & 실버 블레이저 · K-그룹 II', 'ロイヤルネイビー＆シルバー · K-Group II'],
    quote: ['Ten vibrant K-Group Unit II trainees radiating sharp teamwork and idol charisma.', '상큼한 매력과 완벽한 호흡으로 빛나는 K-그룹 유닛 II 10인의 단체 포토.', '爽やかな魅力とチームワークが輝くK-Group ユニットII 公式集合フォト。'],
  },
  GRP_K3: {
    edition: ['Official Group Photo · K-Group (Unit III)', '공식 단체 포토 · K-그룹 (유닛 III)', '公式グループフォト · K-Group (III)'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group Lineup III', '로열 네이비 & 실버 블레이저 · K-그룹 III', 'ロイヤルネイビー＆シルバー · K-Group III'],
    quote: ['Completing all 32 K-Group members—twelve determined rising stars ready to claim the stage!', '32명의 K-그룹을 완성하는 마지막 퍼즐—무대를 빛낼 12인의 뜨거운 열정!', '32名のK-Group全員を揃える第3弾—ステージを席巻する12名の決意！'],
  },
  GRP_J: {
    edition: ['Official Group Photo · J-Group (Unit I)', '공식 단체 포토 · J-그룹 (유닛 I)', '公式グループフォト · J-Group (I)'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group Lineup I', '버건디 & 로즈 파이핑 · J-그룹 I', 'バーガンディ＆ローズ · J-Group I'],
    quote: ['Radiant idol charm and vibrant team spirit from J-Group Unit I greeting National Producers.', '빛나는 아이돌 매력과 팀워크로 국민 프로듀서에게 인사하는 J-그룹 유닛 I.', '輝くアイドルらしさと団結力で挨拶するJ-Group ユニットI 公式集合フォト。'],
  },
  GRP_J2: {
    edition: ['Official Group Photo · J-Group (Unit II)', '공식 단체 포토 · J-그룹 (유닛 II)', '公式グループフォト · J-Group (II)'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group Lineup II', '버건디 & 로즈 파이핑 · J-그룹 II', 'バーガンディ＆ローズ · J-Group II'],
    quote: ['Ten bright J-Group Unit II trainees ready to capture every spotlight on the global stage.', '글로벌 무대의 스포트라이트를 향해 나아가는 J-그룹 유닛 II 10인의 단체 포토.', 'グローバルステージの輝きを目指すJ-Group ユニットII 10名の公式集合フォト。'],
  },
  GRP_J3: {
    edition: ['Official Group Photo · J-Group (Unit III)', '공식 단체 포토 · J-그룹 (유닛 III)', '公式グループフォト · J-Group (III)'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group Lineup III', '버건디 & 로즈 파이핑 · J-그룹 III', 'バーガンディ＆ローズ · J-Group III'],
    quote: ['Completing all 32 J-Group members—warm solidarity and unshakable debut ambition!', '32명의 J-그룹을 완성하는 세 번째 단체 포토—데뷔를 향한 흔들리지 않는 열망!', '32名のJ-Group全員が揃う第3弾—揺るがないデビューへの情熱と絆！'],
  },
  GRP_G: {
    edition: ['Official Group Photo · G-Group (Unit I)', '공식 단체 포토 · G-그룹 (유닛 I)', '公式グループフォト · G-Group (I)'],
    uniformName: ['Emerald Green & Gold Crest · G-Group Lineup I', '에메랄드 그린 & 골드 · G-그룹 I', 'エメラルドグリーン＆ゴールド · G-Group I'],
    quote: ['Global talents from across nations shining together in our opening G-Group portrait.', '전 세계에서 모인 글로벌 인재들이 함께 빛나는 G-그룹 첫 번째 단체 포토.', '世界各国から集まったグローバルな才能が輝くG-Group 第1公式集合フォト。'],
  },
  GRP_G2: {
    edition: ['Official Group Photo · G-Group (Unit II)', '공식 단체 포토 · G-그룹 (유닛 II)', '公式グループフォト · G-Group (II)'],
    uniformName: ['Emerald Green & Gold Crest · G-Group Lineup II', '에메랄드 그린 & 골드 · G-그룹 II', 'エメラルドグリーン＆ゴールド · G-Group II'],
    quote: ['Talents across Southeast Asia, East Asia, and Europe united in G-Group All Members II.', '동남아·동아시아·유럽의 인재들이 어우러진 G-그룹 올 멤버 II 공식 포토.', '東南アジア・東アジア・欧州の才能がひとつに集うG-Group II 公式集合フォト。'],
  },
  GRP_G3: {
    edition: ['Official Group Photo · G-Group (Unit III)', '공식 단체 포토 · G-그룹 (유닛 III)', '公式グループフォト · G-Group (III)'],
    uniformName: ['Emerald Green & Gold Crest · G-Group Lineup III', '에메랄드 그린 & 골드 · G-그룹 III', 'エメラルドグリーン＆ゴールド · G-Group III'],
    quote: ['Completing all 32 G-Group members—five continents united under one debut dream!', '32명의 G-그룹 전원을 완성하는 세 번째 단체 포토—하나의 꿈으로 모인 글로벌 스타들!', '32名のG-Group全員が揃う第3弾—ひとつの夢で結ばれたグローバルの星たち！'],
  },
  GRP_K_ALL32: {
    edition: ['Official Group Photo · All 32 K-Group Trainees', '공식 단체 포토 · K-그룹 32인 전원', '公式グループフォト · K-Group 全32名'],
    uniformName: ['Royal Navy & White Piping · All 32 K-Group Trainees', '로열 네이비 & 화이트 파이핑 · K-그룹 32인', 'ロイヤルネイビー · K-Group 全32名'],
    quote: ['All 32 K-Group trainees united in the official National Producer : XI pyramid frame.', 'National Producer : XI 공식 피라미드 프레임 속에 함께 선 32명의 K-그룹 연습생 전원.', 'National Producer : XIの公式ピラミッドに集結したK-Group練習生32名全員。'],
  },
  GRP_J_ALL32: {
    edition: ['Official Group Photo · All 32 J-Group Trainees', '공식 단체 포토 · J-그룹 32인 전원', '公式グループフォト · J-Group 全32名'],
    uniformName: ['Burgundy & Gold Crest · All 32 J-Group Trainees', '버건디 & 골드 크레스트 · J-그룹 32인', 'バーガンディ＆ゴールド · J-Group 全32名'],
    quote: ['All 32 J-Group trainees shining together in signature maroon uniforms.', '아이코닉한 버건디 교복을 입고 하나로 뭉친 32명의 J-그룹 연습생 전원.', '象徴的なマルーン制服に身を包み、ひとつになったJ-Group練習生32名全員。'],
  },
  GRP_G_ALL32: {
    edition: ['Official Group Photo · All 32 G-Group Trainees', '공식 단체 포토 · G-그룹 32인 전원', '公式グループフォト · G-Group 全32名'],
    uniformName: ['Emerald Green & Gold Crest · All 32 G-Group Trainees', '에메랄드 그린 & 골드 · G-그룹 32인', 'エメラルドグリーン＆ゴールド · G-Group 全32名'],
    quote: ['All 32 G-Group trainees from around the world ready to shine on the global stage.', '전 세계 각국에서 모여 글로벌 무대를 빛낼 32명의 G-그룹 연습생 전원.', '世界各地から集い、グローバルステージで輝くG-Group練習生32名全員。'],
  },
  GRP_ALL_96: {
    edition: ['Grand Stage Photo · All 96 Trainees of XI', '그랜드 단체 포토 · 전체 96인 연습생', 'グランド集合フォト · 全96名の練習生'],
    uniformName: ['Grand Stage Pyramid · K, J & G-Group (96 Trainees)', '그랜드 스테이지 피라미드 · K·J·G 96인', 'グランドステージピラミッド · 96名全員'],
    quote: ['96 dreams from Korea, Japan, and across the globe standing together on one grand stage!', '한국·일본·글로벌 96명의 꿈이 하나의 거대한 무대 위에서 만났습니다!', '韓国・日本・世界から集まった96の夢が、ひとつの壮大なステージに立つ瞬間！'],
  },
  SP_BACKSTAGE_K05: {
    edition: ['Backstage · Waiting Room', '백스테이지 · 대기실', 'バックステージ · 控室'],
    uniformName: ['K-Group Navy Blazer · Backstage Cue Card', 'K-그룹 네이비 블레이저 · 큐카드 에디션', 'K-Group ネイビー · キューカード'],
    quote: ['Behind the stage curtain—one cue card and calm focus moments before showtime.', '무대 커튼 뒤, 본 무대 직전의 큐카드와 흔들림 없는 눈빛.', '舞台袖で迎える緊張の一瞬、キューカードを手に集中を高める時間。'],
  },
  SP_RECORDING_J03: {
    edition: ['Studio · Midnight Recording', '스튜디오 · 심야 녹음실', 'スタジオ · 深夜レコーディング'],
    uniformName: ['J-Group Burgundy Blazer · Vocal Booth', 'J-그룹 버건디 블레이저 · 보컬 부스', 'J-Group バーガンディ · ボーカルブース'],
    quote: ['Condenser mic and late-night vocal sessions polishing every harmony to perfection.', '완벽한 화음을 위해 콘덴서 마이크 앞에 선 깊은 밤의 녹음실.', '完璧なハーモニーを求め、深夜まで続いたレコーディングの一コマ。'],
  },
  SP_PRESS_G06: {
    edition: ['Kenny TV · Press Spotlight', '케니 TV · 프레스 스포트라이트', 'Kenny TV · プレススポットライト'],
    uniformName: ['G-Group Emerald Blazer · Gala Press', 'G-그룹 에메랄드 블레이저 · 기자회견', 'G-Group エメラルド · 記者会見'],
    quote: ['Greeting global press with a radiant smile on the purple carpet of Kenny TV!', '케니 TV 퍼플 카펫 위에서 환한 미소로 전 세계 취재진을 맞이하는 순간!', 'Kenny TVのパープルカーペットで世界中の報道陣に笑顔を届ける瞬間！'],
  },
  SP_PRACTICE_K09: {
    edition: ['Behind The Scenes · Practice Room', '비하인드 · 연습실 거울 셀카', 'ビハインド · 練習室ショット'],
    uniformName: ['Royal Violet Tracksuit · Studio Mirror', '로열 바이올렛 트레이닝복 · 연습실', 'ロイヤルバイオレット · 練習着'],
    quote: ['Hours of choreography rehearsal feel bright when powered by maknae sunshine energy!', '몇 시간씩 이어진 안무 연습도 막내의 해피 에너지와 함께라면 즐거워요!', '長時間のダンス練習も、マンネの明るい笑顔があればいつでも楽しい時間に！'],
  },
  SP_CONCEPT_G04: {
    edition: ['Unit Concept · Swan Velvet', '유닛 콘셉트 · 스완 벨벳', 'ユニットコンセプト · スワンベルベット'],
    uniformName: ['Pearl Silk & Crystal Costume · Concept Stage', '펄 실크 & 크리스탈 · 콘셉트 무대', 'パールシルク＆クリスタル · コンセプト'],
    quote: ['Classical ballet grace fused with K-Pop brilliance under silver stage spotlights.', '은빛 조명 아래 클래식 발레의 우아함과 K-POP 무대의 화려함이 만나는 순간.', '銀色のスポットライトの下、クラシックバレエの優雅さとK-POPの輝きが融合。'],
  },
  SP_ENCORE_J02: {
    edition: ['Final Encore · 1st Debut Trophy', '파이널 앙코르 · 첫 데뷔 트로피', 'ファイナルアンコール · 初デビュー杯'],
    uniformName: ['Ivory & Gold Epaulettes Gala · Winner Encore', '아이보리 & 골드 갈라 · 우승 앙코르', 'アイボリー＆ゴールド · 優勝アンコール'],
    quote: ['Holding the debut trophy beneath a shower of golden confetti—our greatest gift to fans!', '황금빛 꽃가루 속에서 들어 올린 첫 데뷔 트로피—팬 여러분께 바치는 최고의 선물!', '黄金の紙吹雪の中で掲げた初デビュートロフィー、ファンへの最高の贈り物！'],
  },
  SP_CAFE_G11: {
    edition: ['Fan Cafe · Latte Break', '팬카페 · 라떼 브레이크', 'ファンカフェ · ラテブレイク'],
    uniformName: ['Cream Knit & Emerald Collar · Seoul Cafe', '크림 니트 & 에메랄드 카라 · 서울 카페', 'クリームニット＆エメラルド · カフェ'],
    quote: ['Taking a warm latte break before heading back to greet all our supporters!', '팬 여러분을 다시 만나기 전, 달콤한 라떼 한 잔의 여유로운 휴식 시간!', 'ファンに会いに行く前の、甘いラテと過ごすほっと一息のカフェタイム！'],
  },
  SP_ACOUSTIC_K07: {
    edition: ['Acoustic Lounge · Ballad Night', '어쿠스틱 라운지 · 발라드 나이트', 'アコースティック · バラードナイト'],
    uniformName: ['K-Group Navy Velvet Blazer · Guitar Session', 'K-그룹 네이비 벨벳 · 기타 세션', 'K-Group ネイビー · ギターセッション'],
    quote: ['Gentle acoustic guitar chords in a warm lounge—preparing my heartfelt ballad stage.', '따스한 어쿠스틱 기타 선율과 함께 진심을 담아 준비하는 발라드 무대.', '温かなアコースティックギターの音色とともに、心を込めて準備するバラードステージ。'],
  },
  SP_VARIETY_J05: {
    edition: ['Variety Special · Studio Laughs', '예능 스페셜 · 스튜디오의 웃음', 'バラエティSP · スタジオ笑顔'],
    uniformName: ['J-Group Burgundy Blazer · TV Broadcast', 'J-그룹 버건디 블레이저 · 방송 녹화', 'J-Group バーガンディ · 番組収録'],
    quote: ['Non-stop laughter on the Kenny TV variety set—sending bright energy to National Producers!', '케니 TV 예능 촬영장의 유쾌한 웃음—국민 프로듀서님들께 해피 에너지 전송!', 'Kenny TVバラエティ収録の明るい笑顔、国民プロデューサーにハッピーをお届け！'],
  },
  SP_DANCE_G08: {
    edition: ['Dance Break · Arena Hype', '댄스 브레이크 · 아레나 열기', 'ダンスブレイク · アリーナの熱狂'],
    uniformName: ['Emerald & Gold Stage Jacket · Live Concert', '에메랄드 & 골드 스테이지 · 라이브', 'エメラルド＆ゴールド · ライブ舞台'],
    quote: ['Heavy bass and roaring arena cheers ignite pure passion right at center stage!', '가슴을 울리는 비트와 함성이 무대 위 열정을 최고조로 끌어올립니다!', '重低音のビートと会場の歓声が、ステージ中央の情熱を最高潮へと引き上げる！'],
  },
  SP_CAMPUS_K14: {
    edition: ['Academy Spring · Sakura Courtyard', '아카데미의 봄 · 벚꽃 정원', 'アカデミーの春 · 桜の中庭'],
    uniformName: ['K-Group Navy & Silver Uniform · Golden Hour', 'K-그룹 네이비 & 실버 교복 · 골든 아워', 'K-Group ネイビー＆シルバー · 春の光'],
    quote: ['Springtime blossoms at the academy courtyard where all our biggest dreams began.', '우리의 가장 큰 꿈이 처음 싹트기 시작한 아카데미 벚꽃 정원의 봄날.', '私たちの大きな夢が芽生えたアカデミーの桜並木、始まりの春の記憶。'],
  },
  SP_FANCON_G12: {
    edition: ['Global Fancon · Lightstick Ocean', '글로벌 팬콘 · 응원봉의 바다', 'グローバルファンコン · ペンライトの海'],
    uniformName: ['Emerald Velvet & Gold Crest · Encore Wave', '에메랄드 벨벳 & 골드 · 앙코르 인사', 'エメラルドベルベット · アンコール'],
    quote: ['Looking out at a sea of purple and gold lightsticks from stage is a true miracle.', '무대 위에서 바라본 보라빛과 금빛 응원봉의 바다는 평생 잊지 못할 기적입니다.', 'ステージから見渡す紫と金色のペンライトの海は、一生忘れられない奇跡。'],
  },
};

export function localizeFullBodyCard<T extends { id: string; edition: string; uniformName: string; quote: string }>(card: T, lang = getLang()): T {
  if (lang === 'id') return card;
  const entry = FULLBODY_EN_KO[card.id];
  if (!entry) return card;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...card,
    edition: entry.edition[idx] || entry.edition[0],
    uniformName: entry.uniformName[idx] || entry.uniformName[0],
    quote: entry.quote[idx] || entry.quote[0],
  };
}

const REGION_UNIFORM_EN_KO: Record<RegionCode, [string, string, string]> = {
  K: ['K-Group Uniform · Indigo Violet & Silver', 'K-그룹 교복 · 인디고 바이올렛 & 실버', 'K-Group 制服 · インディゴバイオレット＆シルバー'],
  J: ['J-Group Uniform · Deep Maroon & Gold', 'J-그룹 교복 · 딥 마룬 & 골드', 'J-Group 制服 · ディープマルーン＆ゴールド'],
  G: ['G-Group Uniform · Emerald Green & Gold', 'G-그룹 교복 · 에메랄드 그린 & 골드', 'G-Group 制服 · エメラルドグリーン＆ゴールド'],
};

export function localizeRegionUniformName(region: RegionCode, fallback: string, lang = getLang()): string {
  if (lang === 'id') return fallback;
  const trio = REGION_UNIFORM_EN_KO[region];
  if (!trio) return fallback;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return trio[idx] || trio[0];
}

// Free Play Tracks localized
const FREEPLAY_EN_KO: Record<string, { title: [string, string, string]; subtitle: [string, string, string] }> = {
  audisi: {
    title: ['Initial Audition · Debut Stage', '1차 오디션 · 데뷔 스테이지', '1次オーディション · デビューステージ'],
    subtitle: ['Episode 1 · Opening Rhythm', '1화 · 오프닝 리듬', '第1話 · オープニングリズム'],
  },
  themesong: {
    title: ['Theme Song: PICK THE XI', '테마송: PICK THE XI', 'テーマ曲: PICK THE XI'],
    subtitle: ['Episode 2 · 1-Minute Stage', '2화 · 1분 테마송 무대', '第2話 · 1分テーマ曲ステージ'],
  },
  battle: {
    title: ['Group Battle Stage', '그룹 배틀 스테이지', 'グループバトルステージ'],
    subtitle: ['Episode 3 · Team Duel', '3화 · 팀 대결', '第3話 · チーム対決'],
  },
  position: {
    title: ['Position Evaluation', '포지션 평가', 'ポジション評価'],
    subtitle: ['Episode 4 · Vocal, Dance & Rap Test', '4화 · 보컬·댄스·랩 대결', '第4話 · ボーカル・ダンス・ラップ対決'],
  },
  concept: {
    title: ['Concept Evaluation', '콘셉트 평가', 'コンセプト評価'],
    subtitle: ['Episode 5 · Original Concept Track', '5화 · 오리지널 콘셉트 곡', '第5話 · オリジナルコンセプト楽曲'],
  },
  final: {
    title: ['XI: Crown Ignition', 'XI: Crown Ignition', 'XI: Crown Ignition'],
    subtitle: ['Episode 7 · Final Debut Night', '7화 · 파이널 데뷔 나이트', '第7話 · ファイナルデビューナイト'],
  },
  bonus: {
    title: ['Crown Ignition (Bonus Stage)', 'Crown Ignition (보너스 무대)', 'Crown Ignition (ボーナスステージ)'],
    subtitle: ['Special Mission & Encore', '스페셜 미션 & 앙코르', 'スペシャルミッション＆アンコール'],
  },
  rhythm: {
    title: ['Special Stage XI', '스페셜 스테이지 XI', 'スペシャルステージ XI'],
    subtitle: ['Bonus Track · Fast 142 BPM Beat', '보너스 트랙 · 142 BPM 고속 비트', 'ボーナストラック · 142 BPM 高速ビート'],
  },
};

export function localizeFreePlayTrack<T extends { id: string; title: string; subtitle: string }>(t: T, lang = getLang()): T {
  if (lang === 'id') return t;
  const entry = FREEPLAY_EN_KO[t.id];
  if (!entry) return t;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...t,
    title: entry.title[idx] || entry.title[0],
    subtitle: entry.subtitle[idx] || entry.subtitle[0],
  };
}

// Campus Buildings localized
const BUILDING_EN_KO: Record<string, { label: [string, string, string]; tag: [string, string, string] }> = {
  AGENCY: { label: ['Bias Agency', '소속사 (최애 선택)', '所属事務所 (推し選択)'], tag: ['1-Pick', '1-Pick', 'ワンピック'] },
  PRACTICE: { label: ['Practice Studio', '연습실', '練習スタジオ'], tag: ['Team & Song', '팀 & 선곡', 'チーム＆選曲'] },
  DORM: { label: ['Dorm 96', '96 합숙소', '96宿舎'], tag: ['Gallery', '갤러리', 'ギャラリー'] },
  STAGE: { label: ['Live Stage', '라이브 무대', 'ライブステージ'], tag: ['Evaluation', '평가 무대', '評価ステージ'] },
  PODIUM: { label: ['XI Ranking', 'XI 순위 발표', 'XI 順位発表'], tag: ['Top XI', 'Top XI', 'Top XI'] },
};

export function localizeCampusBuilding<T extends { id: string; label: string; tag?: string }>(b: T, lang = getLang()): T {
  if (lang === 'id') return b;
  const entry = BUILDING_EN_KO[b.id];
  if (!entry) return b;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...b,
    label: entry.label[idx] || entry.label[0],
    tag: b.tag ? (entry.tag[idx] || entry.tag[0]) : undefined,
  };
}

// Common trainee lastEvent badges localized
export function localizeLastEvent(ev: string, lang: Lang = getLang()): string {
  if (!ev || lang === 'id') return ev;
  const rules: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
    [/^CENTER PICK THE XI \(\+1\.000\)$/, () => (lang === 'en' ? 'PICK THE XI CENTER (+1,000)' : lang === 'ko' ? 'PICK THE XI 센터 (+1,000)' : 'PICK THE XI センター (+1,000)')],
    [/^FINALIS CENTER \(\+500\)$/, () => (lang === 'en' ? 'CENTER FINALIST (+500)' : lang === 'ko' ? '센터 후보 (+500)' : 'センター候補 (+500)')],
    [/^MINIM SCREEN TIME$/, () => (lang === 'en' ? 'LOW SCREEN TIME' : lang === 'ko' ? '분량 실종' : '分量不足')],
    [/^SALAH PART LIVE$/, () => (lang === 'en' ? 'LIVE PART MISTAKE' : lang === 'ko' ? '라이브 파트 실수' : 'ライブパートミス')],
    [/^FANCAM VIRAL$/, () => (lang === 'en' ? 'VIRAL FANCAM' : lang === 'ko' ? '직캠 바이럴' : 'バズったチッケム')],
    [/^ENDING FAIRY VIRAL$/, () => (lang === 'en' ? 'VIRAL ENDING FAIRY' : lang === 'ko' ? '엔딩 요정 바이럴' : 'エンディング妖精バズ')],
    [/^VOICE CRACK$/, () => (lang === 'en' ? 'VOICE CRACK' : lang === 'ko' ? '음 이탈' : '音離脱')],
    [/^PROFESIONAL LIVE$/, () => (lang === 'en' ? 'PRO LIVE SAVE' : lang === 'ko' ? '프로페셔널 라이브' : '完璧なライブ')],
    [/^ANGEL EDIT$/, () => (lang === 'en' ? 'ANGEL EDIT' : lang === 'ko' ? '천사 편집' : 'エンジェル編集')],
    [/^KONFLIK PART$/, () => (lang === 'en' ? 'PART CONFLICT' : lang === 'ko' ? '파트 갈등' : 'パート衝突')],
    [/^SALAH BLOCKING$/, () => (lang === 'en' ? 'BLOCKING SLIP' : lang === 'ko' ? '동선 실수' : '動線ミス')],
    [/^KEJUTAN PANGGUNG$/, () => (lang === 'en' ? 'STAGE SURPRISE' : lang === 'ko' ? '무대 깜짝 애드리브' : 'ステージサプライズ')],
    [/^TEGURAN MENTOR$/, () => (lang === 'en' ? 'MENTOR WARNING' : lang === 'ko' ? '멘토 경고' : 'メンター警告')],
    [/^PLANET PASS SAVE$/, () => (lang === 'en' ? 'PLANET PASS SAVE' : lang === 'ko' ? '플래닛 패스 구제' : 'プラネットパス救済')],
    [/^ANGEL EDIT \(\+550\)$/, () => (lang === 'en' ? 'ANGEL EDIT (+550)' : lang === 'ko' ? '천사 편집 (+550)' : 'エンジェル編集 (+550)')],
    [/^EVIL EDIT VIRAL$/, () => (lang === 'en' ? 'VIRAL EVIL EDIT' : lang === 'ko' ? '악마의 편집 바이럴' : '悪魔の編集バズ')],
    [/^CONCEPT #1 \(\+50\.000\)$/, () => (lang === 'en' ? 'CONCEPT #1 (+50,000)' : lang === 'ko' ? '콘셉트 1위 (+50,000)' : 'コンセプト 1位 (+50,000)')],
    [/^TIM #1 \(\+20\.000\)$/, () => (lang === 'en' ? 'TEAM #1 (+20,000)' : lang === 'ko' ? '팀 1위 (+20,000)' : 'チーム 1位 (+20,000)')],
    [/^#1 GRUP (VOCAL|DANCE|RAP) \(\+5\.000\)$/, (m) => (lang === 'en' ? `#1 ${m[1]} GROUP (+5,000)` : lang === 'ko' ? `${m[1]} 그룹 1위 (+5,000)` : `${m[1]} グループ1位 (+5,000)`)],
    [/^JUARA #1 (VOCAL|DANCE|RAP) \(\+100\.000\)$/, (m) => (lang === 'en' ? `#1 OVERALL ${m[1]} (+100,000)` : lang === 'ko' ? `${m[1]} 전체 1위 (+100,000)` : `${m[1]} 総合1位 (+100,000)`)],
    [/LAGU PERINGKAT 1 \(\+20\.000\)/g, () => (lang === 'en' ? '#1 SONG (+20,000)' : lang === 'ko' ? '1위 곡 보너스 (+20,000)' : '1位楽曲ボーナス (+20,000)')],
    [/VOTE TERTINGGI LAGU \(\+5\.000\)/g, () => (lang === 'en' ? 'SONG TOP VOTE (+5,000)' : lang === 'ko' ? '곡 최다 득표 (+5,000)' : '楽曲最多得票 (+5,000)')],
  ];
  let out = ev;
  for (const [rx, rep] of rules) {
    if (rx.test(out)) {
      out = out.replace(rx, (...args) => rep(args as unknown as RegExpMatchArray));
    }
  }
  return out;
}

export function localizeRpsMove(move: 'gunting' | 'batu' | 'kertas', lang = getLang()): string {
  if (move === 'gunting') return tr('Gunting', 'Scissors', '가위', 'チョキ', lang);
  if (move === 'batu') return tr('Batu', 'Rock', '바위', 'グー', lang);
  return tr('Kertas', 'Paper', '보', 'パー', lang);
}


const DIFFICULTY_NAMES: Record<string, Quadruplet> = {
  NORMAL: ['Normal', 'Normal', '보통', 'ノーマル'],
  HARD: ['Sulit', 'Hard', '어려움', 'ハード'],
  NIGHTMARE: ['Neraka', 'Nightmare', '지옥', 'ナイトメア'],
};

/** Satu nama resmi per tingkat kesulitan di seluruh game (ID: Normal/Sulit/Neraka). */
export function localizeDifficulty(id: string | null | undefined, lang = getLang()): string {
  const key = (id ?? 'NORMAL').toUpperCase();
  const q = DIFFICULTY_NAMES[key];
  if (!q) return id ?? '';
  const idx = lang === 'id' ? 0 : lang === 'en' ? 1 : lang === 'ko' ? 2 : 3;
  return q[idx];
}
