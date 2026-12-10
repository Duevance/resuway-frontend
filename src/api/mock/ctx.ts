import { ApiError } from "../errors";
import { pricing } from "../../config/site";
import { load, type Db, type MockUser, type UserData } from "./db";
import type { AuthSession, PlanId, User } from "../../types";
export const NO = Symbol("not-handled");
export interface Ctx { method: string; path: string; q: URLSearchParams; body: any; db: Db; user?: MockUser; sid?: string }
export type Handler = (c: Ctx) => unknown;
/** Regex route helper: returns the match when method and path both match. */
export const route = (c: Ctx, method: string, re: RegExp) => (c.method === method ? c.path.match(re) : null);
export const need = (c: Ctx): MockUser => { if (!c.user) throw new ApiError(401, "Please sign in."); return c.user; };
export const dataOf = (c: Ctx): UserData => c.db.data[need(c).id];
export const dec = decodeURIComponent;
export const notFound = (what: string) => new ApiError(404, `${what} not found.`);

export const toUser = (u: MockUser, d: UserData): User => ({ id: u.id, email: u.email, name: u.name, emailVerified: u.emailVerified, onboardingComplete: u.onboardingComplete, plan: d.sub.plan, twoFactorEnabled: u.twoFactor.enabled });
export const sessionFor = (u: MockUser, sid: string, d: UserData): AuthSession => ({ token: `mock:${u.id}:${sid}`, user: toUser(u, d) });
export const resolve = (db: Db, token: string | null): { user?: MockUser; sid?: string } => {
  const m = token?.match(/^mock:([^:]+):([^:]+)$/); if (!m) return {};
  const user = db.users.find((u) => u.id === m[1]); if (!user || !db.data[user.id]?.authSessions.some((s) => s.id === m[2])) return {};
  return { user, sid: m[2] };
};
export const mail = (db: Db, to: string, subject: string, body: string, link?: string) =>
  db.outbox.unshift({ id: `e${Date.now()}${db.outbox.length}`, to, subject, body, link, at: new Date().toISOString() });
export const passwordErr = (p: string) => (p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p) ? "" : "Password must be at least 8 characters with a letter and a number.");
export const dbRef = load;

const LIMITS: Record<PlanId, Record<string, number | null>> = { free: pricing.limits.free, single: pricing.limits.free, plus: pricing.limits.plus };
export const LABELS: Record<string, string> = { matches: "Job match analyses (this month)", letters: "Cover letters generated (this month)", mocks: "Mock interviews (this month)", resumes: "Resumes" };
const month = () => new Date().toISOString().slice(0, 7);
export const used = (d: UserData, key: string) => (key === "resumes" ? d.resumes.length : d.usage[`${key}:${month()}`] ?? 0);
export const limitOf = (d: UserData, key: string) => LIMITS[d.sub.plan][key];
/** Enforces plan limits the way a real backend would (HTTP 402). A Single Application credit unlocks one application. */
export function allow(d: UserData, key: string, appId?: string, count = true) {
  const lim = limitOf(d, key);
  if (lim !== null && used(d, key) >= lim) {
    if (appId && d.sub.creditApps.includes(appId)) { /* already unlocked */ }
    else if (appId && d.sub.singleCredits > 0 && key !== "resumes") { d.sub.singleCredits--; d.sub.creditApps.push(appId); }
    else throw new ApiError(402, `Your ${d.sub.plan === "free" ? "Free" : "current"} plan includes ${lim} ${key === "matches" ? "job match analyses" : key === "letters" ? "cover letters" : key === "mocks" ? "mock interviews" : "resumes"}${key === "resumes" ? "" : " per month"}. Upgrade to continue.`, undefined, "plan_limit");
  }
  if (count && key !== "resumes") d.usage[`${key}:${month()}`] = used(d, key) + 1;
}
