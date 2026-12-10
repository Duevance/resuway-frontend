import { request } from "./client"; import { endpoints as E } from "./endpoints"; import type { Application, CreateApplicationInput, UpdateApplicationInput } from "../types";
export const applicationsApi = {
  get: (id: string, signal?: AbortSignal) => request<Application>("GET", E.application(id), { signal }),
  list: (signal?: AbortSignal) => request<Application[]>("GET", E.applications, { signal }),
  create: (b: CreateApplicationInput) => request<Application>("POST", E.applications, { body: b }),
  update: (id: string, b: UpdateApplicationInput) => request<Application>("PATCH", E.application(id), { body: b }),
  remove: (id: string) => request<void>("DELETE", E.application(id)),
};
