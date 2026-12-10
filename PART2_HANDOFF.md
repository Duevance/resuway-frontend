# Part 2 Handoff — Career Platform Frontend

## Scope

This handoff covers the Part 1 frontend work for Tasks 1–5. It is **not a claim that the entire product frontend is complete**. The existing React + TypeScript application structure, API client, service layer, type contracts, mock adapter, and completed feature modules were retained.

## Changes made

### Portfolio Builder
- Added an authenticated Portfolio Studio at `/app/portfolio`.
- Reuses `portfolioApi` (`GET/PUT /portfolio`, publish/unpublish, slug availability) and `profileApi`; no new backend endpoint was introduced.
- Supports editing title, slug, tagline, about text, contact email, theme, social links, featured projects, and visibility for skills, experience, and education.
- Includes a live preview, publish/unpublish actions, and a standalone HTML download.
- Export is a complete HTML document with embedded responsive CSS, escaped user text, and restricted `http(s)` / `mailto:` links.
- Added public portfolio rendering at `/p/:slug` through `portfolioApi.getPublic`.
- Certifications and achievements are included in the local preview and HTML export from Career Memory.

### Settings
- Added `/app/settings` with account details, timezone/locale, email verification state, password change, two-factor setup (QR generation via the already-installed `qrcode` dependency), session listing/revocation, privacy preferences, data export, career-data deletion, account deletion, and notification preferences.
- Destructive actions have explanatory confirmation UI; account deletion requires the current password.
- Security actions call existing account/auth services. Development mock behaviour is labelled; the mock 2FA accepts its documented development code only.
- Data export downloads inline JSON or follows a validated export URL.

### Billing
- Added `/app/settings/billing` with configured plan cards, current subscription state, usage meters, invoices, checkout redirect, billing portal, cancellation, and resume actions.
- Pricing comes from `src/config/site.ts`; usage and subscription status come from `billingApi`.
- Updated the development mock checkout to return an unavailable-service error rather than creating a paid plan or invoice when no payment has occurred. Real checkout must be completed by the backend/payment provider before entitlements change.

### Application shell
- Reworked the authenticated shell while preserving the existing design tokens and component style.
- Added desktop sidebar navigation for all current application modules, responsive bottom navigation, a mobile More menu, account menu, Settings/Billing links, email-verification banner, and development-data notice.
- Added a redirect to onboarding for authenticated users whose onboarding is incomplete.
- Existing public navigation routes have been wired to the existing public page components.

### Dashboard
- Expanded the dashboard with profile completion, Career Memory count, resume readiness signals, job-match activity, application activity, interview preparation counts, roadmap progress, follow-up reminders, and quick actions.
- Added a development-only sample-data action guarded by `env.useMock`. The existing mock seed function only seeds empty profile/application collections and does not overwrite populated ones.

## New files
- `src/pages/app/Portfolio.tsx`
- `src/pages/app/Settings.tsx`
- `src/pages/app/Billing.tsx`
- `src/pages/public/PublicPortfolio.tsx`
- `docs/FRONTEND_PROGRESS.md`
- `PART2_HANDOFF.md`

## Modified files
- `src/App.tsx` — authenticated, onboarding, public portfolio and existing public routes.
- `src/layouts/AppShell.tsx` — responsive navigation, account menu, verification banner and onboarding guard.
- `src/pages/app/Dashboard.tsx` — dashboard overview and development-only sample-data action.
- `src/api/mock/account.ts` — development checkout no longer creates a paid entitlement without payment.
- `README.md` — links to this handoff.
- `docs/API.md` — updated baseline status and contract limitations.

## Implemented routes

### Authenticated
- `/app`
- `/app/profile`
- `/app/resumes`
- `/app/resumes/:id`
- `/app/applications`
- `/app/applications/:id`
- `/app/job-match`
- `/app/tracker`
- `/app/cover-letters`
- `/app/cover-letters/:id`
- `/app/interview`
- `/app/interview/prep/:id`
- `/app/interview/mock/:id`
- `/app/career`
- `/app/linkedin`
- `/app/portfolio`
- `/app/settings`
- `/app/settings/billing`

### Public / onboarding
- `/onboarding`
- `/p/:slug`
- `/pricing`
- `/about`
- `/contact`
- `/resources`
- `/resources/:slug`
- `/terms`
- `/privacy`
- `/responsible-ai`

## Services and contracts used

- `portfolioApi`: existing portfolio read/save/publish/unpublish/slug check/public read.
- `profileApi`: existing Career Memory profile data and entries.
- `accountApi`: account, password, sessions, 2FA, notifications, privacy, export, deletion.
- `authApi`: email verification resend and auth refresh.
- `billingApi`: subscription, invoices, checkout, portal, cancel, resume.
- `applicationsApi`, `interviewApi`, `careerApi`: dashboard activity and progress.
- `devApi.seed`: development-only sample seed.
- `src/config/site.ts`: pricing cards, prices, annual availability and usage limits.

## Existing-contract limitations (important for Part 2)

The supplied Portfolio contract is a **single** `Portfolio` object per user. It does not define multiple portfolio records, section ordering, project image fields, or dedicated project technology/link fields. The supplied `PublicPortfolio` response exposes projects, skills, experience and education only. The UI therefore uses the existing profile-item fields (for example, project subtitle/description/evidence) and does not invent endpoints or silently add incompatible request payloads. Certifications and achievements can be shown in the builder preview and standalone export from the private profile, but are not part of the supplied public portfolio response contract.

The supplied portfolio contract also has visibility booleans only for skills, experience and education, plus project selection. Persisted custom ordering and visibility for additional sections require an agreed backend contract change.

The billing API contract has checkout, portal, cancel and resume operations, but no explicit plan-change/downgrade endpoint. Subscription cancellation is exposed as the supported downgrade path. Payment method details and invoice downloads depend on backend responses.

## Validation and known issues

- Changed TypeScript/TSX files were parsed using the installed TypeScript compiler's `transpileModule` API with **no syntax diagnostics**.
- A full `npm run typecheck` / production build could not be completed in this environment: the archive did not include `node_modules`, and `npm ci` could not fetch packages because the npm registry connection returned `EAI_AGAIN`. The global TypeScript compiler also cannot resolve the project's `vite/client` types without the dependencies installed; `npm test` likewise cannot start because `vitest` is not installed.
- Run the commands below in an environment with registry access. Fix any compiler findings before deployment.
- The existing API documentation labels several contracts as proposed / subject to backend approval. Production account, billing and portfolio actions require the corresponding backend routes to be deployed and tested.
- HTML export uses the existing profile data model; project images and richer project metadata cannot be exported until the model exposes those fields.

## Commands

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

Use `.env.example` as the starting point for local environment configuration. Development mock mode is the default in non-production builds; production always uses the configured backend.
