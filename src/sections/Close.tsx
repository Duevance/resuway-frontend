import { useState } from "react";
import { Plus, Minus, ArrowRight } from "lucide-react";
import { trust, faqs, footer, site } from "../config/site";
import { Cta, Eyebrow, H2, Section } from "../components/ui";
import { Link } from "react-router-dom";
import { Brand } from "../components/Brand";

export function Trust() {
  return (
    <Section id="trust" className="bg-deepteal text-white">
      <div className="mb-3 flex items-center gap-3 text-xs font-semibold text-white/80"><span className="h-px w-8 bg-paper/60" />Responsible AI</div>
      <h2 className="font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">Your career, your facts.</h2>
      <ul className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-2">
        {trust.map(([t, d]) => <li key={t} className="border-t border-white/30 pt-4"><h3 className="font-display text-2xl">{t}</h3><p className="mt-2 text-white/80">{d}</p></li>)}
      </ul>
    </Section>
  );
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div><Eyebrow>FAQ</Eyebrow><H2>Questions, answered.</H2></div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map(([q, a], k) => (
            <div key={q}>
              <h3><button type="button" id={`q-${k}`} aria-expanded={open === k} aria-controls={`a-${k}`} onClick={() => setOpen(open === k ? null : k)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-xl">{q}{open === k ? <Minus aria-hidden className="h-5 w-5 shrink-0 text-violet" /> : <Plus aria-hidden className="h-5 w-5 shrink-0" />}</button></h3>
              <div id={`a-${k}`} role="region" aria-labelledby={`q-${k}`} hidden={open !== k}><p className="pb-5 text-mute">{a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function FinalCta() {
  return (
    <Section className="bg-aurora text-center text-white">
      <h2 className="mx-auto max-w-3xl font-display text-5xl leading-[1.03] sm:text-6xl lg:text-7xl">Your next opportunity starts with better preparation.</h2>
      <p className="mx-auto mt-6 max-w-xl text-white/85">Start with a profile that is entirely yours. Everything else builds from there.</p>
      <div className="mt-9"><Cta intent={site.intents.start} variant="accent">Build Your Career Profile <ArrowRight aria-hidden className="h-4 w-4" /></Cta></div>
    </Section>
  );
}

export function Footer() {
  return (
    <footer id="resources" className="border-t border-line px-5 py-14 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div><Brand className="h-9" /><p className="mt-3 max-w-xs text-sm text-mute">Build your career profile once. Prepare intelligently for every opportunity.</p></div>
        {Object.entries(footer.columns).map(([h, links]) => (
          <div key={h}><h3 className="text-xs font-semibold">{h}</h3>
            <ul>{links.map(([l, href]) => <li key={l}><Link className="mt-2 block text-sm text-mute hover:text-violet" to={href}>{l}</Link></li>)}</ul></div>
        ))}
      </div>
      <div className="mx-auto mt-12 flex max-w-6xl flex-col justify-between gap-4 border-t border-line pt-6 text-sm text-mute sm:flex-row">
        <p>© {new Date().getFullYear()} {site.brand.name}. Pricing shown is proposed and subject to change.</p>
        <ul className="flex gap-5"><li><Link className="hover:text-violet" to="/privacy">Privacy</Link></li><li><Link className="hover:text-violet" to="/terms">Terms</Link></li><li><Link className="hover:text-violet" to="/contact">Contact</Link></li></ul>
      </div>
    </footer>
  );
}
