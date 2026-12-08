import { soundEngine } from './audio';

export type Mood = 'tense' | 'sad' | 'glory';

// Musik latar disintesis langsung (tanpa file audio, jadi bebas hak cipta).
const SONGS: Record<Mood, { beat: number; chords: number[][] }> = {
  tense: { beat: 0.42, chords: [[110, 220, 262, 330], [110, 220, 262, 349], [98, 196, 247, 294], [104, 208, 247, 330]] },
  sad: { beat: 0.55, chords: [[220, 262, 330, 440], [175, 220, 262, 349], [131, 262, 330, 392], [196, 247, 294, 392]] },
  glory: { beat: 0.3, chords: [[262, 330, 392, 523], [196, 294, 392, 494], [220, 330, 440, 523], [175, 349, 440, 523]] },
};

let ctx: AudioContext | null = null;
let timer: ReturnType<typeof setInterval> | undefined;

function note(freq: number, length: number, volume: number, type: OscillatorType) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + length);
}

export function stopMusic() {
  if (timer) clearInterval(timer);
  timer = undefined;
}

export function playMusic(mood: Mood) {
  stopMusic();
  try {
    ctx = ctx ?? new AudioContext();
    void ctx.resume();
  } catch {
    return;
  }
  const { beat, chords } = SONGS[mood];
  let step = 0;
  timer = setInterval(() => {
    if (soundEngine.muted) return;
    const chord = chords[Math.floor(step / 8) % chords.length];
    if (step % 8 === 0) chord.slice(0, 3).forEach((f) => note(f, beat * 8, 0.035, 'sine'));
    note(chord[[0, 1, 2, 3, 2, 1, 2, 3][step % 8]], beat * 2.2, 0.06, 'triangle');
    if (mood === 'tense' && step % 2 === 0) note(55, 0.18, 0.12, 'sine'); // detak jantung
    step++;
  }, beat * 1000);
}
