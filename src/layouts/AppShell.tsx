import { useEffect, useRef, useState } from "react";
import { NavLink, Navigate, Outlet, useLocation, Link } from "react-router-dom";
import { LayoutDashboard, Target, KanbanSquare, LogOut, UserRound, FileText, Linkedin, Brain, Route, Mail, ChevronDown, ChevronRight, BriefcaseBusiness, Settings as SettingsIcon, Globe, MoreHorizontal, X, CreditCard, TriangleAlert } from "lucide-react";
import { Brand } from "../components/Brand";
import { Spinner } from "../components/kit";
import { site } from "../config/site";
import { env } from "../config/env";
import { useAuth } from "../contexts/AuthContext";
import { ThemeSelector } from "../theme";

type NavItem = { to: string; label: string; icon: typeof Route; end?: boolean };
/** Navigation grouped by what the person is doing. Every existing module keeps its route. */
const groups: { label: string; items: NavItem[] }[] = [
  { label: "Workspace", items: [{ to: "/app", label: "Overview", icon: LayoutDashboard, end: true }, { to: "/app/profile", label: "Career Memory", icon: UserRound }] },
  { label: "Create", items: [{ to: "/app/resumes", label: "Resume Studio", icon: FileText }, { to: "/app/cover-letters", label: "Cover Letters", icon: Mail }, { to: "/app/portfolio", label: "Portfolio", icon: Globe }, { to: "/app/linkedin", label: "LinkedIn Studio", icon: Linkedin }] },
  { label: "Pursue", items: [{ to: "/app/job-match", label: "Job Match", icon: Target }, { to: "/app/applications", label: "Applications", icon: BriefcaseBusiness }, { to: "/app/tracker", label: "Tracker", icon: KanbanSquare }, { to: "/app/interview", label: "Interview Prep", icon: Brain }] },
  { label: "Grow", items: [{ to: "/app/career", label: "Career Roadmap", icon: Route }] },
];
const items = groups.flatMap((g) => g.items);
const byTo = (to: string) => items.find((i) => i.to === to)!;
const mobile = ["/app", "/app/resumes", "/app/applications", "/app/interview"].map(byTo);
const secondary = items.filter((i) => !mobile.includes(i));

type Crumb = { label: string; to?: string };
function crumbsFor(path: string): Crumb[] {
  const clean = path.replace(/\/+$/, "") || "/app";
  if (clean === "/app") return [{ label: "Overview" }];
  const root: Crumb = { label: "Workspace", to: "/app" };
  if (clean.startsWith("/app/settings/billing")) return [root, { label: "Settings", to: "/app/settings" }, { label: "Billing & plans" }];
  if (clean === "/app/settings") return [root, { label: "Settings" }];
  const hit = items.filter((i) => i.to !== "/app" && (clean === i.to || clean.startsWith(i.to + "/"))).sort((a, b) => b.to.length - a.to.length)[0];
  if (!hit) return [root, { label: "Page not found" }];
  if (clean === hit.to) return [root, { label: hit.label }];
  const rest = clean.slice(hit.to.length + 1);
  const detail = rest.startsWith("prep/") ? "Prep pack" : rest.startsWith("mock/") ? "Mock interview" : "Editor";
  return [root, { label: hit.label, to: hit.to }, { label: detail }];
}

const link = ({ isActive }: { isActive: boolean }) => `group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[0.9rem] font-medium transition-colors ${isActive ? "bg-white/12 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]" : "text-white/70 hover:bg-white/8 hover:text-white"}`;
const menuItem = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink transition-colors hover:bg-violetbg";
const Avatar = ({ name, size = "h-8 w-8" }: { name: string; size?: string }) => <span aria-hidden className={`grid ${size} shrink-0 place-items-center rounded-full bg-warm text-xs font-bold text-ink shadow-[0_0_0_2px_rgb(255_255_255/0.9)]`}>{name.slice(0, 1).toUpperCase()}</span>;

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent | TouchEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", down); document.addEventListener("touchstart", down);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("touchstart", down); };
  }, [open, close]);
  return ref;
}

export default function AppShell() {
  const { user, loading, logout } = useAuth(); const loc = useLocation(); const [more, setMore] = useState(false); const [menu, setMenu] = useState(false);
  useEffect(() => { setMore(false); setMenu(false); }, [loc.pathname]);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setMore(false); setMenu(false); } }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, []);
  const menuRef = useOutside(menu, () => setMenu(false)); const moreRef = useOutside(more, () => setMore(false));
  if (loading) return <div className="grid min-h-screen place-items-center"><Spinner label="Loading your workspace" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (!user.onboardingComplete) return <Navigate to="/onboarding" replace />;
  const crumbs = crumbsFor(loc.pathname); const current = crumbs[crumbs.length - 1];
  const showNotices = env.useMock || !user.emailVerified;
  return <div className="min-h-screen lg:grid lg:grid-cols-[16.5rem_1fr]">
    <a href="#main" className="sr-only z-50 rounded-lg bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to main content</a>

    <aside className="relative hidden overflow-hidden bg-night text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:px-4 lg:pb-4 lg:pt-5"><span aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-teal/25 blur-3xl" /><span aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-coral/20 blur-3xl" />
      <Link to="/app" aria-label={`${site.brand.name} overview`} className="relative mb-6 flex items-center rounded-lg px-2 text-white"><Brand variant="on-dark" className="h-8" /></Link>
      <nav aria-label="Main application" className="relative min-h-0 flex-1 space-y-5 overflow-y-auto pr-1 [scrollbar-width:thin]">
        {groups.map((g) => <div key={g.label}><p className="mb-1.5 px-3 text-xs font-semibold text-white/50">{g.label}</p><div className="space-y-0.5">{g.items.map((i) => <NavLink key={i.to} to={i.to} end={i.end} className={link}>{({ isActive }) => <><i.icon aria-hidden strokeWidth={1.75} className={`h-[1.05rem] w-[1.05rem] shrink-0 ${isActive ? "text-amber" : "text-white/60 group-hover:text-white"}`} /><span className="flex-1 truncate">{i.label}</span>{isActive && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-teal shadow-[0_0_0_3px_rgb(15_181_164/0.3)]" />}</>}</NavLink>)}</div></div>)}
      </nav>
      <div className="relative mt-4 rounded-2xl border border-white/12 bg-white/8 p-3 backdrop-blur">
        <div className="flex items-center gap-3"><Avatar name={user.name} size="h-9 w-9" /><div className="min-w-0"><p className="truncate text-sm font-semibold leading-tight text-white">{user.name}</p><p className="truncate text-xs text-white/60">{user.email}</p></div></div>
        <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/12 pt-3"><Link to="/app/settings" className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"><SettingsIcon aria-hidden className="h-3.5 w-3.5" />Settings</Link><button type="button" onClick={logout} className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"><LogOut aria-hidden className="h-3.5 w-3.5" />Sign out</button></div>
      </div>
    </aside>

    <div className="flex min-w-0 flex-col pb-24 lg:pb-0">
      <header className="glass sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-line px-5 lg:px-8">
        <Link to="/app" aria-label={`${site.brand.name} overview`} className="flex min-w-0 items-center gap-2.5 font-display text-lg font-semibold lg:hidden"><Brand className="h-7" /><span className="truncate text-base text-mute">/</span><span className="truncate text-base">{current.label}</span></Link>
        <nav aria-label="Breadcrumb" className="hidden min-w-0 lg:block"><ol className="flex items-center gap-1.5 text-sm text-mute">{crumbs.map((c, i) => <li key={c.label} className="flex min-w-0 items-center gap-1.5">{i > 0 && <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-edge" />}{c.to ? <Link to={c.to} className="truncate rounded transition-colors hover:text-ink">{c.label}</Link> : <span aria-current="page" className="truncate font-medium text-ink">{c.label}</span>}</li>)}</ol></nav>
        <div className="flex shrink-0 items-center gap-2"><ThemeSelector compact className="hidden sm:inline-flex" />
        <div ref={menuRef} className="relative shrink-0">
          <button type="button" aria-expanded={menu} aria-haspopup="menu" onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-sm font-medium transition-colors hover:bg-violetbg"><Avatar name={user.name} size="h-7 w-7" /><span className="hidden max-w-[10rem] truncate sm:inline">{user.name}</span><ChevronDown aria-hidden className={`h-4 w-4 text-mute transition-transform ${menu ? "rotate-180" : ""}`} /></button>
          {menu && <div role="menu" className="fade absolute right-0 top-11 z-40 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-pop">
            <div className="border-b border-line px-3 pb-2.5 pt-2"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-mute">{user.email}</p></div>
            <div className="pt-1.5"><Link role="menuitem" onClick={() => setMenu(false)} to="/app/settings" className={menuItem}><SettingsIcon aria-hidden className="h-4 w-4 text-mute" />Settings</Link>
              <Link role="menuitem" onClick={() => setMenu(false)} to="/app/settings/billing" className={menuItem}><CreditCard aria-hidden className="h-4 w-4 text-mute" />Billing & plans</Link>
              <button role="menuitem" type="button" onClick={logout} className={menuItem}><LogOut aria-hidden className="h-4 w-4 text-mute" />Sign out</button></div></div>}
        </div></div>
      </header>

      {showNotices && <div className="mx-auto w-full max-w-6xl space-y-2 px-5 pt-5 sm:px-8">
        {env.useMock && <p role="note" className="flex items-center gap-2 rounded-xl border border-amber/40 bg-ochrebg px-3 py-2 text-xs font-medium text-ochre"><TriangleAlert aria-hidden className="h-3.5 w-3.5 shrink-0" />Development data · Stored only in this browser, not on a backend.</p>}
        {!user.emailVerified && <div role="status" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-coral/30 bg-surface px-4 py-3 text-sm shadow-card"><span className="flex items-center gap-2.5"><span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-coral shadow-[0_0_0_3px_rgb(255_94_77/0.25)]" /><span><b className="font-semibold">Verify your email</b> to secure your account and receive important updates.</span></span><Link to="/app/settings" className="font-semibold text-violet underline decoration-violet/30 decoration-2 underline-offset-4 hover:decoration-violet">Review account</Link></div>}
      </div>}

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 focus:outline-none sm:px-8 lg:py-10"><Outlet /></main>
    </div>

    <nav aria-label="Mobile application" className="glass fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line pb-[env(safe-area-inset-bottom)] lg:hidden">
      {mobile.map((i) => <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${isActive ? "text-violet" : "text-mute"}`}>{({ isActive }) => <>{isActive && <span aria-hidden className="absolute inset-x-5 top-0 h-1 rounded-b bg-brand" />}<i.icon aria-hidden strokeWidth={isActive ? 2 : 1.75} className="h-5 w-5" />{i.label}</>}</NavLink>)}
      <div ref={moreRef} className="relative">
        <button type="button" aria-expanded={more} aria-controls="mobile-more-menu" onClick={() => setMore(!more)} className={`flex w-full flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${more ? "text-violet" : "text-mute"}`}><MoreHorizontal aria-hidden className="h-5 w-5" />More</button>
        {more && <div id="mobile-more-menu" className="sheet absolute bottom-[3.6rem] right-2 z-40 max-h-[70dvh] w-64 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-pop">
          <div className="flex items-center justify-between px-3 py-2 text-xs font-medium text-mute">More workspace<button type="button" onClick={() => setMore(false)} aria-label="Close menu" className="rounded p-0.5 hover:bg-paper2"><X aria-hidden className="h-4 w-4" /></button></div>
          {secondary.map((i) => <NavLink onClick={() => setMore(false)} key={i.to} to={i.to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? "bg-violetbg text-violet" : "hover:bg-violetbg/60"}`}><i.icon aria-hidden className="h-4 w-4" />{i.label}</NavLink>)}
          <div className="my-1 border-t border-line" />
          <Link onClick={() => setMore(false)} to="/app/settings" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-paper2"><SettingsIcon aria-hidden className="h-4 w-4 text-mute" />Settings</Link>
          <Link onClick={() => setMore(false)} to="/app/settings/billing" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-paper2"><CreditCard aria-hidden className="h-4 w-4 text-mute" />Billing & plans</Link>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-paper2"><LogOut aria-hidden className="h-4 w-4 text-mute" />Sign out</button>
        </div>}
      </div>
    </nav>
  </div>;
}
