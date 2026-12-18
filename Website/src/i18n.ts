import { useSyncExternalStore } from "react";
import de from "./de.json";

export type Language = "de" | "en";
const key = "quickdiagnose.language";
const listeners = new Set<() => void>();

function initialLanguage(): Language {
    try {
        const saved = localStorage.getItem(key);
        if (saved === "de" || saved === "en") return saved;
    } catch { /* Storage may be disabled. */ }
    return navigator.language.toLowerCase().startsWith("de") ? "de" : "en";
}

let language = initialLanguage();
document.documentElement.lang = language;

export function setLanguage(next: Language) {
    language = next;
    document.documentElement.lang = next;
    try {
        localStorage.setItem(key, next);
    } catch { /* Keep the selection for this session. */ }
    listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
}

export function translate(text: string): string {
    return language === "de" && Object.prototype.hasOwnProperty.call(de, text)
        ? de[text as keyof typeof de] : text;
}

export function fieldLabel(key: string) {
    return translate(key.replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[_-]/g, " ").replace(/\b\w/g, char => char.toUpperCase()));
}

export function useLanguage() {
    const lang = useSyncExternalStore(subscribe, () => language);
    return { lang, t: translate, setLanguage };
}
