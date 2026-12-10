import { useState } from "react";
import { Menu, X, ArrowRight, ShieldCheck } from "lucide-react";
import { site } from "../config/site";
import { Link } from "react-router-dom";
import { Cta, LinkBtn } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { Brand } from "../components/Brand";
import { ThemeSelector } from "../theme";

export function Nav() {
  const [open, setOpen] = useState(false); const { user } = useAuth();
  const close = () => setOpen(false);
  return (
    <header className="glass sticky top-0 z-40 border-b border-line px-5 sm:px-8">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:bg-night focus:px-3 focus:py-2 focus:text-white">Skip to content</a>
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between">
        <Link to="/" aria-label={`${site.brand.name} home`} className="flex items-center"><Brand className="h-8" /></Link>
        <ul className="hidden items-center gap-8 text-sm font-medium lg:flex">
          {site.nav.map((l) => <li key={l.href}><Link className="rounded text-mute transition-colors hover:text-ink" to={l.href}>{l.label}</Link></li>)}
        </ul>
        <div className="hidden items-center gap-3 lg:flex"><ThemeSelector compact />
          {user ? <Link to="/app" className="inline-flex items-center rounded-xl bg-brand px-6 py-2 text-sm font-semibold text-white shadow-btn hover:brightness-110">Open workspace</Link> : <>
            <Cta intent={site.intents.signIn} variant="ghost" className="!py-2">Sign in</Cta>
            <Cta intent={site.intents.start} className="!py-2">Get Started</Cta></>}
        </div>
        <button type="button" className="p-2 lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <div id="mobile-menu" className="border-t border-line bg-paper pb-6 lg:hidden"><div className="flex items-center justify-between py-3 text-sm font-medium text-mute">Theme<ThemeSelector compact /></div>
          <ul className="divide-y divide-line">
            {site.nav.map((l) => <li key={l.href}><Link onClick={close} className="block py-3.5 font-display text-2xl" to={l.href}>{l.label}</Link></li>)}
          </ul>
          <div className="mt-4 grid gap-3">
            {user ? <Link to="/app" onClick={close} className="inline-flex justify-center rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-btn">Open workspace</Link> : <>
              <Cta intent={site.intents.start} className="w-full">Get Started</Cta>
              <Cta intent={site.intents.signIn} variant="ghost" className="w-full">Sign in</Cta></>}
          </div>
        </div>
      )}
    </header>
  );
}

const Hl = ({ children, d }: { children: string; d: number }) => <mark className="kw rounded-sm bg-transparent px-0.5 text-ink" style={{ animationDelay: `${d}s` }}>{children}</mark>;

function HeroDemo() {
  const node = "absolute -left-[calc(1.75rem+13.5px)] top-0 grid h-[26px] w-[26px] place-items-center rounded-full border border-violet/30 bg-surface text-xs font-semibold text-violet shadow-xs";
  return (
    <div className="relative rounded-2xl border border-line bg-surface p-5 shadow-lift sm:p-7" role="img" aria-label="Illustration: a job description is compared with a career profile, producing matched skills, one gap, and a flagged unsupported claim.">
      <ol className="relative space-y-7 border-l border-edge pl-7">
        <li className="relative"><span aria-hidden className={node}>1</span>
          <p className="text-[0.8rem] font-medium text-mute">Job description <span className="text-violet">(sample)</span></p>
          <p className="mt-2 text-sm leading-7">We need an analyst fluent in <Hl d={0}>SQL</Hl>, able to build <Hl d={0.6}>dashboards</Hl> and explain <Hl d={1.2}>statistics</Hl> to non-technical teams.</p>
        </li>
        <li className="relative"><span aria-hidden className={node}>2</span>
          <p className="text-[0.8rem] font-medium text-mute">Match against your profile</p>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line text-sm font-medium">
            <li className="flex justify-between px-3 py-2 text-moss"><span>SQL</span><span>Matched</span></li>
            <li className="flex justify-between px-3 py-2 text-moss"><span>Dashboards</span><span>Matched</span></li>
            <li className="flex justify-between px-3 py-2 text-ochre"><span>Statistics</span><span>Gap to close</span></li>
          </ul>
        </li>
        <li className="relative"><span aria-hidden className={`${node} !border-transparent !bg-fresh !text-white`}>3</span>
          <div className="flex items-start gap-3 rounded-xl border border-moss/25 bg-mossbg p-4 text-sm">
            <ShieldCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-moss" />
            <p><b>TruthGuard check.</b> Your tailored resume uses only facts from your profile. One line, “Led a team of 10”, has no source and is flagged for you to confirm or remove.</p>
          </div>
        </li>
      </ol>
      <p className="mt-6 border-t border-line pt-3 text-xs text-mute">Illustrative sample data, not real results.</p>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden px-5 pb-16 pt-12 sm:px-8 lg:pb-24 lg:pt-20"><span aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-violet/20 blur-3xl" /><span aria-hidden className="pointer-events-none absolute -left-24 top-48 h-80 w-80 rounded-full bg-teal/20 blur-3xl" /><span aria-hidden className="pointer-events-none absolute bottom-0 right-1/3 h-64 w-64 rounded-full bg-amber/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="rise">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/20 bg-surface px-3 py-1 text-xs font-semibold text-violet shadow-xs"><span aria-hidden className="h-2 w-2 rounded-full bg-brand" />Career preparation, not just a resume</p>
          <h1 className="font-display text-4xl leading-[1.06] sm:text-5xl xl:text-[3.6rem]"><span className="text-gradient">Your next opportunity deserves more than another resume.</span></h1>
          <p className="mt-6 max-w-xl text-[1.05rem] leading-8 text-mute">Build your career profile once. Match your strengths to real opportunities, prepare stronger applications, and manage every step of your job search in one intelligent workspace.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Cta intent={site.intents.start} variant="accent">Start Building for Free <ArrowRight aria-hidden className="h-4 w-4" /></Cta>
            <LinkBtn href="#how">Explore How It Works</LinkBtn>
          </div>
          <p className="mt-5 text-sm text-mute">Free plan available. Everything AI writes stays editable and is based only on what you tell us.</p>
        </div>
        <HeroDemo />
      </div>
    </section>
  );
}
