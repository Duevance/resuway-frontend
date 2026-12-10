import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Download, FileText, Link2, Plus, Printer, Sparkles, Trash2, History } from "lucide-react";
import { coverLettersApi } from "../../api/coverLetters";
import { applicationsApi } from "../../api/applications";
import { resumesApi } from "../../api/resources";
import { useAsync } from "../../hooks/useAsync";
import { useProfile, useUnsavedWarning } from "../../hooks/useProfile";
import { EmptyState, ErrorState, Field, Input, Modal, Select, Spinner, Textarea, useToast } from "../../components/kit";
import { Skeleton } from "../../components/Skeleton";
import { TruthGuardPanel, useTruthGuard } from "../../components/TruthGuard";
import { Badge, Card, Confirm, CopyButton, DevNotice, ErrorBanner, PageHeader, btn, downloadText, useReport, useTitle } from "../../components/common";
import { validateRequired } from "../../schemas/validation";
import { fmtDate } from "../../utils/storage";
import type { CoverLetter, LetterTone } from "../../types";

const TONES: [LetterTone, string][] = [["formal", "Formal"], ["warm", "Warm"], ["concise", "Concise"]];
const wordCount = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "cover-letter";

function NewLetterForm({ onCreated }: { onCreated: (l: CoverLetter) => void }) {
  const [sp] = useSearchParams(); const apps = useAsync((s) => applicationsApi.list(s), []); const resumes = useAsync((s) => resumesApi.list(s), []);
  const [f, setF] = useState({ applicationId: sp.get("applicationId") ?? "", title: "", company: "", tone: "formal" as LetterTone, recipient: "", resumeId: "", generate: true });
  const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const [err, setErr] = useState<unknown>(null);
  const app = apps.data?.find((a) => a.id === f.applicationId);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); const t = app ? `${app.title} at ${app.company}` : f.title.trim() && f.company.trim() ? `${f.title.trim()} at ${f.company.trim()}` : "";
    const v: Record<string, string> = {}; if (!app) { if (validateRequired(f.title, "a job title")) v.title = "Enter a job title."; if (validateRequired(f.company, "a company")) v.company = "Enter a company."; } setErrs(v); if (Object.keys(v).length) return;
    setBusy(true); setErr(null);
    try {
      const gen = f.generate ? await coverLettersApi.generate({ applicationId: app?.id, title: f.title.trim(), company: f.company.trim(), tone: f.tone, recipient: f.recipient, resumeId: f.resumeId || undefined }) : null;
      onCreated(await coverLettersApi.create({ title: t, content: gen?.content ?? "", tone: f.tone, recipient: f.recipient, applicationId: app?.id, resumeId: f.resumeId || undefined, generated: !!gen } as never));
    } catch (x) { setErr(x); setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {err != null && <ErrorBanner error={err} title="Could not create the letter" />}
      <Field label="Application (optional)" hint="Linking an application lets the draft use its job description and match results.">{(p) => <Select {...p} value={f.applicationId} onChange={(e) => setF({ ...f, applicationId: e.target.value })}><option value="">Not linked</option>{(apps.data ?? []).map((a) => <option key={a.id} value={a.id}>{a.title}, {a.company}</option>)}</Select>}</Field>
      {!app && <div className="grid gap-4 sm:grid-cols-2"><Field label="Job title" error={errs.title}>{(p) => <Input {...p} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field><Field label="Company" error={errs.company}>{(p) => <Input {...p} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} />}</Field></div>}
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Tone">{(p) => <Select {...p} value={f.tone} onChange={(e) => setF({ ...f, tone: e.target.value as LetterTone })}>{TONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>}</Field>
        <Field label="Recipient (optional)">{(p) => <Input {...p} placeholder="Hiring manager name" value={f.recipient} onChange={(e) => setF({ ...f, recipient: e.target.value })} />}</Field></div>
      {resumes.data && resumes.data.length > 0 && <Field label="Resume to pair with (optional)">{(p) => <Select {...p} value={f.resumeId} onChange={(e) => setF({ ...f, resumeId: e.target.value })}><option value="">None</option>{resumes.data!.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>}</Field>}
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={f.generate} onChange={(e) => setF({ ...f, generate: e.target.checked })} className="mt-1 h-4 w-4" /><span>Draft the letter from my career profile. I will review and edit every line.</span></label>
      <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>{busy ? "Creating…" : "Create letter"}</button>
    </form>
  );
}

export function CoverLettersPage() {
  useTitle("Cover letters"); const nav = useNavigate(); const report = useReport(); const [sp] = useSearchParams();
  const { data, error, loading, reload } = useAsync((s) => coverLettersApi.list(s), []); const apps = useAsync((s) => applicationsApi.list(s), []);
  const [list, setList] = useState<CoverLetter[]>([]); useEffect(() => { if (data) setList(data); }, [data]);
  const [creating, setCreating] = useState(sp.has("applicationId")); const [del, setDel] = useState<CoverLetter | null>(null); const { profile } = useProfile();
  const appName = (id?: string) => { const a = apps.data?.find((x) => x.id === id); return a ? `${a.title}, ${a.company}` : null; };
  return (
    <div>
      <PageHeader eyebrow="Cover Letter Studio" title="Cover letters" actions={<button type="button" onClick={() => setCreating(true)} className={btn.primary}><Plus aria-hidden className="h-4 w-4" />New cover letter</button>}>Draft from your career profile, edit every line, and keep versions per application.</PageHeader>
      {profile && profile.items.length === 0 && <div className="mb-4"><DevNotice>Your career profile is empty, so drafts will have little to draw on. <Link to="/app/profile" className={btn.link}>Add your experience and skills</Link> first.</DevNotice></div>}
      {loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
      {error && <ErrorState title="Could not load cover letters"><span>{error} </span><button type="button" onClick={reload} className={btn.link}>Try again</button></ErrorState>}
      {!loading && !error && list.length === 0 && <EmptyState title="No cover letters yet" action={<button type="button" onClick={() => setCreating(true)} className={btn.primary}><Plus aria-hidden className="h-4 w-4" />Create your first letter</button>}>Draft a letter from your career profile, edit every line, and link it to an application.</EmptyState>}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((l) => (
        <li key={l.id} className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-lift"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-warm" />
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-xl bg-wash text-violet"><FileText className="h-5 w-5" /></span>
          <Link to={`/app/cover-letters/${l.id}`} className="mt-3 font-display text-xl leading-tight hover:text-violet">{l.title}</Link>
          <p className="mt-1.5 flex items-start gap-1.5 text-sm text-mute"><Link2 aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{appName(l.applicationId) ? appName(l.applicationId) : "Not linked to an application"}</span></p>
          <p className="mt-1 text-xs text-mute">{wordCount(l.content)} words · Updated {fmtDate(l.updatedAt)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2"><Badge>{TONES.find(([v]) => v === l.tone)?.[1]}</Badge>{l.generated && <Badge tone="warn">Drafted from profile</Badge>}</div>
          <div className="mt-5 flex items-center gap-2"><Link to={`/app/cover-letters/${l.id}`} className={`${btn.primary} ${btn.sm}`}>Edit</Link><button type="button" aria-label={`Delete ${l.title}`} onClick={() => setDel(l)} className="ml-auto rounded-lg p-2 transition-colors hover:bg-emberbg"><Trash2 aria-hidden className="h-4 w-4 text-ember" /></button></div></li>))}</ul>
      <Modal open={creating} title="New cover letter" onClose={() => setCreating(false)}><NewLetterForm onCreated={(l) => nav(`/app/cover-letters/${l.id}`)} /></Modal>
      <Confirm open={!!del} danger confirmLabel="Delete" title="Delete this cover letter?" onClose={() => setDel(null)} onConfirm={async () => { try { await coverLettersApi.remove(del!.id); setList(list.filter((x) => x.id !== del!.id)); setDel(null); } catch (e) { report(e); } }}>The letter and its saved versions will be removed.</Confirm>
    </div>
  );
}

export function CoverLetterEditor() {
  const { id = "" } = useParams(); const toast = useToast(); const report = useReport(); const { profile } = useProfile();
  const { data, error, loading, reload } = useAsync((s) => coverLettersApi.get(id, s), [id]); const apps = useAsync((s) => applicationsApi.list(s), []); const resumes = useAsync((s) => resumesApi.list(s), []);
  const [saved, setSaved] = useState<CoverLetter | null>(null); const [d, setD] = useState<CoverLetter | null>(null); const [busy, setBusy] = useState(false); const [label, setLabel] = useState(""); const [regen, setRegen] = useState(false);
  useEffect(() => { if (data) { setSaved(data); setD(data); } }, [data]); useTitle(d?.title ?? "Cover letter");
  const pick = (l: CoverLetter) => JSON.stringify([l.title, l.content, l.tone, l.recipient, l.applicationId, l.resumeId]);
  const dirty = !!(saved && d && pick(saved) !== pick(d)); useUnsavedWarning(dirty);
  const g = useTruthGuard(d?.content ?? "", profile);
  const words = useMemo(() => wordCount(d?.content ?? ""), [d?.content]);
  if (loading) return <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-96" /></div>;
  if (error || !d || !saved) return <ErrorState title="Could not load this letter"><span>{error} </span><button type="button" onClick={reload} className={btn.link}>Try again</button></ErrorState>;
  const run = async (f: () => Promise<CoverLetter>, ok: string) => { setBusy(true); try { const r = await f(); setSaved(r); setD(r); toast(ok); return r; } catch (x) { report(x); } finally { setBusy(false); } };
  const save = () => run(() => coverLettersApi.update(d.id, { title: d.title, content: d.content, tone: d.tone, recipient: d.recipient, applicationId: d.applicationId || undefined, resumeId: d.resumeId || undefined }), "Letter saved");
  const regenerate = async () => {
    setRegen(false); setBusy(true);
    const m = d.title.match(/^(.*) at (.+)$/);
    try { const r = await coverLettersApi.generate({ applicationId: d.applicationId, title: m ? m[1] : d.title, company: m ? m[2] : "the company", tone: d.tone, recipient: d.recipient, resumeId: d.resumeId }); setD({ ...d, content: r.content }); toast("New draft loaded. Review it, then save."); } catch (x) { report(x); } finally { setBusy(false); }
  };
  const exportFile = async (f: "pdf" | "docx") => { try { const r = await coverLettersApi.exportFile(d.id, f); window.open(r.url, "_blank", "noopener"); } catch (x) { report(x); } };
  return (
    <div>
      <Link to="/app/cover-letters" className={`${btn.link} inline-flex items-center gap-1.5 text-sm`}><ArrowLeft aria-hidden className="h-4 w-4" />All cover letters</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3"><h1 className="font-display text-3xl sm:text-4xl">{d.title}</h1>
        <button type="button" disabled={!dirty || busy} onClick={save} className={btn.primary}>{busy ? "Working…" : dirty ? "Save changes" : "Saved"}</button></div>
      {d.generated && <div className="mt-4"><DevNotice>This draft was assembled from templates and text copied from your own profile. In production, drafting is performed by the backend service. Always review before sending.</DevNotice></div>}
      <div className="mt-6 grid gap-6 lg:grid-cols-[21rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <Card className="space-y-5 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto">
          <Field label="Title">{(p) => <Input {...p} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />}</Field>
          <Field label="Recipient">{(p) => <Input {...p} value={d.recipient} onChange={(e) => setD({ ...d, recipient: e.target.value })} />}</Field>
          <Field label="Tone (used when drafting)">{(p) => <Select {...p} value={d.tone} onChange={(e) => setD({ ...d, tone: e.target.value as LetterTone })}>{TONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>}</Field>
          <Field label="Linked application">{(p) => <Select {...p} value={d.applicationId ?? ""} onChange={(e) => setD({ ...d, applicationId: e.target.value || undefined })}><option value="">Not linked</option>{(apps.data ?? []).map((a) => <option key={a.id} value={a.id}>{a.title}, {a.company}</option>)}</Select>}</Field>
          <Field label="Paired resume">{(p) => <Select {...p} value={d.resumeId ?? ""} onChange={(e) => setD({ ...d, resumeId: e.target.value || undefined })}><option value="">None</option>{(resumes.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>}</Field>
          <button type="button" disabled={busy} onClick={() => (d.content.trim() ? setRegen(true) : regenerate())} className={`${btn.ghost} w-full`}><Sparkles aria-hidden className="h-4 w-4" />{d.content.trim() ? "Draft again from profile" : "Draft from profile"}</button>
          <section aria-label="Versions"><h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><History aria-hidden className="h-4 w-4 text-violet" />Versions</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!label.trim() || dirty) return; run(() => coverLettersApi.saveVersion(d.id, label.trim()), "Version saved").then(() => setLabel("")); }}>
              <Input aria-label="Version label" placeholder="Label, e.g. Before edits" value={label} onChange={(e) => setLabel(e.target.value)} /><button type="submit" disabled={!label.trim() || dirty || busy} className={`${btn.ghost} ${btn.sm} shrink-0`}>Save</button></form>
            {dirty && <p className="mt-1 text-xs text-mute">Save your changes before creating a version.</p>}
            {d.versions.length === 0 ? <p className="mt-2 text-sm text-mute">No saved versions yet.</p> : <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface text-sm">{[...d.versions].reverse().map((v) => <li key={v.id} className="flex items-center justify-between gap-2 px-3 py-2"><span>{v.label}<br /><span className="text-xs text-mute">{fmtDate(v.savedAt)}</span></span><button type="button" disabled={busy || dirty} onClick={() => run(() => coverLettersApi.restoreVersion(d.id, v.id), `Restored “${v.label}”`)} className={btn.link}>Restore</button></li>)}</ul>}</section>
        </Card>
        <div className="min-w-0 space-y-4">
          <Field label="Letter text" hint={`${words} words. Most cover letters work best at 200 to 350 words.`}>{(p) => <Textarea {...p} rows={18} value={d.content} onChange={(e) => setD({ ...d, content: e.target.value })} className="!rounded-2xl !p-4 font-mono !text-[13px] leading-6 sm:!p-5" />}</Field>
          {d.content.trim() && <TruthGuardPanel g={g} />}
          <div className="flex flex-wrap items-center gap-2"><CopyButton text={d.content} label="Copy text" />
            <button type="button" className={`${btn.ghost} ${btn.sm}`} onClick={() => downloadText(`${slug(d.title)}.txt`, d.content)}><Download aria-hidden className="h-3.5 w-3.5" />Download .txt</button>
            <button type="button" className={`${btn.ghost} ${btn.sm}`} onClick={() => window.print()}><Printer aria-hidden className="h-3.5 w-3.5" />Print / save as PDF</button>
            {(["pdf", "docx"] as const).map((f) => <button key={f} type="button" disabled={dirty || g.unresolved.length > 0} onClick={() => exportFile(f)} className={`${btn.ghost} ${btn.sm}`}>{f}</button>)}
            {(dirty || g.unresolved.length > 0) && <span className="text-xs text-mute">{dirty ? "Save before exporting." : "Resolve TruthGuard flags before exporting."}</span>}</div>
          <Card className="print-area hidden whitespace-pre-wrap font-display text-[13px] leading-6 print:block">{d.content}</Card>
          {busy && <Spinner label="Working" />}
        </div>
      </div>
      <Confirm open={regen} title="Replace the current text?" confirmLabel="Replace with new draft" onClose={() => setRegen(false)} onConfirm={regenerate}>Your current text will be replaced in the editor. Nothing is saved until you press Save, so you can keep a version first.</Confirm>
    </div>
  );
}
