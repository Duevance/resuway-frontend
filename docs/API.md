# Frontend API and integration contract

This document describes the API surface currently consumed by the frontend. It is an integration contract for the backend team, not evidence that a production backend is deployed. Confirm request validation, authorization, persistence, rate limits and response shapes before production launch.

## Runtime configuration

- `VITE_API_BASE_URL`: backend API base URL; defaults to `/api` when unset. Do not include a trailing slash.
- `VITE_API_MODE`: `mock` or `live`. Mock mode is available only in Vite development. Production builds always use the live backend.
- Authenticated requests send `Authorization: Bearer <token>`.
- A `401` on an authenticated request invokes the auth provider's session-clear handler.
- `204` responses are treated as empty success. Other successful responses must contain JSON.
- Expected error shape: `{ "message": string, "fieldErrors"?: Record<string,string>, "code"?: string }`.
- The frontend does not contain payment-provider secrets. Checkout and billing portal URLs must be short-lived, HTTPS provider URLs returned by the backend.

## Authentication and onboarding

| Method | Path | Auth | Contract |
|---|---|---|---|
| POST | `/auth/signup` | Public | `{name,email,password,acceptTerms?}` → `AuthSession` |
| POST | `/auth/login` | Public | `{email,password,code?}` → `AuthSession`; use a stable `2fa_required` error code when a second factor is required |
| GET | `/auth/me` | Required | → `User` |
| POST | `/auth/logout` | Required | → `204` |
| POST | `/auth/forgot-password` | Public | `{email}` → `204`; do not reveal whether an account exists |
| POST | `/auth/reset-password/validate` | Public | `{token}` → `{valid:boolean}` |
| POST | `/auth/reset-password` | Public | `{token,password}` → `204`; invalidate other sessions |
| POST | `/auth/verify-email` | Public | `{token}` → `User` |
| POST | `/auth/resend-verification` | Required | → `204` |
| GET | `/onboarding` | Required | → `OnboardingState` |
| PUT | `/onboarding` | Required | `{step,answers}` → `OnboardingState` |
| POST | `/onboarding/complete` | Required | `{answers:OnboardingAnswers}` → updated `User`; apply approved target role, location and skills to Career Memory |

## Career Memory, resumes and applications

| Method | Path | Auth | Contract |
|---|---|---|---|
| GET / PUT | `/profile` | Required | Read `ProfileData`; update partial `ProfileCore` |
| POST | `/profile/items` | Required | Create a `ProfileItem` from `{section,title,...}` |
| PATCH / DELETE | `/profile/items/:id` | Required | Update or delete an owned profile item |
| GET / POST | `/resumes` | Required | List resumes; create from `{name}` |
| GET / PATCH / DELETE | `/resumes/:id` | Required | Read, update or delete an owned resume |
| POST | `/resumes/:id/duplicate` | Required | Duplicate an owned resume |
| POST | `/resumes/:id/versions` | Required | `{label}` → resume with a saved snapshot |
| POST | `/resumes/:id/versions/:versionId/restore` | Required | Restore an owned snapshot |
| POST | `/resumes/:id/export` | Required | `{format:"pdf"|"docx"}` → `{url}`; file generation is a backend responsibility |
| GET / POST | `/applications` | Required | List applications; create `{title,company,url?,notes?,followUpAt?}` |
| GET / PATCH / DELETE | `/applications/:id` | Required | Read, update or delete an owned application |
| POST | `/jobs/analyse` | Required | `{applicationId?,description,title?,company?,url?}` → `JobMatchResult` |

`Application` includes optional `description`, `match`, `resumeId`, `coverLetterId` and `interviewPrepId`, plus `history`. A status transition must append a timestamped history entry on the server. Application-linked documents must be authorized against the same user. The frontend workspace discovers linked letters/preparation by their `applicationId` and the application's optional linked IDs; keep these references consistent in backend responses.

## Cover letters, interview and career roadmap

| Method | Path | Auth | Contract |
|---|---|---|---|
| GET / POST | `/cover-letters` | Required | List; create `{title,content?,tone?,recipient?,applicationId?,resumeId?}` |
| GET / PATCH / DELETE | `/cover-letters/:id` | Required | Read, update or delete an owned letter |
| POST | `/cover-letters/generate` | Required | `GenerateLetterRequest` → `{content,sources,development?}` |
| POST | `/cover-letters/:id/versions` | Required | `{label}` → updated letter |
| POST | `/cover-letters/:id/versions/:versionId/restore` | Required | Restore an owned letter snapshot |
| POST | `/cover-letters/:id/export` | Required | `{format:"pdf"|"docx"}` → `{url}` |
| GET | `/interview/preps` | Required | → `InterviewPrep[]` |
| GET / PATCH / DELETE | `/interview/preps/:id` | Required | Read, update answers/questions or delete an owned prep |
| POST | `/interview/preps/generate` | Required | `GeneratePrepRequest` → `InterviewPrep` |
| GET / POST | `/interview/sessions` | Required | List sessions; start with `StartMockRequest` |
| GET / DELETE | `/interview/sessions/:id` | Required | Read or delete an owned mock session |
| POST | `/interview/sessions/:id/answers` | Required | `{questionId,answer,seconds}` → `{session,feedback}` |
| POST | `/interview/sessions/:id/skip` | Required | `{questionId}` → updated session |
| POST | `/interview/sessions/:id/complete` | Required | → completed session |
| GET | `/career/gaps` | Required | → `GapAnalysis` |
| GET / POST | `/career/roadmap` | Required | List; create a roadmap item |
| POST | `/career/roadmap/generate` | Required | `{skills?}` → `RoadmapItem[]` |
| PATCH / DELETE | `/career/roadmap/:id` | Required | Update or delete an owned roadmap item |
| GET / PUT | `/linkedin` | Required | Read or save a `LinkedInDraft` |
| POST | `/linkedin/generate` | Required | → generated draft with provenance metadata |

## Portfolio

| Method | Path | Auth | Contract |
|---|---|---|---|
| GET / PUT | `/portfolio` | Required | Read or update the user's single `Portfolio` record |
| GET | `/portfolio/slug-available?slug=...` | Required | → `{available:boolean}` |
| POST | `/portfolio/publish` | Required | Publish the saved portfolio |
| POST | `/portfolio/unpublish` | Required | Unpublish the user's portfolio |
| GET | `/public/portfolios/:slug` | Public | → `PublicPortfolio`; return only published portfolios |

Current contract limits: one portfolio per user; no project image field, dedicated project technologies/links, custom section ordering, or public certifications/achievements fields. The editor and export use the existing `ProfileItem` fields. Do not add incompatible fields or endpoints without a separately agreed schema migration and API versioning plan.

## Account, security and privacy

| Method | Path | Auth | Contract |
|---|---|---|---|
| GET / PATCH | `/account` | Required | Read/update name, timezone and locale; email is display-only here |
| POST | `/account/email` | Required | `{email,password}`; send verification before changing the primary email |
| POST | `/account/security/password` | Required | `{current,next}`; validate current password and password policy |
| POST | `/account/security/2fa/setup` | Required | → `{secret,otpauthUrl}`; do not enable until a valid TOTP code is verified |
| POST | `/account/security/2fa/enable` | Required | `{code}` → `{backupCodes:string[]}`; return backup codes once |
| POST | `/account/security/2fa/disable` | Required | `{password}` → `204` |
| GET | `/account/security/sessions` | Required | → `SessionInfo[]`; mark current session accurately |
| DELETE | `/account/security/sessions/:id` | Required | Revoke an owned non-current session |
| POST | `/account/security/sessions/revoke-others` | Required | Revoke all other sessions |
| GET / PUT | `/account/privacy` | Required | Read/update `PrivacyPrefs` |
| POST | `/account/privacy/export` | Required | → `DataExportJob`; export only the authenticated user's data |
| GET | `/account/privacy/export/:id` | Required | Read an owned export job |
| DELETE | `/account/privacy/career-data` | Required | Delete career records while preserving account credentials/settings as specified by policy |
| POST | `/account/delete` | Required | `{password}` → `204`; revoke sessions and delete account-owned data |
| GET / PUT | `/account/notifications` | Required | Read/update `NotificationPrefs`; security alerts must remain enabled |

## Billing

| Method | Path | Auth | Contract |
|---|---|---|---|
| GET | `/billing/subscription` | Required | → `Subscription` with plan, status, renewal, credits and usage |
| GET | `/billing/invoices` | Required | → `Invoice[]`; each invoice may include a trusted download URL |
| POST | `/billing/checkout` | Required | `CheckoutRequest` → `{url}`; create a provider-hosted checkout session |
| POST | `/billing/portal` | Required | → `{url}`; create a provider-hosted billing portal session |
| POST | `/billing/cancel` | Required | → updated `Subscription` |
| POST | `/billing/resume` | Required | → updated `Subscription` |

The backend is the authority for entitlements. A checkout redirect or browser return parameter is not proof of payment. Confirm payment using verified Razorpay webhooks/server-side provider verification before changing plan or usage limits. No explicit plan-change/downgrade endpoint is defined; cancellation is currently the only supported downgrade path. Prices and proposed limits are centralized in `src/config/site.ts` and must be reconciled with the backend's authoritative catalog before launch.

## Public and development-only endpoints

- `POST /public/contact`: `{name,email,topic,message}` → `204`.
- `/dev/outbox`, `/dev/seed` and `/dev/reset` exist only in the development mock adapter. They must not be implemented or exposed in production.

## Data ownership and security requirements

1. Resolve the authenticated user from the server-validated bearer token; never trust a client-supplied user ID.
2. Scope every read, update, delete, export and linked-resource lookup to that authenticated user.
3. Validate ownership for nested IDs (application, resume, letter, interview prep, session, profile item, invoice and export job).
4. Enforce plan limits and paid entitlements on the server; return a stable `402` code for limit errors.
5. Validate all redirects and return only provider-hosted HTTPS URLs or same-origin application paths where appropriate.
6. Store password hashes and TOTP secrets securely; the browser-local mock adapter is not suitable for real credentials.
7. Apply rate limiting and abuse protection to authentication, AI generation, contact, export and checkout routes.
8. Treat generated content as untrusted user-visible text. TruthGuard is a client-side heuristic and is not a server-side factuality guarantee.

## Local development mock behavior

The mock adapter is dynamically imported only when `env.useMock` is true in the Vite development server. It stores independent per-user records in browser `localStorage` under a development-only key. Its passwords are intentionally insecure, its authenticator code is fixed (`123456`), and it is not a production backend. Mock checkout returns `501` and never creates a paid entitlement. Sample seeding only fills eligible empty profile/application collections. Do not use mock data as production, staging or customer data.


## Resume intelligence and AI review

| Method | Path | Auth | Contract |
|---|---|---|---|
| POST | `/ats/general` | Required | `{text,resumeId?}` → deterministic weighted resume-quality report and persisted report ID |
| POST | `/ats/job-match` | Required | `{resumeText,jobDescription,resumeId?}` → exact normalized keyword overlap report and persisted report ID |
| GET | `/ats/reports` | Required | Current user's saved ATS reports |
| DELETE | `/ats/reports/:id` | Required | Delete an owned ATS report |
| GET | `/ats/reports/:id/export` | Required | Export an owned ATS report as JSON |
| POST | `/ai/resume-improvement` | Required | `{instruction,sourceText}` → proposed content with Truth Guard and review flags |
| POST | `/ai/resume-tailoring` | Required | `{instruction,sourceText}` → job-specific proposed content with Truth Guard and review flags |

ATS results are deterministic heuristic signals, not vendor scores or hiring predictions. AI requires backend provider configuration. AI output is never automatically applied; users must review and explicitly apply drafts. Missing provider credentials return `503`.
