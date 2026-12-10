import type { ProfileData } from "../types";
export interface Flag { text: string; reason: string }
const LEAD = ["led", "lead", "leading", "managed", "manage", "directed", "supervised", "founded"];
const corpus = (p: ProfileData) =>
  [...Object.values(p.core), ...p.items.flatMap((i) => [i.title, i.subtitle, i.description, i.evidence, i.start, i.end])].filter(Boolean).join(" ").toLowerCase();

/** Heuristic check: figures and leadership claims must appear somewhere in the user's own profile. */
export function findUnsupported(text: string, p: ProfileData): Flag[] {
  const c = corpus(p); const out: Flag[] = [];
  for (const s of text.split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean)) {
    const bad = (s.match(/\d[\d,.]*%?/g) ?? []).map((n) => n.replace(/[.,]+$/, "")).filter((n) => (n.length >= 2 || n.endsWith("%")) && !c.includes(n.toLowerCase()));
    if (bad.length) { out.push({ text: s, reason: `Figure not found in your profile: ${bad.join(", ")}` }); continue; }
    const lead = (s.toLowerCase().match(/\b[a-z]+\b/g) ?? []).find((w) => LEAD.includes(w));
    if (lead && !LEAD.some((l) => new RegExp(`\\b${l}`).test(c))) out.push({ text: s, reason: `Leadership claim ("${lead}") has no support in your profile` });
  }
  return out;
}
export const entriesWithoutEvidence = (p: ProfileData) => p.items.filter((i) => !i.evidence?.trim());
export function profileCompletion(p: ProfileData) {
  const core = [p.core.fullName, p.core.headline, p.core.summary, p.core.location, p.core.targetRole].filter((v) => v.trim()).length;
  const secs = new Set(p.items.map((i) => i.section)).size;
  return Math.round(((core + secs) / 12) * 100);
}
export function readiness(a: { description?: string; match?: unknown; resumeId?: string; status: string }) {
  return [
    { id: "job", label: "Job description saved", done: !!a.description?.trim(), tab: 1 },
    { id: "match", label: "Match analysed", done: !!a.match, tab: 1 },
    { id: "resume", label: "Resume linked", done: !!a.resumeId, tab: 2 },
    { id: "applied", label: "Applied", done: ["applied", "assessment", "interview", "offer"].includes(a.status), tab: 0 },
  ];
}
