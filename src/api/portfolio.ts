import { request } from "./client"; import { endpoints as E } from "./endpoints"; import type { Portfolio, PublicPortfolio } from "../types";
export const portfolioApi = {
  get: (signal?: AbortSignal) => request<Portfolio>("GET", E.portfolio, { signal }),
  save: (p: Partial<Portfolio>) => request<Portfolio>("PUT", E.portfolio, { body: p }),
  slugAvailable: (slug: string) => request<{ available: boolean }>("GET", `${E.portfolioSlug}?slug=${encodeURIComponent(slug)}`),
  publish: () => request<Portfolio>("POST", E.portfolioPublish),
  unpublish: () => request<Portfolio>("POST", E.portfolioUnpublish),
  /** Public, unauthenticated. */
  getPublic: (slug: string, signal?: AbortSignal) => request<PublicPortfolio>("GET", E.publicPortfolio(slug), { signal }),
};
