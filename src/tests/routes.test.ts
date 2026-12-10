import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");

describe("route registration smoke checks", () => {
  it("registers auth, verification, reset, onboarding and public portfolio routes", () => {
    for (const route of ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email", "/onboarding", "/p/:slug"]) {
      expect(appSource).toContain(`path="${route}"`);
    }
  });
  it("registers all authenticated feature routes and nested 404", () => {
    for (const route of ["profile", "resumes", "resumes/:id", "applications", "applications/:id", "job-match", "tracker", "cover-letters", "cover-letters/:id", "interview", "interview/prep/:id", "interview/mock/:id", "career", "linkedin", "portfolio", "settings", "settings/billing", "*"]) {
      expect(appSource).toContain(`path="${route}"`);
    }
  });
  it("keeps public marketing and legal routes registered", () => {
    for (const route of ["/", "/pricing", "/about", "/contact", "/resources", "/resources/:slug", "/terms", "/privacy", "/responsible-ai"]) {
      expect(appSource).toContain(`path="${route}"`);
    }
  });
});
