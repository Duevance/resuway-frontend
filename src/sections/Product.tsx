import { useState } from "react";
import { Check } from "lucide-react";
import { previews, pricing, site } from "../config/site";
import { Cta, Eyebrow, H2, Panel, Section } from "../components/ui";
import { Tabs } from "../components/kit";
import { MatchDemo } from "../components/demos";

export function Preview() {
  const tabs = [
    { id: "try", label: "Try job match", content: <MatchDemo /> },
    ...previews.map((p) => ({ id: p.id, label: p.tab, content: <div className="max-w-3xl"><Panel title={p.title} rows={p.rows} foot={p.foot} /></div> })),
  ];
  return (
    <Section className="bg-paper2">
      <Eyebrow>Product experience</Eyebrow>
      <H2>See the workspace. Try the match.</H2>
      <p className="mt-4 mb-10 max-w-xl text-mute">All data is fictional sample content to show how screens work. It is not a customer result.</p>
      <Tabs label="Product preview" tabs={tabs} />
    </Section>
  );
}

const fmt = (n: number) => (n === 0 ? "$0" : `$${n.toFixed(2)}`);
const intents = site.intents as Record<string, string>;

export function Pricing() {
  const [annual, setAnnual] = useState(false);
  const [sel, setSel] = useState("free");
  const plan = pricing.plans.find((p) => p.id === sel)!;
  const yearly = (id: string) => annual && id === "plus";
  return (
    <Section id="pricing">
      <Eyebrow>Pricing</Eyebrow>
      <H2>Clear prices. Clear inclusions.</H2>
      <p className="mt-4 text-sm font-medium text-ochre">{pricing.note}</p>
      {pricing.annualEnabled && (
        <div role="group" aria-label="Billing period" className="mt-8 inline-flex rounded-xl border border-line bg-paper2 p-1 text-sm font-semibold">
          {([["Monthly", false], ["Annual", true]] as const).map(([l, v]) => (
            <button key={l} type="button" aria-pressed={annual === v} onClick={() => setAnnual(v)} className={`rounded-lg px-5 py-2 transition-colors ${annual === v ? "bg-surface text-ink shadow-card" : "text-mute hover:text-ink"}`}>{l}</button>
          ))}
        </div>
      )}
      <div role="radiogroup" aria-label="Choose a plan" className="mt-10 grid gap-6 lg:grid-cols-3">
        {pricing.plans.map((p) => {
          const on = sel === p.id; const dark = p.featured;
          return (
            <div key={p.id} className={`flex flex-col rounded-2xl border p-7 transition-shadow ${dark ? "bg-night text-white" : "bg-surface"} ${on ? "border-violet ring-2 ring-violet/25 shadow-glow" : dark ? "border-ink shadow-lift" : "border-line shadow-card hover:border-violet/40"}`}>
              <button type="button" role="radio" aria-checked={on} onClick={() => setSel(p.id)} className="flex items-center justify-between text-left">
                <h3 className="font-display text-2xl">{p.name}</h3>
                <span aria-hidden className={`grid h-5 w-5 place-items-center rounded-full border-2 ${on ? "border-transparent bg-brand text-white" : "border-current/50"}`}>{on && <Check className="h-3 w-3" />}</span>
              </button>
              <p className="num mt-4 font-display text-5xl">{fmt(yearly(p.id) ? p.annual : p.price)}</p>
              <p className={`mt-1 text-sm ${dark ? "text-white/70" : "text-mute"}`}>{yearly(p.id) ? "per year, billed once (12 × monthly price)" : p.unit}</p>
              <p className={`mt-5 text-sm ${dark ? "text-white/80" : "text-mute"}`}>{p.blurb}</p>
              <ul className="my-6 flex-1 space-y-3 text-sm">{p.items.map((it) => <li key={it} className="flex gap-2"><Check aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-teal" : "text-moss"}`} />{it}</li>)}</ul>
              <Cta intent={intents[p.intent] ?? p.cta} variant={dark ? "accent" : "ghost"} className="w-full">{p.cta}</Cta>
            </div>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-6 flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm"><b>Selected: {plan.name}</b>, {fmt(yearly(plan.id) ? plan.annual : plan.price)} {yearly(plan.id) ? "per year" : plan.unit}. Plans are selected after you create an account; payment is handled by the billing provider.</p>
        <Cta intent={intents[plan.intent] ?? plan.cta}>{plan.cta}</Cta>
      </div>
    </Section>
  );
}
