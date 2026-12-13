import { signal } from '@angular/core';

/**
 * Runtime language switch (one build, no locale prefix in URLs).
 * Default: a stored manual choice, else the browser language if it is German, else English.
 * Everything that reads `lang()` – templates, computeds, effects – updates live on a switch.
 */
export type Lang = 'de' | 'en';

const STORAGE_KEY = 'ngsig.lang';

function initialLang(): Lang {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (stored === 'de' || stored === 'en') return stored;
  } catch {
    /* ignore broken storage */
  }
  const langs = typeof navigator !== 'undefined' ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : [];
  return langs[0]?.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export const lang = signal<Lang>(initialLang());

export function setLang(l: Lang) {
  lang.set(l);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(l));
  } catch {
    /* private mode etc. */
  }
}

/** Picks the German or English text. Reactive wherever `lang()` is tracked. */
export function tr(de: string, en: string): string {
  return lang() === 'en' ? en : de;
}

/** A text that may be computed lazily, so it follows later language switches. */
export type LocalText = string | (() => string);
export const text = (t: LocalText | undefined): string => (typeof t === 'function' ? t() : (t ?? ''));
