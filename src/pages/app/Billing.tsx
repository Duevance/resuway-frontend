import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { billingApi } from "../../api/billing";
import { useAsync } from "../../hooks/useAsync";
import { pricing } from "../../config/site";
import { Spinner, ErrorState, EmptyState, useToast, Modal } from "../../components/kit";
import { PageHeader, Badge, btn, useTitle } from "../../components/common";
import { Check, CreditCard, Receipt, Sparkles } from "lucide-react";
import type { Invoice, Subscription, PlanId, BillingInterval } from "../../types";

export default function Billing() {
 useTitle("Billing & plans");
 const subq=useAsync(s=>billingApi.subscription(s),[]), invq=useAsync(s=>billingApi.invoices(s),[]);
 const [sub,setSub]=useState<Subscription|null>(null),[invoices,setInvoices]=useState<Invoice[]>([]),[busy,setBusy]=useState(false),[cancel,setCancel]=useState(false);
 const toast=useToast(),loc=useLocation(),nav=useNavigate();
 useEffect(()=>{if(subq.data)setSub(subq.data)},[subq.data]);useEffect(()=>{if(invq.data)setInvoices(invq.data)},[invq.data]);
 useEffect(()=>{const q=new URLSearchParams(loc.search);if(q.has("checkout")){toast(q.get("checkout")==="success"?"Checkout returned successfully. Refreshing subscription status.":"Checkout was cancelled; no plan change was made.");void subq.reload();void invq.reload();nav(loc.pathname,{replace:true})}},[loc.search]);
 if(subq.loading||invq.loading)return <div className="grid min-h-[40vh] place-items-center"><Spinner label="Loading billing"/></div>;
 if(subq.error||invq.error||!sub)return <ErrorState title="Billing information unavailable">{subq.error||invq.error} <button type="button" className={btn.link} onClick={()=>{subq.reload();invq.reload()}}>Try again</button></ErrorState>;
 const act=async(label:string,fn:()=>Promise<unknown>)=>{setBusy(true);try{await fn();await subq.reload();await invq.reload();toast(label)}catch(e){toast(e instanceof Error?e.message:"Billing action failed")}finally{setBusy(false)}};
 const checkout=async(plan:Exclude<PlanId,"free">,interval?:BillingInterval)=>{await act("Checkout request submitted",async()=>{const r=await billingApi.checkout({plan,interval});if(!r.url)throw new Error("Checkout service did not return a redirect URL.");window.location.assign(r.url)})};
 const money=(n:number,c:string)=>new Intl.NumberFormat(undefined,{style:"currency",currency:c}).format(n);
 const plans=pricing.plans;

 const statusTone=(st:string):"ok"|"warn"|"bad"|"neutral"=>{const v=st.toLowerCase();return v==="paid"||v==="active"||v==="succeeded"?"ok":v==="open"||v==="pending"||v==="trialing"||v==="past_due"?"warn":v==="failed"||v==="void"||v==="canceled"||v==="cancelled"?"bad":"neutral"};
 const planName=sub.plan==="single"?"Single application":sub.plan==="plus"?"Plus":"Free";
 return <div className="space-y-10">
 <PageHeader eyebrow="Account" title="Billing & plans">Manage your plan, see what you have used and review your payment history.</PageHeader>

 <section aria-labelledby="current-plan" className="relative overflow-hidden rounded-2xl bg-night p-6 text-white shadow-lift sm:p-8">
  <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-coral/30 blur-3xl"/><span aria-hidden className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-teal/25 blur-3xl"/>
  <div className="relative flex flex-wrap items-start justify-between gap-5">
   <div className="min-w-0">
    <p className="flex items-center gap-2 text-sm font-medium text-white/70"><CreditCard aria-hidden className="h-4 w-4"/>Current plan</p>
    <h2 id="current-plan" className="mt-2 font-display text-4xl capitalize sm:text-5xl">{planName}</h2>
    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80"><span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold capitalize"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-teal"/>{sub.status}</span>{sub.interval&&<span className="capitalize">{sub.interval}</span>}{sub.renewsAt&&<span>Renews {new Date(sub.renewsAt).toLocaleDateString()}</span>}</p>
    {sub.paymentMethodLabel&&<p className="mt-2 text-sm text-white/70">{sub.paymentMethodLabel}</p>}
    {sub.cancelAtPeriodEnd&&<p className="mt-3 inline-flex rounded-lg bg-amber/20 px-3 py-1.5 text-sm font-medium text-amber">Cancels at the end of this billing period.</p>}
   </div>
   <div className="flex flex-wrap gap-2">
    {sub.plan==="plus"&&(sub.cancelAtPeriodEnd
      ?<button type="button" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-warm px-4 py-2.5 text-sm font-semibold text-ink shadow-btn transition hover:brightness-105 disabled:opacity-50" onClick={()=>act("Subscription resumed",()=>billingApi.resume())}>Resume subscription</button>
      :<button type="button" disabled={busy} className="inline-flex items-center gap-2 rounded-xl border border-coral/60 px-4 py-2.5 text-sm font-semibold text-coral transition-colors hover:bg-coral/15 disabled:opacity-50" onClick={()=>setCancel(true)}>Cancel subscription</button>)}
   </div>
  </div>
  <div className="relative mt-8 grid gap-x-8 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-2">
   {sub.usage.map(u=>{const pct=u.limit===null?Math.min(100,u.used*5):Math.min(100,u.limit?u.used/u.limit*100:0);const high=u.limit!==null&&u.limit>0&&pct>=90;return <div key={u.key}>
    <div className="flex justify-between gap-3 text-sm"><span className="text-white/80">{u.label}</span><b className="num">{u.used} / {u.limit===null?"Unlimited":u.limit}</b></div>
    <div role="progressbar" aria-label={u.label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className={`h-full rounded-full transition-all duration-500 ${high?"bg-warm":"bg-fresh"}`} style={{width:`${pct}%`}}/></div>
    {high&&<p className="mt-1.5 text-xs font-medium text-amber">Almost at your limit.</p>}
   </div>})}
  </div>
  {sub.singleCredits>0&&<p className="relative mt-5 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm"><Sparkles aria-hidden className="h-4 w-4 text-amber"/>{sub.singleCredits} single-application credit(s) available.</p>}
 </section>

 <section aria-labelledby="plans-h">
  <h2 id="plans-h" className="font-display text-2xl">Available plans</h2>
  <p className="mt-1 text-sm text-mute">Pick the plan that fits your search. Payment is handled securely by the billing provider.</p>
  <div className="mt-5 grid gap-5 lg:grid-cols-3">{plans.map(plan=>{const current=sub.plan===plan.id;const dark=!!plan.featured;return <article key={plan.id} className={`relative flex flex-col rounded-2xl border p-6 transition-shadow ${dark?"border-transparent bg-night text-white shadow-lift":"border-line bg-surface shadow-card hover:shadow-lift"} ${current?"ring-2 ring-teal":""}`}>
   <div className="flex items-center justify-between gap-2"><p className="font-display text-xl">{plan.name}</p>{current?<span className="rounded-full bg-teal px-2.5 py-1 text-xs font-bold text-ink">Current plan</span>:dark?<span className="rounded-full bg-warm px-2.5 py-1 text-xs font-bold text-ink">Most popular</span>:null}</div>
   <p className="mt-4 font-display text-5xl">{plan.price===0?"Free":money(plan.price,"USD")}<span className={`ml-1.5 font-sans text-sm ${dark?"text-white/70":"text-mute"}`}>{plan.id==="single"?"one-time":plan.id==="plus"?"/ month":""}</span></p>
   {plan.id==="plus"&&pricing.annualEnabled&&<p className={`mt-1 text-sm ${dark?"text-white/70":"text-mute"}`}>or {money(plan.annual,"USD")} / year</p>}
   <p className={`mt-3 min-h-12 text-sm ${dark?"text-white/80":"text-mute"}`}>{plan.blurb}</p>
   <ul className="mt-5 flex-1 space-y-2.5 text-sm">{plan.items.map(x=><li key={x} className="flex gap-2.5"><Check aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${dark?"text-teal":"text-moss"}`}/>{x}</li>)}</ul>
   {plan.id==="free"?<p className={`mt-6 text-sm ${dark?"text-white/70":"text-mute"}`}>{current?"You are on this plan.":"Available any time by contacting support."}</p>
   :<div className="mt-6 flex flex-wrap gap-2"><button type="button" disabled={busy||current} onClick={()=>checkout(plan.id as "single"|"plus")} className={`inline-flex flex-1 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${dark?"bg-warm text-ink shadow-btn hover:brightness-105":"bg-brand text-white shadow-btn hover:brightness-110"}`}>{current?"Current plan":plan.cta}</button>{plan.id==="plus"&&pricing.annualEnabled&&<button type="button" disabled={busy} onClick={()=>checkout("plus","annual")} className={`inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${dark?"border-white/30 text-white hover:bg-white/10":"border-edge text-ink hover:border-violet/50 hover:bg-violetbg/60"}`}>Annual</button>}</div>}
  </article>})}</div>
 </section>

 <section aria-labelledby="inv-h">
  <h2 id="inv-h" className="font-display text-2xl">Invoice history</h2>
  {invoices.length?<div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface shadow-card"><table className="w-full min-w-[35rem] text-left text-sm"><caption className="sr-only">Invoice history</caption><thead className="bg-wash text-xs font-semibold text-mute"><tr>{["Date","Description","Amount","Status","Receipt"].map(x=><th key={x} scope="col" className="px-4 py-3 font-semibold">{x}</th>)}</tr></thead><tbody className="divide-y divide-line">{invoices.map(i=><tr key={i.id} className="transition-colors hover:bg-violetbg/40"><td className="px-4 py-3.5">{new Date(i.date).toLocaleDateString()}</td><td className="px-4 py-3.5">{i.description}</td><td className="num px-4 py-3.5 font-semibold">{money(i.amount,i.currency)}</td><td className="px-4 py-3.5"><Badge tone={statusTone(i.status)}><span className="capitalize">{i.status}</span></Badge></td><td className="px-4 py-3.5">{i.url?<a className={btn.link} href={i.url} target="_blank" rel="noreferrer">View<span className="sr-only"> invoice</span></a>:<span className="text-mute">Not available</span>}</td></tr>)}</tbody></table></div>
  :<div className="mt-4"><EmptyState title="No invoices yet" action={<span className="inline-flex items-center gap-1.5 text-sm text-mute"><Receipt aria-hidden className="h-4 w-4"/>Receipts appear after your first payment</span>}>Completed payments will show up here with a link to each receipt.</EmptyState></div>}
 </section>

 <Modal open={cancel} title="Cancel Plus subscription?" onClose={()=>setCancel(false)}><p className="text-sm text-mute">Your Plus access remains until the end of the current billing period. You can resume before then.</p><div className="mt-6 flex flex-wrap justify-end gap-2"><button type="button" className={btn.ghost} onClick={()=>setCancel(false)}>Keep Plus</button><button type="button" className={btn.danger} onClick={()=>{setCancel(false);void act("Cancellation scheduled",()=>billingApi.cancel())}}>Confirm cancellation</button></div></Modal>
 </div>;
}
