import { useState, type FormEvent } from "react";
import { profileApi } from "../../api/resources";
import { useProfile, useUnsavedWarning } from "../../hooks/useProfile";
import { CrudManager, type FieldSpec } from "../../components/crud";
import { TruthGuardPanel, useTruthGuard } from "../../components/TruthGuard";
import { ErrorState, Field, Input, Tabs, Textarea, useToast } from "../../components/kit";
import { Skeleton } from "../../components/Skeleton";
import { compact, validateEmail, validateRequired } from "../../schemas/validation";
import { entriesWithoutEvidence, profileCompletion } from "../../utils/truthguard";
import type { ProfileCore, ProfileData, ProfileItem, Section } from "../../types";

const ev: FieldSpec = { key: "evidence", label: "Evidence or source", type: "textarea", hint: "A link, document or person who can confirm this. Entries without evidence are flagged by TruthGuard." };
const dates: FieldSpec[] = [{ key: "start", label: "Start", type: "date" }, { key: "end", label: "End", type: "date" }];
const desc = (l = "What you did (facts only)"): FieldSpec => ({ key: "description", label: l, type: "textarea" });
const SECS: { key: Section; label: string; noun: string; fields: FieldSpec[] }[] = [
  { key: "experience", label: "Experience", noun: "experience", fields: [{ key: "title", label: "Job title", required: true }, { key: "subtitle", label: "Employer" }, ...dates, desc(), ev] },
  { key: "education", label: "Education", noun: "education", fields: [{ key: "title", label: "Qualification", required: true }, { key: "subtitle", label: "Institution" }, ...dates, desc("Notes"), ev] },
  { key: "skills", label: "Skills", noun: "skill", fields: [{ key: "title", label: "Skill", required: true }, { key: "subtitle", label: "Level" }, ev] },
  { key: "projects", label: "Projects", noun: "project", fields: [{ key: "title", label: "Project name", required: true }, { key: "subtitle", label: "Your role" }, ...dates, desc("What you built and your part in it"), ev] },
  { key: "certifications", label: "Certifications", noun: "certification", fields: [{ key: "title", label: "Certification", required: true }, { key: "subtitle", label: "Issuer" }, { key: "start", label: "Date earned", type: "date" }, ev] },
  { key: "achievements", label: "Achievements", noun: "achievement", fields: [{ key: "title", label: "Achievement", required: true }, { key: "subtitle", label: "Context" }, desc("Details"), ev] },
  { key: "languages", label: "Languages", noun: "language", fields: [{ key: "title", label: "Language", required: true }, { key: "subtitle", label: "Proficiency" }] },
];

function CoreForm({ profile, setProfile }: { profile: ProfileData; setProfile: (p: ProfileData) => void }) {
  const toast = useToast(); const [c, setC] = useState<ProfileCore>(profile.core); const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(c) !== JSON.stringify(profile.core); useUnsavedWarning(dirty);
  const g = useTruthGuard(c.summary, profile);
  const set = (k: keyof ProfileCore) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setC({ ...c, [k]: e.target.value });
  const save = async (e: FormEvent) => {
    e.preventDefault(); const v = compact({ fullName: validateRequired(c.fullName, "your name"), email: c.email ? validateEmail(c.email) : "" }); setErrs(v); if (Object.keys(v).length) return;
    setBusy(true); try { setProfile(await profileApi.saveCore(c)); toast("Profile saved"); } catch (x) { toast(`Could not save: ${x instanceof Error ? x.message : "error"}`); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} noValidate className="grid gap-5 lg:grid-cols-2">
      <Field label="Full name" error={errs.fullName}>{(p) => <Input {...p} value={c.fullName} onChange={set("fullName")} />}</Field>
      <Field label="Professional headline (optional)">{(p) => <Input {...p} value={c.headline} onChange={set("headline")} />}</Field>
      <Field label="Email (optional)" error={errs.email}>{(p) => <Input {...p} type="email" value={c.email} onChange={set("email")} />}</Field>
      <Field label="Phone (optional)">{(p) => <Input {...p} value={c.phone} onChange={set("phone")} />}</Field>
      <Field label="Location (optional)">{(p) => <Input {...p} value={c.location} onChange={set("location")} />}</Field>
      <Field label="Target role (optional)">{(p) => <Input {...p} value={c.targetRole} onChange={set("targetRole")} />}</Field>
      <div className="space-y-4 lg:col-span-2"><Field label="Professional summary (optional)" hint="Write only what you can support. TruthGuard checks this against your entries.">{(p) => <Textarea {...p} rows={4} value={c.summary} onChange={set("summary")} />}</Field>
        {c.summary.trim() && <TruthGuardPanel g={g} />}
        <button type="submit" disabled={busy || !dirty} className="rounded-lg bg-brand shadow-btn px-6 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50">{busy ? "Saving…" : dirty ? "Save profile" : "Saved"}</button></div>
    </form>
  );
}

export default function Profile() {
  const { profile, setProfile, error, loading, reload } = useProfile();
  if (loading) return <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-64" /></div>;
  if (error || !profile) return <ErrorState title="Could not load your profile"><span>{error} </span><button type="button" onClick={reload} className="font-semibold text-violet underline decoration-violet/30 decoration-2 underline-offset-4 hover:text-violet-deep hover:decoration-violet">Try again</button></ErrorState>;
  const pct = profileCompletion(profile); const gaps = entriesWithoutEvidence(profile).length;
  const items = (s: Section) => profile.items.filter((i) => i.section === s);
  const mk = (s: (typeof SECS)[number]) => ({
    id: s.key, label: s.label, content: <CrudManager<ProfileItem> noun={s.noun} items={items(s.key)} fields={s.fields} evidenceKey={s.fields.some((f) => f.key === "evidence") ? "evidence" : undefined}
      title={(i) => i.title} meta={(i) => [i.subtitle, i.start && `${i.start}${i.end ? ` to ${i.end}` : ""}`].filter(Boolean).join(" · ") || "No details"}
      onCreate={async (v) => { const it = await profileApi.createItem({ section: s.key, title: "", ...v }); setProfile({ ...profile, items: [...profile.items, it] }); }}
      onUpdate={async (id, v) => { const it = await profileApi.updateItem(id, v); setProfile({ ...profile, items: profile.items.map((x) => (x.id === id ? it : x)) }); }}
      onDelete={async (id) => { await profileApi.removeItem(id); setProfile({ ...profile, items: profile.items.filter((x) => x.id !== id) }); }} />,
  });
  return (
    <div>
      <p className="text-sm font-semibold text-violet">Career Memory</p><h1 className="font-display text-3xl leading-[1.1] sm:text-4xl">Your career profile</h1>
      <p className="mt-3 max-w-xl text-mute">Enter it once. Resumes, job matches, and application workspaces all read from here.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl shadow-card border border-line bg-surface p-4"><p className="text-[0.8rem] font-medium text-mute">Profile completion</p><p className="font-display text-4xl">{pct}%</p><div className="mt-2 h-2 rounded-full bg-line" aria-hidden><div className="h-2 rounded-full bg-moss" style={{ width: `${pct}%` }} /></div></div>
        <div className="rounded-2xl shadow-card border border-line bg-surface p-4"><p className="text-[0.8rem] font-medium text-mute">Evidence</p><p className="font-display text-4xl">{profile.items.length - gaps} of {profile.items.length}</p><p className="mt-1 text-sm text-mute">entries have evidence on file. Entries without evidence are treated as unverified.</p></div>
      </div>
      <div className="mt-8"><Tabs label="Profile sections" tabs={[{ id: "core", label: "About you", content: <CoreForm key={JSON.stringify(profile.core)} profile={profile} setProfile={setProfile} /> }, ...SECS.map(mk)]} /></div>
    </div>
  );
}
