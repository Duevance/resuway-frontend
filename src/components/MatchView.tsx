import { Check, CircleDashed, X } from "lucide-react";
import type { JobMatchResult } from "../types";
const icon = { matched: [Check, "text-moss", "Matched"], partial: [CircleDashed, "text-ochre", "Partial"], missing: [X, "text-ember", "Missing"] } as const;
export function MatchView({ res }: { res: JobMatchResult }) {
  return (
    <div className="rise space-y-5">
      {typeof res.score === "number" && <div className="relative flex items-center gap-5 overflow-hidden rounded-2xl bg-night p-5 text-white shadow-lift"><span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-teal/30 blur-2xl" /><div className="relative grid h-20 w-20 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#0fb5a4 ${Math.max(0, Math.min(100, res.score))}%, rgb(255 255 255 / 0.15) 0)` }}><div className="grid h-[4.4rem] w-[4.4rem] place-items-center rounded-full bg-[#221567]"><span className="num font-display text-2xl">{Math.round(res.score)}</span></div></div><div className="relative"><p className="font-display text-xl">Match score</p><p className="text-sm text-white/75">How closely your profile supports this role's requirements.</p></div></div>}
      {res.illustrative && <p className="rounded-xl border border-amber/40 bg-ochrebg p-3 text-sm font-medium text-ochre">Illustrative sample result from development data. It is not a real analysis.</p>}
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card">{res.requirements.map((r) => { const [I, c, l] = icon[r.status]; return <li key={r.name} className="flex gap-3 px-4 py-3 text-sm"><I aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${c}`} /><span><b>{r.name}</b> <span className={`font-semibold ${c}`}>({l})</span><br /><span className="text-mute">{r.explanation}{r.evidence && ` Evidence: ${r.evidence}.`}</span></span></li>; })}</ul>
      <section><h2 className="font-display text-xl">Strengths</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm marker:text-moss">{res.strengths.map((s) => <li key={s}>{s}</li>)}</ul></section>
      <section><h2 className="font-display text-xl">Suggestions</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm marker:text-violet">{res.suggestions.map((s) => <li key={s}>{s}</li>)}</ul></section>
    </div>
  );
}
