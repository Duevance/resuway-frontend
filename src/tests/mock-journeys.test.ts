import { beforeEach, describe, expect, it, vi } from "vitest";
import { handle } from "../api/mock";
import { resetDb } from "../api/mock/account";
import type { AuthSession } from "../types";

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
  clear() { this.values.clear(); }
}
const signup = (name: string, email: string) => handle<AuthSession>("POST", "/auth/signup", { name, email, password: "securepass1" }, null);

beforeEach(() => {
  vi.stubGlobal("localStorage", new MemoryStorage());
  resetDb();
});

describe("development mock user journeys", () => {
  it("supports signup, onboarding and settings account retrieval", async () => {
    const session = await signup("Alex Example", "alex@example.com");
    const complete = await handle<{ onboardingComplete: boolean }>("POST", "/onboarding/complete", {
      answers: { goal: "Find a role", experienceLevel: "mid", targetRole: "Product Designer", industry: "Technology", location: "Remote", workMode: "remote", skills: ["Research"], seekingTimeline: "Soon" },
    }, session.token);
    expect(complete.onboardingComplete).toBe(true);
    const account = await handle<{ name: string; email: string }>("GET", "/account", {}, session.token);
    expect(account).toMatchObject({ name: "Alex Example", email: "alex@example.com" });
    const me = await handle<{ onboardingComplete: boolean }>("GET", "/auth/me", {}, session.token);
    expect(me.onboardingComplete).toBe(true);
  });

  it("keeps application and career records isolated between users", async () => {
    const first = await signup("First User", "first@example.com");
    const second = await signup("Second User", "second@example.com");
    await handle("POST", "/applications", { title: "Designer", company: "Northstar" }, first.token);
    const firstApps = await handle<Array<{ title: string }>>("GET", "/applications", {}, first.token);
    const secondApps = await handle<Array<{ title: string }>>("GET", "/applications", {}, second.token);
    expect(firstApps.map((x) => x.title)).toEqual(["Designer"]);
    expect(secondApps).toEqual([]);
  });

  it("does not grant paid entitlements when mock checkout is unavailable", async () => {
    const session = await signup("Billing User", "billing@example.com");
    const before = await handle<{ plan: string }>("GET", "/billing/subscription", {}, session.token);
    expect(before.plan).toBe("free");
    await expect(handle("POST", "/billing/checkout", { plan: "plus", interval: "monthly" }, session.token)).rejects.toMatchObject({ status: 501 });
    const after = await handle<{ plan: string }>("GET", "/billing/subscription", {}, session.token);
    expect(after.plan).toBe("free");
  });

  it("creates and retrieves an application workspace with its timeline", async () => {
    const session = await signup("Workspace User", "workspace@example.com");
    const created = await handle<{ id: string; history: Array<{ status: string }> }>("POST", "/applications", { title: "Engineer", company: "Orbit" }, session.token);
    const updated = await handle<{ id: string; status: string; history: Array<{ status: string }> }>("PATCH", `/applications/${created.id}`, { status: "interview", description: "A role description long enough to save and review." }, session.token);
    expect(updated.id).toBe(created.id);
    expect(updated.status).toBe("interview");
    expect(updated.history.some((x) => x.status === "interview")).toBe(true);
  });
});
