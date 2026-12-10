import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pricing } from "../config/site";

describe("production and billing guardrails", () => {
  it("keeps plan prices and entitlements centralized", () => {
    expect(pricing.plans.map((p) => p.id)).toEqual(["free", "single", "plus"]);
    expect(pricing.plans.find((p) => p.id === "free")?.price).toBe(0);
    expect(pricing.limits.free).toBeDefined();
    expect(pricing.limits.plus).toBeDefined();
  });
  it("guards sample-data actions behind the development mock flag", () => {
    const dashboard = readFileSync(new URL("../pages/app/Dashboard.tsx", import.meta.url), "utf8");
    expect(dashboard).toMatch(/env\.useMock[\s\S]*seed|seed[\s\S]*env\.useMock/);
  });
  it("provides a dedicated resume print action and A4 print rules", () => {
    const resume = readFileSync(new URL("../pages/app/Resumes.tsx", import.meta.url), "utf8");
    const styles = readFileSync(new URL("../index.css", import.meta.url), "utf8");
    expect(resume).toContain("window.print()");
    expect(resume).toContain("print-area");
    expect(styles).toContain("@page { size: A4");
    expect(styles).toContain("break-inside: avoid");
  });
  it("keeps mock backend imports dynamic behind the environment guard", () => {
    const client = readFileSync(new URL("../api/client.ts", import.meta.url), "utf8");
    expect(client).toContain("if (env.useMock)");
    expect(client).toContain('await import("./mock")');
    expect(client).toContain("dead-code-eliminated from production builds");
  });
});
