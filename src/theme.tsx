// Theme system: Light / Dark / System. The preference is persisted in localStorage and applied
// to <html data-theme> instantly. index.html runs the same resolution before first paint.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export const THEME_KEY = "resuway.theme"; // keep in sync with the inline script in index.html
const QUERY = "(prefers-color-scheme: dark)";
const META = { light: "#f6f4ff", dark: "#0e0a29" } as const;

const isPref = (v: unknown): v is ThemePreference => v === "light" || v === "dark" || v === "system";
function readPref(): ThemePreference {
  try { const v = localStorage.getItem(THEME_KEY); return isPref(v) ? v : "system"; } catch { return "system"; }
}
const systemTheme = (): ResolvedTheme => (typeof matchMedia === "function" && matchMedia(QUERY).matches ? "dark" : "light");
const resolve = (p: ThemePreference): ResolvedTheme => (p === "system" ? systemTheme() : p);

function apply(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.dataset.theme = resolved; root.style.colorScheme = resolved;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META[resolved]);
}

type Ctx = { preference: ThemePreference; resolved: ResolvedTheme; setPreference: (p: ThemePreference) => void };
const ThemeCtx = createContext<Ctx>({ preference: "system", resolved: "light", setPreference: () => {} });
export const useTheme = () => useContext(ThemeCtx);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPref] = useState<ThemePreference>(readPref);
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolve(readPref()));

  useEffect(() => { // apply now, and follow the OS only while in System mode
    const next = resolve(preference); setResolved(next); apply(next);
    if (preference !== "system" || typeof matchMedia !== "function") return;
    const mq = matchMedia(QUERY);
    const on = () => { const t = systemTheme(); setResolved(t); apply(t); };
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [preference]);

  useEffect(() => { // keep several open tabs in step
    const on = (e: StorageEvent) => { if (e.key === THEME_KEY) setPref(readPref()); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  const setPreference = useCallback((p: ThemePreference) => {
    try { localStorage.setItem(THEME_KEY, p); } catch { /* storage unavailable: preference lasts for this session only */ }
    setPref(p);
  }, []);
  const value = useMemo(() => ({ preference, resolved, setPreference }), [preference, resolved, setPreference]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const themeOptions: { id: ThemePreference; label: string; hint: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", hint: "Bright and airy", icon: Sun },
  { id: "dark", label: "Dark", hint: "Easy on the eyes", icon: Moon },
  { id: "system", label: "System", hint: "Match your device", icon: Monitor },
];

/** Segmented radio group. `compact` shows icons only (for headers). */
export function ThemeSelector({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  const { preference, setPreference } = useTheme();
  const onKey = (e: React.KeyboardEvent) => {
    const i = themeOptions.findIndex((o) => o.id === preference);
    const n = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % 3 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + 2) % 3 : -1;
    if (n < 0) return; e.preventDefault(); setPreference(themeOptions[n].id);
    (e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n])?.focus();
  };
  return <div role="radiogroup" aria-label="Colour theme" onKeyDown={onKey} className={`inline-flex rounded-xl border border-edge bg-paper2 p-0.5 ${className}`}>
    {themeOptions.map((o) => { const on = preference === o.id; return <button key={o.id} type="button" role="radio" aria-checked={on} aria-label={compact ? `${o.label} theme` : undefined} title={`${o.label} theme`} tabIndex={on ? 0 : -1} onClick={() => setPreference(o.id)}
      className={`flex items-center justify-center gap-1.5 rounded-[0.6rem] text-xs font-semibold transition-colors ${compact ? "h-7 w-7" : "px-3 py-1.5"} ${on ? "bg-brand text-white shadow-btn" : "text-mute hover:text-ink"}`}><o.icon aria-hidden className="h-3.5 w-3.5" />{!compact && o.label}</button>; })}
  </div>;
}

/** Larger preview cards used in Settings → Appearance. */
export function ThemeCards() {
  const { preference, setPreference, resolved } = useTheme();
  const swatch = {
    light: "bg-[#f6f4ff] border-[#e4dff7]", dark: "bg-[#0e0a29] border-[#2a2263]", system: "bg-[linear-gradient(135deg,#f6f4ff_50%,#0e0a29_50%)] border-[#cdc6ee]",
  } as const;
  return <div role="radiogroup" aria-label="Colour theme" className="grid gap-3 sm:grid-cols-3">
    {themeOptions.map((o) => { const on = preference === o.id; return <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => setPreference(o.id)}
      className={`rounded-2xl border p-3 text-left transition-[border-color,box-shadow] ${on ? "border-violet bg-violetbg/50 shadow-glow" : "border-line bg-surface hover:border-violet/50"}`}>
      <span aria-hidden className={`mb-3 flex h-14 items-end gap-1.5 rounded-xl border p-2 ${swatch[o.id]}`}><span className="h-2 w-6 rounded-full bg-violet" /><span className="h-2 w-4 rounded-full bg-teal" /><span className="h-2 w-3 rounded-full bg-coral" /><span className="h-2 w-2 rounded-full bg-amber" /></span>
      <span className="flex items-center gap-2 text-sm font-semibold"><o.icon aria-hidden className="h-4 w-4 text-violet" />{o.label}{on && <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Active</span>}</span>
      <span className="mt-0.5 block text-xs text-mute">{o.id === "system" ? `${o.hint} · now ${resolved}` : o.hint}</span>
    </button>; })}
  </div>;
}
