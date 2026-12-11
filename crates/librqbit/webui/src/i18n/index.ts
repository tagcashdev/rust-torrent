import { create } from "zustand";
import { en, TranslationKey } from "./en";
import { fr } from "./fr";

export type Locale = "fr" | "en";

const STORAGE_KEY = "rqbit_locale";

function getInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "fr") return saved;
  } catch {
    // ignore storage errors
  }
  return "fr";
}

interface I18nState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

export const useI18nStore = create<I18nState>((set) => ({
  locale: getInitialLocale(),
  setLocale: (locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
    set({ locale });
  },
  toggleLocale: () =>
    set((state) => {
      const next: Locale = state.locale === "fr" ? "en" : "fr";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return { locale: next };
    }),
}));

const dictionaries: Record<Locale, Record<TranslationKey, string>> = {
  fr,
  en,
};

function format(
  template: string,
  vars?: Record<string, string | number>,
): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
  );
}

export function t(
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  const locale = useI18nStore.getState().locale;
  const template = dictionaries[locale][key] ?? en[key] ?? key;
  return format(template, vars);
}

export function useT() {
  const locale = useI18nStore((s) => s.locale);
  return (key: TranslationKey, vars?: Record<string, string | number>) => {
    const template = dictionaries[locale][key] ?? en[key] ?? key;
    return format(template, vars);
  };
}

export type { TranslationKey };

