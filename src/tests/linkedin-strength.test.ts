import { describe, expect, it } from "vitest";
import { auditLinkedIn, auditScore } from "../utils/linkedin";
import type { LinkedInDraft, ProfileData } from "../types";

const profile: ProfileData = {
  core: { fullName: "Alex", headline: "", email: "", phone: "", location: "", summary: "", targetRole: "Product Designer" },
  items: [],
};
const draft: LinkedInDraft = {
  headline: "Product Designer | Research-led digital experiences", about: "A product designer focused on clear, accessible experiences. ".repeat(6),
  experience: [{ title: "Designer", company: "Studio", bullets: ["Improved onboarding clarity"] }],
  skills: ["Research", "Figma", "Prototyping", "Accessibility", "Systems thinking"],
  currentHeadline: "", currentAbout: "", profileUrl: "https://www.linkedin.com/in/alex-design", updatedAt: "",
};

describe("LinkedIn profile strength", () => {
  it("scores a complete profile and explains each check", () => {
    const checks = auditLinkedIn(draft, profile);
    expect(checks).toHaveLength(7);
    expect(auditScore(checks)).toBe(100);
    expect(checks.every((x) => x.ok)).toBe(true);
  });
  it("flags a missing target-role keyword and incomplete profile", () => {
    const checks = auditLinkedIn({ ...draft, headline: "Designer", skills: [], profileUrl: "" }, profile);
    expect(checks.find((x) => x.id === "role")?.ok).toBe(false);
    expect(auditScore(checks)).toBeLessThan(100);
  });
});
