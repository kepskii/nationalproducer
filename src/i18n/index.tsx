import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Lang = 'id' | 'en' | 'ko';

const STORAGE_KEY = 'npxi_lang_v1';

const LANG_OPTIONS: { code: Lang; short: string; label: string }[] = [
  { code: 'id', short: 'ID', label: 'Bahasa Indonesia' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'ko', short: 'KO', label: '한국어' },
];

function readStoredLang(): Lang {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return 'id';
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'id' || raw === 'en' || raw === 'ko') return raw;
  } catch {
    // ignore storage errors
  }
  return 'id';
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
  if (lang === 'ko') return 'ko-KR';
  if (lang === 'en') return 'en-US';
  return 'id-ID';
}

export function tr(id: string, en: string, ko: string, langOverride?: Lang): string {
  const active = langOverride ?? currentLang;
  if (active === 'en') return en;
  if (active === 'ko') return ko;
  return id;
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  tr: (id: string, en: string, ko: string) => string;
  numLocale: string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang,
  tr: (id, en, ko) => tr(id, en, ko),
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
    (id: string, en: string, ko: string) => tr(id, en, ko, lang),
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

  const wrapperCls =
    variant === 'topbar'
      ? 'inline-flex h-8 items-center rounded-lg border border-[#d9b45f]/80 bg-[#1a0a33]/90 p-0.5 shadow-inner'
      : variant === 'title'
        ? 'inline-flex items-center rounded-xl border border-[#d9b45f]/80 bg-[#250b42]/90 p-0.5 shadow-lg backdrop-blur-md'
        : 'inline-flex items-center rounded-lg border border-amber-400/40 bg-black/55 p-0.5 backdrop-blur';

  return (
    <div
      role="group"
      aria-label={t('Pilih Bahasa', 'Select Language', '언어 선택')}
      className={`${wrapperCls} ${className}`}
    >
      {LANG_OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            title={opt.label}
            aria-label={opt.label}
            aria-pressed={active}
            onClick={(e) => {
              e.stopPropagation();
              changeLang(opt.code);
            }}
            className={`px-2 py-1 text-[11px] font-extrabold leading-none rounded-md transition-colors whitespace-nowrap ${
              active
                ? 'bg-gradient-to-b from-[#ffe28a] to-[#d9a63c] text-[#240a35] shadow-sm'
                : 'text-amber-100/80 hover:text-white hover:bg-white/10'
            }`}
          >
            {opt.code === 'ko' ? '한국어' : opt.short}
          </button>
        );
      })}
    </div>
  );
};
