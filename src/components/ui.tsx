import { createContext, useContext, type ReactNode } from "react";
import { Check, AlertTriangle, CircleDashed } from "lucide-react";
import type { Row } from "../config/site";

export const CtaContext = createContext<(intent: string) => void>(() => {});
export const useCta = () => useContext(CtaContext);

const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform,filter] duration-150 active:translate-y-px";
const styles = {
  solid: "bg-brand text-white shadow-btn hover:brightness-110",
  accent: "bg-warm text-ink shadow-btn hover:brightness-105",
  ghost: "border border-edge bg-surface text-ink shadow-xs hover:border-violet/50 hover:bg-violetbg/60",
};
export function Cta({ intent, children, variant = "solid", className = "" }: { intent: string; children: ReactNode; variant?: keyof typeof styles; className?: string }) {
  const open = useCta();
  return <button type="button" onClick={() => open(intent)} className={`${base} ${styles[variant]} ${className}`}>{children}</button>;
}
export const LinkBtn = ({ href, children }: { href: string; children: ReactNode }) =>
  <a href={href} className={`${base} ${styles.ghost}`}>{children}</a>;

export const Eyebrow = ({ children }: { children: ReactNode }) =>
  <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-violet"><span aria-hidden className="h-2 w-2 rounded-full bg-brand" />{children}</p>;
export const H2 = ({ children }: { children: ReactNode }) =>
  <h2 className="font-display text-3xl leading-[1.06] sm:text-4xl lg:text-5xl">{children}</h2>;
export const Section = ({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) =>
  <section id={id} className={`px-5 py-16 sm:px-8 lg:py-24 ${className}`}><div className="mx-auto max-w-6xl">{children}</div></section>;

const tone = { ok: ["text-moss", Check], gap: ["text-ochre", CircleDashed], warn: ["text-ember", AlertTriangle] } as const;
export function Panel({ title, rows, foot }: { title: string; rows: Row[]; foot?: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-lift ring-brand">
      <figcaption className="flex items-center justify-between gap-2 border-b border-line bg-paper px-4 py-3 text-xs font-semibold">
        <span>{title}</span><span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">Illustrative</span>
      </figcaption>
      <dl className="divide-y divide-line">
        {rows.map((r) => {
          const t = r.tone ? tone[r.tone] : null; const Icon = t ? t[1] : null;
          return <div key={r.k} className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3 text-sm sm:grid-cols-[9rem_1fr]">
            <dt className="text-mute">{r.k}</dt>
            <dd className={`flex items-start gap-2 font-medium ${t ? t[0] : ""}`}>{Icon && <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />}<span>{r.v}</span></dd>
          </div>;
        })}
      </dl>
      {foot && <p className="border-t border-line px-4 py-2.5 text-xs text-mute">{foot}</p>}
    </figure>
  );
}
