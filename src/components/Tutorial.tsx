import React, { useState } from 'react';
import { useLanguage } from '../i18n';

const KEY = 'npxi_tutorial_seen_v1';
export const hasSeenTutorial = (): boolean => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};
export const markTutorialSeen = () => {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* abaikan */
  }
};

const CSS = `
.tu{position:fixed;inset:0;z-index:130;background:rgba(8,2,16,.86);display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(6px)}
.tu-card{width:100%;max-width:380px;border:1px solid #e2b556;border-radius:24px;padding:26px 22px 20px;text-align:center;color:#f6e7bd;background:linear-gradient(180deg,#3a1766,#170a2c);box-shadow:0 14px 50px #000a;animation:tu-in .35s both}
@keyframes tu-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.tu-ic{font-size:44px;line-height:1}
.tu h2{margin:10px 0 6px;font-size:22px;font-weight:900;background:linear-gradient(#fff4d1,#e0b85c);-webkit-background-clip:text;color:transparent}
.tu p{margin:0;font-size:14.5px;line-height:1.6;color:#efe3ff}
.tu-dots{display:flex;gap:6px;justify-content:center;margin:16px 0 14px}
.tu-dots i{width:7px;height:7px;border-radius:50%;background:#ffffff33}
.tu-dots i.on{background:#ffd54a;width:18px;border-radius:4px}
.tu-row{display:flex;gap:8px}
.tu-row button{flex:1;border-radius:14px;padding:12px;font-weight:900;font-size:14px;border:1px solid #e2b55699;background:transparent;color:#f6e7bd}
.tu-row button.go{background:linear-gradient(115deg,#f9e7a6,#e2b556);color:#2b0f45;border-color:#fff0b8}
`;

/** Tutorial 5 langkah untuk pemain baru. */
export const Tutorial: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { tr } = useLanguage();
  const [i, setI] = useState(0);
  const slides = [
    {
      ic: '🎤',
      t: tr('Tujuanmu', 'Your Goal', '목표'),
      d: tr(
        '96 trainee berebut 11 kursi debut. Pilih satu bias, dukung dia lewat 7 episode, dan antar dia ke panggung debut. Sebagian bias bisa gagal.',
        '96 trainees fight for 11 debut seats. Pick one bias, back them through 7 episodes and get them to debut night. Some will fall short.',
        '96명의 연습생이 11개의 데뷔 자리를 두고 경쟁합니다. 최애를 골라 7화까지 응원하세요. 탈락할 수도 있습니다.'
      ),
    },
    {
      ic: '🎮',
      t: tr('Minigame = Vote', 'Minigames = Votes', '미니게임 = 투표'),
      d: tr(
        'Tiap episode ada minigame ritme. Skor dan akurasimu langsung jadi poin untuk biasmu. Makin bagus, makin tinggi peringkatnya.',
        'Every episode has a rhythm minigame. Your score and accuracy turn straight into points for your bias.',
        '매 화마다 리듬 게임이 있습니다. 점수와 정확도가 곧 최애의 점수가 됩니다.'
      ),
    },
    {
      ic: '🎟️',
      t: tr('Tiket Vote', 'Vote Tickets', '투표권'),
      d: tr(
        'Sebelum penilaian kamu dapat tiket vote. Bagikan ke biasmu atau ke peserta lain. Tiket tidak bisa ditarik lagi, jadi pilih bijak.',
        'Before each evaluation you get vote tickets. Spend them on your bias or other trainees. Tickets cannot be taken back.',
        '평가 전에 투표권을 받습니다. 최애나 다른 연습생에게 쓰세요. 한 번 쓰면 되돌릴 수 없습니다.'
      ),
    },
    {
      ic: '🎲',
      t: tr('Taruhan & Drama', 'Gambles & Drama', '도박과 드라마'),
      d: tr(
        'Pilihan bertanda 🎲 TARUHAN bisa menambah atau mengurangi poin. Kejadian drama (rumor, cedera, rival) juga bisa muncul. Aman = stabil, berani = untung besar atau rugi besar.',
        'Choices marked 🎲 GAMBLE can add or remove points. Drama events (rumors, injuries, rivals) can appear too. Safe is steady, bold is high risk, high reward.',
        '🎲 도박 표시 선택지는 점수를 늘리거나 줄일 수 있습니다. 루머·부상·라이벌 같은 사건도 발생합니다.'
      ),
    },
    {
      ic: '🏅',
      t: tr('Kelas A – F & Kesulitan', 'Classes A – F & Difficulty', '등급 A – F & 난이도'),
      d: tr(
        'Kelas menentukan posisi panggung dan rekan setim. Bias kelas C–F tidak bisa memilih rekan kelas A/B. Di Sulit & Neraka, bias bisa tersingkir tanpa penyelamat.',
        'Class decides your stage tier and teammates. A Class C–F bias cannot pick Class A/B teammates. On Hard & Nightmare, your bias can be eliminated with no rescue.',
        '등급이 무대 위치와 팀원을 결정합니다. C–F 등급 최애는 A/B 팀원을 고를 수 없습니다. 어려움·악몽에서는 구제 없이 탈락할 수 있습니다.'
      ),
    },
    {
      ic: '🏋️',
      t: tr('Latihan & Skill', 'Training & Skills', '훈련과 스킬', '練習とスキル'),
      d: tr(
        'Selesai minigame, kamu dapat Poin Latihan (TP). Tukar TP di Ruang Latihan untuk skill yang menambah poin biasmu, terutama di episode yang cocok dengan skillnya.',
        'After each minigame you earn Training Points (TP). Spend them in the Training Room on skills that boost your bias, most of all in the episode that matches the skill.',
        '미니게임 후 훈련 포인트(TP)를 얻습니다. 훈련실에서 TP로 스킬을 사서 최애의 점수를 올리세요. 해당 에피소드에서 효과가 가장 큽니다.',
        'ミニゲームの後に練習ポイント(TP)を獲得。練習ルームでスキルに交換して、推しのポイントを伸ばしましょう。'
      ),
    },
    {
      ic: '📺',
      t: tr('Episode Spesial & Posisi Sementara', 'Bonus Episodes & Interim Rank', '스페셜 에피소드와 중간 순위', 'スペシャル回と暫定順位'),
      d: tr(
        'Setelah Theme Song ada Variety Mission dan Fan Meeting, lalu Posisi Sementara yang menampilkan semua trainee. Urutannya berdasarkan poin; garis potong ada di peringkat 66.',
        'After the Theme Song come the Variety Mission and Fan Meeting, then the Interim Standings showing every trainee. Ranking follows points; the cut line sits at rank 66.',
        '테마송 이후 버라이어티 미션과 팬미팅이 이어지고, 모든 연습생이 나오는 중간 순위가 공개됩니다. 점수 순이며 66위에 컷라인이 있습니다.',
        'テーマソングの後にバラエティミッションとファンミーティング、続いて全練習生の暫定順位が発表されます。順位はポイント順で、66位がカットラインです。'
      ),
    },
    {
      ic: '⚙️',
      t: tr('Atur & Amankan Progres', 'Tune & Back Up', '설정과 백업', '設定とバックアップ'),
      d: tr(
        'Di halaman utama, tombol ⚙️ untuk kalibrasi delay audio (berguna untuk earphone Bluetooth), kecepatan note, dan backup save ke file atau kode.',
        'On the title screen, the ⚙️ button lets you calibrate audio delay (handy for Bluetooth earphones), set note speed, and back up your save as a file or code.',
        '메인 화면의 ⚙️ 버튼에서 오디오 지연 보정(블루투스 이어폰에 유용), 노트 속도, 세이브 백업을 할 수 있습니다.',
        'タイトル画面の⚙️で、音声遅延の調整(Bluetoothイヤホンに便利)、ノーツ速度、セーブのバックアップができます。'
      ),
    },
  ];
  const s = slides[i];
  const last = i === slides.length - 1;
  const close = () => {
    markTutorialSeen();
    onClose();
  };
  return (
    <div className="tu" role="dialog" aria-modal="true">
      <style>{CSS}</style>
      <div className="tu-card" key={i}>
        <div className="tu-ic">{s.ic}</div>
        <h2>{s.t}</h2>
        <p>{s.d}</p>
        <div className="tu-dots">
          {slides.map((_, k) => (
            <i key={k} className={k === i ? 'on' : ''} />
          ))}
        </div>
        <div className="tu-row">
          <button type="button" onClick={close}>
            {tr('Lewati', 'Skip', '건너뛰기')}
          </button>
          <button type="button" className="go" onClick={() => (last ? close() : setI(i + 1))}>
            {last ? tr('Mulai!', "Let's go!", '시작!') : tr('Lanjut', 'Next', '다음')}
          </button>
        </div>
      </div>
    </div>
  );
};
