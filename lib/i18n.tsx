'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { dict, type Dict, type Lang } from './dict';

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void; toggle: () => void };
const LangContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('es');

  useEffect(() => {
    const stored = window.localStorage.getItem('bripica-lang') as Lang | null;
    if (stored === 'es' || stored === 'en') return setLangState(stored);
    if (!navigator.language.toLowerCase().startsWith('es')) setLangState('en');
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem('bripica-lang', l);
  }, []);

  const toggle = useCallback(() => setLang(lang === 'es' ? 'en' : 'es'), [lang, setLang]);

  return (
    <LangContext.Provider value={{ lang, t: dict[lang] as Dict, setLang, toggle }}>
      {children}
    </LangContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useI18n must be used inside LanguageProvider');
  return ctx;
}

/** Formateadores de moneda y numero segun el idioma activo. */
export function useFormat() {
  const { lang } = useI18n();
  const locale = lang === 'es' ? 'es-US' : 'en-US';
  return {
    money: (n: number, decimals = 0) =>
      new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(n),
    num: (n: number, decimals = 0) =>
      new Intl.NumberFormat(locale, { maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(n),
  };
}
