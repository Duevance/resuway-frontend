import { describe, expect, it } from "vitest";
import { entriesWithoutEvidence, findUnsupported, profileCompletion, readiness } from "../utils/truthguard";
import type { ProfileData } from "../types";
const core = { fullName: "A", headline: "", email: "", phone: "", location: "", summary: "", targetRole: "" };
const p: ProfileData = { core, items: [
  { id: "1", section: "experience", title: "Data intern", description: "Built weekly reports. Cut manual work by 30%.", evidence: "Reference letter", createdAt: "", updatedAt: "" },
  { id: "2", section: "skills", title: "SQL", createdAt: "", updatedAt: "" }] };
describe("TruthGuard", () => {
  it("accepts figures that appear in the profile", () => expect(findUnsupported("I cut manual work by 30%.", p)).toHaveLength(0));
  it("flags figures that do not appear in the profile", () => { const f = findUnsupported("Increased sales by 45%.", p); expect(f).toHaveLength(1); expect(f[0].reason).toContain("45%"); });
  it("flags leadership claims with no support", () => expect(findUnsupported("I led a team to deliver the project.", p)[0].reason).toContain("Leadership"));
  it("allows leadership claims the profile supports", () => expect(findUnsupported("I led a team.", { ...p, items: [{ ...p.items[0], description: "Led a small team" }] })).toHaveLength(0));
  it("reports entries without evidence", () => expect(entriesWithoutEvidence(p).map((i) => i.id)).toEqual(["2"]));
  it("computes completion and readiness", () => { expect(profileCompletion(p)).toBe(25); expect(readiness({ status: "saved" }).every((s) => !s.done)).toBe(true); expect(readiness({ status: "applied", description: "x", match: {}, resumeId: "r" }).every((s) => s.done)).toBe(true); });
});
