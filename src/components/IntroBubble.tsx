import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { canSpeak, speak, stopSpeech, typedLength } from '../utils/speech';
import { reducedMotion, haptic } from '../utils/fx';

interface IntroBubbleProps {
  text: string;
  lang: string;
  /** Kartu sedang di tengah: efek mengetik jalan, lalu diam. */
  active: boolean;
  listenLabel: string;
  stopLabel: string;
}

/** Bubble ucapan perkenalan trainee: efek mengetik + tombol dengar. */
export const IntroBubble: React.FC<IntroBubbleProps> = ({ text, lang, active, listenLabel, stopLabel }) => {
  const [shown, setShown] = useState(text.length);
  const [talking, setTalking] = useState(false);
  const raf = useRef(0);
  const supported = useRef(canSpeak());

  const typeIn = useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (reducedMotion()) {
      setShown(text.length);
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const n = typedLength(now - t0, text.length);
      setShown(n);
      if (n < text.length) raf.current = requestAnimationFrame(tick);
    };
    setShown(0);
    raf.current = requestAnimationFrame(tick);
  }, [text]);

  // Ketik ulang tiap kartu mulai fokus atau teks (bahasa) berganti
  useEffect(() => {
    if (active) typeIn();
    else {
      cancelAnimationFrame(raf.current);
      setShown(text.length);
    }
    return () => cancelAnimationFrame(raf.current);
  }, [active, text, typeIn]);

  // Hentikan suara kalau kartu tidak lagi di tengah / komponen hilang
  useEffect(() => {
    if (!active && talking) {
      stopSpeech();
      setTalking(false);
    }
  }, [active, talking]);
  useEffect(
    () => () => {
      stopSpeech();
    },
    []
  );

  const toggleListen = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (talking) {
      stopSpeech();
      setTalking(false);
      return;
    }
    typeIn();
    haptic(8);
    setTalking(speak(text, lang, () => setTalking(false)));
  };

  return (
    <div className="bc-bio" onClick={active ? toggleListen : undefined}>
      <span className="bc-bio-ghost" aria-hidden="true">
        “{text}”
      </span>
      <span className="bc-bio-live" aria-label={text}>
        “{text.slice(0, shown)}
        {shown >= text.length ? '”' : ''}
      </span>
      {supported.current && (
        <button
          type="button"
          className="bc-listen"
          aria-label={talking ? stopLabel : listenLabel}
          title={talking ? stopLabel : listenLabel}
          onClick={toggleListen}
        >
          {talking ? <VolumeX size={13} /> : <Volume2 size={13} />}
        </button>
      )}
    </div>
  );
};
