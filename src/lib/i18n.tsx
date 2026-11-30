import { useSyncExternalStore } from "react";

export type Lang = "hi" | "en";
const KEY = "dm-lang";
const subs = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  if (typeof window === "undefined") return "hi";
  current = window.localStorage.getItem(KEY) === "en" ? "en" : "hi";
  return current;
}

export function setLang(l: Lang) {
  current = l;
  window.localStorage.setItem(KEY, l);
  subs.forEach((f) => f());
}

export function useLang() {
  const lang = useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    read,
    () => "hi" as Lang,
  );
  const t = (hi: string, en: string) => (lang === "en" ? en : hi);
  return { lang, setLang, t };
}
