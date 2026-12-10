import { ApiError } from "../errors";
import { clone, now, uid, day, resetDb, type Db, type UserData } from "./db";
import { NO, allow, dataOf, dec, mail, need, notFound, route, type Ctx } from "./ctx";
import * as gen from "./generators";
import type { Application, CoverLetter, InterviewPrep, MockSession, Portfolio, PublicPortfolio, Resume, RoadmapItem, Section, Status } from "../../types";

const SECS: Section[] = ["experience", "education", "projects", "skills", "certifications", "achievements", "languages"];
const rd = (m: RegExpMatchArray, i = 1) => dec(m[i]);

export function seedSample(d: UserData) {
  const t = now(); const it = (section: Section, title: string, extra: Record<string, string> = {}) => ({ id: uid(), section, title, createdAt: t, updatedAt: t, ...extra });
  if (d.profile.items.length === 0) {
    d.profile.core = { ...d.profile.core, headline: "Statistics graduate focused on data analysis", location: "Chennai, India", targetRole: "Junior Data Analyst", summary: "Recent graduate who builds reports and dashboards from messy data." };
    d.profile.items.push(
      it("skills", "SQL", { evidence: "Capstone project queries" }), it("skills", "Excel", { evidence: "Internship reports" }), it("skills", "Python"),
      it("experience", "Data intern", { subtitle: "Sample Retail Co", start: "2025-01-01", end: "2025-06-30", description: "Built weekly sales reports in Excel. Cut manual reporting time by 30%.", evidence: "Reference letter on file" }),
      it("projects", "Inventory dashboard", { subtitle: "University capstone", description: "Designed a dashboard to track stock levels using SQL and Power BI.", evidence: "Project repository" }),
      it("education", "B.Sc. Statistics", { subtitle: "Sample University", description: "Coursework in statistics and data analysis.", evidence: "Degree certificate" }),
    );
  }
  const app = (title: string, company: string, status: Status, ago: number, followUp?: number): Application => ({ id: uid("a"), title, company, status, notes: "", followUpAt: followUp ? day(followUp) : undefined, createdAt: day(-ago), updatedAt: day(-ago), history: [{ status, at: day(-ago) }] });
  if (d.apps.length === 0) {
    const a1 = app("Junior Data Analyst", "Sample Company A", "interview", 9, 2);
    a1.description = "We need an analyst skilled in SQL, Excel and Tableau. You will build dashboards, run statistics and present insights to stakeholders. Strong communication and A/B testing exposure is a plus.";
    a1.match = gen.analyse(a1.description, d.profile);
    d.apps.push(a1, app("Operations Associate", "Sample Company B", "applied", 6), app("Business Analyst", "Sample Company C", "preparing", 3), app("Data Intern", "Sample Company D", "saved", 1));
  }
}

const linkApp = (d: UserData, id: string | undefined, patch: Partial<Application>) => { const a = id ? d.apps.find((x) => x.id === id) : undefined; if (a) Object.assign(a, patch, { updatedAt: now() }); };

function publicPortfolio(db: Db, slug: string): PublicPortfolio {
  for (const u of db.users) {
    const d = db.data[u.id]; const p = d?.portfolio; if (!p || p.slug !== slug || !p.published) continue;
    const by = (s: Section) => d.profile.items.filter((i) => i.section === s);
    return { portfolio: { ...p }, ownerName: u.name, projects: by("projects").filter((i) => p.projectIds.includes(i.id)), skills: by("skills").map((i) => i.title), experience: p.showExperience ? by("experience") : [], education: p.showEducation ? by("education") : [] };
  }
  throw new ApiError(404, "This portfolio does not exist or is not published.");
}

export function core(c: Ctx): unknown {
  const { db, body, method, path } = c; let m: RegExpMatchArray | null;
  if ((m = route(c, "GET", /^\/public\/portfolios\/(.+)$/))) return publicPortfolio(db, rd(m));
  if (route(c, "GET", /^\/dev\/outbox$/)) return db.outbox;
  if (route(c, "POST", /^\/dev\/reset$/)) { resetDb(); return undefined; }
  if (!["/profile", "/resumes", "/applications", "/jobs", "/cover-letters", "/interview", "/career", "/linkedin", "/portfolio", "/dev"].some((p) => path.startsWith(p))) return NO;
  const u = need(c); const d = dataOf(c); const P = d.profile;
  if (route(c, "POST", /^\/dev\/seed$/)) { seedSample(d); return undefined; }

  // ---- profile
  if (path === "/profile" && method === "GET") return P;
  if (path === "/profile" && method === "PUT") { P.core = { ...P.core, ...body }; return P; }
  if (path === "/profile/items" && method === "POST") { if (!String(body.title ?? "").trim()) throw new ApiError(422, "Enter a title.", { title: "Enter a title." }); const it = { ...body, id: uid(), createdAt: now(), updatedAt: now() }; P.items.push(it); return it; }
  if ((m = path.match(/^\/profile\/items\/(.+)$/))) {
    const i = P.items.findIndex((x) => x.id === rd(m!)); if (i < 0) throw notFound("Profile entry");
    if (method === "DELETE") { P.items.splice(i, 1); return undefined; }
    P.items[i] = { ...P.items[i], ...body, updatedAt: now() }; return P.items[i];
  }

  // ---- resumes
  if (path === "/resumes" && method === "GET") return d.resumes;
  if (path === "/resumes" && method === "POST") {
    allow(d, "resumes", undefined, false);
    const r: Resume = { id: uid(), name: body.name, template: "classic", sections: SECS.map((key, i) => ({ key, enabled: i < 4 })), summary: P.core.summary, excluded: [], versions: [], createdAt: now(), updatedAt: now() };
    d.resumes.unshift(r); return r;
  }
  if ((m = path.match(/^\/resumes\/([^/]+)(?:\/(duplicate|versions|export)(?:\/([^/]+)\/restore)?)?$/))) {
    const r = d.resumes.find((x) => x.id === rd(m!)); if (!r) throw notFound("Resume"); const act = m[2];
    if (!act && method === "GET") return r;
    if (!act && method === "PATCH") { Object.assign(r, body, { updatedAt: now() }); return r; }
    if (!act && method === "DELETE") { d.resumes = d.resumes.filter((x) => x !== r); d.apps.forEach((a) => { if (a.resumeId === r.id) a.resumeId = undefined; }); return undefined; }
    if (act === "duplicate") { allow(d, "resumes", undefined, false); const cp = { ...clone(r), id: uid(), name: `${r.name} (copy)`, versions: [], createdAt: now(), updatedAt: now() }; d.resumes.unshift(cp); return cp; }
    if (act === "versions" && !m[3]) { r.versions.push({ id: uid(), label: body.label, savedAt: now(), snapshot: { template: r.template, sections: clone(r.sections), summary: r.summary, excluded: [...r.excluded] } }); return r; }
    if (act === "versions") { const v = r.versions.find((x) => x.id === rd(m!, 3)); if (!v) throw notFound("Version"); Object.assign(r, clone(v.snapshot), { updatedAt: now() }); return r; }
    if (act === "export") throw new ApiError(501, "File export is produced by the backend and is not available with development data.");
  }

  // ---- applications
  if (path === "/applications" && method === "GET") return d.apps;
  if (path === "/applications" && method === "POST") { const n = now(); const a: Application = { id: uid("a"), notes: "", ...body, status: "saved", createdAt: n, updatedAt: n, history: [{ status: "saved", at: n }] }; d.apps.unshift(a); return a; }
  if ((m = path.match(/^\/applications\/(.+)$/))) {
    const i = d.apps.findIndex((a) => a.id === rd(m!)); if (i < 0) throw notFound("Application");
    if (method === "DELETE") { const id = d.apps[i].id; d.apps.splice(i, 1); d.letters.forEach((l) => { if (l.applicationId === id) l.applicationId = undefined; }); d.preps.forEach((p) => { if (p.applicationId === id) p.applicationId = undefined; }); return undefined; }
    if (method === "GET") return d.apps[i];
    const cur = d.apps[i]; const n = now();
    d.apps[i] = { ...cur, ...body, updatedAt: n, history: body.status && body.status !== cur.status ? [...cur.history, { status: body.status, at: n }] : cur.history }; return d.apps[i];
  }
  if (route(c, "POST", /^\/jobs\/analyse$/)) { allow(d, "matches", body.applicationId); return gen.analyse(body.description, P); }

  // ---- cover letters
  if (path === "/cover-letters" && method === "GET") return d.letters;
  if (path === "/cover-letters" && method === "POST") {
    const l: CoverLetter = { id: uid("l"), title: body.title, content: body.content ?? "", tone: body.tone ?? "formal", recipient: body.recipient ?? "", applicationId: body.applicationId, resumeId: body.resumeId, versions: [], generated: !!body.generated, createdAt: now(), updatedAt: now() };
    d.letters.unshift(l); const a = d.apps.find((x) => x.id === l.applicationId); if (a && !a.coverLetterId) a.coverLetterId = l.id; return l;
  }
  if (route(c, "POST", /^\/cover-letters\/generate$/)) {
    allow(d, "letters", body.applicationId); const a = d.apps.find((x) => x.id === body.applicationId);
    const title = a?.title ?? body.title ?? ""; const company = a?.company ?? body.company ?? ""; if (!title || !company) throw new ApiError(422, "Add a job title and company, or choose an application.", { title: "Required" });
    const jd = a?.description ?? body.jobDescription; const match = a?.match ?? (jd && jd.length > 49 ? gen.analyse(jd, P) : undefined);
    const out = gen.letter(P, { title, company }, body.tone, body.recipient ?? "", match); return { ...out, development: true };
  }
  if ((m = path.match(/^\/cover-letters\/([^/]+)(?:\/(versions|export)(?:\/([^/]+)\/restore)?)?$/))) {
    const l = d.letters.find((x) => x.id === rd(m!)); if (!l) throw notFound("Cover letter"); const act = m[2];
    if (!act && method === "GET") return l;
    if (!act && method === "PATCH") { Object.assign(l, body, { updatedAt: now() }); if (body.applicationId) linkApp(d, body.applicationId, { coverLetterId: l.id }); return l; }
    if (!act && method === "DELETE") { d.letters = d.letters.filter((x) => x !== l); d.apps.forEach((a) => { if (a.coverLetterId === l.id) a.coverLetterId = d.letters.find((x) => x.applicationId === a.id)?.id; }); return undefined; }
    if (act === "versions" && !m[3]) { l.versions.push({ id: uid(), label: body.label, savedAt: now(), snapshot: { content: l.content, tone: l.tone, recipient: l.recipient } }); return l; }
    if (act === "versions") { const v = l.versions.find((x) => x.id === rd(m!, 3)); if (!v) throw notFound("Version"); Object.assign(l, clone(v.snapshot), { updatedAt: now() }); return l; }
    if (act === "export") throw new ApiError(501, "File export is produced by the backend and is not available with development data.");
  }

  // ---- interview prep and mock interviews
  if (path === "/interview/preps" && method === "GET") return d.preps;
  if (route(c, "POST", /^\/interview\/preps\/generate$/)) {
    const a = d.apps.find((x) => x.id === body.applicationId); const role = a?.title ?? body.role ?? P.core.targetRole; if (!role) throw new ApiError(422, "Add a role or choose an application.", { role: "Required" });
    const qs = gen.questions(P, role, a?.company ?? body.company, a?.description ?? body.jobDescription, body.count ?? 10);
    const ex = d.preps.find((p) => (a ? p.applicationId === a.id : !p.applicationId && p.role === role));
    if (ex) { const seen = new Set(ex.questions.map((q) => q.text)); ex.questions.push(...qs.filter((q) => !seen.has(q.text))); ex.updatedAt = now(); return ex; }
    const prep: InterviewPrep = { id: uid("p"), applicationId: a?.id, role, company: a?.company ?? body.company, questions: qs, development: true, createdAt: now(), updatedAt: now() };
    d.preps.unshift(prep); linkApp(d, a?.id, { interviewPrepId: prep.id }); return prep;
  }
  if ((m = path.match(/^\/interview\/preps\/(.+)$/))) {
    const p = d.preps.find((x) => x.id === rd(m!)); if (!p) throw notFound("Interview prep");
    if (method === "GET") return p;
    if (method === "PATCH") { p.questions = body.questions; p.updatedAt = now(); return p; }
    if (method === "DELETE") { d.preps = d.preps.filter((x) => x !== p); d.apps.forEach((a) => { if (a.interviewPrepId === p.id) a.interviewPrepId = undefined; }); return undefined; }
  }
  if (path === "/interview/sessions" && method === "GET") return d.sessions;
  if (path === "/interview/sessions" && method === "POST") {
    allow(d, "mocks", body.applicationId); const a = d.apps.find((x) => x.id === body.applicationId); const role = a?.title ?? body.role ?? P.core.targetRole; if (!role) throw new ApiError(422, "Add a role or choose an application.", { role: "Required" });
    const pool = gen.questions(P, role, a?.company, a?.description, 24).filter((q) => (body.mode === "behavioural" ? ["behavioural", "motivation"] : body.mode === "technical" ? ["technical", "role"] : ["behavioural", "motivation", "technical", "role"]).includes(q.category));
    const picked = body.mode === "mixed" ? pool.sort((x, y) => (x.category === "behavioural" ? 1 : 0) - (y.category === "behavioural" ? 1 : 0)).slice(0, 3).concat(pool.filter((q) => q.category === "behavioural")).slice(0, body.count) : pool.slice(0, body.count);
    if (!picked.length) throw new ApiError(422, "Not enough profile data to build questions. Add skills to your profile first.");
    const s: MockSession = { id: uid("s"), applicationId: a?.id, role, mode: body.mode, status: "active", current: 0, startedAt: now(), turns: picked.map((q) => ({ questionId: q.id, question: q.text, category: q.category })) };
    d.sessions.unshift(s); return s;
  }
  if ((m = path.match(/^\/interview\/sessions\/([^/]+)(?:\/(answers|skip|complete))?$/))) {
    const s = d.sessions.find((x) => x.id === rd(m!)); if (!s) throw notFound("Session"); const act = m[2];
    if (!act && method === "GET") return s;
    if (!act && method === "DELETE") { d.sessions = d.sessions.filter((x) => x !== s); return undefined; }
    if (s.status === "complete") throw new ApiError(409, "This session is already complete.");
    const next = () => { s.current = s.turns.findIndex((t) => !t.feedback && !t.skipped); if (s.current < 0) s.current = s.turns.length; };
    if (act === "answers") {
      const t = s.turns.find((x) => x.questionId === body.questionId); if (!t) throw notFound("Question");
      if (String(body.answer ?? "").trim().length < 5) throw new ApiError(422, "Write an answer first (at least a sentence).", { answer: "Too short" });
      t.answer = body.answer; t.seconds = body.seconds; t.skipped = false; t.feedback = gen.feedback(body.answer); next(); return { session: s, feedback: t.feedback };
    }
    if (act === "skip") { const t = s.turns.find((x) => x.questionId === body.questionId); if (!t) throw notFound("Question"); t.skipped = true; next(); return s; }
    if (act === "complete") { s.status = "complete"; s.completedAt = now(); s.summary = gen.summarise(s); return s; }
  }

  // ---- career gaps and roadmap
  const rm = () => d.roadmap.map((r) => r.skill.toLowerCase());
  if (route(c, "GET", /^\/career\/gaps$/)) return gen.gaps(d.apps, rm());
  if (path === "/career/roadmap" && method === "GET") return d.roadmap;
  if (path === "/career/roadmap" && method === "POST") { const r: RoadmapItem = { status: "todo", notes: "", ...body, id: uid("r"), createdAt: now(), updatedAt: now() }; d.roadmap.push(r); return r; }
  if (route(c, "POST", /^\/career\/roadmap\/generate$/)) {
    const skills: string[] = body.skills?.length ? body.skills : gen.gaps(d.apps, rm()).gaps.slice(0, 4).map((g) => g.skill);
    const added: RoadmapItem[] = [];
    for (const s of skills) for (const t of gen.roadmapFor(s)) if (!d.roadmap.some((r) => r.skill.toLowerCase() === s.toLowerCase() && r.kind === t.kind)) { const r: RoadmapItem = { ...t, id: uid("r"), status: "todo", notes: "", createdAt: now(), updatedAt: now() }; d.roadmap.push(r); added.push(r); }
    return added;
  }
  if ((m = path.match(/^\/career\/roadmap\/(.+)$/))) {
    const r = d.roadmap.find((x) => x.id === rd(m!)); if (!r) throw notFound("Roadmap item");
    if (method === "DELETE") { d.roadmap = d.roadmap.filter((x) => x !== r); return undefined; }
    Object.assign(r, body, { updatedAt: now() }); return r;
  }

  // ---- linkedin
  if (path === "/linkedin" && method === "GET") return d.linkedin ?? { headline: "", about: "", experience: [], skills: [], currentHeadline: "", currentAbout: "", profileUrl: "" };
  if (path === "/linkedin" && method === "PUT") { d.linkedin = { ...(d.linkedin ?? gen.linkedin({ core: P.core, items: [] })), ...body, updatedAt: now() }; return d.linkedin; }
  if (route(c, "POST", /^\/linkedin\/generate$/)) { const g = gen.linkedin(P); d.linkedin = { ...g, currentHeadline: d.linkedin?.currentHeadline ?? "", currentAbout: d.linkedin?.currentAbout ?? "", profileUrl: d.linkedin?.profileUrl ?? "" }; return d.linkedin; }

  // ---- portfolio
  const taken = (slug: string) => db.users.some((x) => x.id !== u.id && db.data[x.id]?.portfolio?.slug === slug);
  const ensure = (): Portfolio => { if (!d.portfolio) { let s = gen.slugify(P.core.fullName || u.name) || "portfolio"; while (taken(s)) s += Math.floor(Math.random() * 10); d.portfolio = gen.defaultPortfolio(P, s); } return d.portfolio; };
  if (path === "/portfolio" && method === "GET") return ensure();
  if (path === "/portfolio" && method === "PUT") {
    const cur = ensure();
    if (body.slug !== undefined) { if (!/^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/.test(body.slug)) throw new ApiError(422, "Use 3 to 40 lowercase letters, numbers or hyphens.", { slug: "Use 3 to 40 lowercase letters, numbers or hyphens." }); if (taken(body.slug)) throw new ApiError(409, "That address is taken.", { slug: "That address is taken." }); }
    const { published: _p, publishedAt: _a, ...safe } = body; void _p; void _a; d.portfolio = { ...cur, ...safe, updatedAt: now() }; return d.portfolio;
  }
  if (route(c, "GET", /^\/portfolio\/slug-available$/)) { const s = c.q.get("slug") ?? ""; return { available: /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/.test(s) && !taken(s) }; }
  if (route(c, "POST", /^\/portfolio\/publish$/)) { const p = ensure(); if (!p.title.trim()) throw new ApiError(422, "Add a title before publishing."); p.published = true; p.publishedAt = now(); return p; }
  if (route(c, "POST", /^\/portfolio\/unpublish$/)) { const p = ensure(); p.published = false; return p; }
  void mail; return NO;
}
