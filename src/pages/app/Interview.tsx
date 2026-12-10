import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, Mic, Plus, Star, Trash2, MessageSquareText } from "lucide-react";
import { interviewApi } from "../../api/interview";
import { applicationsApi } from "../../api/applications";
import { useAsync } from "../../hooks/useAsync";
import { useProfile, useUnsavedWarning } from "../../hooks/useProfile";
import { EmptyState, ErrorState, Field, Input, Modal, Select, Spinner, Tabs, Textarea, useToast } from "../../components/kit";
import { Skeleton } from "../../components/Skeleton";
import { TruthGuardPanel, useTruthGuard } from "../../components/TruthGuard";
import { Badge, Card, Confirm, DevNotice, ErrorBanner, PageHeader, Progress, Stat, btn, useReport, useTitle } from "../../components/common";
import { fmtDate } from "../../utils/storage";
import type { InterviewPrep, MockFeedback, MockMode, MockSession, PrepQuestion, QuestionCategory } from "../../types";

const CAT: Record<QuestionCategory, string> = { behavioural: "Behavioural", technical: "Technical", role: "Role", motivation: "Motivation" };
const MODES: [MockMode, string, string][] = [["mixed", "Mixed", "Motivation, technical and behavioural questions"], ["behavioural", "Behavioural", "Stories about how you work"], ["technical", "Technical", "Questions about tools and skills"]];
const scoreTone = (n: number) => (n >= 70 ? "ok" : n >= 45 ? "warn" : "bad") as "ok" | "warn" | "bad";
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// ------------------------------------------------------------------ hub
function GenerateForm({ onDone }: { onDone: (p: InterviewPrep) => void }) {
  const [sp] = useSearchParams(); const apps = useAsync((s) => applicationsApi.list(s), []);
  const [appId, setAppId] = useState(sp.get("applicationId") ?? ""); const [role, setRole] = useState(""); const [company, setCompany] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState<unknown>(null); const [fe, setFe] = useState("");
  return (
    <form noValidate className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (!appId && !role.trim()) return setFe("Choose an application or enter a role."); setFe(""); setBusy(true); setErr(null); try { onDone(await interviewApi.generatePrep({ applicationId: appId || undefined, role: role.trim() || undefined, company: company.trim() || undefined })); } catch (x) { setErr(x); setBusy(false); } }}>
      {err != null && <ErrorBanner error={err} title="Could not build the question set" />}
      <Field label="Application" hint="Questions use the application's job description and your profile.">{(p) => <Select {...p} value={appId} onChange={(e) => setAppId(e.target.value)}><option value="">No application: use a role instead</option>{(apps.data ?? []).map((a) => <option key={a.id} value={a.id}>{a.title}, {a.company}</option>)}</Select>}</Field>
      {!appId && <div className="grid gap-4 sm:grid-cols-2"><Field label="Role" error={fe}>{(p) => <Input {...p} value={role} onChange={(e) => setRole(e.target.value)} />}</Field><Field label="Company (optional)">{(p) => <Input {...p} value={company} onChange={(e) => setCompany(e.target.value)} />}</Field></div>}
      <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>{busy ? "Building…" : "Build question set"}</button>
    </form>
  );
}
function StartForm({ onDone }: { onDone: (s: MockSession) => void }) {
  const [sp] = useSearchParams(); const apps = useAsync((s) => applicationsApi.list(s), []);
  const [appId, setAppId] = useState(sp.get("applicationId") ?? ""); const [role, setRole] = useState(""); const [mode, setMode] = useState<MockMode>("mixed"); const [count, setCount] = useState(5); const [busy, setBusy] = useState(false); const [err, setErr] = useState<unknown>(null); const [fe, setFe] = useState("");
  return (
    <form noValidate className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (!appId && !role.trim()) return setFe("Choose an application or enter a role."); setFe(""); setBusy(true); setErr(null); try { onDone(await interviewApi.startSession({ applicationId: appId || undefined, role: role.trim() || undefined, mode, count })); } catch (x) { setErr(x); setBusy(false); } }}>
      {err != null && <ErrorBanner error={err} title="Could not start the interview" />}
      <Field label="Practise for">{(p) => <Select {...p} value={appId} onChange={(e) => setAppId(e.target.value)}><option value="">A role I type in</option>{(apps.data ?? []).map((a) => <option key={a.id} value={a.id}>{a.title}, {a.company}</option>)}</Select>}</Field>
      {!appId && <Field label="Role" error={fe}>{(p) => <Input {...p} value={role} onChange={(e) => setRole(e.target.value)} />}</Field>}
      <fieldset><legend className="mb-1.5 text-sm font-semibold">Mode</legend><div className="grid gap-2">{MODES.map(([v, l, d]) => <label key={v} className={`flex cursor-pointer items-start gap-2 rounded-xl border-2 p-3 text-sm transition-colors ${mode === v ? "border-violet bg-violetbg" : "border-edge hover:border-violet/40"}`}><input type="radio" name="mode" checked={mode === v} onChange={() => setMode(v)} className="mt-1" /><span><b>{l}</b><br /><span className="text-mute">{d}</span></span></label>)}</div></fieldset>
      <Field label="Number of questions">{(p) => <Select {...p} value={count} onChange={(e) => setCount(Number(e.target.value))}>{[3, 5, 8].map((n) => <option key={n} value={n}>{n}</option>)}</Select>}</Field>
      <button type="submit" disabled={busy} className={`${btn.accent} w-full`}>{busy ? "Starting…" : "Start interview"}</button>
    </form>
  );
}

export function InterviewHub() {
  useTitle("Interview"); const nav = useNavigate(); const report = useReport();
  const preps = useAsync((s) => interviewApi.listPreps(s), []); const sess = useAsync((s) => interviewApi.listSessions(s), []); const apps = useAsync((s) => applicationsApi.list(s), []);
  const [sp] = useSearchParams(); const [gen, setGen] = useState(false); const [start, setStart] = useState(sp.get("start") === "1"); const [delPrep, setDelPrep] = useState<InterviewPrep | null>(null); const [delSess, setDelSess] = useState<MockSession | null>(null);
  const appName = (id?: string) => { const a = apps.data?.find((x) => x.id === id); return a ? `${a.title}, ${a.company}` : null; };
  const done = (sess.data ?? []).filter((s) => s.status === "complete");
  const avg = done.length ? Math.round(done.reduce((a, s) => a + (s.summary?.overall ?? 0), 0) / done.length) : null;
  const prepsTab = (
    <div>
      {preps.loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}{preps.error && <ErrorState title="Could not load question sets"><span>{preps.error} </span><button type="button" onClick={preps.reload} className={btn.link}>Try again</button></ErrorState>}
      {preps.data?.length === 0 && <EmptyState title="No question sets yet" action={<button type="button" onClick={() => setGen(true)} className={btn.primary}><Plus aria-hidden className="h-4 w-4" />Build your first set</button>}>Question sets are built from a job description and your own background, with room for your answers.</EmptyState>}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{preps.data?.map((p) => { const answered = p.questions.filter((q) => q.answer.trim()).length; return (
        <li key={p.id} className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-lift"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-fresh" /><span aria-hidden className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-wash text-violet"><MessageSquareText className="h-5 w-5" /></span><Link to={`/app/interview/prep/${p.id}`} className="font-display text-xl leading-tight hover:text-violet">{p.role}{p.company ? `, ${p.company}` : ""}</Link>
          <p className="text-sm text-mute">{appName(p.applicationId) ? `Application: ${appName(p.applicationId)}` : "General practice"} · Updated {fmtDate(p.updatedAt)}</p>
          <div className="mt-3"><Progress value={(answered / Math.max(1, p.questions.length)) * 100} label="Answers drafted" /><p className="mt-1 text-xs text-mute">{answered} of {p.questions.length} answers drafted</p></div>
          <div className="mt-3 flex gap-2"><Link to={`/app/interview/prep/${p.id}`} className={`${btn.primary} ${btn.sm}`}>Open</Link><button type="button" aria-label={`Delete question set ${p.role}`} onClick={() => setDelPrep(p)} className="ml-auto rounded-lg p-2 transition-colors hover:bg-emberbg"><Trash2 aria-hidden className="h-4 w-4 text-ember" /></button></div></li>); })}</ul>
    </div>);
  const mockTab = (
    <div>
      {sess.loading && <Skeleton className="h-24" />}{sess.error && <ErrorState title="Could not load sessions"><span>{sess.error} </span><button type="button" onClick={sess.reload} className={btn.link}>Try again</button></ErrorState>}
      {sess.data?.length === 0 && <EmptyState title="No mock interviews yet" action={<button type="button" onClick={() => setStart(true)} className={btn.accent}><Mic aria-hidden className="h-4 w-4" />Start a mock interview</button>}>Answer questions one at a time, with a timer and feedback on each answer.</EmptyState>}
      <ul className="divide-y divide-line overflow-hidden rounded-2xl shadow-card border border-line bg-surface">{sess.data?.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm transition-colors hover:bg-violetbg/40"><div><Link to={`/app/interview/mock/${s.id}`} className="font-semibold hover:text-violet hover:underline">{s.role}</Link><p className="text-mute">{MODES.find(([v]) => v === s.mode)?.[1]} · {s.turns.length} questions · {fmtDate(s.startedAt)}</p></div>
          <div className="flex items-center gap-3">{s.status === "complete" ? <Badge tone={scoreTone(s.summary?.overall ?? 0)}>Score {s.summary?.overall ?? 0}</Badge> : <Badge tone="warn">In progress</Badge>}<Link to={`/app/interview/mock/${s.id}`} className={`${btn.ghost} ${btn.sm}`}>{s.status === "complete" ? "Review" : "Resume"}</Link><button type="button" aria-label={`Delete session ${s.role}`} onClick={() => setDelSess(s)} className="rounded-lg p-2 transition-colors hover:bg-emberbg"><Trash2 aria-hidden className="h-4 w-4 text-ember" /></button></div></li>))}</ul>
    </div>);
  return (
    <div>
      <PageHeader eyebrow="Interview Intelligence" title="Interview preparation" actions={<><button type="button" onClick={() => setGen(true)} className={btn.ghost}><Plus aria-hidden className="h-4 w-4" />New question set</button><button type="button" onClick={() => setStart(true)} className={btn.accent}><Mic aria-hidden className="h-4 w-4" />Start mock interview</button></>}>Prepare role-specific questions, draft your answers, then rehearse them one at a time.</PageHeader>
      <div className="mb-6 grid gap-4 sm:grid-cols-3"><Stat label="Question sets" value={preps.data?.length ?? "–"} /><Stat label="Mock interviews done" value={done.length} /><Stat label="Average score" value={avg ?? "–"} sub={avg === null ? "Complete a mock interview" : "Rule-based, development only"} /></div>
      <Tabs label="Interview sections" tabs={[{ id: "prep", label: "Question sets", content: prepsTab }, { id: "mock", label: "Mock interviews", content: mockTab }]} />
      <Modal open={gen} title="New question set" onClose={() => setGen(false)}><GenerateForm onDone={(p) => nav(`/app/interview/prep/${p.id}`)} /></Modal>
      <Modal open={start} title="Start a mock interview" onClose={() => setStart(false)}><StartForm onDone={(s) => nav(`/app/interview/mock/${s.id}`)} /></Modal>
      <Confirm open={!!delPrep} danger confirmLabel="Delete" title="Delete this question set?" onClose={() => setDelPrep(null)} onConfirm={async () => { try { await interviewApi.removePrep(delPrep!.id); preps.reload(); setDelPrep(null); } catch (e) { report(e); } }}>Your drafted answers will be removed.</Confirm>
      <Confirm open={!!delSess} danger confirmLabel="Delete" title="Delete this session?" onClose={() => setDelSess(null)} onConfirm={async () => { try { await interviewApi.removeSession(delSess!.id); sess.reload(); setDelSess(null); } catch (e) { report(e); } }}>The recorded answers and feedback will be removed.</Confirm>
    </div>
  );
}

// ------------------------------------------------------------------ prep editor
function QuestionCard({ q, profile, onChange, onRemove }: { q: PrepQuestion; profile: ReturnType<typeof useProfile>["profile"]; onChange: (q: PrepQuestion) => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false); const linked = profile?.items.find((i) => i.id === q.linkedItemId); const g = useTruthGuard(q.answer, profile);
  const star = q.star ?? { situation: "", task: "", action: "", result: "" };
  const fromStar = () => onChange({ ...q, answer: [star.situation, star.task, star.action, star.result].map((s) => s.trim()).filter(Boolean).join(" ") });
  return (
    <li className="rounded-2xl shadow-card border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3"><div><Badge>{CAT[q.category]}</Badge><p className="mt-2 font-semibold">{q.text}</p>{q.tip && <p className="mt-1 text-sm text-mute">{q.tip}</p>}
        {linked && <p className="mt-1 text-xs font-semibold text-moss">From your profile: {linked.title}{linked.subtitle ? `, ${linked.subtitle}` : ""}</p>}</div>
        <div className="flex shrink-0 gap-1"><button type="button" aria-pressed={q.starred} aria-label={q.starred ? "Remove star" : "Star this question"} onClick={() => onChange({ ...q, starred: !q.starred })} className="rounded-lg p-2 text-mute transition-colors hover:bg-violetbg hover:text-violet"><Star aria-hidden className={`h-4 w-4 ${q.starred ? "fill-ochre text-ochre" : ""}`} /></button>
          <button type="button" aria-label="Remove question" onClick={onRemove} className="rounded-lg p-2 transition-colors hover:bg-emberbg"><Trash2 aria-hidden className="h-4 w-4 text-ember" /></button></div></div>
      <div className="mt-3"><Field label="Your answer">{(p) => <Textarea {...p} rows={4} value={q.answer} onChange={(e) => onChange({ ...q, answer: e.target.value })} />}</Field></div>
      {q.category === "behavioural" && <><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 text-sm font-semibold text-violet underline decoration-violet/30 decoration-2 underline-offset-4 hover:text-violet-deep hover:decoration-violet">{open ? "Hide" : "Use"} the STAR helper</button>
        {open && <div className="mt-3 grid gap-3 rounded-xl bg-paper2 p-3 sm:grid-cols-2">{(["situation", "task", "action", "result"] as const).map((k) => <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>{(p) => <Textarea {...p} rows={2} value={star[k]} onChange={(e) => onChange({ ...q, star: { ...star, [k]: e.target.value } })} />}</Field>)}<div className="sm:col-span-2"><button type="button" onClick={fromStar} className={`${btn.ghost} ${btn.sm}`}>Combine into my answer</button></div></div>}</>}
      {q.answer.trim() && g.flags.length > 0 && <div className="mt-3"><TruthGuardPanel g={g} /></div>}
    </li>
  );
}
export function PrepEditor() {
  const { id = "" } = useParams(); const nav = useNavigate(); const toast = useToast(); const report = useReport(); const { profile } = useProfile();
  const { data, error, loading, reload } = useAsync((s) => interviewApi.getPrep(id, s), [id]);
  const [saved, setSaved] = useState<InterviewPrep | null>(null); const [qs, setQs] = useState<PrepQuestion[]>([]); const [busy, setBusy] = useState(false); const [custom, setCustom] = useState(""); const [filter, setFilter] = useState<"all" | QuestionCategory | "starred">("all"); const [delSet, setDelSet] = useState(false);
  useEffect(() => { if (data) { setSaved(data); setQs(data.questions); } }, [data]); useTitle(data ? `Prep: ${data.role}` : "Interview prep");
  const dirty = !!saved && JSON.stringify(saved.questions) !== JSON.stringify(qs); useUnsavedWarning(dirty);
  const shown = useMemo(() => qs.filter((q) => filter === "all" || (filter === "starred" ? q.starred : q.category === filter)), [qs, filter]);
  if (loading) return <Skeleton className="h-96" />;
  if (error || !saved) return <ErrorState title="Could not load this question set"><span>{error} </span><button type="button" onClick={reload} className={btn.link}>Try again</button></ErrorState>;
  const save = async () => { setBusy(true); try { const r = await interviewApi.updatePrep(saved.id, { questions: qs }); setSaved(r); setQs(r.questions); toast("Answers saved"); } catch (x) { report(x); } finally { setBusy(false); } };
  const more = async () => { setBusy(true); try { const r = await interviewApi.generatePrep({ applicationId: saved.applicationId, role: saved.role, company: saved.company, count: qs.length + 4 }); const have = new Set(qs.map((q) => q.id)); setQs([...qs, ...r.questions.filter((q) => !have.has(q.id))]); setSaved(r); toast(r.questions.length > qs.length ? "More questions added" : "No new questions available"); } catch (x) { report(x); } finally { setBusy(false); } };
  const answered = qs.filter((q) => q.answer.trim()).length;
  return (
    <div>
      <Link to="/app/interview" className={`${btn.link} inline-flex items-center gap-1.5 text-sm`}><ArrowLeft aria-hidden className="h-4 w-4" />Interview preparation</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3"><div className="min-w-0 max-w-xl flex-1"><h1 className="font-display text-3xl sm:text-4xl">{saved.role}{saved.company ? `, ${saved.company}` : ""}</h1><p className="mt-1 text-mute">{answered} of {qs.length} answers drafted</p><div className="mt-3"><Progress value={(answered / Math.max(1, qs.length)) * 100} label="Answers drafted" /></div></div>
        <div className="flex flex-wrap gap-2"><Link to={`/app/interview?start=1${saved.applicationId ? `&applicationId=${saved.applicationId}` : ""}`} className={btn.ghost}><Mic aria-hidden className="h-4 w-4" />Rehearse in a mock interview</Link><button type="button" disabled={!dirty || busy} onClick={save} className={btn.primary}>{busy ? "Saving…" : dirty ? "Save answers" : "Saved"}</button></div></div>
      {saved.development && <div className="mt-4"><DevNotice>These questions come from a fixed question bank and keywords in the job description and your profile. In production the backend generates them. Write answers in your own words; only use facts you can support.</DevNotice></div>}
      <div role="group" aria-label="Filter questions" className="mt-5 flex flex-wrap gap-2">{([["all", "All"], ["starred", "Starred"], ...Object.entries(CAT)] as [string, string][]).map(([v, l]) => <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v as typeof filter)} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${filter === v ? "border-transparent bg-brand text-white shadow-btn" : "border-edge bg-surface text-ink hover:border-violet/50 hover:bg-violetbg/60"}`}>{l}</button>)}</div>
      {shown.length === 0 ? <div className="mt-4"><EmptyState title="No questions here">Try another filter.</EmptyState></div> : <ul className="mt-4 space-y-4">{shown.map((q) => <QuestionCard key={q.id} q={q} profile={profile} onChange={(n) => setQs(qs.map((x) => (x.id === n.id ? n : x)))} onRemove={() => setQs(qs.filter((x) => x.id !== q.id))} />)}</ul>}
      <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!custom.trim()) return; setQs([...qs, { id: `c${Date.now()}`, category: "role", text: custom.trim(), answer: "", starred: false }]); setCustom(""); }}>
        <div className="flex-1"><Field label="Add your own question">{(p) => <Input {...p} value={custom} onChange={(e) => setCustom(e.target.value)} />}</Field></div><button type="submit" className={`${btn.ghost} self-end`}>Add</button></form>
      <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={more} disabled={busy || dirty} className={btn.ghost}>Generate more questions</button>{dirty && <span className="self-center text-xs text-mute">Save before generating more.</span>}
        <button type="button" onClick={() => setDelSet(true)} className={`${btn.ghost} ml-auto !border-ember/40 !text-ember hover:!bg-emberbg`}><Trash2 aria-hidden className="h-4 w-4" />Delete set</button></div>
      <Confirm open={delSet} danger confirmLabel="Delete" title="Delete this question set?" onClose={() => setDelSet(false)} onConfirm={async () => { try { await interviewApi.removePrep(saved.id); nav("/app/interview"); } catch (x) { report(x); setDelSet(false); } }}>Your drafted answers will be removed.</Confirm>
    </div>
  );
}

// ------------------------------------------------------------------ mock interview runner
function FeedbackCard({ f }: { f: MockFeedback }) {
  return (
    <section aria-label="Answer feedback" className="rise rounded-2xl shadow-card border border-line bg-surface p-4">
      <div className="flex items-center justify-between"><h3 className="font-display text-xl">Feedback</h3><Badge tone={scoreTone(f.score)}>Score {f.score}/100</Badge></div>
      {f.development && <p className="mt-1 text-xs text-mute">Rule-based development feedback: it checks length, structure cues, results and filler words. It is not the production evaluation.</p>}
      {f.strengths.length > 0 && <><h4 className="mt-3 text-sm font-semibold text-moss">What worked</h4><ul className="mt-1 list-disc pl-5 text-sm">{f.strengths.map((s) => <li key={s}>{s}</li>)}</ul></>}
      {f.improvements.length > 0 && <><h4 className="mt-3 text-sm font-semibold text-violet">To improve</h4><ul className="mt-1 list-disc pl-5 text-sm">{f.improvements.map((s) => <li key={s}>{s}</li>)}</ul></>}
      <p className="mt-3 text-xs text-mute">{f.metrics.words} words · {f.metrics.hasResult ? "result mentioned" : "no result mentioned"} · {f.metrics.fillerWords} filler words</p>
    </section>
  );
}
export function MockSessionPage() {
  const { id = "" } = useParams(); const report = useReport(); const { data, error, loading, reload } = useAsync((s) => interviewApi.getSession(id, s), [id]);
  const [s, setS] = useState<MockSession | null>(null); const [answer, setAnswer] = useState(""); const [fb, setFb] = useState<MockFeedback | null>(null); const [busy, setBusy] = useState(false); const [fe, setFe] = useState(""); const [secs, setSecs] = useState(0); const startedAt = useRef(Date.now());
  useEffect(() => { if (data) setS(data); }, [data]); useTitle(s ? `Mock interview: ${s.role}` : "Mock interview");
  const idx = s?.current ?? 0; const active = s?.status === "active" && !fb && idx < (s?.turns.length ?? 0);
  useEffect(() => { startedAt.current = Date.now(); setSecs(0); }, [idx, s?.status]);
  useEffect(() => { if (!active) return; const t = setInterval(() => setSecs(Math.round((Date.now() - startedAt.current) / 1000)), 1000); return () => clearInterval(t); }, [active, idx]);
  useUnsavedWarning(active && answer.trim().length > 0);
  if (loading) return <Skeleton className="h-96" />;
  if (error || !s) return <ErrorState title="Could not load this session"><span>{error} </span><button type="button" onClick={reload} className={btn.link}>Try again</button></ErrorState>;
  const turn = s.turns[idx]; const total = s.turns.length;
  const submit = async () => { if (answer.trim().length < 5) return setFe("Write an answer first."); setFe(""); setBusy(true); try { const r = await interviewApi.answer(s.id, { questionId: turn.questionId, answer: answer.trim(), seconds: secs }); setS(r.session); setFb(r.feedback); } catch (x) { report(x); } finally { setBusy(false); } };
  const skip = async () => { setBusy(true); try { setS(await interviewApi.skip(s.id, turn.questionId)); setAnswer(""); setFe(""); } catch (x) { report(x); } finally { setBusy(false); } };
  const next = () => { setFb(null); setAnswer(""); };
  const finish = async () => { setBusy(true); try { setS(await interviewApi.complete(s.id)); setFb(null); } catch (x) { report(x); } finally { setBusy(false); } };
  if (s.status === "complete") {
    const sum = s.summary;
    return (
      <div>
        <Link to="/app/interview" className={`${btn.link} inline-flex items-center gap-1.5 text-sm`}><ArrowLeft aria-hidden className="h-4 w-4" />Interview preparation</Link>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">Interview results: {s.role}</h1>
        <div className="mt-5 grid gap-4 sm:grid-cols-3"><Stat label="Overall score" value={sum?.overall ?? 0} sub="Rule-based, development only" /><Stat label="Answered" value={sum?.answered ?? 0} /><Stat label="Skipped" value={sum?.skipped ?? 0} /></div>
        <div className="mt-6 grid gap-6 md:grid-cols-2"><Card><h2 className="font-display text-xl">Themes</h2><ul className="mt-2 list-disc pl-5 text-sm">{sum?.themes.map((t) => <li key={t}>{t}</li>)}</ul></Card><Card><h2 className="font-display text-xl">Next steps</h2><ul className="mt-2 list-disc pl-5 text-sm">{sum?.next.map((t) => <li key={t}>{t}</li>)}</ul></Card></div>
        <h2 className="mt-8 font-display text-2xl">Question by question</h2>
        <ol className="mt-3 space-y-4">{s.turns.map((t, i) => <li key={t.questionId} className="rounded-2xl shadow-card border border-line bg-surface p-4"><p className="text-[0.8rem] font-medium text-mute">Question {i + 1} · {CAT[t.category]}{t.seconds ? ` · ${mmss(t.seconds)}` : ""}</p><p className="mt-1 font-semibold">{t.question}</p>
          {t.skipped && <p className="mt-2 text-sm text-mute">Skipped.</p>}{t.answer && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-violetbg/60 p-3 text-sm">{t.answer}</p>}{t.feedback && <div className="mt-3"><FeedbackCard f={t.feedback} /></div>}</li>)}</ol>
        <div className="mt-6 flex flex-wrap gap-3"><Link to={`/app/interview?start=1${s.applicationId ? `&applicationId=${s.applicationId}` : ""}`} className={btn.accent}>Practise again</Link><Link to="/app/interview" className={btn.ghost}>Back to preparation</Link></div>
      </div>
    );
  }
  const allDone = idx >= total;
  return (
    <div className="max-w-3xl">
      <Link to="/app/interview" className={`${btn.link} inline-flex items-center gap-1.5 text-sm`}><ArrowLeft aria-hidden className="h-4 w-4" />Leave (progress is saved)</Link>
      <div className="mt-3 flex items-center justify-between gap-3"><h1 className="font-display text-3xl">Mock interview: {s.role}</h1>{!allDone && <span className="inline-flex items-center gap-1.5 rounded-full bg-violetbg px-3 py-1.5 text-sm font-semibold tabular-nums text-violet-deep" aria-label={`Elapsed time ${mmss(secs)}`}><Clock aria-hidden className="h-4 w-4" />{mmss(secs)}</span>}</div>
      <div className="mt-4"><Progress value={(Math.min(idx, total) / total) * 100} label="Interview progress" /><p className="mt-1 text-sm text-mute">{allDone ? "All questions handled" : `Question ${idx + 1} of ${total}`}</p></div>
      {allDone ? <Card className="mt-6 text-center"><p className="font-display text-2xl">That was the last question.</p><button type="button" onClick={finish} disabled={busy} className={`${btn.accent} mt-4`}>{busy ? "Finishing…" : "See my results"}</button></Card> : (
        <section aria-labelledby="mq" className="mt-6 space-y-4">
          <Card className="relative overflow-hidden !p-5 sm:!p-7"><span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand" /><Badge>{CAT[turn.category]}</Badge><h2 id="mq" className="mt-3 font-display text-2xl sm:text-3xl">{turn.question}</h2><p className="mt-2 text-sm text-mute">Answer as you would out loud: aim for one to two minutes.</p></Card>
          {!fb ? <>
            <Field label="Your answer" error={fe}>{(p) => <Textarea {...p} rows={8} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Describe the situation, what you did, and the result." />}</Field>
            <div className="flex flex-wrap gap-3"><button type="button" onClick={submit} disabled={busy} className={btn.primary}>{busy ? "Evaluating…" : "Submit answer"}</button><button type="button" onClick={skip} disabled={busy} className={btn.ghost}>Skip question</button>{busy && <Spinner label="Working" />}</div></> : <>
            <p className="whitespace-pre-wrap rounded-xl bg-violetbg/60 p-3 text-sm"><b>Your answer:</b> {answer}</p><FeedbackCard f={fb} />
            <button type="button" onClick={next} className={btn.accent}><Check aria-hidden className="h-4 w-4" />{idx >= total ? "Continue" : "Next question"}</button></>}
        </section>)}
    </div>
  );
}
