import { request } from "./client"; import { endpoints as E } from "./endpoints"; import type { LinkedInDraft } from "../types";
export const linkedinApi = {
  get: (signal?: AbortSignal) => request<LinkedInDraft>("GET", E.linkedin, { signal }),
  save: (d: Partial<LinkedInDraft>) => request<LinkedInDraft>("PUT", E.linkedin, { body: d }),
  generate: () => request<LinkedInDraft>("POST", E.linkedinGenerate),
};
