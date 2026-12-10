import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, FileText, Target, Brain, Route, UserRound, Sparkles, Mail } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import { applicationsApi } from "../../api/applications";
import { profileApi, resumesApi } from "../../api/resources";
import { coverLettersApi } from "../../api/coverLetters";
import { interviewApi } from "../../api/interview";
import { careerApi } from "../../api/career";
import { devApi } from "../../api/dev";
import { env } from "../../config/env";
import { Skeleton } from "../../components/Skeleton";
import { EmptyState, ErrorState, useToast } from "../../components/kit";
import { fmtDate } from "../../utils/storage";
import { STATUSES } from "../../types";
import { profileCompletion } from "../../utils/truthguard";
import { Badge, Progress, btn } from "../../components/common";

const TINTS = ["bg-violetbg text-violet", "bg-indigobg text-indigo", "bg-mossbg text-moss", "bg-emberbg text-ember", "bg-ochrebg text-ochre"];
const Jump = ({ to, icon: Icon, title, detail, i = 0 }: { to: string; icon: typeof Target; title: string; detail: string; i?: number }) =>
  <Link to={to} className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-violetbg/40">
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-105 ${TINTS[i % TINTS.length]}`}><Icon aria-hidden strokeWidth={1.75} className="h-[1.05rem] w-[1.05rem]" /></span>
    <span className="min-w-0 flex-1"><b className="block text-sm font-semibold">{title}</b><span className="block truncate text-[0.8rem] text-mute">{detail}</span></span>
    <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-edge transition-all group-hover:translate-x-0.5 group-hover:text-violet" />
  </Link>;

const SectionHead = ({ title, aside }: { title: string; aside?: React.ReactNode }) =>
  <div className="mb-3 flex items-baseline justify-between gap-3"><h2 className="font-display text-xl">{title}</h2>{aside}</div>;
const more = "text-sm font-semibold text-mute transition-colors hover:text-violet";
const surface = "overflow-hidden rounded-2xl border border-line bg-surface shadow-card";
const ROUTE = ["saved", "preparing", "applied", "assessment", "interview", "offer"] as const;

type ActivityItem = { id: string; title: string; detail: string; at: string; to: string };

export default function Dashboard() {
  const { user } = useAuth(); const toast = useToast();
  const apps = useAsync((s) => applicationsApi.list(s), []);
  const profile = useAsync((s) => profileApi.get(s), []);
  const resumes = useAsync((s) => resumesApi.list(s), []);
  const letters = useAsync((s) => coverLettersApi.list(s), []);
  const preps = useAsync((s) => interviewApi.listPreps(s), []);
  const sessions = useAsync((s) => interviewApi.listSessions(s), []);
  const roadmap = useAsync((s) => careerApi.roadmap(s), []);

  const data = apps.data ?? []; const p = profile.data;
  const followUps = data.filter((a) => a.followUpAt).sort((a, b) => a.followUpAt!.localeCompare(b.followUpAt!)).slice(0, 4);
  const completion = p ? profileCompletion(p) : 0;
  const roadmapItems = roadmap.data ?? [];
  const roadPct = roadmapItems.length ? Math.round(roadmapItems.filter((x) => x.status === "done").length / roadmapItems.length * 100) : 0;
  const resumeChecks = [!!p?.core.summary.trim(), !!p?.core.email.trim(), !!p?.items.some((x) => x.section === "experience"), !!p?.items.some((x) => x.section === "skills"), !!p?.items.some((x) => x.section === "projects")];
  const resumeReadiness = Math.round(resumeChecks.filter(Boolean).length / resumeChecks.length * 100);
  const loading = [apps.loading, profile.loading, resumes.loading, letters.loading, preps.loading, sessions.loading, roadmap.loading].some(Boolean);
  const errors = [apps.error, profile.error, resumes.error, letters.error, preps.error, sessions.error, roadmap.error].filter(Boolean);

  const recent: ActivityItem[] = [
    ...(apps.data ?? []).map((x) => ({ id: `app-${x.id}`, title: `${x.title} · ${x.company}`, detail: `Application ${STATUSES.find((s) => s.id === x.status)?.label ?? x.status.toLowerCase()}`, at: x.updatedAt, to: `/app/applications/${x.id}` })),
    ...(resumes.data ?? []).map((x) => ({ id: `resume-${x.id}`, title: x.name, detail: "Resume updated", at: x.updatedAt, to: `/app/resumes/${x.id}` })),
    ...(letters.data ?? []).map((x) => ({ id: `letter-${x.id}`, title: x.title, detail: "Cover letter updated", at: x.updatedAt, to: `/app/cover-letters/${x.id}` })),
    ...(preps.data ?? []).map((x) => ({ id: `prep-${x.id}`, title: `${x.role}${x.company ? ` · ${x.company}` : ""}`, detail: "Interview preparation updated", at: x.updatedAt, to: `/app/interview/prep/${x.id}` })),
    ...roadmapItems.map((x) => ({ id: `roadmap-${x.id}`, title: x.title, detail: `Roadmap · ${x.status}`, at: x.updatedAt, to: "/app/career" })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 5);

  const retryAll = () => { apps.reload(); profile.reload(); resumes.reload(); letters.reload(); preps.reload(); sessions.reload(); roadmap.reload(); };
  const sample = async () => {
    if (!env.useMock) return;
    try { await devApi.seed(); toast("Sample data added only to empty profile and tracker areas. Existing entries were preserved."); retryAll(); }
    catch (e) { toast(e instanceof Error ? e.message : "Could not load sample data"); }
  };
  const label = (id: string) => STATUSES.find((s) => s.id === id)?.label ?? id;

  const counts = Object.fromEntries(STATUSES.map((x) => [x.id, data.filter((a) => a.status === x.id).length])) as Record<string, number>;
  const furthest = ROUTE.reduce((acc, id, i) => (counts[id] > 0 ? i : acc), -1);
  const closed = (counts.rejected ?? 0) + (counts.withdrawn ?? 0);

  return <div className="space-y-9">
    <header className="relative overflow-hidden rounded-2xl bg-aurora p-6 text-white shadow-lift sm:p-9">
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-amber/30 blur-3xl" />
      <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 max-w-2xl"><p className="text-sm font-medium text-white/80">Your career workspace</p><h1 className="mt-2 font-display text-3xl leading-[1.08] sm:text-5xl">Welcome, {user?.name.split(" ")[0]}.</h1><p className="mt-3 text-[1.02rem] text-white/85">A clear view of your next career move.</p></div>
        <div className="flex flex-wrap gap-2"><Link to="/app/job-match" className="inline-flex items-center justify-center gap-2 rounded-xl bg-surface px-4 py-2.5 text-sm font-semibold text-violet shadow-btn transition hover:bg-violetbg active:translate-y-px"><Target aria-hidden className="h-4 w-4" />Analyse a job</Link><Link to="/app/tracker" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 active:translate-y-px">Open tracker</Link></div>
      </div>
    </header>

    {loading && <div className="space-y-4"><Skeleton className="h-32" /><Skeleton className="h-36" /><div className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-64" /><Skeleton className="h-64" /></div></div>}
    {!!errors.length && <ErrorState title="Some dashboard information could not load">{errors.join(" · ")} <button type="button" onClick={retryAll} className={`ml-1 ${btn.link}`}>Retry all</button></ErrorState>}

    {!loading && <>
      <section aria-label="Career overview" className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-card sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative flex flex-col bg-surface p-5"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand" /><p className="text-[0.8rem] font-medium text-mute">Profile completion</p><p className="num mt-2 font-display text-4xl leading-none">{completion}<span className="text-2xl text-mute">%</span></p><div className="mt-4"><Progress value={completion} label="Profile completion" /></div><Link to="/app/profile" className={`mt-auto self-start pt-4 text-sm ${btn.link}`}>Complete profile</Link></div>
        <div className="relative flex flex-col bg-surface p-5"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-warm" /><p className="text-[0.8rem] font-medium text-mute">Resume readiness</p><p className="num mt-2 font-display text-4xl leading-none">{resumeReadiness}<span className="text-2xl text-mute">%</span></p><div className="mt-4"><Progress value={resumeReadiness} label="Resume readiness" tone={resumeReadiness < 60 ? "ochre" : "moss"} /></div><p className="mt-2 text-[0.8rem] text-mute">{resumeChecks.filter(Boolean).length} of {resumeChecks.length} core content checks</p><Link to="/app/resumes" className={`mt-auto self-start pt-4 text-sm ${btn.link}`}>Open Resume Studio</Link></div>
        <div className="relative flex flex-col bg-surface p-5"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-fresh" /><p className="text-[0.8rem] font-medium text-mute">Career Memory</p><p className="num mt-2 font-display text-4xl leading-none">{p?.items.length ?? 0}</p><p className="mt-4 text-[0.8rem] text-mute">Saved evidence and profile entries</p><Link to="/app/profile" className={`mt-auto self-start pt-4 text-sm ${btn.link}`}>Review memory</Link></div>
        <div className="relative flex flex-col bg-surface p-5"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand" /><p className="text-[0.8rem] font-medium text-mute">Career roadmap</p><p className="num mt-2 font-display text-4xl leading-none">{roadPct}<span className="text-2xl text-mute">%</span></p><div className="mt-4"><Progress value={roadPct} label="Roadmap progress" /></div><p className="mt-2 text-[0.8rem] text-mute">{roadmapItems.filter((x) => x.status === "done").length} of {roadmapItems.length} milestones complete</p><Link to="/app/career" className={`mt-auto self-start pt-4 text-sm ${btn.link}`}>View roadmap</Link></div>
      </section>

      <section aria-label="Application pipeline">
        <SectionHead title="Application pipeline" aside={<Link to="/app/tracker" className={more}>{data.length} {data.length === 1 ? "role" : "roles"} tracked{closed ? ` · ${closed} closed` : ""}</Link>} />
        <div className={`${surface} route-bg`}>
          <div className="px-3 py-6 sm:px-6 sm:py-7"><ol className="relative grid grid-cols-3 gap-y-5 sm:grid-cols-6">
            <span aria-hidden className="absolute left-[8.333%] right-[8.333%] top-[22px] hidden h-0.5 rounded-full bg-linear-to-r from-violet/30 via-indigo/30 to-teal/40 sm:block" />
            {ROUTE.map((id, i) => { const n = counts[id]; const here = i === furthest; const l = label(id);
              return <li key={id}><Link to="/app/tracker" aria-label={`${l}: ${n} ${n === 1 ? "application" : "applications"}`} className="group relative flex flex-col items-center gap-2 rounded-lg py-1 text-center">
                <span className={`num relative z-10 grid h-9 w-9 place-items-center rounded-full border-2 text-sm font-semibold transition-transform group-hover:scale-105 ${here ? "border-transparent bg-brand text-white shadow-[0_0_0_5px_rgb(109_40_217/0.18)]" : n > 0 ? "border-transparent bg-night text-white" : "border-edge bg-surface text-mute"}`}>{n}</span>
                <span className={`text-xs font-medium ${n > 0 ? "text-ink" : "text-mute"}`}>{l}</span></Link></li>; })}
          </ol></div>
        </div>
      </section>

      <div className="grid gap-9 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
        <div className="min-w-0 space-y-9">
        <div><SectionHead title="Application activity" aside={<Link to="/app/applications" className={more}>View all</Link>} />{data.length ? <div className={`${surface} divide-y divide-line`}>{data.slice(0, 5).map((a) => <Link to={`/app/applications/${a.id}`} key={a.id} className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm transition-colors hover:bg-violetbg/40"><span className="min-w-0"><b className="block truncate font-semibold">{a.title}</b><span className="block truncate text-[0.8rem] text-mute">{a.company}</span></span><Badge tone={a.status === "offer" ? "ok" : a.status === "rejected" ? "bad" : "neutral"}>{label(a.status)}</Badge></Link>)}</div> : <EmptyState title="Your tracker is ready" action={<Link className={btn.primary} to="/app/tracker">Add your first application</Link>}>Track every role from saved to offer in one place.</EmptyState>}</div>
        <div><SectionHead title="Recent activity" aside={<span className="text-xs text-mute">Across your workspace</span>} />{recent.length ? <div className={`${surface} px-5 py-5`}><ol className="relative ml-1.5 border-l border-edge">{recent.map((item, i) => <li key={item.id} className="relative pb-5 pl-6 last:pb-0"><span aria-hidden className={`absolute -left-[6px] top-[0.35rem] h-[11px] w-[11px] rounded-full border-2 border-white ${i === 0 ? "bg-brand" : "bg-edge"}`} /><Link to={item.to} className="group flex items-center gap-3 rounded-lg"><span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold group-hover:underline group-hover:decoration-violet/30 group-hover:decoration-2 group-hover:underline-offset-4">{item.title}</b><span className="block text-xs text-mute">{item.detail} · {fmtDate(item.at)}</span></span><ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-edge transition-all group-hover:translate-x-0.5 group-hover:text-violet" /></Link></li>)}</ol></div> : <EmptyState title="Your activity will appear here">Create a resume, add an application or start interview preparation to build your timeline.</EmptyState>}</div>
        </div>
        <div className="min-w-0 space-y-9">
        <div><SectionHead title="Upcoming follow-ups" />{followUps.length ? <ul className={`${surface} divide-y divide-line`}>{followUps.map((a) => <li key={a.id} className="flex items-start gap-3 px-4 py-3.5 text-sm"><span aria-hidden className="mt-[0.45rem] h-2 w-2 shrink-0 rounded-full bg-amber shadow-[0_0_0_3px_rgb(255_176_32/0.25)]" /><span className="min-w-0"><b className="block font-semibold">{fmtDate(a.followUpAt)}</b><span className="block truncate text-[0.8rem] text-mute">{a.title} · {a.company}</span></span></li>)}</ul> : <p className="rounded-2xl border border-dashed border-violet/30 bg-white/70 p-5 text-sm text-mute">No follow-ups scheduled. Add a reminder from your tracker.</p>}</div>
        <div><SectionHead title="Continue your journey" /><div className={`${surface} divide-y divide-line`}>
          <Jump i={0} to="/app/profile" icon={UserRound} title="Build your profile" detail={`${completion}% complete · your career source of truth`} />
          <Jump i={1} to="/app/job-match" icon={Target} title="Find your fit" detail={`${data.filter((a) => a.match).length} job matches analysed`} />
          <Jump i={2} to="/app/applications" icon={BriefcaseBusiness} title="Manage applications" detail={`${data.length} roles in your tracker`} />
          <Jump i={3} to="/app/interview" icon={Brain} title="Prepare for interviews" detail={`${preps.data?.length ?? 0} prep packs · ${(sessions.data ?? []).filter((x) => x.status === "complete").length} completed practices`} />
          <Jump i={4} to="/app/resumes" icon={FileText} title="Create a resume" detail="Build a role-ready version from your profile" />
          <Jump i={5} to="/app/portfolio" icon={Sparkles} title="Build a portfolio" detail="Showcase your projects and experience" />
          <Jump i={6} to="/app/career" icon={Route} title="Review skill gaps" detail="Turn recurring gaps into a roadmap" />
          <Jump i={7} to="/app/cover-letters" icon={Mail} title="Write a cover letter" detail="Prepare a clear, evidence-based application" />
        </div><p className="mt-3 text-xs leading-relaxed text-mute">Interview preparation: {preps.data?.length ?? 0} prep packs · {(sessions.data ?? []).length} practice sessions. Resumes: {(resumes.data ?? []).length} · Cover letters: {(letters.data ?? []).length}.</p></div>
        </div>
      </div>
    </>}

    {env.useMock && <div className="rounded-2xl border border-dashed border-amber/60 bg-ochrebg p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><b className="text-sm text-ink">Development tools</b><p className="text-xs text-ochre">Sample data is added only to empty profile/tracker areas; existing records are not overwritten.</p></div><button type="button" onClick={sample} className={`${btn.ghost} ${btn.sm}`}>Load sample data</button></div></div>}
  </div>;
}
