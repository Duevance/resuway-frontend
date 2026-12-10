import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Target } from "lucide-react";
import { MatchView } from "../../components/MatchView";
import { useProfile } from "../../hooks/useProfile";
import { jobsApi } from "../../api/jobs";
import { Spinner, ErrorState, EmptyState, Field, Input, Textarea } from "../../components/kit";
import { compact, validateRequired, validateUrl } from "../../schemas/validation";
import { DevNotice, PageHeader, btn, useTitle } from "../../components/common";
import type { JobMatchResult } from "../../types";


export default function JobMatch() {
  useTitle("Job match");
  const { profile } = useProfile();
  const [f, setF] = useState({ title: "", company: "", url: "", description: "" }); const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [res, setRes] = useState<JobMatchResult | null>(null); const ac = useRef<AbortController | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); const d = f.description.trim();
    const v = compact({ description: validateRequired(d, "the job description") || (d.length < 50 ? `Add more detail (${50 - d.length} more characters).` : ""), url: validateUrl(f.url) }); setErrs(v); if (Object.keys(v).length) return;
    ac.current?.abort(); ac.current = new AbortController(); setBusy(true); setErr(""); setRes(null);
    try { setRes(await jobsApi.analyse({ description: d, title: f.title.trim() || undefined, company: f.company.trim() || undefined, url: f.url.trim() || undefined }, ac.current.signal)); }
    catch (x) { if (!(x instanceof DOMException)) setErr(x instanceof Error ? x.message : "Analysis failed."); } finally { setBusy(false); }
  };
  return (
    <div>
      <PageHeader eyebrow="Job match" title="Analyse a job">Paste a job description. The analysis is produced by the backend from your career profile, and every result explains its reasoning.</PageHeader>
      {profile && profile.items.length === 0 && <div className="mb-6"><DevNotice>Your career profile is empty, so there is nothing to compare this job against. <Link to="/app/profile" className={btn.link}>Build your career profile</Link> first.</DevNotice></div>}
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 lg:self-start">
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Job title (optional)">{(p) => <Input {...p} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
            <Field label="Company (optional)">{(p) => <Input {...p} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} />}</Field></div>
          <Field label="Job link (optional)" error={errs.url}>{(p) => <Input {...p} inputMode="url" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} />}</Field>
          <Field label="Job description" error={errs.description}>{(p) => <Textarea {...p} rows={9} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />}</Field>
          <button type="submit" disabled={busy} className={`${btn.primary} w-full sm:w-auto`}><Target aria-hidden className="h-4 w-4" />{busy ? "Analysing…" : "Analyse match"}</button>
        </form>
        <div aria-live="polite">
          {busy && <Spinner label="Analysing against your profile" />}
          {err && <ErrorState title="Could not analyse this job">{err} Check your connection and try again.</ErrorState>}
          {!busy && !err && !res && <EmptyState title="No analysis yet">Paste a job description and run the analysis. Matched skills, gaps and suggestions appear here.</EmptyState>}
          {res && <MatchView res={res} />}
        </div>
      </div>
    </div>
  );
}
