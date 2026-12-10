import { describe, expect, it } from "vitest";
import { buildPortfolioHtml, safePortfolioHref } from "../utils/portfolioExport";
import type { Portfolio, ProfileData } from "../types";

const portfolio: Portfolio = {
  slug: "sam-portfolio", title: "Sam <script>alert(1)</script>", tagline: "Builder & analyst",
  about: "I build useful products.\nWith care.", theme: "paper", showSkills: true,
  showExperience: true, showEducation: true, projectIds: ["project-1"], links: [
    { label: "Portfolio", url: "https://example.com" },
    { label: "Unsafe", url: "javascript:alert(1)" },
  ], contactEmail: "sam@example.com", published: false,
};
const profile: ProfileData = {
  core: { fullName: "Sam", headline: "Product engineer", email: "sam@example.com", phone: "", location: "", summary: "", targetRole: "" },
  items: [
    { id: "project-1", section: "projects", title: "Project <img src=x>", description: "Built a platform", createdAt: "", updatedAt: "" },
    { id: "skill-1", section: "skills", title: "TypeScript", createdAt: "", updatedAt: "" },
  ],
};

describe("standalone portfolio HTML", () => {
  it("exports a self-contained responsive HTML document and escapes user content", () => {
    const html = buildPortfolioHtml(portfolio, profile, "Sam & Co");
    expect(html).toContain("<!doctype html>");
    expect(html).toContain('name="viewport"');
    expect(html).toContain("@media(max-width:560px)");
    expect(html).toContain("Sam &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("Project &lt;img src=x&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("https://example.com");
  });
  it("allows only explicit http, https and mailto links", () => {
    expect(safePortfolioHref("https://example.com/path")).toBe("https://example.com/path");
    expect(safePortfolioHref("mailto:hello@example.com")).toBe("mailto:hello@example.com");
    expect(safePortfolioHref("javascript:alert(1)")).toBe("");
    expect(safePortfolioHref("//evil.example")).toBe("");
  });
});
