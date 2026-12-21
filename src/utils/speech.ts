// Pembacaan perkenalan trainee lewat Web Speech API (jika perangkat mendukung).

export type SpeechLang = 'id' | 'en' | 'ko' | 'ja';

const TAGS: Record<SpeechLang, string> = { id: 'id-ID', en: 'en-US', ko: 'ko-KR', ja: 'ja-JP' };

export function speechLangTag(lang: string): string {
  return TAGS[lang as SpeechLang] ?? 'en-US';
}

/** Jumlah karakter yang sudah tampil pada efek mengetik (selalu 0..total). */
export function typedLength(elapsedMs: number, total: number, msPerChar = 24, maxMs = 1600): number {
  if (total <= 0) return 0;
  const per = Math.min(msPerChar, maxMs / total);
  return Math.max(0, Math.min(total, Math.floor(elapsedMs / per)));
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeech(): void {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* abaikan */
  }
}

export function speak(text: string, lang: string, onEnd?: () => void): boolean {
  if (!canSpeak()) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const tag = speechLangTag(lang);
    u.lang = tag;
    const base = tag.slice(0, 2);
    const voice = synth.getVoices().find((v) => v.lang === tag) ?? synth.getVoices().find((v) => v.lang.startsWith(base));
    if (voice) u.voice = voice;
    u.rate = 1;
    u.pitch = 1.15;
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}
