import { beforeEach, describe, expect, it, vi } from "vitest";
import { handle } from "../api/mock";
import { resetDb } from "../api/mock/account";
import { readiness } from "../utils/truthguard";
import type { Application, AuthSession, CoverLetter, InterviewPrep } from "../types";

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
  clear() { this.values.clear(); }
}

beforeEach(() => { vi.stubGlobal("localStorage", new MemoryStorage()); resetDb(); });

describe("Application Twin workspace contract", () => {
  it("links the job, cover letter and interview preparation to one application", async () => {
    const session = await handle<AuthSession>("POST", "/auth/signup", { name: "Taylor", email: "taylor@example.com", password: "securepass1" }, null);
    const app = await handle<Application>("POST", "/applications", { title: "Frontend Engineer", company: "Northstar" }, session.token);
    const letter = await handle<CoverLetter>("POST", "/cover-letters", { title: "Northstar application", content: "Dear Hiring Manager", applicationId: app.id }, session.token);
    const prep = await handle<InterviewPrep>("POST", "/interview/preps/generate", { applicationId: app.id }, session.token);
    const stored = await handle<Application>("GET", `/applications/${app.id}`, {}, session.token);
    expect(letter.applicationId).toBe(app.id);
    expect(prep.applicationId).toBe(app.id);
    expect(stored.coverLetterId).toBe(letter.id);
    expect(stored.interviewPrepId).toBe(prep.id);
    expect(prep.questions.length).toBeGreaterThan(0);
  });

  it("reports readiness from saved job, match, resume and application status", () => {
    const steps = readiness({ description: "Job details", match: { score: 80 }, resumeId: "resume-1", status: "interview" });
    expect(steps).toHaveLength(4);
    expect(steps.every((step) => step.done)).toBe(true);
    expect(readiness({ status: "saved" }).every((step) => !step.done)).toBe(true);
  });
});
