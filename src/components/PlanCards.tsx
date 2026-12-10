import { Check } from "lucide-react";
import { pricing } from "../config/site";
import type { PlanId } from "../types";

export const money = (n: number) => (n === 0 ? "$0" : `$${n.toFixed(2)}`);
export function BillingToggle({ annual, onChange }: { annual: boolean; onChange: (v: boolean) => void }) {
  return (
    <div role="group" aria-label="Billing period" className="inline-flex rounded-xl border border-line bg-violetbg/60 p-1 text-sm font-semibold">
      {([["Monthly", false], ["Annual", true]] as const).map(([l, v]) => <button key={l} type="button" aria-pressed={annual === v} onClick={() => onChange(v)} className={`rounded-lg px-5 py-2 transition-colors ${annual === v ? "bg-surface text-violet shadow-card" : "text-mute hover:text-ink"}`}>{l}</button>)}
    </div>
  );
}
/** Plan cards shared by the public pricing page and the in-app billing page. */
export function PlanCards({ annual, current, onChoose, busyPlan }: { annual: boolean; current?: PlanId; onChoose: (id: PlanId) => void; busyPlan?: PlanId | null }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {pricing.plans.map((p) => {
        const dark = p.featured; const yearly = annual && p.id === "plus"; const isCurrent = current === p.id;
        return (
          <div key={p.id} className={`flex flex-col rounded-2xl border p-7 ${dark ? "border-transparent bg-night text-white shadow-lift" : "border-line bg-surface shadow-card"} ${isCurrent ? "!border-teal ring-2 ring-teal/30" : ""}`}>
            <div className="flex items-center justify-between"><h3 className="font-display text-2xl">{p.name}</h3>{isCurrent && <span className="rounded-full bg-teal px-2.5 py-1 text-xs font-bold text-ink">Current plan</span>}</div>
            <p className="num mt-4 font-display text-5xl">{money(yearly ? p.annual : p.price)}</p>
            <p className={`mt-1 text-sm ${dark ? "text-white/70" : "text-mute"}`}>{yearly ? "per year, billed once (12 × monthly price)" : p.unit}</p>
            <p className={`mt-5 text-sm ${dark ? "text-white/80" : "text-mute"}`}>{p.blurb}</p>
            <ul className="my-6 flex-1 space-y-3 text-sm">{p.items.map((it) => <li key={it} className="flex gap-2"><Check aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-teal" : "text-moss"}`} />{it}</li>)}</ul>
            <button type="button" disabled={isCurrent || busyPlan === p.id} onClick={() => onChoose(p.id as PlanId)}
              className={`rounded-xl px-6 py-3 text-sm font-semibold transition disabled:opacity-60 ${dark ? "bg-warm text-ink shadow-btn hover:brightness-105" : "border border-edge bg-surface shadow-xs hover:border-violet/50 hover:bg-violetbg/60"}`}>
              {isCurrent ? "Your current plan" : busyPlan === p.id ? "Please wait…" : p.cta}</button>
          </div>
        );
      })}
    </div>
  );
}
