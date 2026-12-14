import React, { useEffect, useMemo, useState } from 'react';
import { Trainee } from '../types/game';
import { useLanguage } from '../i18n';
import { SceneBackdrop, SceneKind } from './SceneStage';

export interface InterludeResult {
  /** perubahan poin bias */
  delta: number;
  /** kenangan yang dicatat di malam debut */
  memory: string;
}

const CSS = `
.il{position:fixed;inset:0;z-index:90;isolation:isolate;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;overflow:auto;animation:il-in .6s both}
@keyframes il-in{from{opacity:0}to{opacity:1}}
@keyframes il-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.il small{letter-spacing:6px;font-size:12px;color:#ffd54a}
.il h2{font-size:28px;font-weight:900;margin:0;background:linear-gradient(#fff4d1,#e0b85c);-webkit-background-clip:text;color:transparent}
.il img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:2px solid #ffd54a;box-shadow:0 0 28px rgba(255,213,74,.35)}
.il p{font-size:15px;line-height:1.6;max-width:340px;margin:0;animation:il-up .7s both}
.il .ch{display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px;animation:il-up .7s .2s both}
.il button{border-radius:14px;padding:13px 16px;font-weight:800;font-size:14px;border:1px solid #e0b85c;background:linear-gradient(#5b2a8c,#3a1a5e);color:#fff}
.il button small{display:block;letter-spacing:0;font-size:11px;font-weight:500;color:#ffe9a8;margin-top:3px}
.il .go{background:#fff;color:#471c62;border:0}
.il .dots{font-size:11px;opacity:.6;letter-spacing:3px}
`;

interface Choice {
  label: string;
  hint: string;
  memory: string;
  /** hasil pasti */
  delta?: number;
  result?: string;
  /** taruhan: peluang menang, poin menang/kalah, dan teks hasilnya */
  gamble?: { pWin: number; win: number; lose: number; winText: string; loseText: string };
}

interface Scene {
  title: string;
  text: string;
  scene: SceneKind;
  choices?: Choice[];
}

interface RunnerProps {
  bias: Trainee;
  eyebrow: string;
  heading: string;
  tagline: string;
  doneLabel: string;
  scenes: Scene[];
  onDone: (r: InterludeResult) => void;
}

const InterludeRunner: React.FC<RunnerProps> = ({ bias, eyebrow, heading, tagline, doneLabel, scenes, onDone }) => {
  const { tr, numLocale } = useLanguage();
  const [i, setI] = useState(0);
  const [total, setTotal] = useState(0);
  const [mem, setMem] = useState<string[]>([]);
  const [shown, setShown] = useState<string | null>(null);
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 2200);
    return () => clearTimeout(t);
  }, []);

  const scene = scenes[i];
  const last = i === scenes.length - 1;

  const pick = (c: Choice) => {
    let d = c.delta ?? 0;
    let result = c.result ?? '';
    if (c.gamble) {
      const win = Math.random() < c.gamble.pWin;
      d = win ? c.gamble.win : c.gamble.lose;
      result = win ? c.gamble.winText : c.gamble.loseText;
    }
    setTotal((x) => x + d);
    setMem((m) => [...m, c.memory]);
    setShown(`${result}  (${d > 0 ? '+' : ''}${d.toLocaleString(numLocale)})`);
  };

  const next = () => {
    if (last) {
      onDone({ delta: total, memory: mem.join(' ') });
      return;
    }
    setShown(null);
    setI(i + 1);
  };

  if (intro) {
    return (
      <div className="il">
        <style>{CSS}</style>
        <small>{eyebrow}</small>
        <h2>{heading}</h2>
        <p>{tagline}</p>
      </div>
    );
  }

  return (
    <div className="il" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      <div style={{ position: 'fixed', inset: 0, zIndex: -1 }}>
        <SceneBackdrop kind={scene.scene} />
      </div>
      <small>{heading.toUpperCase()}</small>
      <img src={`/portraits/${bias.id}.jpg`} alt="" />
      <h2>{scene.title}</h2>
      <p>{scene.text}</p>
      {shown && <p style={{ color: '#ffe9a8' }}>{shown}</p>}
      {scene.choices && !shown && (
        <div className="ch">
          {scene.choices.map((c) => (
            <button key={c.label} type="button" onClick={() => pick(c)}>
              {c.label}
              <small>{c.hint}</small>
            </button>
          ))}
        </div>
      )}
      {(!scene.choices || shown) && (
        <button type="button" className="go" onClick={next}>
          {last ? doneLabel : tr('Lanjut', 'Next', '계속', '次へ')}
        </button>
      )}
      <div className="dots">{scenes.map((_, k) => (k === i ? '●' : '○')).join(' ')}</div>
    </div>
  );
};

/** Episode 2.3 — Misi Variety Kenny TV. */
export const VarietyMission: React.FC<{ bias: Trainee; rival: Trainee | null; onDone: (r: InterludeResult) => void }> = ({ bias, rival, onDone }) => {
  const { tr } = useLanguage();
  const n = bias.name;
  const r = rival?.name ?? tr('rival terkuatmu', 'your toughest rival', '가장 강한 라이벌', '最強のライバル');
  const scenes: Scene[] = useMemo(
    () => [
      {
        scene: 'stage',
        title: tr('Studio Variety Kenny TV', 'Kenny TV Variety Studio', '케니 TV 예능 스튜디오', 'Kenny TV バラエティスタジオ'),
        text: tr(
          `Setelah Theme Song, para trainee dibawa ke studio variety. Tidak ada eliminasi hari ini, tapi kamera menyala dan netizen memperhatikan tiap ekspresi ${n}.`,
          `After the theme song, trainees are taken to the variety studio. No eliminations today, but the cameras are rolling and netizens watch ${n}'s every expression.`,
          `테마송 이후 연습생들은 예능 스튜디오로 이동합니다. 오늘은 탈락이 없지만, 카메라가 돌고 네티즌은 ${n}의 표정 하나하나를 지켜봅니다.`,
          `テーマソングの後、練習生たちはバラエティスタジオへ。今日は脱落なし。でもカメラは回り、ネットは${n}の表情を見逃しません。`
        ),
      },
      {
        scene: 'stage',
        title: tr('Game 1 · Tebak Gerakan', 'Game 1 · Guess the Move', '게임 1 · 동작 맞히기', 'ゲーム1・ポーズ当て'),
        text: tr(
          `MC meminta ${n} menebak koreo tanpa suara lagu. Seluruh studio menahan napas.`,
          `The MC asks ${n} to guess the choreography with the music muted. The whole studio holds its breath.`,
          `MC가 음악 없이 안무를 맞혀 보라고 합니다. 스튜디오 전체가 숨을 죽입니다.`,
          `MCが音楽なしで振り付けを当てるよう${n}に指示。スタジオ全体が息をのみます。`
        ),
        choices: [
          {
            label: tr('Jawab hati-hati', 'Answer carefully', '신중하게 답한다', '慎重に答える'),
            hint: tr('🛡️ +2.000 poin · aman', '🛡️ +2,000 pts · safe', '🛡️ +2,000점 · 안전', '🛡️ +2,000pt・安全'),
            delta: 2000,
            memory: tr(`Di misi variety, ${n} menjawab tenang dan dapat tepuk tangan hangat.`, `On the variety mission, ${n} answered calmly and earned warm applause.`, `예능 미션에서 ${n}는 침착하게 답해 따뜻한 박수를 받았습니다.`, `バラエティミッションで${n}は落ち着いて答え、温かい拍手をもらいました。`),
            result: tr('Jawaban benar. Penonton tersenyum, tidak heboh tapi hangat.', 'Correct. The audience smiles: not wild, but warm.', '정답입니다. 관객이 따뜻하게 미소 짓습니다.', '正解。観客は温かく微笑みます。'),
          },
          {
            label: tr('Tebak dengan gaya heboh', 'Guess with big energy', '과감하게 오버해서 답한다', '大げさなリアクションで答える'),
            hint: tr('🎲 TARUHAN · 50% +8.000 viral / 50% −4.000 malu', '🎲 GAMBLE · 50% +8,000 viral / 50% −4,000 embarrassed', '🎲 도박 · 50% +8,000 바이럴 / 50% −4,000 굴욕', '🎲 ギャンブル・50% +8,000バズる／50% −4,000赤っ恥'),
            memory: tr(`${n} nekat tampil heboh di variety dan klipnya jadi pembicaraan.`, `${n} went all out on the variety show and the clip got everyone talking.`, `${n}는 예능에서 과감하게 나섰고 그 영상이 화제가 되었습니다.`, `${n}はバラエティで思い切り弾け、その映像が話題になりました。`),
            gamble: {
              pWin: 0.5,
              win: 8000,
              lose: -4000,
              winText: tr(`Tebakan ${n} jitu dan gayanya lucu. Klipnya langsung viral.`, `${n}'s guess lands and the style is hilarious. The clip goes viral.`, `${n}의 추측이 적중하고 리액션도 웃깁니다. 영상이 바로 화제가 됩니다.`, `${n}の予想が的中、リアクションも最高。映像は一気にバズります。`),
              loseText: tr(`Tebakan salah, lalu ${n} tersandung. Klip memalukan itu jadi meme.`, `Wrong guess, then ${n} trips. The embarrassing clip becomes a meme.`, `오답에 넘어지기까지. 굴욕 영상이 밈이 되었습니다.`, `不正解のうえ転んでしまい、恥ずかしい映像がミームに。`),
            },
          },
        ],
      },
      {
        scene: 'rival',
        title: tr('Game 2 · Duel Tarian Kilat', 'Game 2 · Lightning Dance Duel', '게임 2 · 번개 댄스 대결', 'ゲーム2・ダンス対決'),
        text: tr(
          `Giliran berikutnya: duel tarian 30 detik melawan ${r}. Pemenang mendapat sorotan kamera utama.`,
          `Next up: a 30-second dance duel against ${r}. The winner gets the main camera spotlight.`,
          `다음은 ${r}와의 30초 댄스 대결. 승자는 메인 카메라의 스포트라이트를 받습니다.`,
          `次は${r}との30秒ダンス対決。勝者はメインカメラの注目を浴びます。`
        ),
        choices: [
          {
            label: tr(`Tantang ${r} langsung`, `Challenge ${r} head-on`, `${r}에게 정면 승부`, `${r}に真っ向勝負`),
            hint: tr('🎲 TARUHAN · 45% +9.000 / 55% −5.000', '🎲 GAMBLE · 45% +9,000 / 55% −5,000', '🎲 도박 · 45% +9,000 / 55% −5,000', '🎲 ギャンブル・45% +9,000／55% −5,000'),
            memory: tr(`${n} berani menantang ${r} di duel tarian variety.`, `${n} dared to challenge ${r} in the variety dance duel.`, `${n}는 예능 댄스 대결에서 ${r}에게 당당히 도전했습니다.`, `${n}はバラエティのダンス対決で${r}に堂々と挑みました。`),
            gamble: {
              pWin: 0.45,
              win: 9000,
              lose: -5000,
              winText: tr(`${n} menang tipis! ${r} tersenyum kecut sambil memberi tepuk tangan.`, `${n} wins by a hair! ${r} gives a wry smile and applauds.`, `${n}가 간발의 차로 승리! ${r}는 씁쓸히 웃으며 박수를 칩니다.`, `${n}が僅差で勝利！${r}は苦笑いで拍手。`),
              loseText: tr(`${r} menang telak. Kamera menyorot wajah kecewa ${n}.`, `${r} wins decisively. The camera catches ${n}'s disappointed face.`, `${r}의 완승. 카메라가 실망한 ${n}의 얼굴을 비춥니다.`, `${r}の圧勝。カメラは悔しそうな${n}の顔を捉えます。`),
            },
          },
          {
            label: tr('Jadi pasangan dan saling melengkapi', 'Pair up and complement each other', '짝을 이뤄 서로 보완한다', 'ペアになって補い合う'),
            hint: tr('🛡️ +3.000 poin · kompak & aman', '🛡️ +3,000 pts · in sync and safe', '🛡️ +3,000점 · 호흡 안정', '🛡️ +3,000pt・息ぴったりで安全'),
            delta: 3000,
            memory: tr(`${n} memilih berduet dengan ${r}, dan penonton melihat sisi hangatnya.`, `${n} chose to duet with ${r}, and viewers saw a warmer side.`, `${n}는 ${r}와 듀엣을 택했고 시청자들은 따뜻한 면을 보았습니다.`, `${n}は${r}とのデュエットを選び、視聴者は温かな一面を見ました。`),
            result: tr(`Duet kompak. Netizen: "Mereka ternyata cocok!"`, `A tight duet. Netizens: "They actually work well together!"`, `호흡이 척척. 네티즌: "의외로 잘 맞는데?"`, `息ぴったりのデュエット。ネット「意外と相性いい！」`),
          },
        ],
      },
      {
        scene: 'stage',
        title: tr('Potongan Tayangan', 'Highlight Reel', '하이라이트 편집', 'ハイライト映像'),
        text: tr(
          `Tayangan variety diedit malam itu juga. Beberapa detik ${n} akan ditonton jutaan orang minggu ini.`,
          `The variety footage is edited that very night. A few seconds of ${n} will be watched by millions this week.`,
          `예능 영상은 그날 밤 바로 편집됩니다. ${n}의 몇 초가 이번 주 수백만 명에게 방영됩니다.`,
          `バラエティ映像はその夜に編集。${n}の数秒が今週、何百万人もの目に触れます。`
        ),
      },
    ],
    [n, r, tr]
  );
  return (
    <InterludeRunner
      bias={bias}
      scenes={scenes}
      eyebrow={tr('EPISODE 2.3', 'EPISODE 2.3', '에피소드 2.3', 'EPISODE 2.3')}
      heading={tr('Misi Variety', 'Variety Mission', '예능 미션', 'バラエティミッション')}
      tagline={tr('Tanpa eliminasi, tapi kamera tidak pernah berhenti.', 'No eliminations, but the cameras never stop.', '탈락은 없지만 카메라는 멈추지 않습니다.', '脱落はなし。でもカメラは止まりません。')}
      doneLabel={tr('Lanjut ke Fan Meeting', 'On to the Fan Meeting', '팬미팅으로', 'ファンミーティングへ')}
      onDone={onDone}
    />
  );
};

/** Episode 2.6 — Fan Meeting pertama. */
export const FanMeeting: React.FC<{ bias: Trainee; onDone: (r: InterludeResult) => void }> = ({ bias, onDone }) => {
  const { tr } = useLanguage();
  const n = bias.name;
  const scenes: Scene[] = useMemo(
    () => [
      {
        scene: 'stage',
        title: tr('Lightstick Pertama', 'The First Lightsticks', '첫 응원봉', '初めてのペンライト'),
        text: tr(
          `Untuk pertama kalinya, 500 penggemar datang khusus untuk para trainee. Di barisan depan ada spanduk bertuliskan "${n}, kami percaya!"`,
          `For the first time, 500 fans have come just for the trainees. In the front row a banner reads "${n}, we believe in you!"`,
          `처음으로 500명의 팬이 연습생들을 만나러 왔습니다. 맨 앞줄에는 "${n}, 우리는 믿어요!"라는 플래카드가 걸려 있습니다.`,
          `初めて500人のファンが練習生に会いに来ました。最前列の横断幕には「${n}、信じてる！」`
        ),
      },
      {
        scene: 'friend',
        title: tr('Pertanyaan dari Fans', 'A Question from a Fan', '팬의 질문', 'ファンからの質問'),
        text: tr(
          `Seorang fans berdiri dan bertanya: "Apa yang membuatmu bertahan sampai sekarang?"`,
          `A fan stands up and asks: "What has kept you going this far?"`,
          `한 팬이 일어나 묻습니다. "지금까지 버틸 수 있었던 이유가 뭐예요?"`,
          `一人のファンが立ち上がって質問。「ここまで頑張れた理由は何ですか？」`
        ),
        choices: [
          {
            label: tr('Jawab jujur dari hati', 'Answer honestly from the heart', '진심으로 솔직하게 답한다', '本心で正直に答える'),
            hint: tr('💜 +3.000 poin · menyentuh', '💜 +3,000 pts · touching', '💜 +3,000점 · 감동', '💜 +3,000pt・心に響く'),
            delta: 3000,
            memory: tr(`Di fan meeting, ${n} menjawab jujur sampai beberapa fans menangis.`, `At the fan meeting, ${n} answered so honestly that a few fans cried.`, `팬미팅에서 ${n}의 솔직한 대답에 몇몇 팬이 눈물을 흘렸습니다.`, `ファンミーティングで${n}の正直な答えに、涙するファンもいました。`),
            result: tr('Ruangan hening sejenak, lalu tepuk tangan panjang. Seorang fans menyeka air mata.', 'The room goes quiet, then long applause. A fan wipes away tears.', '잠시 정적이 흐른 뒤 긴 박수가 이어집니다. 한 팬이 눈물을 닦습니다.', '会場は一瞬静まり、長い拍手。ファンが涙を拭います。'),
          },
          {
            label: tr('Jawab dengan lelucon manis', 'Answer with a sweet joke', '귀여운 농담으로 답한다', '可愛い冗談で返す'),
            hint: tr('🎲 TARUHAN · 55% +7.000 / 45% −3.000', '🎲 GAMBLE · 55% +7,000 / 45% −3,000', '🎲 도박 · 55% +7,000 / 45% −3,000', '🎲 ギャンブル・55% +7,000／45% −3,000'),
            memory: tr(`${n} mencairkan suasana fan meeting dengan candaan.`, `${n} lightened the fan meeting with a joke.`, `${n}는 농담으로 팬미팅 분위기를 풀었습니다.`, `${n}は冗談でファンミーティングの空気を和ませました。`),
            gamble: {
              pWin: 0.55,
              win: 7000,
              lose: -3000,
              winText: tr('Satu ruangan tertawa. Fans meneriakkan namanya berulang-ulang.', 'The whole room laughs. Fans chant the name again and again.', '장내가 웃음바다가 됩니다. 팬들이 이름을 연호합니다.', '会場中が大笑い。ファンが名前を連呼します。'),
              loseText: tr('Leluconnya terasa garing dan canggung. Beberapa fans saling pandang.', 'The joke falls flat and awkward. A few fans exchange glances.', '농담이 썰렁해 어색한 분위기가 흐릅니다. 몇몇 팬이 서로 눈을 마주칩니다.', '冗談はスベって気まずい空気。ファン同士が顔を見合わせます。'),
            },
          },
        ],
      },
      {
        scene: 'friend',
        title: tr('Surat dari Seorang Fans', 'A Letter from a Fan', '팬의 편지', 'ファンからの手紙'),
        text: tr(
          `Di sesi tanda tangan, seorang fans cilik menyerahkan surat dan gelang buatan tangan. Staf mengingatkan: dilarang menerima hadiah pribadi.`,
          `At the signing, a young fan hands over a letter and a handmade bracelet. Staff remind everyone: no personal gifts allowed.`,
          `사인회에서 어린 팬이 편지와 손수 만든 팔찌를 건넵니다. 스태프가 개인 선물은 받을 수 없다고 알려 줍니다.`,
          `サイン会で小さなファンが手紙と手作りのブレスレットを差し出します。スタッフ「個人的なプレゼントは禁止です」`
        ),
        choices: [
          {
            label: tr('Terima surat, tolak gelang dengan sopan', 'Accept the letter, kindly decline the bracelet', '편지는 받고 팔찌는 정중히 사양', '手紙は受け取り、ブレスレットは丁寧に断る'),
            hint: tr('🛡️ +2.500 poin · patuh aturan', '🛡️ +2,500 pts · follows the rules', '🛡️ +2,500점 · 규칙 준수', '🛡️ +2,500pt・ルール順守'),
            delta: 2500,
            memory: tr(`${n} menyimpan surat dari fans cilik itu di buku catatannya.`, `${n} kept the young fan's letter in a notebook.`, `${n}는 어린 팬의 편지를 수첩에 간직했습니다.`, `${n}はその小さなファンの手紙をノートにしまいました。`),
            result: tr('Fans cilik itu tersenyum lebar. Surat itu dilipat rapi di saku seragam.', 'The little fan beams. The letter is folded neatly into a uniform pocket.', '어린 팬이 환하게 웃습니다. 편지는 유니폼 주머니에 곱게 접혀 들어갑니다.', '小さなファンは満面の笑み。手紙は制服のポケットに丁寧にしまわれます。'),
          },
          {
            label: tr('Pakai gelangnya di depan kamera', 'Wear the bracelet on camera', '카메라 앞에서 팔찌를 찬다', 'カメラの前でブレスレットをつける'),
            hint: tr('🎲 TARUHAN · 50% +8.000 haru / 50% −5.000 kena tegur', '🎲 GAMBLE · 50% +8,000 heartwarming / 50% −5,000 reprimanded', '🎲 도박 · 50% +8,000 훈훈 / 50% −5,000 주의', '🎲 ギャンブル・50% +8,000感動／50% −5,000注意'),
            memory: tr(`${n} memakai gelang buatan fans itu di depan kamera.`, `${n} wore the fan's handmade bracelet on camera.`, `${n}는 카메라 앞에서 팬이 만든 팔찌를 찼습니다.`, `${n}はファン手作りのブレスレットをカメラの前でつけました。`),
            gamble: {
              pWin: 0.5,
              win: 8000,
              lose: -5000,
              winText: tr('Adegan itu viral sebagai momen paling hangat hari ini.', "The moment goes viral as today's warmest scene.", '이 장면은 오늘 가장 훈훈한 순간으로 화제가 됩니다.', 'このシーンは今日一番の心温まる瞬間としてバズります。'),
              loseText: tr('Produser menegur karena melanggar aturan. Sebagian netizen menyebutnya "tidak profesional".', 'Producers reprimand the rule break. Some netizens call it "unprofessional".', '제작진이 규칙 위반을 지적합니다. 일부 네티즌은 "프로답지 않다"고 말합니다.', 'ルール違反で制作陣から注意。「プロ意識がない」と言うネット民も。'),
            },
          },
        ],
      },
      {
        scene: 'stage',
        title: tr('Sorak Terakhir', 'The Final Cheer', '마지막 함성', '最後の歓声'),
        text: tr(
          `Fan meeting berakhir dengan seluruh ruangan menyebut nama ${n}. Besok, suara-suara itu akan menjadi vote yang menentukan.`,
          `The fan meeting ends with the whole room chanting ${n}'s name. Tomorrow, those voices become the votes that decide everything.`,
          `팬미팅은 장내 전체가 ${n}의 이름을 외치며 끝납니다. 내일 그 목소리는 모든 걸 결정하는 투표가 됩니다.`,
          `ファンミーティングは会場全員が${n}の名前を呼んで幕を閉じます。明日、その声が運命を決める票になります。`
        ),
      },
    ],
    [n, tr]
  );
  return (
    <InterludeRunner
      bias={bias}
      scenes={scenes}
      eyebrow={tr('EPISODE 2.6', 'EPISODE 2.6', '에피소드 2.6', 'EPISODE 2.6')}
      heading={tr('Fan Meeting', 'Fan Meeting', '팬미팅', 'ファンミーティング')}
      tagline={tr('Untuk pertama kalinya, ada yang datang hanya untukmu.', 'For the first time, someone came just for you.', '처음으로 오직 당신을 보러 온 사람들이 있습니다.', '初めて、あなたに会うためだけに来てくれた人たちがいます。')}
      doneLabel={tr('Lihat Posisi Sementara', 'See Interim Standings', '임시 순위 보기', '暫定順位を見る')}
      onDone={onDone}
    />
  );
};
