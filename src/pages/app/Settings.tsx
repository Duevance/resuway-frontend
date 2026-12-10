import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { accountApi } from "../../api/account";
import { authApi } from "../../api/auth";
import { useAuth } from "../../contexts/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import { env } from "../../config/env";
import { Field, Input, Spinner, ErrorState, useToast, Modal } from "../../components/kit";
import { PageHeader, Card, Badge, Toggle, btn, useTitle } from "../../components/common";
import { ThemeCards } from "../../theme";
import { Palette, UserRound, ShieldCheck, Bell, Lock, Smartphone, Download, Trash2, TriangleAlert } from "lucide-react";
import type { AccountSettings, NotificationPrefs, SessionInfo, TwoFactorSetup } from "../../types";

export default function Settings() {
 useTitle("Settings");
 const toast=useToast(); const {user,refresh,logout}=useAuth();
 const acct=useAsync(s=>accountApi.get(s),[]), notes=useAsync(s=>accountApi.notifications(s),[]), sess=useAsync(s=>accountApi.sessions(s),[]), privacy=useAsync(s=>accountApi.privacy(s),[]);
 const [a,setA]=useState<AccountSettings|null>(null),[n,setN]=useState<NotificationPrefs|null>(null),[sessions,setSessions]=useState<SessionInfo[]>([]),[privacyPrefs,setPrivacyPrefs]=useState<{analytics:boolean;improveModels:boolean;marketingEmails:boolean}|null>(null);
 const [pw,setPw]=useState({current:"",next:""}),[two,setTwo]=useState<TwoFactorSetup|null>(null),[qr,setQr]=useState(""),[code,setCode]=useState(""),[backup,setBackup]=useState<string[]>([]);
 const [dialog,setDialog]=useState<"career"|"account"|null>(null),[confirmPw,setConfirmPw]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{if(acct.data)setA(acct.data)},[acct.data]);useEffect(()=>{if(notes.data)setN(notes.data)},[notes.data]);useEffect(()=>{if(sess.data)setSessions(sess.data)},[sess.data]);useEffect(()=>{if(privacy.data)setPrivacyPrefs(privacy.data)},[privacy.data]);
 useEffect(()=>{if(two)QRCode.toDataURL(two.otpauthUrl,{width:220,margin:1}).then(setQr).catch(()=>setQr(""))},[two]);
 if(acct.loading||notes.loading||sess.loading||privacy.loading)return <div className="grid min-h-[40vh] place-items-center"><Spinner label="Loading settings"/></div>;
 if(acct.error||notes.error||sess.error||privacy.error||!a||!n||!privacyPrefs)return <ErrorState title="Settings unavailable">{acct.error||notes.error||sess.error||privacy.error}<button type="button" className={btn.link} onClick={()=>{acct.reload();notes.reload();sess.reload();privacy.reload()}}>Try again</button></ErrorState>;
 const run=async(label:string,fn:()=>Promise<unknown>)=>{setBusy(true);try{await fn();toast(label)}catch(e){toast(`${label} failed: ${e instanceof Error?e.message:"Unknown error"}`)}finally{setBusy(false)}};
 const exportData=async()=>{const job=await accountApi.requestExport();if(job.downloadUrl){const url=new URL(job.downloadUrl,window.location.origin);if(url.protocol!=="https:"&&url.origin!==window.location.origin)throw new Error("The export service returned an unsafe download URL.");window.location.assign(url.toString())}else if(job.inline!==undefined){const blob=new Blob([(JSON.stringify(job.inline,null,2) ?? "{}")],{type:"application/json"});const url=URL.createObjectURL(blob);const el=document.createElement("a");el.href=url;el.download="career-data-export.json";el.click();URL.revokeObjectURL(url)}else toast("Export requested. Check back when it is ready.")};
 const destroy=async()=>{if(dialog==="account"&&!confirmPw)return;setBusy(true);try{if(dialog==="career"){await accountApi.deleteCareerData();toast("Career data deleted")}else{await accountApi.deleteAccount(confirmPw);toast("Account deleted");logout()}setDialog(null);setConfirmPw("")}catch(e){toast(e instanceof Error?e.message:"Deletion failed")}finally{setBusy(false)}};

 const SectionHead=({icon:Icon,title,hint,tint}:{icon:typeof Lock;title:string;hint?:string;tint:string})=><div className="mb-5 flex items-start gap-3"><span aria-hidden className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-btn ${tint}`}><Icon className="h-5 w-5"/></span><div><h2 className="font-display text-xl leading-tight sm:text-2xl">{title}</h2>{hint&&<p className="mt-0.5 text-sm text-mute">{hint}</p>}</div></div>;
 const nav=[["appearance","Appearance"],["account","Account"],["security","Security"],["notifications","Notifications"],["privacy","Privacy & data"]];
 const notifRows=[{key:"followUpReminders",label:"Application follow-up reminders",hint:"A nudge when it is time to follow up."},{key:"weeklyDigest",label:"Weekly career digest",hint:"A short summary of your week."},{key:"productUpdates",label:"Product updates and announcements",hint:"New features and improvements."},{key:"securityAlerts",label:"Security alerts",hint:"Always on to keep your account safe."}] as const;
 const privacyRows=[{key:"analytics",label:"Allow product analytics",hint:"Helps us see which parts of the product are used."},{key:"improveModels",label:"Allow use of de-identified data to improve services",hint:"Never includes your name or contact details."},{key:"marketingEmails",label:"Receive marketing emails",hint:"Occasional tips and offers."}] as const;
 return <div className="space-y-8">
 <PageHeader eyebrow="Workspace" title="Settings">Manage your account, security, privacy and updates.</PageHeader>
 <div className="grid gap-8 lg:grid-cols-[11rem_minmax(0,1fr)]">
 <nav aria-label="Settings sections" className="lg:sticky lg:top-20 lg:self-start"><ul className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:overflow-visible">{nav.map(([id,l])=><li key={id} className="shrink-0"><a href={`#${id}`} className="block rounded-lg px-3 py-2 text-sm font-semibold text-mute transition-colors hover:bg-violetbg hover:text-violet">{l}</a></li>)}<li className="shrink-0"><a href="/app/settings/billing" className="block rounded-lg px-3 py-2 text-sm font-semibold text-mute transition-colors hover:bg-violetbg hover:text-violet">Billing & plans</a></li></ul></nav>
 <div className="min-w-0 space-y-6">

 <Card className="scroll-mt-24 !p-5 sm:!p-6"><section id="appearance" aria-label="Appearance">
  <SectionHead icon={Palette} title="Appearance" hint="Choose how Resuway looks. Your choice is remembered on this device." tint="bg-warm"/>
  <ThemeCards/>
 </section></Card>

 <Card className="scroll-mt-24 !p-5 sm:!p-6"><section id="account" aria-label="Account">
  <SectionHead icon={UserRound} title="Account" hint="Your name and regional preferences." tint="bg-brand"/>
  <div className="grid gap-4 sm:grid-cols-2"><Field label="Name">{p=><Input {...p} value={a.name} onChange={e=>setA({...a,name:e.target.value})}/>}</Field><Field label="Email address" hint="Email changes are not available here.">{p=><Input {...p} value={a.email} disabled/>}</Field></div>
  <p className="mt-3 flex flex-wrap items-center gap-2 text-sm"><Badge tone={a.emailVerified?"ok":"warn"}>{a.emailVerified?"Email verified":"Email not verified"}</Badge>{a.pendingEmail&&<span className="text-mute">Pending change: {a.pendingEmail}</span>}</p>
  <div className="mt-4 grid gap-4 sm:grid-cols-2"><Field label="Timezone">{(p)=><Input {...p} value={a.timezone} onChange={(e)=>setA({...a,timezone:e.target.value})} placeholder="UTC"/>}</Field><Field label="Locale">{(p)=><Input {...p} value={a.locale} onChange={(e)=>setA({...a,locale:e.target.value})} placeholder="en"/>}</Field></div>
  <div className="mt-5 flex flex-wrap gap-2"><button type="button" disabled={busy} className={btn.primary} onClick={()=>run("Account updated",async()=>{const r=await accountApi.update({name:a.name,timezone:a.timezone,locale:a.locale});setA(r);await refresh()})}>{busy?"Saving…":"Save account"}</button>{!a.emailVerified&&<button type="button" disabled={busy} className={btn.ghost} onClick={()=>run("Verification email requested",()=>authApi.resendVerification())}>Resend verification email</button>}</div>
 </section></Card>

 <Card className="scroll-mt-24 !p-5 sm:!p-6"><section id="security" aria-label="Security">
  <SectionHead icon={ShieldCheck} title="Security" hint="Password, two-factor sign-in and active sessions." tint="bg-fresh"/>
  <h3 className="flex items-center gap-2 font-semibold"><Lock aria-hidden className="h-4 w-4 text-violet"/>Change password</h3>
  <div className="mt-3 grid gap-4 sm:grid-cols-2"><Field label="Current password">{p=><Input {...p} type="password" autoComplete="current-password" value={pw.current} onChange={e=>setPw({...pw,current:e.target.value})}/>}</Field><Field label="New password">{p=><Input {...p} type="password" autoComplete="new-password" value={pw.next} onChange={e=>setPw({...pw,next:e.target.value})}/>}</Field></div>
  <button type="button" className={`${btn.primary} mt-4`} disabled={busy||!pw.current||!pw.next} onClick={()=>run("Password changed",async()=>{await accountApi.changePassword(pw.current,pw.next);setPw({current:"",next:""})})}>Change password</button>

  <div className="mt-7 border-t border-line pt-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="flex items-center gap-2 font-semibold"><Smartphone aria-hidden className="h-4 w-4 text-violet"/>Two-factor authentication{user?.twoFactorEnabled&&<Badge tone="ok">On</Badge>}</h3><p className="mt-0.5 text-sm text-mute">Use an authenticator app for an additional sign-in step.</p></div>{!user?.twoFactorEnabled&&<button type="button" className={btn.ghost} onClick={()=>run("2FA setup started",async()=>setTwo(await accountApi.twoFactorSetup()))}>Set up 2FA</button>}</div>
   {two&&<div className="mt-5 flex flex-wrap gap-6 rounded-2xl border border-violet/20 bg-wash p-5">{qr&&<img src={qr} alt="Authenticator setup QR code" className="h-44 w-44 rounded-xl border border-line bg-white p-1.5"/>}<div className="min-w-0 max-w-sm flex-1 space-y-3 text-sm"><p>Scan the QR code, then enter the 6-digit code from your authenticator. Secret: <code className="break-all rounded bg-surface px-1.5 py-0.5 text-xs">{two.secret}</code></p>{env.useMock&&<p className="text-xs text-ochre">Development mock only: the authenticator accepts 123456. A real backend must validate a live TOTP code.</p>}<Input aria-label="Authenticator code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value)} maxLength={6} placeholder="123456"/><button type="button" className={btn.primary} onClick={()=>run("Two-factor authentication enabled",async()=>{const r=await accountApi.twoFactorEnable(code);setBackup(r.backupCodes);setTwo(null);await refresh()})}>Verify and enable</button></div></div>}
   {backup.length>0&&<div role="note" className="mt-4 rounded-2xl border border-amber/50 bg-ochrebg p-4 text-sm"><b className="text-ochre">Save your backup codes securely</b><p className="mt-2 break-words font-mono text-sm text-ink">{backup.join(" · ")}</p></div>}
   {user?.twoFactorEnabled&&<button type="button" className={`${btn.ghost} mt-4 !border-ember/50 !text-ember hover:!bg-emberbg`} onClick={()=>{const pass=window.prompt("Enter your password to disable 2FA");if(pass)void run("Two-factor authentication disabled",()=>accountApi.twoFactorDisable(pass))}}>Disable 2FA</button>}</div>

  <div className="mt-7 border-t border-line pt-6"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">Active sessions</h3><button type="button" className={btn.link} onClick={()=>run("Other sessions revoked",async()=>{await accountApi.revokeOthers();setSessions(await accountApi.sessions())})}>Sign out other sessions</button></div>
   <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line">{sessions.map(s=><li key={s.id} className="flex flex-wrap items-center justify-between gap-3 bg-surface px-4 py-3 text-sm"><span className="min-w-0"><b>{s.device}</b>{s.current&&<span className="ml-2 align-middle"><Badge tone="ok">This device</Badge></span>}<span className="block text-xs text-mute">{s.location?`${s.location} · `:""}Last active {new Date(s.lastActiveAt).toLocaleString()}</span></span>{!s.current&&<button type="button" className={`${btn.ghost} ${btn.sm}`} onClick={()=>run("Session revoked",async()=>{await accountApi.revokeSession(s.id);setSessions(await accountApi.sessions())})}>Revoke</button>}</li>)}</ul></div>
 </section></Card>

 <Card className="scroll-mt-24 !p-5 sm:!p-6"><section id="notifications" aria-label="Notifications">
  <SectionHead icon={Bell} title="Notifications" hint="Choose what we email you about." tint="bg-warm"/>
  <div className="divide-y divide-line">{notifRows.map(x=><Toggle key={x.key} label={x.label} hint={x.hint} checked={n[x.key]} disabled={x.key==="securityAlerts"} onChange={v=>setN({...n,[x.key]:v})}/>)}</div>
  <button type="button" disabled={busy} className={`${btn.primary} mt-4`} onClick={()=>run("Notification preferences saved",async()=>setN(await accountApi.saveNotifications(n)))}>Save preferences</button>
 </section></Card>

 <Card className="scroll-mt-24 !p-5 sm:!p-6"><section id="privacy" aria-label="Privacy and data">
  <SectionHead icon={Download} title="Privacy & data" hint="Export a copy of your data or remove information from this workspace." tint="bg-brand"/>
  <div className="divide-y divide-line">{privacyRows.map(x=><Toggle key={x.key} label={x.label} hint={x.hint} checked={privacyPrefs[x.key]} onChange={v=>setPrivacyPrefs({...privacyPrefs,[x.key]:v})}/>)}</div>
  <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={busy} className={btn.primary} onClick={()=>run("Privacy preferences saved",async()=>setPrivacyPrefs(await accountApi.savePrivacy(privacyPrefs)))}>Save privacy preferences</button><button type="button" disabled={busy} className={btn.ghost} onClick={()=>run("Data export prepared",exportData)}><Download aria-hidden className="h-4 w-4"/>Export personal data</button></div>
  <div className="mt-8 rounded-2xl border border-ember/30 bg-emberbg/50 p-4 sm:p-5"><h3 className="flex items-center gap-2 font-semibold text-ember"><TriangleAlert aria-hidden className="h-4 w-4"/>Danger zone</h3>
   <div className="mt-4 grid gap-4 md:grid-cols-2">
    <div className="flex flex-col rounded-xl border border-line bg-surface p-4"><b>Delete career data</b><p className="mt-1 flex-1 text-sm text-mute">Removes your profile, resumes, applications, letters, interview records, roadmap, LinkedIn draft and portfolio. Your login account remains.</p><button type="button" className={`${btn.ghost} ${btn.sm} mt-4 self-start !border-ember/40 !text-ember hover:!bg-emberbg`} onClick={()=>setDialog("career")}><Trash2 aria-hidden className="h-3.5 w-3.5"/>Delete career data</button></div>
    <div className="flex flex-col rounded-xl border border-ember/40 bg-surface p-4"><b>Delete account</b><p className="mt-1 flex-1 text-sm text-mute">Permanently removes your account and associated career records. You will be signed out and cannot recover this data.</p><button type="button" className={`${btn.danger} ${btn.sm} mt-4 self-start`} onClick={()=>setDialog("account")}><Trash2 aria-hidden className="h-3.5 w-3.5"/>Delete account</button></div>
   </div></div>
 </section></Card>
 </div></div>

 <Modal open={!!dialog} title={dialog==="career"?"Delete career data?":"Permanently delete account?"} onClose={()=>{setDialog(null);setConfirmPw("")}}><p className="text-sm text-mute">{dialog==="career"?"This removes career-related records, including your profile and portfolio. Your account and sign-in remain.":"This permanently deletes your account and all associated data. This action cannot be undone."}</p>{dialog==="account"&&<div className="mt-4"><Field label="Confirm with your password">{p=><Input {...p} type="password" autoComplete="current-password" value={confirmPw} onChange={e=>setConfirmPw(e.target.value)}/>}</Field></div>}<div className="mt-6 flex flex-wrap justify-end gap-2"><button type="button" className={btn.ghost} onClick={()=>{setDialog(null);setConfirmPw("")}}>Keep data</button><button type="button" disabled={busy||(dialog==="account"&&!confirmPw)} className={btn.danger} onClick={destroy}>{busy?"Working…":"Confirm deletion"}</button></div></Modal>
 </div>;
}
