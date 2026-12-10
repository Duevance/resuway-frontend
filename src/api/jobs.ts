import { request } from "./client"; import { endpoints as E } from "./endpoints"; import type { JobMatchRequest, JobMatchResult } from "../types";
export const jobsApi = { analyse: (b: JobMatchRequest, signal?: AbortSignal) => request<JobMatchResult>("POST", E.analyseJob, { body: b, signal }) };
