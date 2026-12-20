import { useCallback, useEffect, useMemo, useState } from "react";
import uiJson from "./i18n/ui.json";
import type { Project } from "./types";

export const LANGS = [
  { id: "en", label: "English", short: "EN", htmlLang: "en" },
  { id: "zh", label: "中文", short: "中文", htmlLang: "zh-CN" },
  { id: "fr", label: "Français", short: "FR", htmlLang: "fr" },
  { id: "ru", label: "Русский", short: "RU", htmlLang: "ru" },
  { id: "ja", label: "日本語", short: "JA", htmlLang: "ja" },
  { id: "es", label: "Español", short: "ES", htmlLang: "es" },
  { id: "de", label: "Deutsch", short: "DE", htmlLang: "de" },
  { id: "ko", label: "한국어", short: "KO", htmlLang: "ko" },
  { id: "pt", label: "Português", short: "PT", htmlLang: "pt" },
] as const;

export type Lang = (typeof LANGS)[number]["id"];

export const DEFAULT_LANG: Lang = "en";
const STORAGE_KEY = "ab-lang";

const UI = uiJson as Record<string, Record<string, string>>;

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && LANGS.some((item) => item.id === value);
}

function normalizeLang(value: string | null | undefined): Lang | null {
  if (!value) return null;
  const lower = value.toLowerCase();
  if (isLang(lower)) return lower;
  const prefix = lower.split(/[-_]/)[0];
  return isLang(prefix) ? prefix : null;
}

/** URL ?lang= → localStorage → navigator.language(s) → en */
export function detectLang(): Lang {
  if (typeof window === "undefined") return DEFAULT_LANG;
  try {
    const fromUrl = normalizeLang(new URLSearchParams(window.location.search).get("lang"));
    if (fromUrl) return fromUrl;
  } catch {
    /* ignore */
  }
  try {
    const stored = normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    if (stored) return stored;
  } catch {
    /* ignore */
  }
  const candidates = [...(navigator.languages || []), navigator.language].filter(Boolean);
  for (const candidate of candidates) {
    const match = normalizeLang(candidate);
    if (match) return match;
  }
  return DEFAULT_LANG;
}

export function rememberLang(lang: Lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
}

export type TFunc = (key: string, vars?: Record<string, string | number>) => string;

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>) {
  const table = UI[lang] || UI[DEFAULT_LANG];
  let text = table[key] ?? UI[DEFAULT_LANG][key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.split("{" + name + "}").join(String(value));
  }
  return text;
}

export type ProjectText = { name: string; tagline: string };
export type ProjectBundle = Record<string, Partial<ProjectText>>;

const bundleCache = new Map<string, Promise<ProjectBundle>>();

/** Lazy-load /i18n/projects/<lang>.json for languages other than en/zh (zh ships inside index.json). */
export function loadProjectBundle(lang: Lang): Promise<ProjectBundle> {
  if (lang === "en" || lang === "zh") return Promise.resolve({});
  const cached = bundleCache.get(lang);
  if (cached) return cached;
  const promise = fetch("/i18n/projects/" + lang + ".json")
    .then((response) => (response.ok ? response.json() : {}))
    .catch(() => ({})) as Promise<ProjectBundle>;
  bundleCache.set(lang, promise);
  return promise;
}

/** Localized card text with graceful fallback so no card is ever blank. */
export function projectText(project: Project, lang: Lang, bundle?: ProjectBundle | null): ProjectText {
  if (lang === "en") return { name: project.name, tagline: project.tagline };
  if (lang === "zh") {
    return {
      name: project.name_zh?.trim() || project.name,
      tagline: project.tagline_zh?.trim() || project.tagline,
    };
  }
  const hit = bundle?.[project.id];
  return {
    name: hit?.name?.trim() || project.name,
    tagline: hit?.tagline?.trim() || project.tagline,
  };
}

export function useI18n() {
  const [lang, setLangState] = useState<Lang>(() => detectLang());
  const [bundle, setBundle] = useState<ProjectBundle | null>(null);

  const setLang = useCallback((next: Lang) => {
    rememberLang(next);
    setLangState(next);
  }, []);

  useEffect(() => {
    const meta = LANGS.find((item) => item.id === lang);
    document.documentElement.lang = meta?.htmlLang || lang;
  }, [lang]);

  useEffect(() => {
    let alive = true;
    setBundle(null);
    loadProjectBundle(lang).then((loaded) => {
      if (alive) setBundle(loaded);
    });
    return () => {
      alive = false;
    };
  }, [lang]);

  const t = useMemo<TFunc>(() => (key, vars) => translate(lang, key, vars), [lang]);
  const pt = useCallback((project: Project) => projectText(project, lang, bundle), [lang, bundle]);

  return { lang, setLang, t, pt };
}
