
import { useAsync } from "../../hooks/useAsync";
import { portfolioApi } from "../../api/portfolio";
import { Spinner, ErrorState } from "../../components/kit";
import { useParams } from "react-router-dom";
import { safePortfolioHref } from "../../utils/portfolioExport";

type PortfolioItem = {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  evidence?: string;
};

type PortfolioLink = {
  url: string;
  label: string;
};

export default function PublicPortfolioPage() {
  const { slug = "" } = useParams();
  const q = useAsync(s => portfolioApi.getPublic(slug, s), [slug]);

  if (q.loading)
    return <div className="grid min-h-screen place-items-center"><Spinner label="Loading portfolio" /></div>;

  if (q.error || !q.data)
    return <div className="mx-auto max-w-xl px-5 py-20"><ErrorState title="Portfolio unavailable">{q.error || "This portfolio is not published."}</ErrorState></div>;

  const raw = q.data as any;
  const p = raw?.portfolio ?? {};

  const projects: PortfolioItem[] = Array.isArray(raw?.projects) ? raw.projects : [];
  const skills: string[] = Array.isArray(raw?.skills) ? raw.skills : [];
  const experience: PortfolioItem[] = Array.isArray(raw?.experience) ? raw.experience : [];
  const education: PortfolioItem[] = Array.isArray(raw?.education) ? raw.education : [];
  const links: PortfolioLink[] = Array.isArray(p.links) ? p.links : [];

  const ownerName = raw?.ownerName ?? "";
  const dark = (p.theme ?? "paper") === "ink";
  const forest = p.theme === "forest";
  const theme = dark
    ? "bg-[#101827] text-white"
    : forest
      ? "bg-[#102b24] text-[#f1f6f2]"
      : "bg-[#f6f2ea] text-[#201d19]";

  const section = (title: string, items: PortfolioItem[]) =>
    items.length ? (
      <section className="mt-12">
        <h2 className="font-display text-3xl">{title}</h2>
        <div className="mt-4 divide-y divide-current/20">
          {items.map(i => (
            <article key={i.id} className="py-5">
              <h3 className="text-lg font-semibold">{i.title}</h3>
              {i.subtitle && <p className="mt-1 text-sm opacity-70">{i.subtitle}</p>}
              {i.description && <p className="mt-3 whitespace-pre-wrap text-sm opacity-85">{i.description}</p>}
              {i.evidence && /^https?:\/\//i.test(i.evidence) && (
                <a className="mt-2 inline-block text-sm underline" href={i.evidence} target="_blank" rel="noopener noreferrer">
                  Project / evidence link
                </a>
              )}
            </article>
          ))}
        </div>
      </section>
    ) : null;

  return (
    <main className={`min-h-screen ${theme}`}>
      <div className="mx-auto max-w-4xl px-6 py-14 sm:px-10 sm:py-20">
        <header className="border-b border-current/20 pb-10">
          <p className="text-xs font-semibold tracking-[.2em] opacity-60">{ownerName}</p>
          <h1 className="mt-4 font-display text-5xl leading-tight sm:text-7xl">{p.title}</h1>
          {p.tagline && <p className="mt-4 max-w-2xl text-xl opacity-75">{p.tagline}</p>}
        </header>

        {p.about && (
          <section className="mt-10">
            <h2 className="font-display text-3xl">About</h2>
            <p className="mt-4 max-w-3xl whitespace-pre-wrap leading-8 opacity-85">{p.about}</p>
          </section>
        )}

        {p.showSkills !== false && skills.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-3xl">Skills</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.map(s => (
                <span key={s} className="rounded-lg border border-current/30 px-4 py-2 text-sm">{s}</span>
              ))}
            </div>
          </section>
        )}

        {section("Selected projects", projects)}
        {section("Experience", experience)}
        {section("Education", education)}

        {p.contactEmail && (
          <section className="mt-12">
            <h2 className="font-display text-3xl">Get in touch</h2>
            <a className="mt-3 inline-block underline" href={`mailto:${p.contactEmail}`}>{p.contactEmail}</a>
          </section>
        )}

        {links.some(l => safePortfolioHref(l.url)) && (
          <footer className="mt-12 flex flex-wrap gap-4 border-t border-current/20 pt-6 text-sm">
            {links.filter(l => safePortfolioHref(l.url)).map((l, i) => (
              <a key={`${l.url}-${i}`} className="underline" href={safePortfolioHref(l.url)!} target="_blank" rel="noopener noreferrer">
                {l.label}
              </a>
            ))}
          </footer>
        )}

        <p className="mt-16 text-xs opacity-40">Portfolio · {ownerName}</p>
      </div>
    </main>
  );
}
