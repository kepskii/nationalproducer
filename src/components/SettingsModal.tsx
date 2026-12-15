import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { soundEngine } from '../utils/audio';
import {
  DEFAULT_SETTINGS,
  GameSettings,
  OFFSET_MAX,
  OFFSET_MIN,
  SPEED_MAX,
  SPEED_MIN,
  applyBackup,
  collectBackup,
  encodeBackup,
  loadSettings,
  parseBackup,
  saveSettings,
  suggestOffset,
} from '../utils/gameSettings';

const CSS = `
.st{position:fixed;inset:0;z-index:140;background:rgba(8,2,16,.86);display:flex;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(6px)}
.st,.st *{box-sizing:border-box}
.st-card{position:relative;width:100%;max-width:420px;max-height:92vh;overflow-y:auto;border:1px solid #e2b556;border-radius:22px;padding:20px 18px 18px;color:#f6e7bd;background:linear-gradient(180deg,#3a1766,#170a2c);box-shadow:0 14px 50px #000a}
.st-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;border:1px solid #e2b55666;background:#0003;color:#f6e7bd;display:flex;align-items:center;justify-content:center}
.st h2{margin:0 0 12px;font-size:20px;font-weight:900;background:linear-gradient(#fff4d1,#e0b85c);-webkit-background-clip:text;color:transparent}
.st h3{margin:16px 0 4px;font-size:14px;font-weight:900;color:#ffd54a}
.st p{margin:0 0 8px;font-size:12.5px;line-height:1.55;color:#e6d8ff}
.st-row{display:flex;align-items:center;gap:10px;margin:6px 0}
.st-row input[type=range]{flex:1;accent-color:#e2b556}
.st-val{min-width:64px;text-align:right;font-weight:900;font-size:13px;color:#fff0b8}
.st-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.st-btn{flex:1;min-width:120px;border-radius:12px;padding:11px 10px;font-weight:900;font-size:13px;border:1px solid #e2b55699;background:transparent;color:#f6e7bd}
.st-btn.go{background:linear-gradient(115deg,#f9e7a6,#e2b556);color:#2b0f45;border-color:#fff0b8}
.st-btn:disabled{opacity:.5}
.st textarea{width:100%;min-height:78px;border-radius:12px;border:1px solid #e2b55666;background:#0004;color:#f6e7bd;padding:10px;font-size:12px;font-family:ui-monospace,monospace;margin-top:6px}
.st-msg{margin-top:8px;font-size:12.5px;font-weight:700;color:#9be7a8}
.st-msg.err{color:#ff9aa8}
`;

const TICKS = 8;
const TICK_GAP_MS = 800;

export const SettingsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { tr } = useLanguage();
  const [cfg, setCfg] = useState<GameSettings>(() => loadSettings());
  const [calib, setCalib] = useState<'idle' | 'running'>('idle');
  const [calibMsg, setCalibMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [calibCount, setCalibCount] = useState(0);
  const ticksRef = useRef<number[]>([]);
  const tapsRef = useRef<number[]>([]);
  const timersRef = useRef<number[]>([]);
  const [code, setCode] = useState('');
  const [bkMsg, setBkMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (patch: Partial<GameSettings>) => setCfg((prev) => saveSettings({ ...prev, ...patch }));

  useEffect(
    () => () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    },
    []
  );

  const finishCalibration = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setCalib('idle');
    const sug = suggestOffset(ticksRef.current, tapsRef.current);
    if (sug === null) {
      setCalibMsg({
        err: true,
        text: tr(
          'Ketukan kurang atau terlalu meleset. Coba lagi dan ketuk tepat saat mendengar bunyi tik.',
          'Not enough or too-off taps. Try again and tap right when you hear each tick.',
          '탭이 부족하거나 너무 어긋났습니다. 다시 시도하고 틱 소리에 맞춰 탭하세요.',
          'タップが足りないかズレが大きすぎます。もう一度、チック音に合わせてタップしてください。'
        ),
      });
      return;
    }
    update({ audioOffsetMs: sug });
    setCalibMsg({
      text: tr(
        `Selesai. Offset diatur ke ${sug} ms.`,
        `Done. Offset set to ${sug} ms.`,
        `완료. 오프셋이 ${sug} ms로 설정되었습니다.`,
        `完了。オフセットを ${sug} ms に設定しました。`
      ),
    });
  };

  const startCalibration = () => {
    soundEngine.init();
    if (soundEngine.muted) {
      setCalibMsg({
        err: true,
        text: tr(
          'Suara sedang dibisukan. Aktifkan suara dulu agar bisa kalibrasi.',
          'Audio is muted. Unmute first to calibrate.',
          '소리가 꺼져 있습니다. 먼저 음소거를 해제하세요.',
          '音声がミュートです。先にミュートを解除してください。'
        ),
      });
      return;
    }
    ticksRef.current = [];
    tapsRef.current = [];
    setCalibCount(0);
    setCalibMsg(null);
    setCalib('running');
    for (let i = 0; i < TICKS; i++) {
      const id = window.setTimeout(() => {
        ticksRef.current.push(performance.now());
        soundEngine.playTone(i % 4 === 0 ? 1175 : 880, 0.06, 'square', 0.12);
      }, 600 + i * TICK_GAP_MS);
      timersRef.current.push(id);
    }
    timersRef.current.push(window.setTimeout(finishCalibration, 600 + TICKS * TICK_GAP_MS + 500));
  };

  const tapCalibration = () => {
    if (calib !== 'running') return;
    tapsRef.current.push(performance.now());
    setCalibCount(tapsRef.current.length);
  };

  const doExport = async () => {
    try {
      const b = collectBackup(localStorage);
      const text = encodeBackup(b);
      const stamp = new Date().toISOString().slice(0, 10);
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `NationalProducerXI-save-${stamp}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      let copied = false;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        /* clipboard diblokir: file tetap terunduh */
      }
      setCode(text);
      setBkMsg({
        text: copied
          ? tr(
              'Backup diunduh dan kodenya disalin. Simpan di tempat aman.',
              'Backup downloaded and code copied. Keep it somewhere safe.',
              '백업을 다운로드하고 코드를 복사했습니다. 안전한 곳에 보관하세요.',
              'バックアップをダウンロードし、コードをコピーしました。安全な場所に保管してください。'
            )
          : tr(
              'Backup diunduh. Kodenya juga ada di kotak di bawah (salin manual).',
              'Backup downloaded. The code is also in the box below (copy it manually).',
              '백업을 다운로드했습니다. 코드는 아래 상자에도 있습니다(직접 복사).',
              'バックアップをダウンロードしました。コードは下のボックスにもあります(手動でコピー)。'
            ),
      });
    } catch {
      setBkMsg({
        err: true,
        text: tr('Gagal membuat backup.', 'Could not create the backup.', '백업을 만들 수 없습니다.', 'バックアップを作成できませんでした。'),
      });
    }
  };

  const doImport = (raw: string) => {
    const r = parseBackup(raw);
    if (!r.ok) {
      const map = {
        empty: tr('Tempel kode backup dulu.', 'Paste a backup code first.', '먼저 백업 코드를 붙여넣으세요.', 'まずバックアップコードを貼り付けてください。'),
        format: tr('Kode tidak valid atau rusak.', 'The code is invalid or corrupted.', '코드가 올바르지 않거나 손상되었습니다.', 'コードが無効または破損しています。'),
        foreign: tr('Ini bukan backup National Producer XI.', 'This is not a National Producer XI backup.', 'National Producer XI 백업이 아닙니다.', 'National Producer XI のバックアップではありません。'),
        toolarge: tr('Kode terlalu besar.', 'The code is too large.', '코드가 너무 큽니다.', 'コードが大きすぎます。'),
      } as const;
      setBkMsg({ err: true, text: map[r.reason] });
      return;
    }
    const n = Object.keys(r.backup.data).length;
    const ok = window.confirm(
      tr(
        `Impor ${n} data? Progres di perangkat ini akan ditimpa oleh backup. Game akan dimuat ulang.`,
        `Import ${n} entries? Progress on this device will be overwritten by the backup. The game will reload.`,
        `${n}개 데이터를 가져올까요? 이 기기의 진행 상황이 백업으로 덮어쓰기 됩니다. 게임이 다시 로드됩니다.`,
        `${n}件をインポートしますか?この端末の進行状況はバックアップで上書きされ、ゲームが再読み込みされます。`
      )
    );
    if (!ok) return;
    try {
      applyBackup(r.backup, localStorage);
      window.location.reload();
    } catch {
      setBkMsg({
        err: true,
        text: tr(
          'Penyimpanan browser penuh atau diblokir.',
          'Browser storage is full or blocked.',
          '브라우저 저장소가 가득 찼거나 차단되었습니다.',
          'ブラウザの保存領域がいっぱいか、ブロックされています。'
        ),
      });
    }
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 4_000_000) {
      setBkMsg({ err: true, text: tr('Kode terlalu besar.', 'The code is too large.', '코드가 너무 큽니다.', 'コードが大きすぎます。') });
      return;
    }
    const text = await f.text();
    setCode(text);
    doImport(text);
  };

  return (
    <div className="st" role="dialog" aria-modal="true" onClick={onClose}>
      <style>{CSS}</style>
      <div className="st-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="st-x" aria-label={tr('Tutup', 'Close', '닫기', '閉じる')} onClick={onClose}>
          <X size={16} />
        </button>
        <h2>⚙️ {tr('Pengaturan', 'Settings', '설정', '設定')}</h2>

        <h3>🎵 {tr('Kalibrasi Rhythm', 'Rhythm Calibration', '리듬 보정', 'リズム調整')}</h3>
        <p>
          {tr(
            'Kalau note terasa selalu telat atau kecepetan (sering terjadi di earphone Bluetooth), atur delay audio. Nilai positif = suara terdengar telat.',
            'If notes always feel late or early (common with Bluetooth earphones), adjust the audio delay. Positive = sound is heard late.',
            '노트가 항상 늦거나 빠르게 느껴진다면(블루투스 이어폰에서 흔함) 오디오 지연을 조정하세요. 양수 = 소리가 늦게 들림.',
            'ノーツがいつも遅い/早いと感じる場合(Bluetoothイヤホンで多い)、音声遅延を調整してください。正の値 = 音が遅れて聞こえる。'
          )}
        </p>
        <div className="st-row">
          <input
            type="range"
            min={OFFSET_MIN}
            max={OFFSET_MAX}
            step={5}
            value={cfg.audioOffsetMs}
            onChange={(e) => update({ audioOffsetMs: Number(e.target.value) })}
            aria-label={tr('Delay audio', 'Audio delay', '오디오 지연', '音声遅延')}
          />
          <span className="st-val">{cfg.audioOffsetMs} ms</span>
        </div>
        <div className="st-btns">
          {calib === 'running' ? (
            <button type="button" className="st-btn go" onPointerDown={tapCalibration}>
              {tr('KETUK di tiap bunyi tik!', 'TAP on every tick!', '틱 소리마다 탭!', 'チック音ごとにタップ!')} ({calibCount}/{TICKS})
            </button>
          ) : (
            <button type="button" className="st-btn go" onClick={startCalibration}>
              {tr('Kalibrasi otomatis (8 ketukan)', 'Auto-calibrate (8 taps)', '자동 보정 (8회 탭)', '自動調整(8回タップ)')}
            </button>
          )}
        </div>
        {calibMsg && <div className={`st-msg${calibMsg.err ? ' err' : ''}`}>{calibMsg.text}</div>}

        <h3>⚡ {tr('Kecepatan Note', 'Note Speed', '노트 속도', 'ノーツ速度')}</h3>
        <p>
          {tr(
            'Hanya mengubah seberapa cepat note terlihat jatuh. Penilaian dan skor tetap sama.',
            'Only changes how fast notes appear to fall. Judging and scoring stay the same.',
            '노트가 떨어지는 속도만 바뀝니다. 판정과 점수는 동일합니다.',
            'ノーツの落下の見た目の速さだけが変わります。判定とスコアは同じです。'
          )}
        </p>
        <div className="st-row">
          <input
            type="range"
            min={SPEED_MIN}
            max={SPEED_MAX}
            step={0.05}
            value={cfg.noteSpeed}
            onChange={(e) => update({ noteSpeed: Number(e.target.value) })}
            aria-label={tr('Kecepatan note', 'Note speed', '노트 속도', 'ノーツ速度')}
          />
          <span className="st-val">×{cfg.noteSpeed.toFixed(2)}</span>
        </div>
        <div className="st-btns">
          <button
            type="button"
            className="st-btn"
            onClick={() => {
              setCfg(saveSettings(DEFAULT_SETTINGS));
              setCalibMsg(null);
            }}
          >
            {tr('Reset ke bawaan', 'Reset to default', '기본값으로', '初期値に戻す')}
          </button>
        </div>

        <h3>💾 {tr('Backup Save', 'Save Backup', '세이브 백업', 'セーブのバックアップ')}</h3>
        <p>
          {tr(
            'Progres tersimpan di browser ini. Ekspor untuk memindahkan ke HP lain atau berjaga-jaga kalau data browser terhapus.',
            'Progress is stored in this browser. Export it to move to another phone or as insurance if browser data is cleared.',
            '진행 상황은 이 브라우저에 저장됩니다. 다른 폰으로 옮기거나 브라우저 데이터가 지워질 때를 대비해 내보내세요.',
            '進行状況はこのブラウザに保存されます。別の端末へ移す時やブラウザのデータ消去に備えてエクスポートしてください。'
          )}
        </p>
        <div className="st-btns">
          <button type="button" className="st-btn go" onClick={doExport}>
            {tr('Ekspor save', 'Export save', '세이브 내보내기', 'セーブをエクスポート')}
          </button>
          <button type="button" className="st-btn" onClick={() => fileRef.current?.click()}>
            {tr('Impor dari file', 'Import from file', '파일에서 가져오기', 'ファイルからインポート')}
          </button>
          <input ref={fileRef} type="file" accept=".txt,text/plain" hidden onChange={onFile} />
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={tr('Atau tempel kode backup di sini…', 'Or paste a backup code here…', '또는 백업 코드를 여기에 붙여넣으세요…', 'またはここにバックアップコードを貼り付け…')}
          spellCheck={false}
        />
        <div className="st-btns">
          <button type="button" className="st-btn" onClick={() => doImport(code)}>
            {tr('Impor kode', 'Import code', '코드 가져오기', 'コードをインポート')}
          </button>
        </div>
        {bkMsg && <div className={`st-msg${bkMsg.err ? ' err' : ''}`}>{bkMsg.text}</div>}
      </div>
    </div>
  );
};
