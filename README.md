# Career platform frontend

React 19 + TypeScript + Vite career development SaaS frontend. The existing modular service layer, typed contracts, public site, authenticated workspace and per-user development mock adapter are retained.

## Requirements

- Node.js 22 LTS (use a current 22.x patch release supported by the dependency lockfile).
- npm 10 or later.
- A backend implementing the contracts in [`docs/API.md`](./docs/API.md) for live/production use.

## Setup

```bash
npm ci
cp .env.example .env
# Keep VITE_API_MODE=mock for local-only development data, or use live with a running backend.
npm run dev
```

## Verification commands

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

The Vite development server is available at `http://localhost:5173` by default. Production static hosting must rewrite application deep links to `/index.html` so routes such as `/app/applications/:id`, `/app/resumes/:id` and `/p/:slug` load on refresh.

## Project map

- `src/App.tsx`: public, auth, onboarding, authenticated and 404 routes.
- `src/api/endpoints.ts`: centralized API paths.
- `src/api/*.ts`: typed service modules.
- `src/api/mock/`: development-only per-user mock backend.
- `src/types/index.ts`: shared TypeScript contracts.
- `src/config/site.ts`: brand navigation, plan catalog and proposed usage limits.
- `src/pages/app/`: authenticated product modules.
- `src/pages/public/`: public resource and portfolio pages.
- `src/utils/portfolioExport.ts`: safe standalone HTML export renderer.
- `src/tests/`: unit, contract, route and mock-journey tests.
- `docs/API.md`: frontend/backend contract and security requirements.
- `docs/FINAL_VERIFICATION_REPORT.md`: implementation status, actual check outcomes and release limitations.
- `docs/FINAL_VERIFICATION_REPORT.md`: actual verification results for this handoff.

## Environment variables

See [`.env.example`](./.env.example). Never commit real credentials or payment secrets. Razorpay credentials belong only on the backend.

## Production notes

- Production builds always use the live API; the mock adapter is dynamically loaded only in development mock mode.
- The frontend does not verify payments or grant entitlements. The backend must verify provider webhooks before changing subscription state.
- Portfolio capabilities are constrained by the current single-portfolio API contract. See `docs/API.md` for fields not currently supported by the API.
- Resume Print uses the browser's print dialog and the dedicated A4 print stylesheet. PDF/DOCX exports remain backend-generated API operations.
- Automated tests do not replace browser acceptance testing against a running backend. See the final verification report for the exact environment and coverage.


### Local backend configuration

For the FastAPI backend in this repository, set the frontend `.env` to:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_API_MODE=live
```

Restart Vite after changing environment variables.
"# resuway-frontend" 
