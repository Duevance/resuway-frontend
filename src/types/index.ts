export type Status = "saved" | "preparing" | "applied" | "assessment" | "interview" | "offer" | "rejected" | "withdrawn";
export const STATUSES: { id: Status; label: string }[] = [
  { id: "saved", label: "Saved" }, { id: "preparing", label: "Preparing" }, { id: "applied", label: "Applied" }, { id: "assessment", label: "Assessment" },
  { id: "interview", label: "Interview" }, { id: "offer", label: "Offer" }, { id: "rejected", label: "Rejected" }, { id: "withdrawn", label: "Withdrawn" },
];
export interface User { id: string; email: string; name: string; emailVerified: boolean; onboardingComplete: boolean; plan: PlanId; twoFactorEnabled?: boolean }
export interface AuthSession { user: User; token: string }
export interface SignupInput { name: string; email: string; password: string; acceptTerms?: boolean }
export interface HistoryEntry { status: Status; at: string }
export interface Application { coverLetterId?: string; interviewPrepId?: string; description?: string; match?: JobMatchResult; resumeId?: string; id: string; title: string; company: string; url?: string; status: Status; notes: string; followUpAt?: string; createdAt: string; updatedAt: string; history: HistoryEntry[] }
export interface CreateApplicationInput { title: string; company: string; url?: string; notes?: string; followUpAt?: string }
export type UpdateApplicationInput = Partial<Pick<Application, "status" | "notes" | "followUpAt" | "description" | "match" | "resumeId">>;
export interface JobMatchRequest { applicationId?: string; description: string; title?: string; company?: string; url?: string }
export interface MatchRequirement { name: string; status: "matched" | "partial" | "missing"; evidence?: string; explanation: string }
export interface JobMatchResult { id: string; score?: number; requirements: MatchRequirement[]; strengths: string[]; suggestions: string[]; generatedAt: string; illustrative?: boolean }

export type Section = "experience" | "education" | "projects" | "skills" | "certifications" | "achievements" | "languages";
export interface ProfileItem { id: string; section: Section; title: string; subtitle?: string; start?: string; end?: string; description?: string; evidence?: string; createdAt: string; updatedAt: string }
export interface ProfileCore { fullName: string; headline: string; email: string; phone: string; location: string; summary: string; targetRole: string }
export interface ProfileData { core: ProfileCore; items: ProfileItem[] }
export type TemplateId = "classic" | "modern" | "compact" | "minimal" | "contemporary" | "technical" | "academic" | "creative" | "executive" | "graduate" | "experienced";
export interface ResumeEntry { id: string; title: string; subtitle?: string; start?: string; end?: string; description?: string; enabled?: boolean }
export interface ResumeSection { key: Section | string; enabled: boolean; heading?: string; content?: { text?: string; richText?: string; pageBreakBefore?: boolean; entries?: ResumeEntry[]; [key: string]: unknown }; sortOrder?: number }
export interface ResumeDesign { layout?: "single" | "two-column"; pageSize?: "A4" | "LETTER"; orientation?: "portrait" | "landscape"; margins?: number; columnGap?: number; leftColumnWidth?: number; pageNumbers?: boolean; header?: string; footer?: string; divider?: boolean; fontFamily?: string; fontSize?: number; lineHeight?: number; paragraphSpacing?: number; accentColor?: string; textColor?: string; backgroundColor?: string; border?: boolean; [key: string]: unknown }
export interface ResumeSnapshot { template: TemplateId; sections: ResumeSection[]; summary: string; excluded: string[]; layout?: ResumeDesign }
export interface ResumeVersion { id: string; label: string; savedAt: string; snapshot: ResumeSnapshot }
export interface Resume extends ResumeSnapshot { id: string; name: string; versions: ResumeVersion[]; createdAt: string; updatedAt: string }

// ---------- Plans, billing ----------
export type PlanId = "free" | "single" | "plus";
export type BillingInterval = "monthly" | "annual";
export interface UsageMeter { key: string; label: string; used: number; limit: number | null }
export interface Subscription {
  plan: PlanId; status: "active" | "past_due" | "canceled" | "none"; interval?: BillingInterval; renewsAt?: string;
  cancelAtPeriodEnd?: boolean; singleCredits: number; usage: UsageMeter[]; paymentMethodLabel?: string;
}
export interface Invoice { id: string; date: string; description: string; amount: number; currency: string; status: "paid" | "open" | "void"; url?: string }
export interface CheckoutRequest { plan: Exclude<PlanId, "free">; interval?: BillingInterval }
export interface RedirectResponse { url: string }

// ---------- Account, security, privacy ----------
export interface AccountSettings { name: string; email: string; timezone: string; locale: string; emailVerified: boolean; pendingEmail?: string }
export interface SessionInfo { id: string; device: string; location?: string; lastActiveAt: string; current: boolean }
export interface TwoFactorSetup { secret: string; otpauthUrl: string }
export interface NotificationPrefs { followUpReminders: boolean; weeklyDigest: boolean; productUpdates: boolean; securityAlerts: boolean }
export interface PrivacyPrefs { analytics: boolean; improveModels: boolean; marketingEmails: boolean }
export interface DataExportJob { id: string; status: "pending" | "ready" | "failed"; requestedAt: string; downloadUrl?: string; inline?: unknown }

// ---------- Onboarding ----------
export type ExperienceLevel = "student" | "entry" | "mid" | "senior" | "career-change";
export interface OnboardingAnswers {
  goal: string; experienceLevel: ExperienceLevel | ""; targetRole: string; industry: string; location: string; workMode: "remote" | "hybrid" | "onsite" | "any" | "";
  skills: string[]; seekingTimeline: string;
}
export interface OnboardingState { step: number; answers: OnboardingAnswers; complete: boolean }

// ---------- Cover letters ----------
export type LetterTone = "formal" | "warm" | "concise";
export interface LetterSnapshot { content: string; tone: LetterTone; recipient: string }
export interface LetterVersion { id: string; label: string; savedAt: string; snapshot: LetterSnapshot }
export interface CoverLetter extends LetterSnapshot { id: string; title: string; applicationId?: string; resumeId?: string; versions: LetterVersion[]; createdAt: string; updatedAt: string; generated?: boolean }
export interface GenerateLetterRequest { applicationId?: string; title?: string; company?: string; jobDescription?: string; tone: LetterTone; recipient?: string; resumeId?: string }
export interface GenerateLetterResult { content: string; sources: string[]; development?: boolean }

// ---------- Interview ----------
export type QuestionCategory = "behavioural" | "technical" | "role" | "motivation";
export interface PrepQuestion { id: string; category: QuestionCategory; text: string; tip?: string; linkedItemId?: string; answer: string; starred: boolean; star?: { situation: string; task: string; action: string; result: string } }
export interface InterviewPrep { id: string; applicationId?: string; role: string; company?: string; questions: PrepQuestion[]; development?: boolean; createdAt: string; updatedAt: string }
export interface GeneratePrepRequest { applicationId?: string; role?: string; company?: string; jobDescription?: string; count?: number }
export type MockMode = "behavioural" | "technical" | "mixed";
export interface MockFeedback { score: number; strengths: string[]; improvements: string[]; metrics: { words: number; hasResult: boolean; usesStructure: boolean; fillerWords: number }; development?: boolean }
export interface MockTurn { questionId: string; question: string; category: QuestionCategory; answer?: string; skipped?: boolean; seconds?: number; feedback?: MockFeedback }
export interface MockSession { id: string; applicationId?: string; role: string; mode: MockMode; status: "active" | "complete"; turns: MockTurn[]; current: number; startedAt: string; completedAt?: string; summary?: MockSummary }
export interface MockSummary { overall: number; answered: number; skipped: number; themes: string[]; next: string[] }
export interface StartMockRequest { applicationId?: string; role?: string; mode: MockMode; count: number }

// ---------- Career gaps and roadmap ----------
export interface GapItem { skill: string; occurrences: number; severity: "high" | "medium" | "low"; status: "missing" | "partial"; applicationIds: string[]; inRoadmap: boolean }
export interface GapAnalysis { gaps: GapItem[]; analysedApplications: number; generatedAt: string; development?: boolean }
export type RoadmapKind = "learn" | "project" | "practice" | "certification";
export type RoadmapStatus = "todo" | "doing" | "done";
export interface RoadmapItem { id: string; title: string; skill: string; kind: RoadmapKind; status: RoadmapStatus; dueAt?: string; notes: string; addedToProfile?: boolean; createdAt: string; updatedAt: string }

// ---------- LinkedIn ----------
export interface LinkedInActionTask { id: string; title: string; detail: string; done: boolean }
export interface LinkedInDraft { headline: string; about: string; experience: { title: string; company: string; bullets: string[] }[]; skills: string[]; currentHeadline: string; currentAbout: string; profileUrl: string; weeklyPlan?: LinkedInActionTask[]; updatedAt?: string; generated?: boolean }

// ---------- Portfolio ----------
export type PortfolioTheme = "paper" | "ink" | "forest";
export interface PortfolioLink { label: string; url: string }
export interface Portfolio {
  slug: string; title: string; tagline: string; about: string; theme: PortfolioTheme; showSkills: boolean; showExperience: boolean; showEducation: boolean;
  projectIds: string[]; links: PortfolioLink[]; contactEmail: string; published: boolean; publishedAt?: string; updatedAt?: string;
}
export interface PublicPortfolio { portfolio: Portfolio; projects: ProfileItem[]; skills: string[]; experience: ProfileItem[]; education: ProfileItem[]; ownerName: string }

// ---------- Public ----------
export interface ContactRequest { name: string; email: string; topic: string; message: string }
