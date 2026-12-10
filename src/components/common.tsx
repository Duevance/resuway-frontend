// Shared building blocks used by every module page.
import { useCallback, useEffect, useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { ApiError } from "../api/errors";
import { ErrorState, Modal, useToast } from "./kit";

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
export const isPlanLimit = (e: unknown) => e instanceof ApiError && (e.status === 402 || e.code === "plan_limit");

/** Reports an error as a toast. Plan-limit errors (HTTP 402) include a link to billing. */
export function useReport() {
  const toast = useToast();
  return useCallback((e: unknown, prefix = "") => toast(prefix + errMsg(e), isPlanLimit(e) ? { label: "View plans", to: "/app/settings/billing" } : undefined), [toast]);
}
export function useTitle(t: string) { useEffect(() => { document.title = `${t} · Resuway`; }, [t]); }

const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform,filter] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50";
export const btn = {
  primary: `${base} bg-brand text-white shadow-btn hover:brightness-110`,
  accent: `${base} bg-warm text-ink shadow-btn hover:brightness-105`,
  ghost: `${base} border border-edge bg-surface text-ink shadow-xs hover:border-violet/50 hover:bg-violetbg/60`,
  danger: `${base} bg-ember-solid text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_6px_14px_-6px_rgb(209_48_27/0.6)] hover:bg-ember-solid-deep`,
  link: "font-semibold text-violet underline decoration-violet/30 decoration-2 underline-offset-4 transition-colors hover:text-violet-deep hover:decoration-violet",
  sm: "!px-3 !py-1.5 !text-xs",
};

/** Page title block. The module name now lives in the shell breadcrumb, so `eyebrow` stays available to screen readers only. */
export function PageHeader({ eyebrow, title, children, actions }: { eyebrow: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0"><p className="sr-only">{eyebrow}</p><span aria-hidden className="mb-3 block h-1 w-10 rounded-full bg-brand" /><h1 className="font-display text-3xl leading-[1.1] sm:text-4xl">{title}</h1>{children && <p className="mt-2 max-w-2xl text-[0.95rem] text-mute">{children}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 ${className}`}>{children}</div>;
export const Stat = ({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) => <Card className="relative overflow-hidden"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand opacity-80" /><p className="text-[0.8rem] font-medium text-mute">{label}</p><p className="num mt-1.5 font-display text-3xl leading-none text-ink">{value}</p>{sub && <p className="mt-2 text-sm text-mute">{sub}</p>}</Card>;
export function Progress({ value, label, tone = "moss" }: { value: number; label: string; tone?: "moss" | "ember" | "ochre" }) {
  const v = Math.max(0, Math.min(100, value)); const c = { moss: "bg-fresh", ember: "bg-warm", ochre: "bg-amber" }[tone];
  return <div role="progressbar" aria-label={label} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-paper2"><div className={`h-full rounded-full transition-all duration-500 ${c}`} style={{ width: `${v}%` }} /></div>;
}
const badgeTone = { neutral: ["bg-violetbg text-violet-deep", "bg-violet"], ok: ["bg-mossbg text-moss", "bg-teal"], warn: ["bg-ochrebg text-ochre", "bg-amber"], bad: ["bg-emberbg text-ember", "bg-coral"] } as const;
/** Status chip: the leading dot is the "waypoint" motif used across the product. */
export const Badge = ({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) =>
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none ${badgeTone[tone][0]}`}><span aria-hidden className={`h-1.5 w-1.5 rounded-full ${badgeTone[tone][1]}`} />{children}</span>;
export const DevNotice = ({ children }: { children: ReactNode }) => <p role="note" className="rounded-xl border border-amber/40 bg-ochrebg p-3 text-sm font-medium text-ochre">{children}</p>;

export function Toggle({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div><label htmlFor={id} className="text-sm font-medium">{label}</label>{hint && <p id={`${id}-h`} className="text-sm text-mute">{hint}</p>}</div>
      <button id={id} type="button" role="switch" aria-checked={checked} aria-describedby={hint ? `${id}-h` : undefined} disabled={disabled} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-50 ${checked ? "border-transparent bg-fresh" : "border-field bg-paper2"}`}><span aria-hidden className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_rgb(23_24_28/.35)] transition-all ${checked ? "left-[22px]" : "left-[2px]"}`} /></button>
    </div>
  );
}
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false); const toast = useToast();
  return <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch { toast("Could not copy. Select the text and copy it manually."); } }} className={`${btn.ghost} ${btn.sm}`}>{done ? <Check aria-hidden className="h-3.5 w-3.5" /> : <Copy aria-hidden className="h-3.5 w-3.5" />}{done ? "Copied" : label}</button>;
}
export function downloadText(name: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` })); const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 500);
}
export function Confirm({ open, title, children, confirmLabel = "Confirm", danger, onConfirm, onClose }: { open: boolean; title: string; children: ReactNode; confirmLabel?: string; danger?: boolean; onConfirm: () => void | Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  return <Modal open={open} title={title} onClose={onClose}><div className="text-mute">{children}</div>
    <div className="mt-6 flex flex-wrap justify-end gap-2"><button type="button" onClick={onClose} className={btn.ghost}>Cancel</button>
      <button type="button" disabled={busy} onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); } }} className={danger ? btn.danger : btn.primary}>{busy ? "Please wait…" : confirmLabel}</button></div></Modal>;
}
/** Inline error with a plan-upgrade link for HTTP 402. */
export function ErrorBanner({ error, title = "Something went wrong" }: { error: unknown; title?: string }) {
  if (!error) return null;
  return <ErrorState title={title}><span>{errMsg(error)} </span>{isPlanLimit(error) && <Link to="/app/settings/billing" className={btn.link}>View plans</Link>}</ErrorState>;
}
export function ProgressSteps({ steps, current }: { steps: string[]; current: number }) {
  return <ol aria-label="Progress" className="flex flex-wrap items-center gap-y-2 text-sm">{steps.map((s, i) => <li key={s} aria-current={i === current ? "step" : undefined} className={`flex items-center font-semibold ${i === current ? "text-violet" : i < current ? "text-moss" : "text-mute"}`}><span className={`mr-2 grid h-6 w-6 place-items-center rounded-full border text-xs transition-colors ${i < current ? "border-transparent bg-fresh text-white" : i === current ? "border-transparent bg-brand text-white shadow-glow" : "border-edge bg-surface"}`}>{i < current ? <Check aria-hidden className="h-3.5 w-3.5" /> : i + 1}</span><span className={i === current ? "" : "hidden sm:inline"}>{s}</span>{i < steps.length - 1 && <span aria-hidden className={`mx-3 h-px w-5 sm:w-8 ${i < current ? "bg-moss" : "bg-edge"}`} />}</li>)}</ol>;
}

/** Pipeline colours shared by every screen that shows an application status. */
export const statusTint: Record<string, { chip: string; dot: string; bar: string }> = {
  saved: { chip: "bg-paper2 text-mute", dot: "bg-field", bar: "bg-field" },
  preparing: { chip: "bg-violetbg text-violet-deep", dot: "bg-violet", bar: "bg-violet" },
  applied: { chip: "bg-indigobg text-indigo-deep", dot: "bg-indigo", bar: "bg-indigo" },
  assessment: { chip: "bg-ochrebg text-ochre", dot: "bg-amber", bar: "bg-amber" },
  interview: { chip: "bg-mossbg text-moss", dot: "bg-teal", bar: "bg-teal" },
  offer: { chip: "bg-mossbg text-moss", dot: "bg-teal", bar: "bg-fresh" },
  rejected: { chip: "bg-emberbg text-ember", dot: "bg-coral", bar: "bg-coral" },
  withdrawn: { chip: "bg-paper2 text-mute", dot: "bg-edge", bar: "bg-edge" },
};
export const StatusChip = ({ id, label }: { id: string; label: string }) => {
  const t = statusTint[id] ?? statusTint.saved;
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none ${t.chip}`}><span aria-hidden className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />{label}</span>;
};
