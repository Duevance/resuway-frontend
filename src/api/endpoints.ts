// EVERY backend path used by the frontend lives here. UI components never contain URLs.
const e = encodeURIComponent;
export const endpoints = {
  // Auth
  login: "/auth/login", signup: "/auth/signup", me: "/me", logout: "/auth/logout",
  forgotPassword: "/auth/forgot-password", resetPassword: "/auth/reset-password", validateResetToken: "/auth/reset-password/validate",
  verifyEmail: "/auth/verify-email", resendVerification: "/auth/resend-verification",
  // Onboarding
  onboarding: "/onboarding", onboardingComplete: "/onboarding/complete",
  // Profile / resumes (Career Memory, Resume Studio)
  profile: "/profile", profileItems: "/profile/items", profileItem: (id: string) => `/profile/items/${e(id)}`,
  resumes: "/resumes", resume: (id: string) => `/resumes/${e(id)}`, resumeDuplicate: (id: string) => `/resumes/${e(id)}/duplicate`,
  resumeVersions: (id: string) => `/resumes/${e(id)}/versions`, resumeRestore: (id: string, v: string) => `/resumes/${e(id)}/versions/${e(v)}/restore`, resumeExport: (id: string) => `/resumes/${e(id)}/export`,
  // Applications / job match
  applications: "/applications", application: (id: string) => `/applications/${e(id)}`, analyseJob: "/jobs/analyse",
  // Cover letters
  coverLetters: "/cover-letters", coverLetter: (id: string) => `/cover-letters/${e(id)}`, coverLetterGenerate: "/cover-letters/generate",
  coverLetterVersions: (id: string) => `/cover-letters/${e(id)}/versions`, coverLetterRestore: (id: string, v: string) => `/cover-letters/${e(id)}/versions/${e(v)}/restore`, coverLetterExport: (id: string) => `/cover-letters/${e(id)}/export`,
  // Interview
  interviewPreps: "/interview/preps", interviewPrep: (id: string) => `/interview/preps/${e(id)}`, interviewPrepGenerate: "/interview/preps/generate",
  mockSessions: "/interview/sessions", mockSession: (id: string) => `/interview/sessions/${e(id)}`, mockAnswer: (id: string) => `/interview/sessions/${e(id)}/answers`, mockSkip: (id: string) => `/interview/sessions/${e(id)}/skip`, mockComplete: (id: string) => `/interview/sessions/${e(id)}/complete`,
  // Career gaps and roadmap
  gaps: "/career/gaps", roadmap: "/career/roadmap", roadmapItem: (id: string) => `/career/roadmap/${e(id)}`, roadmapGenerate: "/career/roadmap/generate",
  // LinkedIn
  linkedin: "/linkedin", linkedinGenerate: "/linkedin/generate",
  // Portfolio
  portfolio: "/portfolio", portfolioSlug: "/portfolio/slug-available", portfolioPublish: "/portfolio/publish", portfolioUnpublish: "/portfolio/unpublish", publicPortfolio: (slug: string) => `/public/portfolios/${e(slug)}`,
  // AI
  ai: (feature: string) => `/ai/${e(feature)}`,
  // Billing
  subscription: "/billing/subscription", invoices: "/billing/invoices", checkout: "/billing/checkout", billingPortal: "/billing/portal", cancelSubscription: "/billing/cancel", resumeSubscription: "/billing/resume",
  // Account / security / privacy
  account: "/account", accountEmail: "/account/email", notifications: "/account/notifications", delete: "/account/delete",
  changePassword: "/account/security/password", sessions: "/account/security/sessions", session: (id: string) => `/account/security/sessions/${e(id)}`, revokeOthers: "/account/security/sessions/revoke-others",
  twoFactorSetup: "/account/security/2fa/setup", twoFactorEnable: "/account/security/2fa/enable", twoFactorDisable: "/account/security/2fa/disable",
  privacy: "/account/privacy", dataExport: "/account/privacy/export", deleteCareerData: "/account/privacy/career-data",
  // Public
  contact: "/public/contact",
  // Development only (served by the mock adapter, never by a real backend)
  devOutbox: "/dev/outbox", devSeed: "/dev/seed", devReset: "/dev/reset",
} as const;
