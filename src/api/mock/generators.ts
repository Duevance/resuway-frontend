// DEVELOPMENT ONLY. Rule-based stand-ins for the backend's AI services. They never invent facts:
// every sentence they emit is either a template or text copied from the user's own profile.
import type {
  Application, GapAnalysis, GapItem, JobMatchResult, LetterTone, LinkedInDraft, MatchRequirement, MockFeedback, MockSession, MockSummary, Portfolio,
  PrepQuestion, ProfileData, ProfileItem, QuestionCategory, RoadmapItem,
} from "../../types";
import { now, uid } from "./db";

const VOCAB: Record<string, string[]> = {
  SQL: ["sql"], Python: ["python"], Excel: ["excel", "spreadsheet"], Tableau: ["tableau"], "Power BI": ["power bi", "powerbi"], Statistics: ["statistics", "statistical"],
  "Data analysis": ["data analysis", "analyse data", "analyze data", "analytics"], "Data visualisation": ["data visualisation", "data visualization"], "Machine learning": ["machine learning"],
  JavaScript: ["javascript"], TypeScript: ["typescript"], React: ["react"], "Node.js": ["node.js", "nodejs"], Java: ["java"], "C#": ["c#"], HTML: ["html"], CSS: ["css"], Git: ["git", "github"],
  Docker: ["docker"], Kubernetes: ["kubernetes"], AWS: ["aws"], Azure: ["azure"], "REST APIs": ["rest api", "restful", "apis"], Agile: ["agile"], Scrum: ["scrum"],
  "Project management": ["project management", "managed projects"], "Stakeholder management": ["stakeholder"], Communication: ["communication", "communicate"], Leadership: ["leadership", "lead a team", "led a team"],
  Teamwork: ["teamwork", "collaborate", "collaboration"], "Problem solving": ["problem solving", "problem-solving"], "Customer service": ["customer service", "customer support"], Sales: ["sales"],
  Marketing: ["marketing"], SEO: ["seo"], "Content writing": ["content writing", "copywriting"], Budgeting: ["budget"], Forecasting: ["forecast"], "Financial modelling": ["financial model"],
  Accounting: ["accounting", "bookkeeping"], Reporting: ["reporting", "report"], Dashboards: ["dashboard"], "A/B testing": ["a/b test", "ab test"], Research: ["research"],
  Presentation: ["presentation", "presenting"], Negotiation: ["negotiate", "negotiation"], Operations: ["operations"], Logistics: ["logistics"], "Supply chain": ["supply chain"],
  "Quality assurance": ["quality assurance", "qa"], Testing: ["testing"], Figma: ["figma"], "UX design": ["ux design", "user experience"], "Product management": ["product management"],
  Salesforce: ["salesforce"], CRM: ["crm"], ETL: ["etl"], "Data cleaning": ["data cleaning", "data cleansing"], "Time management": ["time management"],
};
const RELATED: Record<string, string[]> = { Tableau: ["Power BI"], "Power BI": ["Tableau"], Scrum: ["Agile"], Agile: ["Scrum"], "Data visualisation": ["Tableau", "Power BI", "Dashboards"], Statistics: ["Data analysis"], "Data analysis": ["Statistics", "Excel", "SQL"], React: ["JavaScript", "TypeScript"], "Machine learning": ["Python", "Statistics"] };
const STOP = new Set("about above after again also and are because been before being between both but can could does each for from have having into more most must need other our over should such than that the their them then there these they this those through under until very want were what when where which while who will with would your you able including experience years work working team role strong skills ability knowledge".split(" "));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const has = (text: string, term: string) => new RegExp(`(^|[^a-z0-9+#])${esc(term)}(s|es|ing)?($|[^a-z0-9+#])`, "i").test(text);
const hasVocab = (text: string, name: string) => (VOCAB[name] ?? [name.toLowerCase()]).some((v) => has(text, v));
const titleCase = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export function extractTerms(jd: string): string[] {
  const text = jd.toLowerCase(); const found = Object.keys(VOCAB).filter((k) => hasVocab(text, k));
  if (found.length >= 3) return found.slice(0, 12);
  const freq = new Map<string, number>();
  for (const w of text.match(/[a-z][a-z+#.-]{4,}/g) ?? []) if (!STOP.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const extra = [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([w]) => titleCase(w)).filter((w) => !found.includes(w));
  return [...found, ...extra].slice(0, 8);
}
const itemText = (i: ProfileItem) => [i.title, i.subtitle, i.description].filter(Boolean).join(" ").toLowerCase();
const coreText = (p: ProfileData) => [p.core.headline, p.core.summary, p.core.targetRole].join(" ").toLowerCase();

export function analyse(jd: string, p: ProfileData): JobMatchResult {
  const reqs: MatchRequirement[] = extractTerms(jd).map((name) => {
    const hit = p.items.find((i) => hasVocab(itemText(i), name));
    if (hit) return { name, status: "matched", evidence: `${hit.title}${hit.subtitle ? `, ${hit.subtitle}` : ""}`, explanation: `Found in your ${hit.section} entry.` };
    const rel = (RELATED[name] ?? []).map((r) => ({ r, i: p.items.find((i) => hasVocab(itemText(i), r)) })).find((x) => x.i);
    if (rel) return { name, status: "partial", evidence: rel.i!.title, explanation: `Not listed directly, but you have related experience with ${rel.r}.` };
    if (hasVocab(coreText(p), name)) return { name, status: "partial", explanation: "Mentioned in your summary but not backed by a specific entry." };
    return { name, status: "missing", explanation: "Not found anywhere in your career profile." };
  });
  const m = reqs.filter((r) => r.status === "matched").length; const part = reqs.filter((r) => r.status === "partial").length;
  return {
    id: uid("m"), illustrative: true, generatedAt: now(), requirements: reqs, score: reqs.length ? Math.round(((m + part * 0.5) / reqs.length) * 100) : 0,
    strengths: reqs.filter((r) => r.status === "matched").slice(0, 4).map((r) => `${r.name}: supported by “${r.evidence}”.`).concat(reqs.length && !m ? [] : []),
    suggestions: [
      ...reqs.filter((r) => r.status === "missing").slice(0, 3).map((r) => `${r.name} is not in your profile. Add it only if you have real experience, otherwise plan to build it in your Career Roadmap.`),
      ...reqs.filter((r) => r.status === "partial").slice(0, 2).map((r) => `Add a specific example of ${r.name} to strengthen this match.`),
    ],
  };
}

const sentences = (t = "") => t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
const best = (p: ProfileData, sec: ProfileItem["section"]) => p.items.filter((i) => i.section === sec && i.description?.trim());

export function letter(p: ProfileData, a: { title: string; company: string }, tone: LetterTone, recipient: string, match?: JobMatchResult) {
  const sources: string[] = []; const name = p.core.fullName || "";
  const matched = match?.requirements.filter((r) => r.status === "matched").map((r) => r.name).slice(0, 4) ?? p.items.filter((i) => i.section === "skills").map((i) => i.title).slice(0, 4);
  const greet = recipient.trim() ? `Dear ${recipient.trim()},` : "Dear Hiring Manager,";
  const open = tone === "warm" ? `I was glad to see the ${a.title} opening at ${a.company}, and I would like to be considered for it.` : tone === "concise" ? `I am applying for the ${a.title} role at ${a.company}.` : `I am writing to apply for the ${a.title} position at ${a.company}.`;
  const paras = [open + (p.core.headline ? ` I am ${p.core.headline.charAt(0).toLowerCase()}${p.core.headline.slice(1)}.` : "")];
  if (matched.length) paras.push(`The role calls for ${matched.join(", ")}. These are areas my profile supports directly.`);
  const exp = best(p, "experience")[0]; if (exp) { sources.push(exp.id); paras.push(`In my role as ${exp.title}${exp.subtitle ? ` at ${exp.subtitle}` : ""}: ${exp.description!.trim()}`); }
  const proj = best(p, "projects")[0]; if (proj && tone !== "concise") { sources.push(proj.id); paras.push(`I also worked on ${proj.title}. ${proj.description!.trim()}`); }
  if (!exp && !proj && p.core.summary.trim()) paras.push(p.core.summary.trim());
  paras.push(tone === "warm" ? `I would enjoy the chance to talk about how I could contribute. Thank you for your time and consideration.` : tone === "concise" ? `I would welcome the chance to discuss the role. Thank you for your time.` : `I would welcome the opportunity to discuss how my background fits your needs. Thank you for your time and consideration.`);
  return { content: [greet, ...paras, `Sincerely,\n${name}`].join("\n\n"), sources };
}

const BEHAV = [
  "Tell me about a time you had to learn something quickly to finish a task.", "Describe a situation where you worked with someone whose approach differed from yours.",
  "Tell me about a mistake you made and what you did next.", "Describe a time you managed several deadlines at once.", "Tell me about a time you received difficult feedback.",
  "Tell me about a project you are proud of and your part in it.", "Describe a time you handled unclear requirements.", "Tell me about a time you explained something complex to a non-expert.",
];
const TIPS: Record<QuestionCategory, string> = {
  behavioural: "Use Situation, Task, Action, Result. Keep to facts from your own experience and say what you personally did.",
  technical: "Name the tool, what you used it for, and one concrete outcome. If you have not used it, say how you would learn it.",
  role: "Connect the role to specific things from the job description and from your profile.",
  motivation: "Be specific about the role and company. Avoid generic praise.",
};
export function questions(p: ProfileData, role: string, company: string | undefined, jd: string | undefined, count = 10): PrepQuestion[] {
  const out: PrepQuestion[] = []; const q = (category: QuestionCategory, text: string, linkedItemId?: string) => out.push({ id: uid("q"), category, text, tip: TIPS[category], linkedItemId, answer: "", starred: false });
  const r = role || p.core.targetRole || "this role";
  q("motivation", `Why are you interested in the ${r} role${company ? ` at ${company}` : ""}?`); q("role", `What would you focus on in your first 30 days as ${r}?`);
  const terms = jd ? extractTerms(jd) : p.items.filter((i) => i.section === "skills").map((i) => i.title);
  for (const t of terms.slice(0, 4)) {
    const hit = p.items.find((i) => hasVocab(itemText(i), t));
    if (hit) q("technical", `Walk me through how you have used ${t}. What did you build or decide, and what was the result?`, hit.id);
    else q("technical", `This role involves ${t}, which is not on your profile. How would you approach getting up to speed?`);
  }
  const stories = [...best(p, "experience"), ...best(p, "projects")];
  BEHAV.forEach((b, i) => q("behavioural", b, stories.length ? stories[i % stories.length].id : undefined));
  const pri: QuestionCategory[] = ["motivation", "role", "technical", "behavioural"];
  return out.sort((a, b) => pri.indexOf(a.category) - pri.indexOf(b.category)).slice(0, Math.max(3, count));
}

const FILLER = /\b(um+|uh+|like|you know|basically|actually|kind of|sort of)\b/gi;
export function feedback(answer: string): MockFeedback {
  const words = (answer.match(/\b[\w'’-]+\b/g) ?? []).length; const lower = answer.toLowerCase();
  const hasResult = /\d|%|result|outcome|improv|reduc|increas|achiev|deliver|learned|led to/.test(lower);
  const first = (lower.match(/\bi\b/g) ?? []).length;
  const usesStructure = /\b(when|during|at the time|while|last|previous)\b/.test(lower) && first >= 2 && /\b(so|result|as a result|which|because|then|finally)\b/.test(lower);
  const fillerWords = (answer.match(FILLER) ?? []).length;
  const len = words < 15 ? 0 : words < 40 ? 0.5 : words <= 250 ? 1 : 0.7;
  const score = Math.max(0, Math.min(100, Math.round(40 * len + 20 * (hasResult ? 1 : 0) + 20 * (usesStructure ? 1 : 0) + 20 * (first >= 2 ? 1 : 0.3) - fillerWords * 4)));
  const strengths: string[] = []; const improvements: string[] = [];
  if (len === 1) strengths.push("Good length: enough detail without rambling."); else if (words < 40) improvements.push(`Your answer is ${words} words. Aim for roughly 80 to 200 with a concrete example.`); else improvements.push("This is long. Trim it to the key action and result.");
  if (hasResult) strengths.push("You mentioned an outcome or result."); else improvements.push("End with the result: what changed because of what you did? Use only numbers you can back up.");
  if (usesStructure) strengths.push("Clear situation, action and result flow."); else improvements.push("Structure it as Situation, Task, Action, Result so the listener can follow.");
  if (first < 2) improvements.push("Say “I” more: describe what you personally did, not only what the team did.");
  if (fillerWords) improvements.push(`Reduce filler words (${fillerWords} found).`);
  return { score, strengths, improvements, metrics: { words, hasResult, usesStructure, fillerWords }, development: true };
}
export function summarise(s: MockSession): MockSummary {
  const done = s.turns.filter((t) => t.feedback); const overall = done.length ? Math.round(done.reduce((a, t) => a + t.feedback!.score, 0) / done.length) : 0;
  const count = (f: (t: (typeof done)[number]) => boolean) => done.filter(f).length;
  const themes: string[] = []; const next: string[] = [];
  if (done.length && count((t) => t.feedback!.metrics.hasResult) < done.length / 2) { themes.push("Results are often missing"); next.push("For each story, finish with a measurable or observable outcome."); }
  if (done.length && count((t) => t.feedback!.metrics.usesStructure) < done.length / 2) { themes.push("Answers need clearer structure"); next.push("Practise the Situation, Task, Action, Result order out loud."); }
  if (!themes.length && done.length) themes.push("Consistent, well-structured answers");
  if (s.turns.some((t) => t.skipped)) next.push("Revisit the skipped questions in your interview prep and draft answers.");
  if (!next.length) next.push("Try a different mode or another application to keep practising.");
  return { overall, answered: done.length, skipped: s.turns.filter((t) => t.skipped).length, themes, next };
}

export function gaps(apps: Application[], roadmapSkills: string[]): GapAnalysis {
  const map = new Map<string, GapItem>(); let analysed = 0;
  for (const a of apps) {
    if (!a.match) continue; analysed++;
    for (const r of a.match.requirements) {
      if (r.status === "matched") continue;
      const g = map.get(r.name) ?? { skill: r.name, occurrences: 0, severity: "low" as const, status: r.status, applicationIds: [], inRoadmap: roadmapSkills.includes(r.name.toLowerCase()) };
      g.occurrences++; g.applicationIds.push(a.id); if (r.status === "missing") g.status = "missing"; map.set(r.name, g);
    }
  }
  const list = [...map.values()].map((g) => ({ ...g, severity: (g.occurrences >= 3 ? "high" : g.occurrences === 2 || g.status === "missing" ? "medium" : "low") as GapItem["severity"] }));
  list.sort((a, b) => b.occurrences - a.occurrences || (a.status === "missing" ? -1 : 1));
  return { gaps: list, analysedApplications: analysed, generatedAt: now(), development: true };
}
export const roadmapFor = (skill: string): Pick<RoadmapItem, "title" | "skill" | "kind">[] => [
  { skill, kind: "learn", title: `Learn the fundamentals of ${skill}` }, { skill, kind: "project", title: `Build one small project that uses ${skill}` },
];

export function linkedin(p: ProfileData): LinkedInDraft {
  const skills = p.items.filter((i) => i.section === "skills").map((i) => i.title);
  const head = [p.core.headline || p.core.targetRole, skills.slice(0, 3).join(" · ")].filter(Boolean).join(" | ").slice(0, 220);
  const para2 = [...best(p, "experience"), ...best(p, "projects")][0]; const open = p.core.summary.trim() || (p.core.targetRole ? `I am working toward a ${p.core.targetRole} role.` : "");
  const about = [open, para2 ? `${para2.title}: ${para2.description!.trim()}` : "", skills.length ? `Skills: ${skills.join(", ")}.` : "", p.core.targetRole ? `Open to ${p.core.targetRole} roles${p.core.location ? ` in ${p.core.location}` : ""}.` : ""].filter(Boolean).join("\n\n");
  return {
    headline: head, about, skills: skills.slice(0, 50), currentHeadline: "", currentAbout: "", profileUrl: "", generated: true, updatedAt: now(),
    experience: p.items.filter((i) => i.section === "experience").map((i) => ({ title: i.title, company: i.subtitle ?? "", bullets: sentences(i.description).slice(0, 4) })),
  };
}
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
export const defaultPortfolio = (p: ProfileData, slug: string): Portfolio => ({
  slug, title: p.core.fullName || "My portfolio", tagline: p.core.headline, about: p.core.summary, theme: "paper", showSkills: true, showExperience: true, showEducation: true,
  projectIds: p.items.filter((i) => i.section === "projects").map((i) => i.id), links: [], contactEmail: p.core.email, published: false,
});
