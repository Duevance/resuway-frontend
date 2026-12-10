import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Plus, X } from "lucide-react";
import { Brand } from "../../components/Brand";
import { Field, Input, Spinner } from "../../components/kit";
import { ErrorBanner, ProgressSteps, btn, useTitle } from "../../components/common";
import { onboardingApi } from "../../api/onboarding";
import { onboardingOptions as O } from "../../config/content";
import { useAuth } from "../../contexts/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { OnboardingAnswers } from "../../types";

const STEPS = ["Goal", "Background", "Target", "Skills", "Review"];
const empty: OnboardingAnswers = { goal: "", experienceLevel: "", targetRole: "", industry: "", location: "", workMode: "", skills: [], seekingTimeline: "" };
const Choice = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) =>
  <button type="button" role="radio" aria-checked={on} onClick={onClick} className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-[border-color,box-shadow,background-color] ${on ? "border-violet bg-violetbg/60 shadow-card ring-2 ring-violet/20" : "border-edge bg-white/70 hover:border-violet/40 hover:bg-surface"}`}><span>{children}</span><span aria-hidden className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors ${on ? "border-transparent bg-brand" : "border-edge"}`}>{on && <span className="h-1.5 w-1.5 rounded-full bg-surface" />}</span></button>;

export default function Onboarding() {
  useTitle("Welcome");
  const { user, setUser } = useAuth(); const nav = useNavigate(); const { data, loading } = useAsync((s) => onboardingApi.get(s), []);
  const [a, setA] = useState<OnboardingAnswers>(empty); const [step, setStep] = useState(0);
  // Keep progress writes ordered, but never make the user wait for them to navigate.
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve()); const [skill, setSkill] = useState(""); const [err, setErr] = useState<unknown>(null); const [busy, setBusy] = useState(false); const [stepErr, setStepErr] = useState("");
  useEffect(() => { if (data && !data.complete) { setA({ ...empty, ...data.answers }); setStep(Math.min(data.step, STEPS.length - 1)); } }, [data]);
  if (!user) return <Navigate to="/login" replace />;
  if (user.onboardingComplete) return <Navigate to="/app" replace />;
  if (loading) return <div className="grid min-h-screen place-items-center"><Spinner label="Loading" /></div>;
  const set = <K extends keyof OnboardingAnswers>(k: K, v: OnboardingAnswers[K]) => setA((x) => ({ ...x, [k]: v }));
  const addSkill = (s: string) => { const t = s.trim(); if (t && !a.skills.some((x) => x.toLowerCase() === t.toLowerCase())) set("skills", [...a.skills, t]); setSkill(""); };
  const required = (): string => step === 0 && !a.goal ? "Choose a goal to continue." : step === 1 && !a.experienceLevel ? "Choose the option closest to you." : step === 2 && !a.targetRole.trim() ? "Enter the role you are aiming for." : "";
  const persist = (to: number, answers: OnboardingAnswers) => {
    saveQueue.current = saveQueue.current.catch(() => undefined).then(() => onboardingApi.save(to, answers)).catch(() => undefined);
  };
  const next = () => {
    const e = required(); setStepErr(e); if (e) return;
    const to = step + 1;
    // Navigate immediately; persist this exact step snapshot in the background.
    setStep(to);
    persist(to, a);
  };
  const back = () => { setStepErr(""); setStep(step - 1); };
  const finish = async () => { setBusy(true); setErr(null); try { setUser(await onboardingApi.complete(a)); nav("/app", { replace: true }); } catch (x) { setErr(x); setBusy(false); } };
  const skip = async () => { setBusy(true); setErr(null); try { setUser(await onboardingApi.complete({ ...empty, ...a })); nav("/app/profile", { replace: true }); } catch (x) { setErr(x); setBusy(false); } };
  return (
    <div className="relative mx-auto min-h-screen max-w-2xl px-5 py-8 sm:py-12"><span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-wash opacity-70 [mask-image:linear-gradient(#000,transparent)]" />
      <div className="flex items-center justify-between"><Link to="/" className="flex items-center gap-2.5 font-display text-xl font-semibold"><Brand className="h-8" /></Link><button type="button" onClick={skip} disabled={busy} className="text-sm font-semibold text-mute underline decoration-edge underline-offset-4 hover:text-violet">Skip for now</button></div>
      <div className="mt-8"><ProgressSteps steps={STEPS} current={step} /></div>
      <section aria-labelledby="ob-h" className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-lift sm:p-8">
        {step === 0 && <><h1 id="ob-h" className="font-display text-3xl leading-[1.1] sm:text-4xl">What brings you here, {user.name.split(" ")[0]}?</h1><p className="mt-2 text-mute">This helps us set up your workspace. You can change everything later.</p>
          <div role="radiogroup" aria-label="Goal" className="mt-6 grid gap-3 sm:grid-cols-2">{O.goals.map((g) => <Choice key={g} on={a.goal === g} onClick={() => set("goal", g)}>{g}</Choice>)}</div></>}
        {step === 1 && <><h1 id="ob-h" className="font-display text-3xl leading-[1.1] sm:text-4xl">Where are you in your career?</h1>
          <div role="radiogroup" aria-label="Experience level" className="mt-6 grid gap-3 sm:grid-cols-2">{O.levels.map(([v, l]) => <Choice key={v} on={a.experienceLevel === v} onClick={() => set("experienceLevel", v as OnboardingAnswers["experienceLevel"])}>{l}</Choice>)}</div>
          <div className="mt-6"><Field label="How soon are you looking?">{(p) => <select {...p} value={a.seekingTimeline} onChange={(e) => set("seekingTimeline", e.target.value)} className="w-full rounded-lg border border-field bg-surface px-3 py-2.5 text-sm shadow-xs hover:border-violet/60 focus-visible:border-violet focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-violet/20"><option value="">Select (optional)</option>{O.timelines.map((t) => <option key={t}>{t}</option>)}</select>}</Field></div></>}
        {step === 2 && <><h1 id="ob-h" className="font-display text-3xl leading-[1.1] sm:text-4xl">What are you aiming for?</h1>
          <div className="mt-6 space-y-4"><Field label="Target role" error={stepErr}>{(p) => <Input {...p} aria-invalid={!!stepErr} value={a.targetRole} onChange={(e) => set("targetRole", e.target.value)} placeholder="For example: Junior Data Analyst" />}</Field>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Industry (optional)">{(p) => <Input {...p} value={a.industry} onChange={(e) => set("industry", e.target.value)} />}</Field><Field label="Location (optional)">{(p) => <Input {...p} value={a.location} onChange={(e) => set("location", e.target.value)} />}</Field></div>
            <div><p className="mb-1.5 text-sm font-semibold">Work style</p><div role="radiogroup" aria-label="Work style" className="grid gap-3 sm:grid-cols-4">{O.workModes.map(([v, l]) => <Choice key={v} on={a.workMode === v} onClick={() => set("workMode", v as OnboardingAnswers["workMode"])}>{l}</Choice>)}</div></div></div></>}
        {step === 3 && <><h1 id="ob-h" className="font-display text-3xl leading-[1.1] sm:text-4xl">Which skills do you genuinely have?</h1><p className="mt-2 text-mute">Add only skills you can back up. They start as unverified until you attach evidence in your profile.</p>
          <div className="mt-5 flex flex-wrap gap-2" aria-label="Suggested skills">{O.suggestedSkills.filter((s) => !a.skills.includes(s)).map((s) => <button key={s} type="button" onClick={() => addSkill(s)} className="inline-flex items-center gap-1 rounded-full border border-edge bg-surface px-3 py-1.5 text-sm font-semibold transition-colors hover:border-violet/50 hover:bg-violetbg/60"><Plus aria-hidden className="h-3.5 w-3.5" />{s}</button>)}</div>
          <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); addSkill(skill); }}><div className="flex-1"><Field label="Add another skill">{(p) => <Input {...p} value={skill} onChange={(e) => setSkill(e.target.value)} />}</Field></div><button type="submit" className={`${btn.ghost} self-end`}>Add</button></form>
          <ul aria-label="Your skills" className="mt-4 flex flex-wrap gap-2">{a.skills.map((s) => <li key={s} className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-sm font-semibold text-white shadow-btn">{s}<button type="button" aria-label={`Remove ${s}`} onClick={() => set("skills", a.skills.filter((x) => x !== s))}><X aria-hidden className="h-3.5 w-3.5" /></button></li>)}</ul></>}
        {step === 4 && <><h1 id="ob-h" className="font-display text-3xl leading-[1.1] sm:text-4xl">Ready to start</h1><p className="mt-2 text-mute">We will set up your career profile with this. Review it, then go to your workspace.</p>
          <dl className="mt-6 divide-y divide-line overflow-hidden rounded-2xl shadow-card border border-line bg-surface text-sm">{([["Goal", a.goal], ["Experience", O.levels.find(([v]) => v === a.experienceLevel)?.[1]], ["Target role", a.targetRole], ["Industry", a.industry], ["Location", a.location], ["Work style", O.workModes.find(([v]) => v === a.workMode)?.[1]], ["Skills", a.skills.join(", ")]] as const).map(([k, v]) => <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3"><dt className="text-mute">{k}</dt><dd className="font-semibold">{v || "Not set"}</dd></div>)}</dl>
          {err != null && <div className="mt-4"><ErrorBanner error={err} title="Could not finish setup" /></div>}</>}
        <div className="mt-8 flex gap-3">
          {step > 0 && <button type="button" onClick={back} disabled={busy} className={btn.ghost}>Back</button>}
          {step < 4 ? <button type="button" onClick={next} className={btn.primary}>Continue</button> : <button type="button" onClick={finish} disabled={busy} className={btn.accent}>{busy ? "Setting up…" : "Go to my workspace"}</button>}
        </div>
      </section>
    </div>
  );
}
