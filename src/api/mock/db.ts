// DEVELOPMENT ONLY. Local sample backend stored in this browser (localStorage). Never a substitute for a real backend.
// Passwords here are stored in clear text because this is a throwaway dev store.
import type {
  Application, CoverLetter, InterviewPrep, LinkedInDraft, MockSession, NotificationPrefs, OnboardingState, PlanId, BillingInterval, Portfolio,
  PrivacyPrefs, ProfileCore, ProfileItem, Resume, RoadmapItem, SessionInfo, Invoice,
} from "../../types";
import type { DevEmail } from "../dev";

export const clone = <X,>(x: X): X => JSON.parse(JSON.stringify(x));
export const now = () => new Date().toISOString();
let n = 0;
export const uid = (p = "i") => `${p}${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
export const day = (d: number) => new Date(Date.now() + d * 864e5).toISOString();

export interface MockUser { id: string; email: string; name: string; password: string; emailVerified: boolean; onboardingComplete: boolean; verifyToken?: string; pendingEmail?: string; twoFactor: { enabled: boolean; secret?: string; pending?: string } }
export interface Sub { plan: PlanId; status: "active" | "past_due" | "canceled" | "none"; interval?: BillingInterval; renewsAt?: string; cancelAtPeriodEnd?: boolean; singleCredits: number; creditApps: string[] }
export interface UserData {
  apps: Application[]; profile: { core: ProfileCore; items: ProfileItem[] }; resumes: Resume[]; letters: CoverLetter[]; preps: InterviewPrep[]; sessions: MockSession[];
  roadmap: RoadmapItem[]; linkedin?: LinkedInDraft; portfolio?: Portfolio; onboarding: OnboardingState; notifications: NotificationPrefs; privacy: PrivacyPrefs;
  sub: Sub; invoices: Invoice[]; usage: Record<string, number>; authSessions: SessionInfo[]; settings: { timezone: string; locale: string };
}
export interface Db { users: MockUser[]; data: Record<string, UserData>; outbox: DevEmail[]; resetTokens: { token: string; userId: string; expires: number }[] }

const KEY = "mock:db:v2";
let mem: Db | null = null;
const empty = (): Db => ({ users: [], data: {}, outbox: [], resetTokens: [] });
export const load = (): Db => {
  if (mem) return mem;
  try { const r = localStorage.getItem(KEY); if (r) return (mem = JSON.parse(r) as Db); } catch { /* storage unavailable */ }
  return (mem = empty());
};
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* ignore */ } };
export const resetDb = () => { mem = empty(); save(); };
/** Forget the in-memory copy (tests / manual storage edits). */
export const dropCache = () => { mem = null; };

export const freshData = (u: MockUser): UserData => ({
  apps: [], resumes: [], letters: [], preps: [], sessions: [], roadmap: [],
  profile: { core: { fullName: u.name, headline: "", email: u.email, phone: "", location: "", summary: "", targetRole: "" }, items: [] },
  onboarding: { step: 0, complete: false, answers: { goal: "", experienceLevel: "", targetRole: "", industry: "", location: "", workMode: "", skills: [], seekingTimeline: "" } },
  notifications: { followUpReminders: true, weeklyDigest: false, productUpdates: false, securityAlerts: true },
  privacy: { analytics: false, improveModels: false, marketingEmails: false },
  sub: { plan: "free", status: "none", singleCredits: 0, creditApps: [] }, invoices: [], usage: {}, authSessions: [],
  settings: { timezone: "UTC", locale: "en" },
});
