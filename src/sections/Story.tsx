import { useState } from "react";
import { problems, flow, features, steps } from "../config/site";
import type { ReactNode } from "react";
import { Eyebrow, H2, Section, Panel } from "../components/ui";
import { TruthGuardDemo, TwinDemo } from "../components/demos";
const visuals: Record<string, ReactNode> = { truth: <TruthGuardDemo />, twin: <TwinDemo /> };

export function Problem() {
  return (
    <Section className="bg-night text-white">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>The problem</Eyebrow>
          <h2 className="font-display text-3xl leading-[1.08] sm:text-4xl lg:text-5xl">Job searching is a second job, done in pieces.</h2>
          <p className="mt-6 max-w-md text-white/70">The tools exist, but none of them remember who you are.</p>
        </div>
        <ol className="divide-y divide-white/20 border-y border-white/20">
          {problems.map(([t, d]) => (
            <li key={t} className="grid grid-cols-[1.25rem_1fr] gap-4 py-7">
              <span aria-hidden className="mt-[0.7rem] h-2.5 w-2.5 rounded-full bg-coral shadow-[0_0_0_4px_rgb(255_94_77/0.25)]" />
              <div><h3 className="font-display text-xl sm:text-2xl">{t}</h3><p className="mt-2 text-white/70">{d}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

export function System() {
  const [i, setI] = useState(0);
  return (
    <Section id="product">
      <Eyebrow>One connected career system</Eyebrow>
      <H2>Build once. Everything else builds on it.</H2>
      <div role="tablist" aria-label="Career journey" className="mt-14 grid gap-0 sm:grid-cols-2 lg:grid-cols-6">
        {flow.map((s, k) => (
          <button key={s.n} role="tab" id={`flow-${k}`} aria-selected={i === k} aria-controls="flow-panel" onClick={() => setI(k)}
            className={`relative border-l-4 py-4 pl-4 pr-2 text-left transition-colors lg:border-l-0 lg:border-t-4 lg:pl-0 lg:pt-5 ${i === k ? "border-violet" : "border-line hover:border-violet/40"}`}>
            <span className="block text-xs font-medium text-mute">Step {k + 1}</span>
            <span className="font-display text-lg leading-tight lg:text-xl">{s.n}</span>
          </button>
        ))}
      </div>
      <div id="flow-panel" role="tabpanel" aria-labelledby={`flow-${i}`} className="mt-8 grid gap-6 rounded-2xl shadow-lift border border-line bg-surface p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
        <p className="font-display text-2xl leading-snug sm:text-3xl">{flow[i].d}</p>
        <p className="rounded-xl bg-mossbg px-4 py-2 text-sm font-semibold text-moss">{flow[i].out}</p>
      </div>
      <p className="mt-4 text-sm text-mute">Each step reads from your profile and writes back to it, so the system improves as you use it.</p>
    </Section>
  );
}

export function Features() {
  return (
    <Section id="features" className="bg-wash">
      <Eyebrow>Features</Eyebrow>
      <H2>Seven tools, one source of truth.</H2>
      <div className="mt-16 space-y-20 lg:space-y-28">
        {features.map((f, k) => (
          <article key={f.id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div className={k % 2 ? "lg:order-2" : ""}>
              <h3 className="font-display text-2xl sm:text-3xl">{f.name}</h3>
              <dl className="mt-6 space-y-4">
                {[["What it does", f.does], ["Why it matters", f.why], ["Your outcome", f.out]].map(([a, b]) => (
                  <div key={a}><dt className="text-[0.8rem] font-medium text-mute">{a}</dt><dd className="mt-1">{b}</dd></div>
                ))}
              </dl>
            </div>
            {visuals[f.id] ?? <Panel title={f.title} rows={f.rows} />}
          </article>
        ))}
      </div>
    </Section>
  );
}

export function How() {
  return (
    <Section id="how">
      <Eyebrow>How it works</Eyebrow>
      <H2>Start in minutes. No technical knowledge needed.</H2>
      <ol className="mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
        {steps.map(([t, d], k) => (
          <li key={t} className="relative border-t border-edge pt-6">
            <span aria-hidden className="absolute -top-3.5 left-0 grid h-7 w-7 place-items-center rounded-full bg-brand text-xs font-semibold text-white shadow-glow">{k + 1}</span>
            <h3 className="font-display text-xl">{t}</h3><p className="mt-3 text-mute">{d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
