import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { soundEngine } from '../utils/audio';

export type Lang = 'id' | 'en' | 'ko' | 'ja';

const STORAGE_KEY = 'npxi_lang_v1';

export interface LanguageOption {
  code: Lang;
  short: string;
  label: string;
  nativeLabel: string;
  country: string;
  flag: string;
}

export const LANG_OPTIONS: LanguageOption[] = [
  { code: 'id', short: 'ID', label: 'Bahasa Indonesia', nativeLabel: 'Bahasa Indonesia', country: 'Indonesia', flag: '🇮🇩' },
  { code: 'en', short: 'EN', label: 'English', nativeLabel: 'English', country: 'Global / USA', flag: '🇺🇸' },
  { code: 'ko', short: 'KO', label: '한국어', nativeLabel: '한국어', country: '대한민국', flag: '🇰🇷' },
  { code: 'ja', short: 'JA', label: '日本語', nativeLabel: '日本語', country: '日本', flag: '🇯🇵' },
];

export function detectBrowserLang(): Lang {
  try {
    if (typeof navigator === 'undefined') return 'id';
    const raw = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
    if (!raw) return 'id';
    if (raw.startsWith('ko')) return 'ko';
    if (raw.startsWith('ja')) return 'ja';
    if (raw.startsWith('id') || raw.startsWith('ms')) return 'id';
    return 'en';
  } catch {
    return 'id';
  }
}

function readStoredLang(): Lang {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return 'id';
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'id' || raw === 'en' || raw === 'ko' || raw === 'ja') return raw;
  } catch {
    // ignore storage errors
  }
  return detectBrowserLang();
}

let currentLang: Lang = readStoredLang();
const listeners = new Set<(l: Lang) => void>();

export function getLang(): Lang {
  return currentLang;
}

export function setLang(next: Lang): void {
  currentLang = next;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, next);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn(next));
}

export function localeOf(lang: Lang = currentLang): string {
  if (lang === 'ja') return 'ja-JP';
  if (lang === 'ko') return 'ko-KR';
  if (lang === 'en') return 'en-US';
  return 'id-ID';
}

export function tr(
  id: string,
  en: string,
  ko: string,
  jaOrLang?: string | Lang,
  langOverride?: Lang
): string {
  let ja: string | undefined;
  let activeLang: Lang = currentLang;

  if (typeof jaOrLang === 'string') {
    if (jaOrLang === 'id' || jaOrLang === 'en' || jaOrLang === 'ko' || jaOrLang === 'ja') {
      activeLang = jaOrLang;
    } else {
      ja = jaOrLang;
      if (langOverride) activeLang = langOverride;
    }
  }

  if (activeLang === 'ja') return ja || en;
  if (activeLang === 'ko') return ko;
  if (activeLang === 'en') return en;
  return id;
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  tr: (id: string, en: string, ko: string, ja?: string) => string;
  numLocale: string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang,
  tr: (id, en, ko, ja) => tr(id, en, ko, ja),
  numLocale: 'id-ID',
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const initial = readStoredLang();
    currentLang = initial;
    return initial;
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    const listener = (next: Lang) => setLangState(next);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [lang]);

  const handleSetLang = useCallback((next: Lang) => {
    setLang(next);
    setLangState(next);
  }, []);

  const trBound = useCallback(
    (id: string, en: string, ko: string, ja?: string) => tr(id, en, ko, ja, lang),
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang: handleSetLang,
        tr: trBound,
        numLocale: localeOf(lang),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

interface LanguageSwitcherProps {
  variant?: 'topbar' | 'title' | 'dark';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'topbar',
  className = '',
}) => {
  const { lang, setLang: changeLang, tr: t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentOpt = LANG_OPTIONS.find((o) => o.code === lang) ?? LANG_OPTIONS[0];

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('touchstart', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const triggerCls =
    variant === 'topbar'
      ? 'h-8 px-2.5 rounded-lg border border-[#d9b45f]/70 bg-[#1a0a33]/90 text-amber-100 hover:text-white hover:border-amber-300 shadow-md backdrop-blur-md active:scale-95'
      : variant === 'title'
      ? 'h-9 px-3 rounded-xl border border-[#d9b45f] bg-[#250b42]/90 text-[#fbf1cb] hover:text-white hover:border-[#ffe48f] shadow-lg backdrop-blur-md active:scale-95'
      : 'h-8 px-2.5 rounded-lg border border-amber-400/50 bg-black/60 text-amber-100 hover:text-white hover:border-amber-300 shadow-md backdrop-blur active:scale-95';

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* 1-Click Trigger Button */}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('Pilih Bahasa', 'Select Language', '언어 선택', '言語を選択')}
        onClick={() => {
          soundEngine.playTone(720, 0.05);
          setOpen((prev) => !prev);
        }}
        className={`flex items-center gap-1.5 text-xs font-black transition-all cursor-pointer ${triggerCls}`}
      >
        <span className="text-base leading-none select-none" aria-hidden="true">{currentOpt.flag}</span>
        <span className="font-extrabold tracking-wide">{currentOpt.short}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-amber-300/80 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu (Opened with 1 click) */}
      {open && (
        <div
          role="listbox"
          aria-label={t('Daftar Bahasa', 'Language Options', '언어 목록', '言語一覧')}
          className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-[100] min-w-[210px] rounded-2xl border-2 border-[#d9b45f] bg-[#1a082c]/98 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.8),0_0_24px_rgba(217,180,95,0.28)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="px-3 py-1.5 mb-1 flex items-center justify-between border-b border-white/10 text-[10px] font-extrabold uppercase tracking-widest text-amber-200/70">
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3 text-amber-300" />
              <span>{t('Pilih Bahasa', 'Select Language', '언어 선택', '言語を選択')}</span>
            </span>
          </div>

          <div className="space-y-1">
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    soundEngine.playTone(880, 0.08);
                    changeLang(opt.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer ${
                    active
                      ? 'border border-amber-300/90 bg-gradient-to-r from-amber-500/25 via-pink-500/20 to-purple-500/25 text-white shadow-sm font-black'
                      : 'border border-transparent text-amber-100/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl leading-none select-none" aria-hidden="true">{opt.flag}</span>
                    <div className="min-w-0 flex flex-col">
                      <span className="text-xs font-black text-white leading-tight">{opt.nativeLabel}</span>
                      <span className="text-[10px] font-medium text-pink-200/70 truncate">{opt.country}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="rounded-md border border-white/15 bg-black/30 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      {opt.short}
                    </span>
                    {active ? (
                      <Check className="h-4 w-4 text-amber-300 shrink-0" />
                    ) : (
                      <span className="w-4" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

