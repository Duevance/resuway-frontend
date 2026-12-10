import type { LinkedInDraft, ProfileData } from "../types";
export const LIMITS = { headline: 220, about: 2600 };
export interface AuditCheck { id: string; label: string; ok: boolean; tip: string }
/** Deterministic completeness checks for a LinkedIn draft. Real logic: no AI involved. */
export function auditLinkedIn(d: LinkedInDraft, p: ProfileData | null): AuditCheck[] {
  const role = p?.core.targetRole.trim().toLowerCase();
  return [
    { id: "headline", label: "Headline is set and within 220 characters", ok: d.headline.trim().length > 0 && d.headline.length <= LIMITS.headline, tip: "Write a headline of up to 220 characters." },
    { id: "role", label: "Headline mentions your target role", ok: !role || d.headline.toLowerCase().includes(role), tip: `Include “${p?.core.targetRole}” so recruiters searching for it find you.` },
    { id: "about", label: "About section has at least 300 characters", ok: d.about.trim().length >= 300, tip: "Aim for a few short paragraphs: who you are, what you have done, what you want next." },
    { id: "aboutmax", label: "About section is within 2,600 characters", ok: d.about.length <= LIMITS.about, tip: "Trim the About section to 2,600 characters." },
    { id: "skills", label: "At least 5 skills listed", ok: d.skills.length >= 5, tip: "Add skills you can back up with evidence." },
    { id: "exp", label: "Every role has at least one bullet", ok: d.experience.length > 0 && d.experience.every((e) => e.bullets.length > 0), tip: "Describe what you did in each role." },
    { id: "url", label: "Profile link saved", ok: /^https?:\/\/([a-z]+\.)?linkedin\.com\/in\/[^/\s]+/i.test(d.profileUrl.trim()), tip: "Paste your linkedin.com/in/… address." },
  ];
}
export const auditScore = (c: AuditCheck[]) => Math.round((c.filter((x) => x.ok).length / c.length) * 100);
