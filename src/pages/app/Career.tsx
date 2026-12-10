import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { careerApi } from "../../api/career";
import { profileApi } from "../../api/resources";
import { useAsync } from "../../hooks/useAsync";
import { EmptyState, ErrorState, Field, Input, Modal, Select, Tabs, Textarea, useToast } from "../../components/kit";
import { Skeleton } from "../../components/Skeleton";
import { Badge, Confirm, DevNotice, PageHeader, Progress, Stat, btn, useReport, useTitle } from "../../components/common";
import { fmtDate } from "../../utils/storage";
import type { GapItem, RoadmapItem, RoadmapKind, RoadmapStatus } from "../../types";

const KINDS: Record<RoadmapKind, string> = { learn: "Learn", project: "Build", practice: "Practise", certification: "Certify" };
const STAT: [RoadmapStatus, string][] = [["todo", "To do"], ["doing", "In progress"], ["done", "Done"]];

function AddItem({ onDone }: { onDone: (r: RoadmapItem) => void }) {
  const [f, setF] = useState({ title: "", skill: "", kind: "learn" as RoadmapKind, dueAt: "" }); const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const report = useReport();
  return (
    <form noValidate className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const v: Record<string, string> = {}; if (!f.title.trim()) v.title = "Enter what you will do."; if (!f.skill.trim()) v.skill = "Enter the skill this builds."; setErrs(v); if (Object.keys(v).length) return; setBusy(true); try { onDone(await careerApi.addItem({ title: f.title.trim(), skill: f.skill.trim(), kind: f.kind, dueAt: f.dueAt || undefined })); } catch (x) { report(x); setBusy(false); } }}>
      <Field label="Action" error={errs.title}>{(p) => <Input {...p} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="For example: Finish a statistics course" />}</Field>
      <Field label="Skill it builds" error={errs.skill}>{(p) => <Input {...p} value={f.skill} onChange={(e) => setF({ ...f, skill: e.target.value })} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Type">{(p) => <Select {...p} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as RoadmapKind })}>{Object.entries(KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>}</Field><Field label="Target date (optional)">{(p) => <Input {...p} type="date" value={f.dueAt} onChange={(e) => setF({ ...f, dueAt: e.target.value })} />}</Field></div>
      <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>{busy ? "Adding…" : "Add to roadmap"}</button>
    </form>
  );
}
function ToProfile({ item, onDone }: { item: RoadmapItem; onDone: () => void }) {
  const [evidence, setEvidence] = useState(""); const [busy, setBusy] = useState(false); const report = useReport();
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await profileApi.createItem({ section: "skills", title: item.skill, evidence: evidence.trim() || undefined }); await careerApi.updateItem(item.id, { addedToProfile: true }); onDone(); } catch (x) { report(x); setBusy(false); } }}>
      <p className="text-sm text-mute">Add <b>{item.skill}</b> to your career profile. Only do this if you now genuinely have the skill.</p>
      <Field label="Evidence (recommended)" hint="A link to the project, certificate or course. Entries without evidence are flagged as unverified.">{(p) => <Textarea {...p} rows={3} value={evidence} onChange={(e) => setEvidence(e.target.value)} />}</Field>
      <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>{busy ? "Adding…" : "Add to profile"}</button>
    </form>
  );
}

export default function Career() {
  useTitle("Career roadmap"); const toast = useToast(); const report = useReport();
  const gaps = useAsync((s) => careerApi.gaps(s), []); const rm = useAsync((s) => careerApi.roadmap(s), []);
  const [items, setItems] = useState<RoadmapItem[]>([]); useEffect(() => { if (rm.data) setItems(rm.data); }, [rm.data]);
  const [adding, setAdding] = useState(false); const [del, setDel] = useState<RoadmapItem | null>(null); const [prof, setProf] = useState<RoadmapItem | null>(null); const [busy, setBusy] = useState(false);
  const patch = async (it: RoadmapItem, b: Partial<RoadmapItem>) => { const prev = items; setItems(items.map((x) => (x.id === it.id ? { ...x, ...b } : x))); try { const r = await careerApi.updateItem(it.id, b); setItems((c) => c.map((x) => (x.id === r.id ? r : x))); } catch (e) { setItems(prev); report(e); } };
  const generate = async (skills?: string[]) => { setBusy(true); try { const r = await careerApi.generate(skills); setItems((c) => [...c, ...r]); gaps.reload(); toast(r.length ? `${r.length} roadmap steps added` : skills?.length ? "Those skills are already on your roadmap" : "No saved skills or job-match gaps were found. Add a skill to your profile or create a roadmap step manually."); } catch (e) { report(e); } finally { setBusy(false); } };
  const done = items.filter((i) => i.status === "done").length;
  const gapsTab = (
    <div>
      {gaps.loading && <Skeleton className="h-32" />}{gaps.error && <ErrorState title="Could not analyse gaps"><span>{gaps.error} </span><button type="button" onClick={gaps.reload} className={btn.link}>Try again</button></ErrorState>}
      {gaps.data && gaps.data.analysedApplications === 0 && <EmptyState title="Nothing to analyse yet" action={<Link to="/app/applications" className={btn.link}>Open an application and run a match</Link>}>Gaps come from the match analyses saved in your applications.</EmptyState>}
      {gaps.data && gaps.data.analysedApplications > 0 && <>
        {gaps.data.development && <DevNotice>Gaps are aggregated from your saved match results using the development keyword matcher.</DevNotice>}
        <p className="my-3 text-sm text-mute">Based on {gaps.data.analysedApplications} analysed application{gaps.data.analysedApplications === 1 ? "" : "s"}.</p>
        {gaps.data.gaps.length === 0 ? <EmptyState title="No gaps found">Every requirement in your analysed jobs is matched by your profile.</EmptyState> : <>
          <button type="button" disabled={busy} onClick={() => generate()} className={`${btn.accent} mb-4`}>{busy ? "Building…" : "Build a roadmap for my top gaps"}</button>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl shadow-card border border-line bg-surface">{gaps.data.gaps.map((g: GapItem) => (
            <li key={g.skill} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"><div><b>{g.skill}</b> <Badge tone={g.severity === "high" ? "bad" : g.severity === "medium" ? "warn" : "neutral"}>{g.severity} priority</Badge><p className="text-mute">{g.status === "missing" ? "Not in your profile" : "Only partly supported"} · appears in {g.occurrences} application{g.occurrences === 1 ? "" : "s"}</p></div>
              {g.inRoadmap ? <Badge tone="ok">On roadmap</Badge> : <button type="button" disabled={busy} onClick={() => generate([g.skill])} className={`${btn.ghost} ${btn.sm}`}><Plus aria-hidden className="h-3.5 w-3.5" />Add to roadmap</button>}</li>))}</ul></>}</>}
    </div>);
  const roadmapTab = (
    <div>
      {rm.loading && <Skeleton className="h-32" />}{rm.error && <ErrorState title="Could not load the roadmap">{rm.error}</ErrorState>}
      {!rm.loading && !rm.error && items.length === 0 && <EmptyState title="Your roadmap is empty" action={<button type="button" onClick={() => setAdding(true)} className={btn.link}>Add a step</button>}>Build one from your gaps, or add your own steps.</EmptyState>}
      {items.length > 0 && <div className="grid gap-4 lg:grid-cols-3">{STAT.map(([st, label]) => { const col = items.filter((i) => i.status === st); return (
        <section key={st} aria-label={label} className="rounded-xl bg-paper2 p-3"><h3 className="mb-3 flex justify-between text-sm font-semibold">{label}<span className="text-mute">{col.length}</span></h3>
          <ul className="space-y-3">{col.map((it) => (
            <li key={it.id} className="space-y-2 rounded-2xl shadow-card border border-line bg-surface p-3 text-sm"><div className="flex items-start justify-between gap-2"><div><Badge>{KINDS[it.kind]}</Badge><p className="mt-1 font-semibold">{it.title}</p><p className="text-mute">Skill: {it.skill}{it.dueAt ? ` · by ${fmtDate(it.dueAt)}` : ""}</p></div>
              <button type="button" aria-label={`Delete ${it.title}`} onClick={() => setDel(it)} className="rounded-lg p-1.5 transition-colors hover:bg-emberbg"><Trash2 aria-hidden className="h-4 w-4 text-ember" /></button></div>
              <Select aria-label={`Status for ${it.title}`} value={it.status} onChange={(e) => patch(it, { status: e.target.value as RoadmapStatus })} className="!py-1.5 text-xs font-semibold">{STAT.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
              {it.status === "done" && (it.addedToProfile ? <p className="text-xs font-semibold text-moss">Added to your profile</p> : <button type="button" onClick={() => setProf(it)} className="text-xs font-semibold text-violet underline decoration-violet/30 decoration-2 underline-offset-4 hover:text-violet-deep hover:decoration-violet">Add {it.skill} to my profile</button>)}</li>))}</ul></section>); })}</div>}
    </div>);
  return (
    <div>
      <PageHeader eyebrow="Career Gap Analyzer" title="Gaps and roadmap" actions={<button type="button" onClick={() => setAdding(true)} className={btn.accent}><Plus aria-hidden className="h-4 w-4" />Add a step</button>}>See what your target roles keep asking for that your profile does not yet show, and plan how to close it.</PageHeader>
      <div className="mb-6 grid gap-4 sm:grid-cols-3"><Stat label="Open gaps" value={gaps.data?.gaps.length ?? "–"} /><Stat label="Roadmap steps" value={items.length} /><Stat label="Completed" value={`${done}/${items.length}`} /></div>
      {items.length > 0 && <div className="mb-6"><Progress value={(done / items.length) * 100} label="Roadmap completion" /></div>}
      <Tabs label="Career sections" tabs={[{ id: "gaps", label: "Skill gaps", content: gapsTab }, { id: "road", label: "Roadmap", content: roadmapTab }]} />
      <Modal open={adding} title="Add a roadmap step" onClose={() => setAdding(false)}><AddItem onDone={(r) => { setItems([...items, r]); setAdding(false); toast("Step added"); }} /></Modal>
      {prof && <Modal open title="Add to your profile" onClose={() => setProf(null)}><ToProfile item={prof} onDone={() => { setItems(items.map((x) => (x.id === prof.id ? { ...x, addedToProfile: true } : x))); setProf(null); gaps.reload(); toast("Skill added to your career profile"); }} /></Modal>}
      <Confirm open={!!del} danger confirmLabel="Delete" title="Delete this step?" onClose={() => setDel(null)} onConfirm={async () => { try { await careerApi.removeItem(del!.id); setItems(items.filter((x) => x.id !== del!.id)); setDel(null); gaps.reload(); } catch (e) { report(e); } }}>This removes the step from your roadmap.</Confirm>
    </div>
  );
}
