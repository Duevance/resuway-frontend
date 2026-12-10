import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Plus, List, Columns3, Search, CalendarClock, ArrowUpRight } from "lucide-react";
import { applicationsApi } from "../../api/applications";
import { useAsync } from "../../hooks/useAsync";
import { Skeleton } from "../../components/Skeleton";
import { EmptyState, ErrorState, Field, Input, Modal, Select, Textarea, useToast } from "../../components/kit";
import { PageHeader, Card, btn, useTitle, statusTint } from "../../components/common";
import { compact, validateRequired, validateUrl } from "../../schemas/validation";
import { fmtDate } from "../../utils/storage";
import { STATUSES, type Application, type Status } from "../../types";

const label = (s: Status) => STATUSES.find((x) => x.id === s)!.label;
const msg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
const StatusSelect = ({ a, onChange }: { a: Application; onChange: (s: Status) => void }) =>
  <Select aria-label={`Status for ${a.title} at ${a.company}`} value={a.status} onChange={(e) => onChange(e.target.value as Status)} className="!py-1.5 text-xs font-semibold">{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Select>;

export function CreateForm({ onDone }: { onDone: (a: Application) => void }) {
  const [f, setF] = useState({ title: "", company: "", url: "", followUpAt: "", notes: "" }); const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault(); const v = compact({ title: validateRequired(f.title, "a job title"), company: validateRequired(f.company, "a company"), url: validateUrl(f.url) }); setErrs(v); if (Object.keys(v).length) return;
    setBusy(true); setErr("");
    try { onDone(await applicationsApi.create({ title: f.title.trim(), company: f.company.trim(), url: f.url.trim() || undefined, followUpAt: f.followUpAt || undefined, notes: f.notes })); } catch (x) { setErr(msg(x)); setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {err && <ErrorState title="Could not save">{err}</ErrorState>}
      <Field label="Job title" error={errs.title}>{(p) => <Input {...p} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
      <Field label="Company" error={errs.company}>{(p) => <Input {...p} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} />}</Field>
      <Field label="Job link (optional)" error={errs.url}>{(p) => <Input {...p} inputMode="url" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} />}</Field>
      <Field label="Follow-up date (optional)">{(p) => <Input {...p} type="date" value={f.followUpAt} onChange={(e) => setF({ ...f, followUpAt: e.target.value })} />}</Field>
      <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>{busy ? "Saving…" : "Save application"}</button>
    </form>
  );
}

function Detail({ a, onSave, onStatus, onDelete, onClose }: { a: Application; onSave: (p: { notes: string; followUpAt?: string }) => Promise<void>; onStatus: (s: Status) => void; onDelete: () => void; onClose: () => void }) {
  const [notes, setNotes] = useState(a.notes); const [fu, setFu] = useState(a.followUpAt?.slice(0, 10) ?? ""); const [busy, setBusy] = useState(false);
  const dirty = notes !== a.notes || fu !== (a.followUpAt?.slice(0, 10) ?? "");
  const close = () => { if (!dirty || window.confirm("Discard unsaved changes?")) onClose(); };
  return (
    <Modal open title={`${a.title}, ${a.company}`} onClose={close}>
      <div className="space-y-4">
        <Field label="Status">{(p) => <Select {...p} value={a.status} onChange={(e) => onStatus(e.target.value as Status)}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Select>}</Field>
        <Field label="Follow-up date">{(p) => <Input {...p} type="date" value={fu} onChange={(e) => setFu(e.target.value)} />}</Field>
        <Field label="Notes">{(p) => <Textarea {...p} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
        <Link to={`/app/applications/${a.id}`} className={`${btn.link} inline-flex items-center gap-1 text-sm`}>Open application workspace<ArrowUpRight aria-hidden className="h-4 w-4" /></Link>
        <div className="flex flex-wrap gap-3"><button type="button" disabled={!dirty || busy} onClick={async () => { setBusy(true); await onSave({ notes, followUpAt: fu || undefined }); setBusy(false); }} className={btn.primary}>{busy ? "Saving…" : "Save changes"}</button>
          <button type="button" onClick={onDelete} className={`${btn.ghost} !border-ember/40 !text-ember hover:!bg-emberbg`}>Delete</button></div>
        <section className="border-t border-line pt-4"><h3 className="text-sm font-semibold">History</h3><ol className="mt-3 space-y-2 border-l-2 border-line pl-4 text-sm text-mute">{[...a.history].reverse().map((h, i) => <li key={i} className="relative"><span aria-hidden className={`absolute -left-[1.4rem] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-surface ${(statusTint[h.status] ?? statusTint.saved).dot}`} />{label(h.status)} on {fmtDate(h.at)}</li>)}</ol></section>
      </div>
    </Modal>
  );
}

export default function Tracker() {
  useTitle("Tracker");
  const toast = useToast(); const { data, error, loading, reload } = useAsync((s) => applicationsApi.list(s), []);
  const [apps, setApps] = useState<Application[]>([]); useEffect(() => { if (data) setApps(data); }, [data]);
  const [view, setView] = useState<"list" | "board">("list"); const [q, setQ] = useState(""); const [st, setSt] = useState<"all" | Status>("all"); const [sort, setSort] = useState("updated");
  const [creating, setCreating] = useState(false); const [openId, setOpenId] = useState<string | null>(null); const [delId, setDelId] = useState<string | null>(null);
  const open = apps.find((a) => a.id === openId);
  const replace = (u: Application) => setApps((c) => c.map((a) => (a.id === u.id ? u : a)));
  const setStatus = async (id: string, status: Status) => {
    const prev = apps; setApps(apps.map((a) => (a.id === id ? { ...a, status } : a)));
    try { replace(await applicationsApi.update(id, { status })); toast(`Moved to ${label(status)}`); } catch (e) { setApps(prev); toast(`Could not update status: ${msg(e)}`); }
  };
  const shown = useMemo(() => apps.filter((a) => (st === "all" || a.status === st) && `${a.title} ${a.company}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => sort === "company" ? a.company.localeCompare(b.company) : sort === "followUp" ? (a.followUpAt ?? "9").localeCompare(b.followUpAt ?? "9") : b.updatedAt.localeCompare(a.updatedAt)), [apps, q, st, sort]);
  const today = new Date().toISOString().slice(0, 10);
  const overdue = (a: Application) => !!a.followUpAt && a.followUpAt.slice(0, 10) < today && !["rejected", "withdrawn", "offer"].includes(a.status);
  const summary = [
    { l: "Total", v: apps.length, c: "bg-brand" },
    { l: "In progress", v: apps.filter((a) => !["rejected", "withdrawn", "offer", "saved"].includes(a.status)).length, c: "bg-fresh" },
    { l: "Interviews", v: apps.filter((a) => a.status === "interview").length, c: "bg-warm" },
    { l: "Offers", v: apps.filter((a) => a.status === "offer").length, c: "bg-fresh" },
  ];
  const row = (a: Application) => (
    <li key={a.id} className="grid gap-3 px-4 py-3.5 text-sm transition-colors hover:bg-violetbg/40 sm:grid-cols-[1fr_9.5rem] sm:items-center">
      <button type="button" onClick={() => setOpenId(a.id)} className="flex min-w-0 items-start gap-3 text-left">
        <span aria-hidden className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-wash font-display text-sm font-semibold text-violet">{a.company.slice(0, 1).toUpperCase()}</span>
        <span className="min-w-0"><b className="block truncate underline-offset-2 hover:underline">{a.title}</b>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-mute"><span className="truncate">{a.company}</span><span aria-hidden>·</span><span>Updated {fmtDate(a.updatedAt)}</span>
            {a.followUpAt && <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${overdue(a) ? "bg-ochrebg text-ochre" : "bg-paper2 text-mute"}`}><CalendarClock aria-hidden className="h-3 w-3" />{overdue(a) ? "Follow-up overdue" : "Follow up"} {fmtDate(a.followUpAt)}</span>}</span></span>
      </button>
      <StatusSelect a={a} onChange={(s) => setStatus(a.id, s)} />
    </li>);
  return (
    <div>
      <PageHeader eyebrow="Tracker" title="Applications" actions={<button type="button" onClick={() => setCreating(true)} className={btn.primary}><Plus aria-hidden className="h-4 w-4" />New application</button>}>Every role you are pursuing, from saved to offer.</PageHeader>
      {apps.length > 0 && <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">{summary.map((s) => <div key={s.l} className="relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-card"><span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${s.c}`} /><dt className="pl-2 text-[0.8rem] font-medium text-mute">{s.l}</dt><dd className="num mt-1 pl-2 font-display text-3xl leading-none">{s.v}</dd></div>)}</dl>}
      <Card className="!p-3 sm:!p-4"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_12rem_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1"><Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" /><Input aria-label="Search applications" type="search" placeholder="Search title or company" value={q} onChange={(e) => setQ(e.target.value)} className="!pl-9" /></div>
        <Select aria-label="Filter by status" value={st} onChange={(e) => setSt(e.target.value as "all" | Status)}><option value="all">All statuses</option>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Select>
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="updated">Recently updated</option><option value="company">Company A–Z</option><option value="followUp">Follow-up date</option></Select>
        <div role="group" aria-label="View" className="flex rounded-xl border border-field bg-surface p-0.5">{([["list", List, "List view"], ["board", Columns3, "Board view"]] as const).map(([v, I, l]) => <button key={v} type="button" aria-label={l} aria-pressed={view === v} onClick={() => setView(v)} className={`flex-1 rounded-[0.6rem] px-3 py-2 transition-colors sm:flex-none ${view === v ? "bg-brand text-white shadow-btn" : "text-mute hover:bg-violetbg hover:text-violet"}`}><I aria-hidden className="mx-auto h-4 w-4" /></button>)}</div>
      </div></Card>
      <div className="mt-6">
        {loading && <div className="space-y-3"><Skeleton /><Skeleton /><Skeleton /></div>}
        {error && <ErrorState title="Could not load applications"><span>{error} </span><button type="button" onClick={reload} className={btn.link}>Try again</button></ErrorState>}
        {!loading && !error && apps.length === 0 && <EmptyState title="No applications yet" action={<button type="button" onClick={() => setCreating(true)} className={btn.primary}><Plus aria-hidden className="h-4 w-4" />Add your first application</button>}>Track every role in one place, with status, notes and follow-up dates.</EmptyState>}
        {!loading && !error && apps.length > 0 && shown.length === 0 && <EmptyState title="No matches" action={<button type="button" onClick={() => { setQ(""); setSt("all"); }} className={btn.link}>Clear search and filters</button>}>Try a different search or filter.</EmptyState>}
        {shown.length > 0 && view === "list" && <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card">{shown.map(row)}</ul>}
        {shown.length > 0 && view === "board" && (
          <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">{STATUSES.map((s) => { const col = shown.filter((a) => a.status === s.id); const t = statusTint[s.id]; return (
            <section key={s.id} aria-label={s.label} className="w-64 shrink-0 overflow-hidden rounded-2xl border border-line bg-paper2/70"><span aria-hidden className={`block h-1.5 ${t.bar}`} /><div className="p-3"><h2 className="mb-3 flex items-center justify-between text-sm font-semibold"><span className="flex items-center gap-2"><span aria-hidden className={`h-2 w-2 rounded-full ${t.dot}`} />{s.label}</span><span className="num rounded-full bg-surface px-2 py-0.5 text-xs text-mute">{col.length}</span></h2>
              {col.length === 0 ? <p className="rounded-xl border border-dashed border-edge px-3 py-6 text-center text-xs text-mute">Nothing here</p> : <ul className="space-y-3">{col.map((a) => <li key={a.id} className="space-y-2 rounded-xl border border-line bg-surface p-3 text-sm shadow-card transition-shadow hover:shadow-lift"><button type="button" onClick={() => setOpenId(a.id)} className="text-left font-semibold hover:text-violet hover:underline">{a.title}</button><p className="text-mute">{a.company}</p>{overdue(a) && <p className="inline-flex items-center gap-1 rounded-full bg-ochrebg px-2 py-0.5 text-xs font-semibold text-ochre"><CalendarClock aria-hidden className="h-3 w-3" />Follow-up overdue</p>}<StatusSelect a={a} onChange={(n) => setStatus(a.id, n)} /></li>)}</ul>}</div></section>); })}</div>)}
      </div>
      <Modal open={creating} title="New application" onClose={() => setCreating(false)}><CreateForm onDone={(a) => { setApps([a, ...apps]); setCreating(false); toast("Application added"); }} /></Modal>
      {open && !delId && <Detail a={open} onClose={() => setOpenId(null)} onStatus={(s) => setStatus(open.id, s)} onDelete={() => setDelId(open.id)}
        onSave={async (p) => { try { replace(await applicationsApi.update(open.id, p)); toast("Changes saved"); } catch (e) { toast(`Could not save: ${msg(e)}`); } }} />}
      <Modal open={!!delId} title="Delete this application?" onClose={() => setDelId(null)}>
        <p className="text-mute">This removes the application and its history. This cannot be undone.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3"><button type="button" onClick={() => setDelId(null)} className={btn.ghost}>Cancel</button>
          <button type="button" onClick={async () => { const id = delId!; try { await applicationsApi.remove(id); setApps((c) => c.filter((a) => a.id !== id)); toast("Application deleted"); setDelId(null); setOpenId(null); } catch (e) { toast(`Could not delete: ${msg(e)}`); } }} className={btn.danger}>Delete application</button></div>
      </Modal>
    </div>
  );
}
