// ==============================================================================
// Henglish Academy (HENGLISH) - UI LANGUAGE CONTEXT
// Lazy-loaded per-language string tables, RTL/LTR switching, persisted choice.
// Fallback order: chosen language -> English -> Arabic.
// ==============================================================================

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LANG, FALLBACK_LANG, languageInfo } from './languages';
import { initialUiLanguage, validUiLanguage } from './initialLanguage';
import { BOOT_LANG_GLOBAL } from './bootLocale';
import arMessages from './locales/ar.json';
import enMessages from './locales/en.json';

export type Messages = Record<string, string>;

const STATIC: Record<string, Messages> = {
  ar: arMessages as Messages,
  en: enMessages as Messages,
};

// Explicit literal dynamic imports: import.meta.glob is Vite-only and crashes
// the Next.js production build, so every locale file gets one literal entry.
const loaders: Record<string, () => Promise<Messages>> = {
  de: () => import('./locales/de.json').then((m) => m.default as Messages),
  fr: () => import('./locales/fr.json').then((m) => m.default as Messages),
  es: () => import('./locales/es.json').then((m) => m.default as Messages),
  pt: () => import('./locales/pt.json').then((m) => m.default as Messages),
  it: () => import('./locales/it.json').then((m) => m.default as Messages),
  ru: () => import('./locales/ru.json').then((m) => m.default as Messages),
  tr: () => import('./locales/tr.json').then((m) => m.default as Messages),
  zh: () => import('./locales/zh.json').then((m) => m.default as Messages),
  ja: () => import('./locales/ja.json').then((m) => m.default as Messages),
  ko: () => import('./locales/ko.json').then((m) => m.default as Messages),
  hi: () => import('./locales/hi.json').then((m) => m.default as Messages),
  ur: () => import('./locales/ur.json').then((m) => m.default as Messages),
  fa: () => import('./locales/fa.json').then((m) => m.default as Messages),
  id: () => import('./locales/id.json').then((m) => m.default as Messages),
  ms: () => import('./locales/ms.json').then((m) => m.default as Messages),
  bn: () => import('./locales/bn.json').then((m) => m.default as Messages),
  nl: () => import('./locales/nl.json').then((m) => m.default as Messages),
  pl: () => import('./locales/pl.json').then((m) => m.default as Messages),
  uk: () => import('./locales/uk.json').then((m) => m.default as Messages),
  sv: () => import('./locales/sv.json').then((m) => m.default as Messages),
  el: () => import('./locales/el.json').then((m) => m.default as Messages),
  he: () => import('./locales/he.json').then((m) => m.default as Messages),
  th: () => import('./locales/th.json').then((m) => m.default as Messages),
  vi: () => import('./locales/vi.json').then((m) => m.default as Messages),
  ro: () => import('./locales/ro.json').then((m) => m.default as Messages),
  cs: () => import('./locales/cs.json').then((m) => m.default as Messages),
  hu: () => import('./locales/hu.json').then((m) => m.default as Messages),
  sw: () => import('./locales/sw.json').then((m) => m.default as Messages),
};

async function loadMessages(code: string): Promise<Messages | null> {
  if (STATIC[code]) return STATIC[code];
  const loader = loaders[code];
  if (!loader) return null;
  try {
    return await loader();
  } catch {
    return null;
  }
}

const SPLASH_ID = 'boot-splash';

// One place that keeps <html> in step with the language actually being painted.
// Both failure paths call it, so English copy can never sit inside lang="es" or
// inside an RTL shell.
const applyDocumentLanguage = (code: string) => {
  const info = languageInfo(code);
  document.documentElement.lang = info.code;
  document.documentElement.dir = info.dir;
  document.documentElement.setAttribute('data-lang', info.code);
};

// Shown while the requested language table is loading, on the first visit and on
// every runtime switch. It replaces the prerendered splash so the page never sits
// blank and never paints another language's copy.
const LocaleSplash: React.FC = () => (
  <div
    id="locale-splash"
    style={{
      position: 'fixed', inset: 0, zIndex: 9999, background: '#0c0b20',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}
  >
    <img
      src="/logo-splash.png"
      alt="Henglish"
      width={128}
      height={128}
      style={{ objectFit: 'contain', filter: 'drop-shadow(0 0 18px rgba(255,209,102,0.45))' }}
    />
  </div>
);

interface LanguageContextValue {
  lang: string;
  dir: 'rtl' | 'ltr';
  setLang: (code: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: DEFAULT_LANG,
  dir: 'rtl',
  setLang: () => {},
  t: (key) => key,
});

const STORAGE_KEY = 'henglish_ui_lang_v1';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<string>(() => {
    let fromUrl: string | null = null;
    let savedChoice: string | null = null;
    let booted: string | undefined;
    try { fromUrl = new URLSearchParams(window.location.search).get('lang'); } catch { /* server render */ }
    try { savedChoice = localStorage.getItem(STORAGE_KEY); } catch { /* private mode */ }
    try { booted = (window as unknown as Record<string, unknown>)[BOOT_LANG_GLOBAL] as string | undefined; } catch { /* server render */ }
    const browserLanguage = typeof navigator === 'undefined' ? undefined : navigator.languages?.[0] || navigator.language;
    // The head script already settled the language before paint; reuse its answer.
    const initial = validUiLanguage(booted) ? booted : initialUiLanguage(fromUrl, savedChoice, browserLanguage);
    // A language URL is an explicit choice; automatic detection is not saved.
    if (validUiLanguage(fromUrl)) {
      try { localStorage.setItem(STORAGE_KEY, fromUrl); } catch { /* private mode */ }
    }
    return initial;
  });
  // messages stays null until the table for the chosen language is in memory, so
  // the page never paints another language's copy first. STATIC tables are ready
  // synchronously; other locales arrive as their own chunk.
  const [messages, setMessages] = useState<Messages | null>(() => STATIC[lang] ?? null);
  const [loadedLang, setLoadedLang] = useState<string | null>(() => (STATIC[lang] ? lang : null));
  const [bootTimedOut, setBootTimedOut] = useState(false);
  const setLang = (code: string) => {
    if (!validUiLanguage(code)) return;
    setLangState(code);
    try { localStorage.setItem(STORAGE_KEY, code); } catch { /* private mode */ }
  };

  useEffect(() => {
    let cancelled = false;
    // A switch to a lazy locale clears the table first, so the same gate covers
    // runtime switches instead of showing the previous language until it lands.
    if (!STATIC[lang]) {
      setMessages(null);
      setLoadedLang(null);
      setBootTimedOut(false);
    }
    loadMessages(lang).then((m) => {
      if (cancelled) return;
      if (!m) {
        // The chunk failed outright (abort, offline, bad build). Paint the fallback
        // and say so on the document, exactly like the timeout path.
        setMessages(STATIC[FALLBACK_LANG] as Messages);
        setLoadedLang(lang);
        applyDocumentLanguage(FALLBACK_LANG);
        return;
      }
      setMessages(m);
      setLoadedLang(lang);
    });
    applyDocumentLanguage(lang);
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // A chunk that never arrives must not leave the splash up forever: after a
  // short wait the page renders with the fallback language.
  useEffect(() => {
    if (loadedLang === lang) return;
    const timer = setTimeout(() => {
      // The table never arrived: render English, and say so on the document too,
      // otherwise English copy can sit inside lang="es" or inside an RTL shell.
      setMessages(STATIC[FALLBACK_LANG] as Messages);
      setBootTimedOut(true);
      applyDocumentLanguage(FALLBACK_LANG);
    }, 4000);
    return () => clearTimeout(timer);
  }, [lang, loadedLang]);

  // The browser tab and any share of an open tab follow the page language, not the
  // Arabic default that ships in the prerendered HTML.
  useEffect(() => {
    const title = messages?.['meta.title'];
    if (typeof title === 'string' && title.trim()) document.title = title;
  }, [messages]);

  // The prerendered splash belongs to the app once React is running: drop it only
  // when the language is actually ready, never on mount.
  useEffect(() => {
    if (!messages) return;
    document.getElementById(SPLASH_ID)?.remove();
  }, [messages]);

  const table = messages ?? (STATIC[FALLBACK_LANG] as Messages);
  const value = useMemo<LanguageContextValue>(() => {
    const info = languageInfo(lang);
    const en = STATIC[FALLBACK_LANG] as Messages;
    const ar = STATIC[DEFAULT_LANG] as Messages;
    return {
      lang,
      dir: info.dir,
      setLang,
      t: (key: string) => table[key] ?? en[key] ?? ar[key] ?? key,
    };
  }, [lang, table]);

  // Waiting for the language table: keep a splash on screen instead of a blank
  // page, and never paint another language's copy.
  if (!messages) return <LocaleSplash />;

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
