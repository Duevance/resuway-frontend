import type { Portfolio, ProfileData, ProfileItem } from "../types";

const HTML_ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };
const esc = (s: string) => s.replace(/[&<>"\']/g, (c) => HTML_ENTITIES[c] ?? c);
export function safePortfolioHref(s: string): string {
  const value = s.trim();
  try {
    const parsed = new URL(value);
    return ["http:", "https:", "mailto:"].includes(parsed.protocol) ? value : "";
  } catch { return ""; }
}
export function buildPortfolioHtml(p: Portfolio, profile: ProfileData, owner: string) {
  const projects = profile.items.filter((x) => x.section === "projects" && p.projectIds.includes(x.id));
  const skills = profile.items.filter((x) => x.section === "skills");
  const experience = p.showExperience ? profile.items.filter((x) => x.section === "experience") : [];
  const education = p.showEducation ? profile.items.filter((x) => x.section === "education") : [];
  const certifications = profile.items.filter((x) => x.section === "certifications");
  const achievements = profile.items.filter((x) => x.section === "achievements");
  const cards = (items: ProfileItem[]) => items.map((i) => `<article><h3>${esc(i.title)}</h3>${i.subtitle ? `<p class="meta">${esc(i.subtitle)}</p>` : ""}${i.description ? `<p>${esc(i.description)}</p>` : ""}${safePortfolioHref(i.evidence ?? "") ? `<p><a href="${esc(safePortfolioHref(i.evidence ?? ""))}" rel="noopener noreferrer">Evidence / details</a></p>` : ""}</article>`).join("");
  const links = p.links.map((l) => { const href = safePortfolioHref(l.url); return href ? `<a href="${esc(href)}" rel="noopener noreferrer">${esc(l.label)}</a>` : ""; }).filter(Boolean).join(" · ");
  const palette = p.theme === "ink" ? ["#101827", "#f4f6fb", "#9db8ff"] : p.theme === "forest" ? ["#102b24", "#f1f6f2", "#a9d4bc"] : ["#f6f2ea", "#201d19", "#a53c22"];
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(p.tagline)}"><title>${esc(p.title)} · ${esc(owner)}</title><style>*{box-sizing:border-box}body{margin:0;background:${palette[0]};color:${palette[1]};font:16px/1.65 system-ui,sans-serif}main{max-width:900px;margin:auto;padding:clamp(24px,6vw,72px) 22px}header{padding:48px 0 36px;border-bottom:1px solid currentColor}h1{font-size:clamp(2.5rem,8vw,5rem);line-height:1.04;margin:8px 0}h2{font-size:1.7rem;margin:40px 0 14px}h3{margin:0;font-size:1.15rem}.eyebrow,.meta{opacity:.7}p{max-width:70ch}article{padding:18px 0;border-bottom:1px solid color-mix(in srgb,currentColor 20%,transparent)}a{color:${palette[2]};overflow-wrap:anywhere}.skills{display:flex;flex-wrap:wrap;gap:8px}.skills span{border:1px solid currentColor;border-radius:99px;padding:5px 12px;font-size:.9rem}footer{margin-top:48px;padding-top:18px;border-top:1px solid currentColor;opacity:.8}@media(max-width:560px){main{padding:24px 18px}h2{margin-top:30px}}</style></head><body><main><header><p class="eyebrow">${esc(owner)}</p><h1>${esc(p.title)}</h1><p>${esc(p.tagline)}</p></header><section><h2>About</h2><p>${esc(p.about).replace(/\n/g,"<br>")}</p></section>${skills.length?`<section><h2>Skills</h2><div class="skills">${skills.map(x=>`<span>${esc(x.title)}</span>`).join("")}</div></section>`:""}${projects.length?`<section><h2>Selected projects</h2>${cards(projects)}</section>`:""}${experience.length?`<section><h2>Experience</h2>${cards(experience)}</section>`:""}${education.length?`<section><h2>Education</h2>${cards(education)}</section>`:""}${certifications.length?`<section><h2>Certifications</h2>${cards(certifications)}</section>`:""}${achievements.length?`<section><h2>Achievements</h2>${cards(achievements)}</section>`:""}${p.contactEmail?`<section><h2>Contact</h2><a href="mailto:${esc(p.contactEmail)}">${esc(p.contactEmail)}</a></section>`:""}${links?`<footer>${links}</footer>`:""}</main></body></html>`;
  return html;
}
