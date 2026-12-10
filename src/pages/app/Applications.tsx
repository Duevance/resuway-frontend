import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Circle, Plus, ExternalLink, ArrowRight } from "lucide-react";
import { applicationsApi } from "../../api/applications";
import { coverLettersApi } from "../../api/coverLetters";
import { interviewApi } from "../../api/interview";
import { jobsApi } from "../../api/jobs";
import { resumesApi } from "../../api/resources";
import { useAsync } from "../../hooks/useAsync";
import { useProfile, useUnsavedWarning } from "../../hooks/useProfile";
import { EmptyState, ErrorState, Field, Input, Modal, Select, Spinner, Tabs, Textarea, useToast } from "../../components/kit";
import { Skeleton } from "../../components/Skeleton";
import { MatchView } from "../../components/MatchView";
import { TruthGuardPanel, useTruthGuard } from "../../components/TruthGuard";
import { CreateForm } from "./Tracker";
import { PageHeader, Progress, StatusChip, btn, useTitle } from "../../components/common";
import { readiness } from "../../utils/truthguard";
import { fmtDate } from "../../utils/storage";
import { STATUSES, type Application, type Status, type UpdateApplicationInput } from "../../types";

const msg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
const label = (s: Status) => STATUSES.find((x) => x.id === s)!.label;

export function ApplicationsPage() {
  useTitle("Applications");
  const toast = useToast(); const { data, error, loading, reload } = useAsync((s) => applicationsApi.list(s), []);
  const [apps, setApps] = useState<Application[]>([]); useEffect(() => { if (data) setApps(data); }, [data]); const [creating, setCreating] = useState(false);
  return (
    <div>
      <PageHeader eyebrow="Application Twin" title="Applications" actions={<button type="button" onClick={() => setCreating(true)} className={btn.primary}><Plus aria-hidden className="h-4 w-4" />New application</button>}>Each job gets its own workspace: the posting, your match, your tailored resume and your progress, together.</PageHeader>
      <div>
        {loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-36" /><Skeleton className="h-36" /><Skeleton className="h-36" /></div>}
        {error && <ErrorState title="Could not load applications"><span>{error} </span><button type="button" onClick={reload} className={btn.link}>Try again</button></ErrorState>}
        {!loading && !error && apps.length === 0 && <EmptyState title="No applications yet" action={<button type="button" onClick={() => setCreating(true)} className={btn.primary}><Plus aria-hidden className="h-4 w-4" />Create your first application</button>}>Create one to open its workspace, with match, resume, letter and interview prep in one place.</EmptyState>}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{apps.map((a) => { const r = readiness(a); const n = r.filter((x) => x.done).length; return (
          <li key={a.id} className="group relative flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-lift"><div className="flex items-start justify-between gap-2"><StatusChip id={a.status} label={label(a.status)} /><ArrowRight aria-hidden className="h-4 w-4 text-edge transition-transform group-hover:translate-x-0.5 group-hover:text-violet" /></div>
            <Link to={`/app/applications/${a.id}`} className="mt-3 font-display text-xl leading-tight after:absolute after:inset-0 hover:text-violet">{a.title}</Link>
            <p className="text-sm text-mute">{a.company}</p><div className="mt-4"><Progress value={(n / r.length) * 100} label={`Preparation for ${a.title}`} /></div>
            <p className="mt-1.5 text-xs text-mute">{n} of {r.length} preparation steps done</p></li>); })}</ul>
      </div>
      <Modal open={creating} title="New application" onClose={() => setCreating(false)}><CreateForm onDone={(a) => { setApps([a, ...apps]); setCreating(false); toast("Application added"); }} /></Modal>
    </div>
  );
}

export function ApplicationWorkspace() {
  const { id = "" } = useParams(); const toast = useToast(); const { profile } = useProfile();
  const { data, error, loading, reload } = useAsync((s) => applicationsApi.get(id, s), [id]); const resumes = useAsync((s) => resumesApi.list(s), []);
  const letters = useAsync((s) => coverLettersApi.list(s), []); const preps = useAsync((s) => interviewApi.listPreps(s), []);
  const [app, setApp] = useState<Application | null>(null); const [tab, setTab] = useState(0); const [desc, setDesc] = useState(""); const [notes, setNotes] = useState(""); const [fu, setFu] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) { setApp(data); setDesc(data.description ?? ""); setNotes(data.notes); setFu(data.followUpAt?.slice(0, 10) ?? ""); } }, [data]);
  const linked = resumes.data?.find((r) => r.id === app?.resumeId);
  const linkedLetters = (letters.data ?? []).filter((x) => x.applicationId === app?.id || x.id === app?.coverLetterId);
  const linkedPreps = (preps.data ?? []).filter((x) => x.applicationId === app?.id || x.id === app?.interviewPrepId);
  const rText = linked && profile ? [linked.summary, ...linked.sections.filter((s) => s.enabled).flatMap((s) => profile.items.filter((i) => i.section === s.key && !linked.excluded.includes(i.id)).map((i) => i.description ?? ""))].join("\n") : "";
  const g = useTruthGuard(rText, profile);
  const dirty = !!app && (desc !== (app.description ?? "") || notes !== app.notes || fu !== (app.followUpAt?.slice(0, 10) ?? "")); useUnsavedWarning(dirty);
  if (loading) return <div className="space-y-3"><Skeleton className="h-20" /><Skeleton className="h-64" /></div>;
  if (error || !app) return <ErrorState title="Could not load this application"><span>{error} </span><button type="button" onClick={reload} className={btn.link}>Try again</button></ErrorState>;
  const save = async (p: UpdateApplicationInput, ok = "Saved") => { setBusy(true); try { const u = await applicationsApi.update(app.id, p); setApp(u); toast(ok); return u; } catch (x) { toast(`Could not save: ${msg(x)}`); } finally { setBusy(false); } };
  const analyse = async () => {
    if (desc.trim().length < 50) return toast("Add the full job description first (at least 50 characters).");
    setBusy(true); try { const m = await jobsApi.analyse({ description: desc.trim(), title: app.title, company: app.company, url: app.url }); const u = await applicationsApi.update(app.id, { description: desc, match: m }); setApp(u); toast("Match analysis saved to this application"); } catch (x) { toast(`Analysis failed: ${msg(x)}`); } finally { setBusy(false); }
  };
  const steps = readiness(app);
  const tabs = [
    { id: "overview", label: "Overview", content: (
      <div className="space-y-6"><ol className="grid gap-3 sm:grid-cols-2">{steps.map((s) => <li key={s.id}><button type="button" onClick={() => setTab(s.tab)} className="flex w-full items-center gap-3 rounded-2xl shadow-card border border-line bg-surface p-4 text-left text-sm font-semibold transition-colors hover:border-violet/40 hover:bg-violetbg/40">{s.done ? <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-fresh text-white"><Check className="h-3.5 w-3.5" /></span> : <Circle aria-hidden className="h-6 w-6 text-edge" />}{s.label}<span className="sr-only">{s.done ? " (done)" : " (not done)"}</span></button></li>)}</ol>
        <Field label="Status">{(p) => <Select {...p} value={app.status} disabled={busy} onChange={(e) => save({ status: e.target.value as Status }, `Moved to ${label(e.target.value as Status)}`)}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Select>}</Field>
        {app.url && <p className="text-sm">Posting: <a href={app.url} target="_blank" rel="noopener noreferrer" className={`${btn.link} inline-flex items-center gap-1 break-all`}>{app.url}<ExternalLink aria-hidden className="h-3.5 w-3.5 shrink-0" /></a></p>}</div>) },
    { id: "job", label: "Job & match", content: (
      <div className="grid gap-8 lg:grid-cols-2"><div className="space-y-4"><Field label="Original job description" hint="Stored with this application so every step works from the same text.">{(p) => <Textarea {...p} rows={12} value={desc} onChange={(e) => setDesc(e.target.value)} />}</Field>
        <div className="flex flex-wrap gap-3"><button type="button" disabled={busy || desc === (app.description ?? "")} onClick={() => save({ description: desc }, "Job description saved")} className={btn.ghost}>Save description</button>
          <button type="button" disabled={busy} onClick={analyse} className={btn.primary}>{app.match ? "Re-run match analysis" : "Analyse match"}</button></div>{busy && <Spinner label="Working" />}</div>
        <div>{app.match ? <MatchView res={app.match} /> : <EmptyState title="No match analysis yet">Analyse the job against your career profile. The result is saved here.</EmptyState>}</div></div>) },
    { id: "resume", label: "Resume", content: (
      <div className="max-w-xl space-y-5">{resumes.loading && <Spinner label="Loading resumes" />}{resumes.error && <ErrorState title="Could not load resumes">{resumes.error}</ErrorState>}
        {resumes.data && resumes.data.length === 0 && <EmptyState title="No resumes yet" action={<Link to="/app/resumes" className={btn.link}>Create a resume</Link>}>Link a resume to this application once you have one.</EmptyState>}
        {resumes.data && resumes.data.length > 0 && <><Field label="Linked resume">{(p) => <Select {...p} value={app.resumeId ?? ""} onChange={(e) => save({ resumeId: e.target.value || undefined }, "Resume linked")}><option value="">None</option>{resumes.data!.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>}</Field>
          <button type="button" disabled={busy || !app.resumeId} onClick={async () => { setBusy(true); try { const c = await resumesApi.duplicate(app.resumeId!); const n = await resumesApi.update(c.id, { name: `${app.title} at ${app.company}` }); await save({ resumeId: n.id }, "Tailored copy created and linked. Edit it in Resume Studio."); resumes.reload(); } catch (x) { toast(msg(x)); setBusy(false); } }} className={btn.ghost}>Create a tailored copy for this job</button></>}
        {linked && <><Link to={`/app/resumes/${linked.id}`} className={`${btn.link} block`}>Open “{linked.name}” in Resume Studio</Link><TruthGuardPanel g={g} /></>}</div>) },
    { id: "letter", label: "Cover letter", content: (
      <div className="max-w-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-2xl">Your application letter</h2><p className="text-sm text-mute">Keep the role-specific letter connected to this application.</p></div><Link to={`/app/cover-letters?applicationId=${encodeURIComponent(app.id)}`} className={`${btn.primary} ${btn.sm}`}>Create cover letter</Link></div>
        {letters.loading && <Spinner label="Loading cover letters" />}
        {letters.error && <ErrorState title="Could not load cover letters">{letters.error} <button type="button" onClick={letters.reload} className={btn.link}>Try again</button></ErrorState>}
        {!letters.loading && !letters.error && linkedLetters.length === 0 && <EmptyState title="No cover letter linked yet">Create a letter from this application to keep the job context attached.</EmptyState>}
        <ul className="divide-y divide-line overflow-hidden rounded-2xl shadow-card border border-line bg-surface">{linkedLetters.map((letter) => <li key={letter.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-semibold">{letter.title}</p><p className="text-xs text-mute">{letter.content.trim() ? `${letter.content.trim().split(/\s+/).length} words` : "Draft not written yet"} · Updated {fmtDate(letter.updatedAt)}</p></div><Link to={`/app/cover-letters/${letter.id}`} className={btn.link}>Open letter</Link></li>)}</ul>
      </div>) },
    { id: "interview", label: "Interview prep", content: (
      <div className="max-w-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-2xl">Interview preparation</h2><p className="text-sm text-mute">Prepare against this role, not a generic interview checklist.</p></div><Link to={`/app/interview?applicationId=${encodeURIComponent(app.id)}`} className={`${btn.primary} ${btn.sm}`}>Prepare for interview</Link></div>
        {preps.loading && <Spinner label="Loading interview preparation" />}
        {preps.error && <ErrorState title="Could not load interview preparation">{preps.error} <button type="button" onClick={preps.reload} className={btn.link}>Try again</button></ErrorState>}
        {!preps.loading && !preps.error && linkedPreps.length === 0 && <EmptyState title="No interview prep linked yet">Generate role-specific questions and keep your answers connected to this application.</EmptyState>}
        <ul className="divide-y divide-line overflow-hidden rounded-2xl shadow-card border border-line bg-surface">{linkedPreps.map((prep) => <li key={prep.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-semibold">{prep.role}{prep.company ? ` · ${prep.company}` : ""}</p><p className="text-xs text-mute">{prep.questions.length} questions · Updated {fmtDate(prep.updatedAt)}</p></div><Link to={`/app/interview/prep/${prep.id}`} className={btn.link}>Open preparation</Link></li>)}</ul>
      </div>) },
    { id: "notes", label: "Notes", content: (
      <div className="max-w-xl space-y-4"><Field label="Follow-up reminder date">{(p) => <Input {...p} type="date" value={fu} onChange={(e) => setFu(e.target.value)} />}</Field><Field label="Notes">{(p) => <Textarea {...p} rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
        <button type="button" disabled={busy || notes === app.notes && fu === (app.followUpAt?.slice(0, 10) ?? "")} onClick={() => save({ notes, followUpAt: fu || undefined })} className={btn.primary}>Save notes</button></div>) },
    { id: "timeline", label: "Timeline", content: <ol className="max-w-md space-y-3 border-l-2 border-line pl-5">{[...app.history].reverse().map((h, i) => <li key={`${h.status}-${h.at}-${i}`} className="relative text-sm"><span aria-hidden className="absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full bg-brand ring-4 ring-surface" /><b>{label(h.status)}</b><br /><span className="text-mute">{fmtDate(h.at)}</span></li>)}<li className="text-sm text-mute">Created {fmtDate(app.createdAt)}</li></ol> },
  ];
  return (
    <div>
      <Link to="/app/applications" className={`${btn.link} inline-flex items-center gap-1.5 text-sm`}><ArrowLeft aria-hidden className="h-4 w-4" />All applications</Link>
      <header className="relative mt-3 overflow-hidden rounded-2xl bg-aurora p-6 text-white shadow-lift sm:p-8"><div className="relative flex flex-wrap items-end justify-between gap-4"><div className="min-w-0"><span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-amber" />{label(app.status)}</span><h1 className="mt-3 font-display text-3xl sm:text-4xl">{app.title}</h1><p className="mt-1 text-white/85">{app.company}</p></div>
        <div className="w-full sm:w-64"><div className="flex justify-between text-sm font-medium"><span>Readiness</span><span className="num">{steps.filter((x) => x.done).length} of {steps.length}</span></div><div role="progressbar" aria-label="Readiness steps complete" aria-valuenow={Math.round((steps.filter((x) => x.done).length / Math.max(1, steps.length)) * 100)} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-warm transition-all duration-500" style={{ width: `${(steps.filter((x) => x.done).length / Math.max(1, steps.length)) * 100}%` }} /></div></div></div></header>
      <div className="mt-6"><Tabs label="Application workspace" tabs={tabs} active={tab} onActive={setTab} /></div>
    </div>
  );
}
