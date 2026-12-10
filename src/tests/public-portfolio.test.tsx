import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { PublicPortfolio } from "../types";

const { publicData } = vi.hoisted(() => ({ publicData: {
  ownerName: "Jordan",
  portfolio: {
    slug: "jordan", title: "Jordan's portfolio", tagline: "Product engineer", about: "A short professional introduction.",
    theme: "paper", showSkills: true, showExperience: true, showEducation: true, projectIds: [],
    links: [{ label: "Safe", url: "https://example.com" }, { label: "Unsafe", url: "javascript:alert(1)" }],
    contactEmail: "jordan@example.com", published: true,
  },
  projects: [], skills: ["TypeScript"],
  experience: [{ id: "exp-1", section: "experience", title: "Engineer", subtitle: "Studio", description: "Built product features", createdAt: "", updatedAt: "" }],
  education: [],
} as PublicPortfolio }));
vi.mock("../hooks/useAsync", () => ({ useAsync: () => ({ data: publicData, loading: false, error: undefined, reload: vi.fn() }) }));
import PublicPortfolioPage from "../pages/public/PublicPortfolio";

describe("public portfolio route", () => {
  it("renders the published profile and excludes unsafe social URLs", () => {
    const html = renderToStaticMarkup(<MemoryRouter initialEntries={["/p/jordan"]}><Routes><Route path="/p/:slug" element={<PublicPortfolioPage />} /></Routes></MemoryRouter>);
    expect(html).toContain("Jordan&#x27;s portfolio");
    expect(html).toContain("TypeScript");
    expect(html).toContain("Built product features");
    expect(html).toContain('href="https://example.com"');
    expect(html).not.toContain("javascript:");
  });
});
