import { request, uploadFile, downloadFile, downloadGet } from "./client"; import { endpoints as E } from "./endpoints";
import type { ProfileCore, ProfileData, ProfileItem, Resume } from "../types";
export const profileApi = {
  get: (signal?: AbortSignal) => request<ProfileData>("GET", E.profile, { signal }),
  saveCore: (core: Partial<ProfileCore>) => request<ProfileData>("PUT", E.profile, { body: core }),
  createItem: (b: Pick<ProfileItem, "section" | "title"> & Partial<ProfileItem>) => request<ProfileItem>("POST", E.profileItems, { body: b }),
  updateItem: (id: string, b: Partial<ProfileItem>) => request<ProfileItem>("PATCH", E.profileItem(id), { body: b }),
  removeItem: (id: string) => request<void>("DELETE", E.profileItem(id)),
};
export const resumesApi = {
  list: (signal?: AbortSignal) => request<Resume[]>("GET", E.resumes, { signal }),
  get: (id: string, signal?: AbortSignal) => request<Resume>("GET", E.resume(id), { signal }),
  create: (name: string) => request<Resume>("POST", E.resumes, { body: { name } }),
  update: (id: string, b: Partial<Pick<Resume, "name" | "template" | "sections" | "summary" | "excluded" | "layout">>) => request<Resume>("PATCH", E.resume(id), { body: b }),
  remove: (id: string) => request<void>("DELETE", E.resume(id)),
  duplicate: (id: string) => request<Resume>("POST", E.resumeDuplicate(id)),
  saveVersion: (id: string, label: string) => request<Resume>("POST", E.resumeVersions(id), { body: { label } }),
  restoreVersion: (id: string, vid: string) => request<Resume>("POST", E.resumeRestore(id, vid)),
  exportFile: (id: string, format: "pdf" | "docx") => downloadFile(E.resumeExport(id), { format }),
  parseUpload: (file: File) => uploadFile<{ filename: string; text: string; sections: { heading: string; text: string }[]; requiresReview: boolean; ocrUsed?: boolean; notice: string }>("/resumes/parse-upload", file),
};

export const atsApi = {
  general: (text: string, resumeId?: string) => request<any>("POST", "/ats/general", { body: { text, resumeId } }),
  jobMatch: (resumeText: string, jobDescription: string, resumeId?: string) => request<any>("POST", "/ats/job-match", { body: { resumeText, jobDescription, resumeId } }),
  reports: () => request<any[]>("GET", "/ats/reports"),
  deleteReport: (id: string) => request<void>("DELETE", `/ats/reports/${id}`),
  exportReport: (id: string) => downloadGet(`/ats/reports/${id}/export`),
};

export const aiApi = {
  generate: (feature: string, instruction: string, sourceText: string) => request<any>("POST", E.ai(feature), { body: { instruction, sourceText } }),
};
