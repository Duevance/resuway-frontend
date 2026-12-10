import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Minus, Plus } from "lucide-react";
import PublicLayout from "../../layouts/PublicLayout";
import { Eyebrow, H2, Section } from "../../components/ui";
import { useCta } from "../../components/ui";
import { BillingToggle, PlanCards } from "../../components/PlanCards";
import { Field, Input, Select, Textarea } from "../../components/kit";
import { ErrorBanner, btn, useTitle } from "../../components/common";
import { about, comparison, guides, legalDocs, pricingFaqs } from "../../config/content";
import { legal, pricing, site } from "../../config/site";
import { publicApi } from "../../api/public";
import { ApiError } from "../../api/errors";
import { compact, validateEmail, validateRequired } from "../../schemas/validation";
import NotFound from "../NotFound";

const Hero = ({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) =>
  <Section className="relative !pb-10"><span aria-hidden className="pointer-events-none absolute -top-10 right-0 h-64 w-64 rounded-full bg-violet/15 blur-3xl" /><Eyebrow>{eyebrow}</Eyebrow><h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">{title}</h1>{children && <p className="mt-5 max-w-2xl text-lg text-mute">{children}</p>}</Section>;

function PlanCtas() {
  const cta = useCta(); const [annual, setAnnual] = useState(false);
  const map: Record<string, string> = { free: site.intents.start, single: site.intents.single, plus: site.intents.plus };
  return (<><div className="mb-8"><BillingToggle annual={annual} onChange={setAnnual} /></div><PlanCards annual={annual} onChoose={(id) => cta(map[id])} /></>);
}

export function PricingPage() {
  useTitle("Pricing"); const [open, setOpen] = useState<number | null>(0);
  return (
    <PublicLayout>
      <Hero eyebrow="Pricing" title="Clear prices. Clear inclusions.">{pricing.note}</Hero>
      <Section className="!pt-0"><PlanCtas /></Section>
      <Section className="bg-wash">
        <H2>Compare plans</H2>
        <div className="mt-8 overflow-x-auto rounded-2xl shadow-card border border-line bg-surface">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Plan comparison</caption>
            <thead className="border-b border-line bg-wash"><tr><th scope="col" className="p-3">Feature</th>{["Free", "Single Application", "Plus"].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">{comparison.map((r) => <tr key={r.feature}><th scope="row" className="p-3 font-semibold">{r.feature}</th>{[r.free, r.single, r.plus].map((v, i) => <td key={i} className="p-3">{v === "Included" ? <span className="inline-flex items-center gap-1 text-moss"><Check aria-hidden className="h-4 w-4" />Included</span> : v}</td>)}</tr>)}</tbody>
          </table>
        </div>
   
      </Section>
      <Section>
        <H2>Billing questions</H2>
        <div className="mt-8 divide-y divide-line border-y border-line">{pricingFaqs.map(([q, a], k) => (
          <div key={q}><h3><button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-xl">{q}{open === k ? <Minus aria-hidden className="h-5 w-5 text-violet" /> : <Plus aria-hidden className="h-5 w-5" />}</button></h3>{open === k && <p className="pb-5 text-mute">{a}</p>}</div>))}</div>
      </Section>
    </PublicLayout>
  );
}

export function AboutPage() {
  useTitle("About");
  return (
    <PublicLayout>
      <Hero eyebrow="About" title="Preparation you can stand behind.">{about.intro}</Hero>
      <Section className="!pt-0"><ul className="grid gap-8 md:grid-cols-2">{about.principles.map(([t, d]) => <li key={t} className="border-t border-line pt-4"><h2 className="font-display text-2xl">{t}</h2><p className="mt-2 text-mute">{d}</p></li>)}</ul>
        <div className="mt-12 flex flex-wrap gap-3"><Link to="/signup" className={btn.accent}>Create your profile</Link><Link to="/responsible-ai" className={btn.ghost}>Read our approach to AI</Link></div></Section>
    </PublicLayout>
  );
}

export function ContactPage() {
  useTitle("Contact");
  const [f, setF] = useState({ name: "", email: "", topic: "General question", message: "" }); const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const [err, setErr] = useState<unknown>(null); const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); const v = compact({ name: validateRequired(f.name, "your name"), email: validateEmail(f.email), message: f.message.trim().length < 10 ? "Write at least a sentence so we can help." : "" }); setErrs(v); if (Object.keys(v).length) return;
    setBusy(true); setErr(null); try { await publicApi.contact({ ...f, name: f.name.trim(), email: f.email.trim(), message: f.message.trim() }); setSent(true); } catch (x) { if (x instanceof ApiError && x.fieldErrors) setErrs(x.fieldErrors); setErr(x); } finally { setBusy(false); }
  };
  return (
    <PublicLayout>
      <Hero eyebrow="Contact" title="Talk to us.">Questions, feedback or a privacy request? Send a message.</Hero>
      <Section className="!pt-0"><div className="max-w-xl">
        {sent ? <div role="status" className="rounded-xl border border-moss/25 bg-mossbg p-5"><p className="font-semibold text-moss">Message sent</p><p className="mt-1 text-sm">Thank you. We will reply to {f.email.trim()}.</p></div> : (
          <form onSubmit={submit} noValidate className="space-y-4">
            {err != null && <ErrorBanner error={err} title="Could not send your message" />}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errs.name}>{(p) => <Input {...p} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}</Field>
              <Field label="Email" error={errs.email}>{(p) => <Input {...p} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />}</Field></div>
            <Field label="Topic">{(p) => <Select {...p} value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{["General question", "Billing", "Privacy request", "Report a problem", "Feedback"].map((t) => <option key={t}>{t}</option>)}</Select>}</Field>
            <Field label="Message" error={errs.message}>{(p) => <Textarea {...p} rows={6} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />}</Field>
            <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Sending…" : "Send message"}</button>
          </form>)}
      </div></Section>
    </PublicLayout>
  );
}

export function LegalPage({ doc }: { doc: keyof typeof legalDocs }) {
  const d = legalDocs[doc]; useTitle(d.title);
  return (
    <PublicLayout>
      <Hero eyebrow="Legal" title={d.title} />
      <Section className="!pt-0"><div className="max-w-3xl space-y-6">
        
        {d.sections.map(([h, p]) => <section key={h}><h2 className="font-display text-2xl">{h}</h2><p className="mt-2 text-mute">{p}</p></section>)}
        
      </div></Section>
    </PublicLayout>
  );
}

export function ResourcesPage() {
  useTitle("Guides");
  return (
    <PublicLayout>
      <Hero eyebrow="Resources" title="Practical guides.">Short, plain-language advice for the parts of a job search that trip people up.</Hero>
      <Section className="!pt-0"><ul className="grid gap-6 md:grid-cols-2">{guides.map((g) => <li key={g.slug} className="rounded-2xl shadow-card border border-line bg-surface p-6"><p className="text-[0.8rem] font-medium text-mute">{g.minutes} min read</p><h2 className="mt-1 font-display text-2xl"><Link className="hover:underline" to={`/resources/${g.slug}`}>{g.title}</Link></h2><p className="mt-2 text-mute">{g.summary}</p></li>)}</ul></Section>
    </PublicLayout>
  );
}
export function GuidePage() {
  const { slug } = useParams(); const g = guides.find((x) => x.slug === slug); useTitle(g?.title ?? "Guide");
  if (!g) return <NotFound />;
  return (
    <PublicLayout>
      <Section><article className="max-w-2xl"><Link to="/resources" className="text-sm font-semibold text-violet">← All guides</Link><h1 className="mt-3 font-display text-3xl leading-[1.1] sm:text-4xl">{g.title}</h1><p className="mt-3 text-lg text-mute">{g.summary}</p>
        {g.body.map((s) => <section key={s.h} className="mt-8"><h2 className="font-display text-2xl">{s.h}</h2>{s.p && <p className="mt-2">{s.p}</p>}{s.list && <ul className="mt-2 list-disc space-y-1 pl-5">{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}</section>)}
        <div className="mt-10 border-t border-line pt-6"><Link to="/signup" className={btn.accent}>Build your career profile</Link></div></article></Section>
    </PublicLayout>
  );
}
