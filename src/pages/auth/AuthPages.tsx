import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Check, Circle } from "lucide-react";
import { Brand } from "../../components/Brand";
import { Field, Input, ErrorState } from "../../components/kit";
import { flow } from "../../config/site";
import { DevMailbox } from "../../components/DevMailbox";
import { btn, useTitle } from "../../components/common";
import { Spinner } from "../../components/kit";
import { useAuth } from "../../contexts/AuthContext";
import { authApi } from "../../api/auth";
import { ApiError } from "../../api/errors";
import { compact, passwordChecks, validateEmail, validatePassword, validateRequired } from "../../schemas/validation";

export function Shell({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <div className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-16">
        <Link to="/" className="flex w-fit items-center gap-2.5 font-display text-xl font-semibold"><Brand className="h-8" /></Link>
        <div className="mx-auto my-auto w-full max-w-md py-10">
          <span aria-hidden className="mb-4 block h-1 w-10 rounded-full bg-brand" /><h1 className="font-display text-3xl leading-[1.1] sm:text-4xl">{title}</h1><p className="mt-2 text-mute">{sub}</p>
          <div className="mt-7 rounded-2xl border border-line bg-surface p-5 shadow-lift sm:p-7">{children}</div>
        </div>
      </div>
      <aside aria-hidden className="relative hidden overflow-hidden bg-aurora px-14 py-16 text-white lg:flex lg:flex-col lg:justify-center">
        <span className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-amber/25 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.10]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
        <div className="relative max-w-sm">
          <p className="font-display text-3xl leading-[1.12]">Build once. Everything else builds on it.</p>
          <ol className="mt-10 border-l border-white/20">
            {flow.map((st, i) => <li key={st.n} className="relative pb-6 pl-7 last:pb-0"><span className={`absolute -left-[6px] top-[0.4rem] h-[11px] w-[11px] rounded-full ${i === 0 ? "bg-amber shadow-[0_0_0_4px_rgb(255_176_32/0.3)]" : "bg-white/70"}`} /><p className="font-display text-lg leading-tight">{st.n}</p><p className="mt-1 text-sm leading-snug text-white/80">{st.out}</p></li>)}
          </ol>
        </div>
      </aside>
    </div>
  );
}
export const Submit = ({ busy, children }: { busy: boolean; children: ReactNode }) =>
  <button type="submit" disabled={busy} className={`${btn.primary} w-full !py-3`}>{busy ? "Please wait…" : children}</button>;

export function PasswordInput(p: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...p} type={show ? "text" : "password"} className="pr-11" />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-mute transition-colors hover:text-ink">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
    </div>
  );
}
export const Foot = ({ children }: { children: ReactNode }) => <p className="mt-6 text-center text-sm text-mute">{children}</p>;
export const lnk = "font-semibold text-violet underline decoration-violet/30 decoration-2 underline-offset-4 hover:text-violet-deep hover:decoration-violet";

export function useSubmit(run: () => Promise<void>, setErrors: (e: Record<string, string>) => void) {
  const [busy, setBusy] = useState(false); const [formError, setFormError] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setFormError(""); setBusy(true);
    try { await run(); } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) setErrors(err.fieldErrors);
      setFormError(err instanceof Error ? err.message : "Something went wrong.");
    } finally { setBusy(false); }
  };
  return { busy, formError, submit };
}

export function Login() {
  useTitle("Sign in");
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const [f, setF] = useState({ email: "", password: "", code: "" }); const [errs, setErrs] = useState<Record<string, string>>({}); const [needCode, setNeedCode] = useState(false);
  const { busy, formError, submit } = useSubmit(async () => {
    const e = compact({ email: validateEmail(f.email), password: f.password ? "" : "Enter your password." }); setErrs(e);
    if (Object.keys(e).length) return;
    try { await login(f.email.trim(), f.password, needCode ? f.code.trim() : undefined); }
    catch (x) { if (x instanceof ApiError && x.code === "2fa_required") { setNeedCode(true); return; } throw x; }
    nav((loc.state as { from?: string } | null)?.from ?? "/app", { replace: true });
  }, setErrs);
  return (
    <Shell title="Welcome back" sub="Sign in to your career workspace.">
      <form onSubmit={submit} noValidate className="space-y-5">
        {formError && <ErrorState title="Could not sign in">{formError}</ErrorState>}
        <Field label="Email" error={errs.email}>{(p) => <Input {...p} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />}</Field>
        <Field label="Password" error={errs.password}>{(p) => <PasswordInput {...p} autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />}</Field>
        {needCode && <Field label="Authenticator code" error={errs.code} hint="Enter the 6-digit code from your authenticator app.">{(p) => <Input {...p} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} />}</Field>}
        <div className="text-right text-sm"><Link to="/forgot-password" className={lnk}>Forgot password?</Link></div>
        <Submit busy={busy}>{needCode ? "Verify and sign in" : "Sign in"}</Submit>
      </form>
      <Foot>New here? <Link to="/signup" className={lnk}>Create an account</Link></Foot>
    </Shell>
  );
}

export function Signup() {
  useTitle("Create account");
  const { signup } = useAuth(); const nav = useNavigate(); const [terms, setTerms] = useState(false); const [confirmationEmail, setConfirmationEmail] = useState(""); const [resent, setResent] = useState(false);
  const [f, setF] = useState({ name: "", email: "", password: "" }); const [errs, setErrs] = useState<Record<string, string>>({});
  const { busy, formError, submit } = useSubmit(async () => {
    const e = compact({ name: validateRequired(f.name, "your name"), email: validateEmail(f.email), password: validatePassword(f.password), terms: terms ? "" : "Accept the Terms and Privacy Policy to continue." }); setErrs(e);
    if (Object.keys(e).length) return;
    const result = await signup({ name: f.name.trim(), email: f.email.trim(), password: f.password, acceptTerms: true });
    if (result.status === "confirmation_required") { setConfirmationEmail(result.email); return; }
    nav("/onboarding", { replace: true });
  }, setErrs);
  const resend = useSubmit(async () => { await authApi.resendVerification(confirmationEmail); setResent(true); }, () => {});
  if (confirmationEmail) return (
    <Shell title="Check your email" sub="Your Resuway account has been created. One more step is needed before you can sign in.">
      <div role="status" className="space-y-4 text-sm">
        <div className="rounded-xl border border-moss/25 bg-mossbg p-4"><p className="font-semibold text-moss">Confirmation email sent</p><p className="mt-1">We sent a verification link to <strong>{confirmationEmail}</strong>. Open that email and confirm your address, then return here to sign in.</p></div>
        {resend.formError && <ErrorState title="Could not resend the email">{resend.formError}</ErrorState>}
        {resent && <p className="font-medium text-moss">A new confirmation email has been requested.</p>}
        <form onSubmit={(event) => { setResent(false); void resend.submit(event); }}>
          <button type="submit" disabled={resend.busy} className={`${btn.ghost} w-full`}>{resend.busy ? "Sending…" : "Resend confirmation email"}</button>
        </form>
        <Link to="/login" className={`${btn.primary} block w-full text-center`}>Continue to sign in</Link>
      </div>
    </Shell>
  );
  return (
    <Shell title="Build your career profile" sub="Create a free account. No payment needed.">
      <form onSubmit={submit} noValidate className="space-y-5">
        {formError && <ErrorState title="Could not create your account">{formError}</ErrorState>}
        <Field label="Full name" error={errs.name}>{(p) => <Input {...p} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}</Field>
        <Field label="Email" error={errs.email}>{(p) => <Input {...p} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />}</Field>
        <Field label="Password" error={errs.password}>{(p) => <PasswordInput {...p} autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />}</Field>
        <ul aria-label="Password requirements" className="space-y-1 text-sm">{passwordChecks(f.password).map((c) => (
          <li key={c.label} className={`flex items-center gap-2 ${c.ok ? "text-moss" : "text-mute"}`}>{c.ok ? <Check aria-hidden className="h-4 w-4" /> : <Circle aria-hidden className="h-4 w-4" />}{c.label}<span className="sr-only">{c.ok ? " (met)" : " (not met)"}</span></li>))}</ul>
        <div><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} aria-invalid={!!errs.terms} className="mt-1 h-4 w-4 accent-[var(--color-ink)]" /><span>I agree to the <Link to="/terms" className={lnk}>Terms</Link> and <Link to="/privacy" className={lnk}>Privacy Policy</Link>.</span></label>{errs.terms && <p role="alert" className="mt-1.5 text-sm font-medium text-ember">{errs.terms}</p>}</div>
        <Submit busy={busy}>Create account</Submit>
      </form>
      <Foot>Already have an account? <Link to="/login" className={lnk}>Sign in</Link></Foot>
    </Shell>
  );
}

export function Forgot() {
  useTitle("Reset password");
  const [email, setEmail] = useState(""); const [err, setErr] = useState(""); const [sent, setSent] = useState(false);
  const { busy, formError, submit } = useSubmit(async () => {
    const e = validateEmail(email); setErr(e); if (e) return;
    await authApi.forgotPassword(email.trim()); setSent(true);
  }, () => {});
  return (
    <Shell title="Reset your password" sub="Enter your email and we will send reset instructions if an account exists.">
      {sent ? (
        <div role="status" className="rounded-xl border border-moss/25 bg-mossbg p-5 text-sm"><p className="font-semibold text-moss">Request received</p>
          <p className="mt-1">If an account exists for {email.trim()}, reset instructions will be sent. Check your inbox and spam folder.</p></div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          {formError && <ErrorState title="Could not send the request">{formError}</ErrorState>}
          <Field label="Email" error={err}>{(p) => <Input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
          <Submit busy={busy}>Send reset instructions</Submit>
        </form>
      )}
      {sent && <DevMailbox />}
      <Foot><Link to="/login" className={lnk}>Back to sign in</Link></Foot>
    </Shell>
  );
}

export function ResetPassword() {
  useTitle("Choose a new password");
  const [sp] = useSearchParams(); const token = sp.get("token") ?? ""; const nav = useNavigate();
  const [state, setState] = useState<"checking" | "valid" | "invalid" | "done">(token ? "checking" : "invalid");
  const [pw, setPw] = useState(""); const [pw2, setPw2] = useState(""); const [errs, setErrs] = useState<Record<string, string>>({});
  useEffect(() => { if (!token) return; let live = true; authApi.validateResetToken(token).then((r) => live && setState(r.valid ? "valid" : "invalid"), () => live && setState("invalid")); return () => { live = false; }; }, [token]);
  const { busy, formError, submit } = useSubmit(async () => {
    const e = compact({ password: validatePassword(pw), confirm: pw2 === pw ? "" : "Passwords do not match." }); setErrs(e); if (Object.keys(e).length) return;
    await authApi.resetPassword(token, pw); setState("done");
  }, setErrs);
  return (
    <Shell title="Choose a new password" sub="Use a password you have not used elsewhere.">
      {state === "checking" && <Spinner label="Checking your link" />}
      {state === "invalid" && <div><ErrorState title="This reset link is invalid or has expired">Reset links work once and expire after a short time.</ErrorState><Foot><Link to="/forgot-password" className={lnk}>Request a new link</Link></Foot></div>}
      {state === "done" && <div role="status" className="rounded-xl border border-moss/25 bg-mossbg p-5 text-sm"><p className="font-semibold text-moss">Password updated</p><p className="mt-1">All other sessions were signed out. Sign in with your new password.</p><button type="button" onClick={() => nav("/login", { replace: true })} className="mt-4 rounded-lg bg-brand shadow-btn px-5 py-2.5 font-semibold text-white hover:brightness-110">Go to sign in</button></div>}
      {state === "valid" && (
        <form onSubmit={submit} noValidate className="space-y-5">
          {formError && <ErrorState title="Could not reset your password">{formError}</ErrorState>}
          <Field label="New password" error={errs.password}>{(p) => <PasswordInput {...p} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />}</Field>
          <ul aria-label="Password requirements" className="space-y-1 text-sm">{passwordChecks(pw).map((c) => <li key={c.label} className={`flex items-center gap-2 ${c.ok ? "text-moss" : "text-mute"}`}>{c.ok ? <Check aria-hidden className="h-4 w-4" /> : <Circle aria-hidden className="h-4 w-4" />}{c.label}</li>)}</ul>
          <Field label="Confirm new password" error={errs.confirm}>{(p) => <PasswordInput {...p} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />}</Field>
          <Submit busy={busy}>Update password</Submit>
        </form>)}
    </Shell>
  );
}

/** Landing page for email verification links, and the "check your inbox" screen when opened without a token. */
export function VerifyEmail() {
  useTitle("Verify your email");
  const [sp] = useSearchParams(); const token = sp.get("token"); const { user, setUser } = useAuth(); const [state, setState] = useState<"idle" | "working" | "ok" | "bad">(token ? "working" : "idle"); const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false); const ran = useRef(false);
  useEffect(() => {
    if (!token || ran.current) return; ran.current = true;
    authApi.verifyEmail(token).then((u) => { if (user && user.id === u.id) setUser(u); setState("ok"); }, (e) => { setMsg(e instanceof Error ? e.message : "Verification failed."); setState("bad"); });
  }, [token, user, setUser]);
  const resend = useSubmit(async () => { await authApi.resendVerification(user?.email); setSent(true); }, () => {});
  return (
    <Shell title={state === "ok" ? "Email verified" : state === "bad" ? "Link problem" : "Verify your email"} sub={state === "idle" ? "We sent you a verification link. Open it to confirm your address." : ""}>
      {state === "working" && <Spinner label="Verifying" />}
      {state === "ok" && <div role="status" className="rounded-xl border border-moss/25 bg-mossbg p-5 text-sm"><p className="font-semibold text-moss">Your email address is confirmed.</p><Link to={user ? "/app" : "/login"} className="mt-4 inline-block rounded-lg bg-brand shadow-btn px-5 py-2.5 font-semibold text-white hover:brightness-110">{user ? "Continue to your workspace" : "Sign in"}</Link></div>}
      {state === "bad" && <ErrorState title="This verification link did not work">{msg} {user ? "Request a new link below." : "Sign in and request a new link."}</ErrorState>}
      {(state === "idle" || state === "bad") && user && (
        <form onSubmit={resend.submit} className="mt-4 space-y-3">{resend.formError && <ErrorState title="Could not send">{resend.formError}</ErrorState>}
          {sent && <p role="status" className="text-sm font-semibold text-moss">A new link has been sent to {user.email}.</p>}
          <Submit busy={resend.busy}>Resend verification email</Submit></form>)}
      {state === "idle" && <DevMailbox />}
      <Foot><Link to={user ? "/app" : "/login"} className={lnk}>{user ? "Back to workspace" : "Back to sign in"}</Link></Foot>
    </Shell>
  );
}
