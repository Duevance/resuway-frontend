import { useState } from "react";
import { Check, CircleDashed, ShieldCheck, RotateCcw } from "lucide-react";
import { Field, Select, Textarea, Spinner, ErrorState, EmptyState } from "./kit";

const PROFILE: Record<string, string> = { SQL: "Capstone: inventory queries", Python: "Coursework project", Excel: "Data internship", Dashboards: "Capstone dashboard", Reporting: "Internship weekly reports", Communication: "Intern stakeholder updates" };
const LEX: Record<string, string[]> = { SQL: ["sql", "postgres", "mysql"], Python: ["python", "pandas"], Excel: ["excel", "spreadsheet"], Dashboards: ["dashboard", "tableau", "power bi"], Reporting: ["report"], Statistics: ["statistic", "regression"], "A/B testing": ["a/b", "experiment"], Communication: ["stakeholder", "communicat", "non-technical"], Machine: ["machine learning", "ml "] };
const SAMPLES: Record<string, string> = {
  "": "",
  analyst: "We are hiring a junior data analyst. You will write SQL, build dashboards for stakeholders and apply basic statistics to explain trends.",
  ops: "Operations associate: maintain Excel reports, communicate with non-technical teams and run A/B testing on process changes.",
};

export function MatchDemo() {
  const [text, setText] = useState(SAMPLES.analyst); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ skill: string; ok: boolean }[] | "none" | null>(null);
  const run = () => {
    const t = text.trim();
    if (!t) return setErr("Paste a job description to analyse.");
    if (t.length < 40) return setErr(`Add a little more detail (${40 - t.length} more characters).`);
    setErr(""); setBusy(true); setRes(null);
    setTimeout(() => {
      const low = t.toLowerCase();
      const found = Object.keys(LEX).filter((k) => LEX[k].some((w) => low.includes(w))).map((skill) => ({ skill, ok: skill in PROFILE }));
      setRes(found.length ? found : "none"); setBusy(false);
    }, 800);
  };
  const matched = Array.isArray(res) ? res.filter((r) => r.ok).length : 0;
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <Field label="Sample posting" hint="Pick one, or paste your own text below.">{(p) => <Select {...p} defaultValue="analyst" onChange={(e) => { setText(SAMPLES[e.target.value]); setErr(""); setRes(null); }}><option value="analyst">Junior data analyst</option><option value="ops">Operations associate</option><option value="">Write my own</option></Select>}</Field>
        <Field label="Job description" error={err}>{(p) => <Textarea {...p} rows={6} value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder="Paste a job description here" />}</Field>
        <button type="button" onClick={run} disabled={busy} className="rounded-lg bg-brand shadow-btn px-6 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">Analyse match</button>
        <p className="text-xs text-mute">Runs entirely in your browser against a fictional sample profile. Nothing you type is sent anywhere. The real analysis arrives with the backend.</p>
      </div>
      <div aria-live="polite" className="min-h-[16rem]">
        {busy && <Spinner label="Reading the posting against the sample profile" />}
        {!busy && res === null && <EmptyState title="No analysis yet">Run the match to see requirement-by-requirement results.</EmptyState>}
        {res === "none" && <ErrorState title="No recognisable skills found">Try a posting that names specific tools or skills.</ErrorState>}
        {Array.isArray(res) && (
          <div className="rise overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
            <div className="border-b border-line bg-paper2 px-4 py-3"><p className="font-display text-2xl">{matched} of {res.length} requirements matched</p>
              <div className="mt-2 h-2 rounded-full bg-line" aria-hidden><div className="h-2 rounded-full bg-moss transition-all duration-700" style={{ width: `${(matched / res.length) * 100}%` }} /></div></div>
            <ul className="divide-y divide-line text-sm">{res.map((r) => (
              <li key={r.skill} className={`flex gap-3 px-4 py-3 ${r.ok ? "text-moss" : "text-ochre"}`}>{r.ok ? <Check aria-hidden className="mt-0.5 h-4 w-4" /> : <CircleDashed aria-hidden className="mt-0.5 h-4 w-4" />}
                <span><b>{r.skill}</b>: {r.ok ? `supported by “${PROFILE[r.skill]}” (sample)` : "not in the sample profile. A roadmap step would be suggested."}</span></li>))}</ul>
          </div>
        )}
      </div>
    </div>
  );
}

type Claim = { t: string; src?: string; state: "ok" | "flag" | "sourced" | "removed" };
const CLAIMS: Claim[] = [
  { t: "Built an inventory dashboard in a university capstone", src: "Profile: Capstone project", state: "ok" },
  { t: "Led a team of 10", state: "flag" },
  { t: "Cut reporting time by 40%", state: "flag" },
];
export function TruthGuardDemo() {
  const [c, setC] = useState(CLAIMS);
  const set = (i: number, state: Claim["state"]) => setC(c.map((x, k) => (k === i ? { ...x, state } : x)));
  const open = c.filter((x) => x.state === "flag").length;
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
      <figcaption className="flex items-center justify-between gap-2 border-b border-line bg-mossbg px-4 py-2.5 text-xs font-semibold text-moss"><span className="flex items-center gap-2"><ShieldCheck aria-hidden className="h-4 w-4" />TruthGuard review (sample)</span><span className="rounded-xl bg-night px-1.5 py-0.5 text-[11px] font-medium text-white">Interactive demo</span></figcaption>
      <ul className="divide-y divide-line text-sm">
        {c.map((x, i) => (
          <li key={x.t} className={`px-4 py-3 ${x.state === "removed" ? "opacity-50" : ""}`}>
            <p className={x.state === "removed" ? "line-through" : "font-medium"}>{x.t}</p>
            {x.state === "ok" && <p className="mt-1 text-moss">Supported. {x.src}</p>}
            {x.state === "sourced" && <p className="mt-1 text-moss">Confirmed by you. Source added to your profile.</p>}
            {x.state === "removed" && <p className="mt-1 text-mute">Removed from this draft.</p>}
            {x.state === "flag" && <div className="mt-2 flex flex-wrap items-center gap-2"><span className="text-ember">No source in your profile.</span>
              <button type="button" onClick={() => set(i, "sourced")} className="rounded-lg border border-line px-3 py-1 text-xs font-semibold hover:bg-paper2/70">I can confirm this</button>
              <button type="button" onClick={() => set(i, "removed")} className="rounded-lg border border-edge px-3 py-1 text-xs font-semibold hover:bg-paper2/70">Remove</button></div>}
          </li>))}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-xs" aria-live="polite">
        <span className={open ? "text-ember" : "text-moss"}>{open ? `${open} claim${open > 1 ? "s" : ""} need your attention` : "Every remaining claim is supported by you."}</span>
        <button type="button" onClick={() => setC(CLAIMS)} className="inline-flex items-center gap-1 text-mute hover:text-violet"><RotateCcw aria-hidden className="h-3 w-3" />Reset</button>
      </div>
    </figure>
  );
}

const TASKS = ["Job description saved", "Match reviewed", "Resume tailored", "Cover letter edited", "Interview practised", "Application submitted by you"];
export function TwinDemo() {
  const [done, setDone] = useState<boolean[]>([true, true, false, false, false, false]);
  const n = done.filter(Boolean).length;
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
      <figcaption className="flex items-center justify-between gap-2 border-b border-line bg-paper2 px-4 py-2.5 text-xs font-semibold"><span>Application: Data Analyst (sample)</span><span className="rounded-xl bg-night px-1.5 py-0.5 text-[11px] font-medium text-white">Interactive demo</span></figcaption>
      <div className="px-4 pt-4"><div className="flex justify-between text-xs font-semibold"><span>Progress</span><span aria-live="polite">{n} of {TASKS.length}</span></div>
        <div className="mt-2 h-2 rounded-full bg-line" aria-hidden><div className="h-2 rounded-full bg-fresh transition-all duration-500" style={{ width: `${(n / TASKS.length) * 100}%` }} /></div></div>
      <ul className="mt-2 divide-y divide-line text-sm">{TASKS.map((t, i) => (
        <li key={t}><label className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-paper"><input type="checkbox" checked={done[i]} onChange={() => setDone(done.map((d, k) => (k === i ? !d : d)))} className="h-4 w-4" /><span className={done[i] ? "text-mute line-through" : "font-medium"}>{t}</span></label></li>))}</ul>
    </figure>
  );
}
