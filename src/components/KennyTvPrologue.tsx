import React, { useEffect, useState } from 'react';
import { ChevronRight, ChevronLeft, Tv, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Host, useTypewriter } from './Host';
import { useLanguage } from '../i18n';
import { soundEngine } from '../utils/audio';
import { playMusic, stopMusic } from '../utils/bgm';

interface KennyTvPrologueProps {
  onDone: () => void;
}

const CSS = `
.kp-wrap{position:fixed;inset:0;z-index:85;display:flex;flex-direction:column;justify-content:space-between;
 background:radial-gradient(ellipse at 50% 20%,#2f0c4a 0%,#130520 65%,#08020e 100%);color:#fff;overflow-y:auto;font-family:var(--font-sans)}
.kp-stage{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px 14px;max-width:760px;margin:0 auto;width:100%}
.kp-topbar{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 16px;background:rgba(18,5,28,0.7);border-bottom:1px solid rgba(255,213,74,0.2);backdrop-filter:blur(8px)}
.kp-live-badge{display:inline-flex;align-items:center;gap:6px;background:#e11d48;color:#fff;font-size:10px;font-weight:900;letter-spacing:.12em;padding:4px 10px;border-radius:999px;box-shadow:0 0 12px rgba(225,29,72,0.6)}
.kp-live-dot{width:6px;height:6px;border-radius:50%;background:#fff;animation:kp-blink 1s ease-in-out infinite alternate}
@keyframes kp-blink{from{opacity:.3}to{opacity:1}}
.kp-channel{font-size:11px;font-weight:800;letter-spacing:.08em;color:#ffd54a;text-shadow:0 1px 4px #000}
.kp-skip{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#e2d4f5;font-size:11px;font-weight:700;padding:5px 12px;border-radius:8px;cursor:pointer;transition:all .2s}
.kp-skip:hover{background:rgba(255,255,255,0.18);border-color:#ffd54a;color:#fff}
.kp-lights{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 25% 15%,rgba(244,114,182,0.18) 0%,transparent 45%),radial-gradient(circle at 75% 20%,rgba(255,213,74,0.15) 0%,transparent 45%)}
.kp-card{position:relative;z-index:2;width:100%;background:linear-gradient(180deg,rgba(40,12,65,0.92) 0%,rgba(20,5,34,0.95) 100%);
 border:1.5px solid rgba(255,213,74,0.4);box-shadow:0 16px 40px rgba(0,0,0,0.7),inset 0 1px 0 rgba(255,255,255,0.25);border-radius:20px;padding:16px 18px;display:flex;flex-direction:column;gap:12px}
.kp-speaker{display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:10px}
.kp-speaker-tag{font-size:11px;font-weight:900;letter-spacing:.1em;color:#ffd54a;text-transform:uppercase}
.kp-topic-tag{background:rgba(255,213,74,0.12);border:1px solid rgba(255,213,74,0.3);color:#fce7f3;font-size:10px;font-weight:800;padding:3px 9px;border-radius:999px}
.kp-text{font-size:15px;line-height:1.65;color:#fdf8ff;font-weight:500;min-height:76px;margin:0}
.kp-dots{display:flex;justify-content:center;gap:6px;margin-top:4px}
.kp-dot{width:8px;height:8px;border-radius:999px;background:rgba(255,255,255,0.25);transition:all .3s}
.kp-dot.active{width:22px;background:#ffd54a;box-shadow:0 0 10px #ffd54a}
.kp-foot{width:100%;max-width:760px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 20px}
.kp-btn-back{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#e2d4f5;font-size:13px;font-weight:800;padding:11px 18px;border-radius:12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.kp-btn-next{background:linear-gradient(115deg,#f9e7a6,#e2b556 45%,#d29a38);color:#2b0f45;border:1px solid #fff0b8;font-size:14px;font-weight:900;letter-spacing:.04em;padding:12px 24px;border-radius:12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 4px 18px rgba(226,181,86,0.5);transition:all .2s}
.kp-btn-next:hover{transform:translateY(-1px);box-shadow:0 6px 24px rgba(226,181,86,0.7)}
`;

export const KennyTvPrologue: React.FC<KennyTvPrologueProps> = ({ onDone }) => {
  const { tr } = useLanguage();
  const [step, setStep] = useState(0);

  useEffect(() => {
    playMusic('glory');
    soundEngine.playCrowdCheer(0.35);
    return stopMusic;
  }, []);

  const beats = [
    {
      topic: tr('SIARAN RESMI KENNY TV', 'KENNY TV EXCLUSIVE BROADCAST', 'KENNY TV 독점 공식 생방송', 'KENNY TV 独占公式生放送'),
      text: tr(
        'Selamat datang di studio utama KENNY TV! Malam ini menandai dimulainya musim terbaru program survival fenomena global yang disiarkan ke seluruh dunia: NATIONAL PRODUCER XI!',
        'Welcome to the main studio of KENNY TV! Tonight marks the worldwide premiere of the global survival phenomenon: NATIONAL PRODUCER XI!',
        'KENNY TV 메인 스튜디오에 오신 것을 환영합니다! 오늘 밤, 전 세계로 동시 생중계되는 글로벌 서바이벌 신드롬, NATIONAL PRODUCER XI의 화려한 막이 오릅니다!',
        'KENNY TV メインスタジオへようこそ！今夜、世界中に生中継されるグローバルサバイバル番組『NATIONAL PRODUCER XI』の輝かしい幕が上がります！'
      ),
    },
    {
      topic: tr('96 KONTESAN · 3 REGION', '96 TRAINEES · 3 REGIONS', '96명의 연습생 · 3개 그룹', '96名の練習生 · 3つのグループ'),
      text: tr(
        'Sebanyak 96 trainee terbaik dari berbagai agensi telah berkumpul di panggung Kenny TV Arena. Mereka terbagi dalam 3 kubu: K-Group (Korea), J-Group (Jepang), dan G-Group (Global)!',
        '96 elite trainees have gathered right here at the Kenny TV Arena, divided into three powerful factions: K-Group, J-Group, and G-Group!',
        '전 세계 각지에서 선발된 최정예 96명의 연습생들이 KENNY TV 아레나에 모였습니다. K-그룹(한국), J-그룹(일본), 그리고 G-그룹(글로벌)의 자존심을 건 경쟁이 펼쳐집니다!',
        '世界各国から選ばれた精鋭練習生96名が、このKENNY TVアリーナに集結しました。K-Group、J-Group、そしてG-Groupがそれぞれのプライドをかけて戦います！'
      ),
    },
    {
      topic: tr('PIRAMIDA DEBUT · 11 KURSI', 'DEBUT PYRAMID · 11 SEATS', '데뷔 피라미드 · 단 11석', 'デビューピラミッド · わずか11席'),
      text: tr(
        'Dari 96 mimpi besar, hanya ada 11 kursi di puncak piramida debut. Setiap babak akan menguji kemampuan vokal, dance, dan mentalitas panggung mereka melalui sistem evaluasi kelas dan eliminasi ketat.',
        'Out of 96 big dreams, only 11 seats await at the peak of the debut pyramid. Every round tests their vocals, dance, and stage charisma through grade evaluations and heart-stopping eliminations.',
        '96명의 큰 꿈 중 데뷔 피라미드 정상에 오를 수 있는 자리는 단 11석뿐입니다. 등급 재평가와 혹독한 배틀, 그리고 피할 수 없는 탈락의 문턱을 통과해야 합니다.',
        '96名の大きな夢のうち、デビューピラミッドの頂点に座れるのはわずか11席。クラス再評価、熾烈なバトル、そして過酷な脱落の試練が待ち受けています。'
      ),
    },
    {
      topic: tr('TUGAS NATIONAL PRODUCER', 'THE PRODUCER MISSION', '국민 프로듀서의 사명', '国民プロデューサーの使命'),
      text: tr(
        'Dan yang paling utama... nasib mereka berada di tanganmu! Sebagai National Producer, tugas pertamamu di Kenny TV adalah memilih SATU trainee (1-Pick Bias) yang akan kau dampingi menuju panggung debut impian!',
        'And most crucially... their destiny lies in your hands! As the National Producer, your first mission on Kenny TV is to choose your 1-Pick Bias to champion to the final debut stage!',
        '그리고 무엇보다 가장 중요한 것은... 그녀들의 운명이 바로 당신의 손에 달려 있다는 점입니다! 국민 프로듀서로서, KENNY TV에서 당신의 원픽(1-Pick) 최애를 선택하고 데뷔로 이끌어주세요!',
        'そして何よりも重要なのは…彼女たちの運命はあなたの手に託されているということです！国民プロデューサーとして、KENNY TVであなたのワンピック（推し）を選び、デビューへと導いてください！'
      ),
    },
  ];

  const currentBeat = beats[step] ?? beats[0];
  const [typedText, talking] = useTypewriter(currentBeat.text);
  const isLast = step === beats.length - 1;

  const handleNext = () => {
    soundEngine.playTone(620, 0.08);
    if (isLast) {
      soundEngine.playCrowdCheer(0.5);
      onDone();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      soundEngine.playTone(480, 0.08);
      setStep((s) => s - 1);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      } else if (e.key === 'Escape') {
        onDone();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, isLast]);

  return (
    <div className="kp-wrap" role="dialog" aria-modal="true" aria-label={tr('Kisah Pembuka Kenny TV', 'Kenny TV Opening Story', 'KENNY TV 오프닝 스토리', 'KENNY TV オープニングストーリー')}>
      <style>{CSS}</style>

      {/* Kenny TV Broadcast Header */}
      <div className="kp-topbar">
        <div className="flex items-center gap-3">
          <div className="kp-live-badge">
            <span className="kp-live-dot" />
            LIVE ON AIR
          </div>
          <span className="kp-channel hidden sm:inline">KENNY TV NETWORK · ARENA SPECIAL</span>
        </div>

        <button type="button" className="kp-skip" onClick={onDone}>
          {tr('Lewati Prolog', 'Skip Prologue', '프롤로그 건너뛰기', 'プロローグをスキップ')} ✕
        </button>
      </div>

      {/* Main Studio Arena Stage */}
      <div className="kp-stage">
        <div className="kp-lights" />

        <div className="mb-4 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-purple-950/80 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-amber-300 shadow-md">
            <Tv className="h-3.5 w-3.5 text-amber-400" />
            KENNY TV EXCLUSIVE SURVIVAL PROGRAM
          </div>
          <h1 className="mt-2 font-display text-2xl font-black tracking-wider text-white sm:text-3xl md:text-4xl">
            NATIONAL PRODUCER XI
          </h1>
        </div>

        {/* MC Kenny Animated Avatar */}
        <div className="relative mb-2 flex flex-col items-center">
          <div className="absolute -inset-4 rounded-full bg-pink-500/15 blur-xl pointer-events-none" />
          <Host speaker="MC Kenny" talking={talking} size={110} />
        </div>

        {/* Story Dialogue Card */}
        <div className="kp-card">
          <div className="kp-speaker">
            <span className="kp-speaker-tag">🎙️ MC KENNY · KENNY TV ARENA</span>
            <span className="kp-topic-tag">{currentBeat.topic}</span>
          </div>

          <p className="kp-text">{typedText}</p>

          <div className="kp-dots">
            {beats.map((_, i) => (
              <span key={i} className={`kp-dot ${i === step ? 'active' : ''}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="kp-foot">
        <button
          type="button"
          className="kp-btn-back"
          style={{ visibility: step > 0 ? 'visible' : 'hidden' }}
          onClick={handleBack}
        >
          <ChevronLeft className="h-4 w-4" />
          {tr('Sebelumnya', 'Previous', '이전', '戻る')}
        </button>

        <button type="button" className="kp-btn-next" onClick={handleNext}>
          {isLast
            ? tr('Mulai Pilih Bias (1-Pick) ▶', 'Choose 1-Pick Bias ▶', '원픽 최애 선택하기 ▶', '推しを選択する (1-Pick) ▶')
            : tr('Lanjut', 'Next', '다음', '次へ')}
          {!isLast && <ChevronRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};
