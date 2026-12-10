import { request } from "./client"; import { endpoints as E } from "./endpoints";
import type { CoverLetter, GenerateLetterRequest, GenerateLetterResult, LetterSnapshot } from "../types";
export const coverLettersApi = {
  list: (signal?: AbortSignal) => request<CoverLetter[]>("GET", E.coverLetters, { signal }),
  get: (id: string, signal?: AbortSignal) => request<CoverLetter>("GET", E.coverLetter(id), { signal }),
  create: (b: Partial<CoverLetter> & { title: string }) => request<CoverLetter>("POST", E.coverLetters, { body: b }),
  update: (id: string, b: Partial<Pick<CoverLetter, "title" | "content" | "tone" | "recipient" | "resumeId" | "applicationId">>) => request<CoverLetter>("PATCH", E.coverLetter(id), { body: b }),
  remove: (id: string) => request<void>("DELETE", E.coverLetter(id)),
  generate: (b: GenerateLetterRequest, signal?: AbortSignal) => request<GenerateLetterResult>("POST", E.coverLetterGenerate, { body: b, signal }),
  saveVersion: (id: string, label: string) => request<CoverLetter>("POST", E.coverLetterVersions(id), { body: { label } }),
  restoreVersion: (id: string, vid: string) => request<CoverLetter>("POST", E.coverLetterRestore(id, vid)),
  exportFile: (id: string, format: "pdf" | "docx") => request<{ url: string }>("POST", E.coverLetterExport(id), { body: { format } }),
};
export type { LetterSnapshot };
