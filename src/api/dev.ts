// DEVELOPMENT ONLY helpers. Calls are served by the mock adapter; a real backend has none of these routes.
// Every caller must be guarded by `env.useMock` so they are removed from production bundles.
import { request } from "./client"; import { endpoints as E } from "./endpoints";
export interface DevEmail { id: string; to: string; subject: string; body: string; link?: string; at: string }
export const devApi = {
  outbox: () => request<DevEmail[]>("GET", E.devOutbox),
  seed: () => request<void>("POST", E.devSeed),
  reset: () => request<void>("POST", E.devReset),
};
