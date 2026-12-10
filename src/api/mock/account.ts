import { ApiError } from "../errors";
import { clone, now, uid, freshData, resetDb, type MockUser } from "./db";
import { NO, dataOf, dec, LABELS, limitOf, mail, need, passwordErr, route, sessionFor, toUser, used, type Ctx } from "./ctx";
import type { AccountSettings, DataExportJob, SessionInfo, Subscription } from "../../types";

const dev = () => { const ua = typeof navigator === "undefined" ? "" : navigator.userAgent; const b = /Firefox/.test(ua) ? "Firefox" : /Edg/.test(ua) ? "Edge" : /Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Browser"; const o = /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "device"; return `${b} on ${o}`; };
const startSession = (c: Ctx, u: MockUser) => { const d = c.db.data[u.id]; const sid = uid("s"); d.authSessions.push({ id: sid, device: dev(), lastActiveAt: now(), current: false }); return sessionFor(u, sid, d); };
const sendVerify = (c: Ctx, u: MockUser, to = u.email) => { u.verifyToken = uid("v"); mail(c.db, to, "Verify your email address", `Open the link to verify ${to}.`, `/verify-email?token=${u.verifyToken}`); };
const exportsMap = new Map<string, DataExportJob>();
const acct = (u: MockUser, d: ReturnType<typeof dataOf>): AccountSettings => ({ name: u.name, email: u.email, timezone: d.settings.timezone, locale: d.settings.locale, emailVerified: u.emailVerified, pendingEmail: u.pendingEmail });
const needPassword = (u: MockUser, pw: unknown) => { if (u.password !== pw) throw new ApiError(403, "Password is incorrect.", { password: "Password is incorrect." }); };

export function authAccount(c: Ctx): unknown {
  const { db, body } = c; let m: RegExpMatchArray | null;
  if (route(c, "POST", /^\/auth\/signup$/)) {
    const email = String(body.email).trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) throw new ApiError(409, "An account with this email already exists.", { email: "Email already in use" });
    const err = passwordErr(body.password ?? ""); if (err) throw new ApiError(422, err, { password: err });
    const u: MockUser = { id: `u${db.users.length + 1}${Date.now().toString(36)}`, email, name: body.name, password: body.password, emailVerified: false, onboardingComplete: false, twoFactor: { enabled: false } };
    db.users.push(u); db.data[u.id] = freshData(u); sendVerify(c, u); return startSession(c, u);
  }
  if (route(c, "POST", /^\/auth\/login$/)) {
    const u = db.users.find((x) => x.email.toLowerCase() === String(body.email).toLowerCase() && x.password === body.password);
    if (!u) throw new ApiError(401, "Incorrect email or password.");
    if (u.twoFactor.enabled) { if (!body.code) throw new ApiError(401, "Enter the 6-digit code from your authenticator app.", undefined, "2fa_required"); if (body.code !== "123456") throw new ApiError(401, "That code is not correct.", { code: "Incorrect code" }); }
    return startSession(c, u);
  }
  if (route(c, "POST", /^\/auth\/forgot-password$/)) {
    const u = db.users.find((x) => x.email.toLowerCase() === String(body.email).toLowerCase());
    if (u) { const token = uid("r"); db.resetTokens.push({ token, userId: u.id, expires: Date.now() + 36e5 }); mail(db, u.email, "Reset your password", "Open the link within one hour to choose a new password.", `/reset-password?token=${token}`); }
    return undefined;
  }
  if (route(c, "POST", /^\/auth\/reset-password\/validate$/)) return { valid: db.resetTokens.some((t) => t.token === body.token && t.expires > Date.now()) };
  if (route(c, "POST", /^\/auth\/reset-password$/)) {
    const t = db.resetTokens.find((x) => x.token === body.token && x.expires > Date.now()); if (!t) throw new ApiError(400, "This reset link is invalid or has expired. Request a new one.", undefined, "invalid_token");
    const err = passwordErr(body.password ?? ""); if (err) throw new ApiError(422, err, { password: err });
    const u = db.users.find((x) => x.id === t.userId)!; u.password = body.password; db.resetTokens = db.resetTokens.filter((x) => x.userId !== u.id); db.data[u.id].authSessions = [];
    mail(db, u.email, "Your password was changed", "If this was not you, contact support immediately."); return undefined;
  }
  if (route(c, "POST", /^\/auth\/verify-email$/)) {
    const u = db.users.find((x) => x.verifyToken && x.verifyToken === body.token); if (!u) throw new ApiError(400, "This verification link is invalid or has expired.", undefined, "invalid_token");
    if (u.pendingEmail) { u.email = u.pendingEmail; u.pendingEmail = undefined; } u.emailVerified = true; u.verifyToken = undefined; return toUser(u, db.data[u.id]);
  }
  if (route(c, "POST", /^\/public\/contact$/)) {
    for (const [k, label] of [["name", "your name"], ["email", "your email"], ["message", "a message"]] as const) if (!String(body[k] ?? "").trim()) throw new ApiError(422, `Enter ${label}.`, { [k]: `Enter ${label}.` });
    mail(db, "support@example.invalid", `Contact form: ${body.topic}`, `${body.name} <${body.email}>: ${body.message}`); return undefined;
  }
  if (!c.path.startsWith("/auth/") && !c.path.startsWith("/account") && !c.path.startsWith("/billing") && !c.path.startsWith("/onboarding")) return NO;
  const u = need(c); const d = dataOf(c);
  if (route(c, "GET", /^\/auth\/me$/)) return toUser(u, d);
  if (route(c, "POST", /^\/auth\/logout$/)) { d.authSessions = d.authSessions.filter((s) => s.id !== c.sid); return undefined; }
  if (route(c, "POST", /^\/auth\/resend-verification$/)) { if (u.emailVerified && !u.pendingEmail) throw new ApiError(400, "Your email is already verified."); sendVerify(c, u, u.pendingEmail ?? u.email); return undefined; }

  // ---- onboarding
  if (route(c, "GET", /^\/onboarding$/)) return d.onboarding;
  if (route(c, "PUT", /^\/onboarding$/)) { d.onboarding.step = body.step; d.onboarding.answers = { ...d.onboarding.answers, ...body.answers }; return d.onboarding; }
  if (route(c, "POST", /^\/onboarding\/complete$/)) {
    const a = body.answers; d.onboarding = { step: 99, answers: a, complete: true };
    if (a.targetRole) d.profile.core.targetRole = a.targetRole; if (a.location) d.profile.core.location = a.location;
    for (const s of a.skills as string[]) if (s.trim() && !d.profile.items.some((i) => i.section === "skills" && i.title.toLowerCase() === s.trim().toLowerCase())) d.profile.items.push({ id: uid(), section: "skills", title: s.trim(), createdAt: now(), updatedAt: now() });
    u.onboardingComplete = true; return toUser(u, d);
  }

  // ---- account
  if (route(c, "GET", /^\/account$/)) return acct(u, d);
  if (route(c, "PATCH", /^\/account$/)) {
    if ("name" in body) { if (!String(body.name).trim()) throw new ApiError(422, "Enter your name.", { name: "Enter your name." }); u.name = String(body.name).trim(); }
    if (body.timezone) d.settings.timezone = body.timezone; if (body.locale) d.settings.locale = body.locale; return acct(u, d);
  }
  if (route(c, "POST", /^\/account\/email$/)) {
    needPassword(u, body.password); const e = String(body.email).trim().toLowerCase();
    if (db.users.some((x) => x.id !== u.id && x.email.toLowerCase() === e)) throw new ApiError(409, "That email is already in use.", { email: "Email already in use" });
    u.pendingEmail = e; sendVerify(c, u, e); return acct(u, d);
  }
  if (route(c, "GET", /^\/account\/notifications$/)) return d.notifications;
  if (route(c, "PUT", /^\/account\/notifications$/)) { d.notifications = { ...d.notifications, ...body, securityAlerts: true }; return d.notifications; }
  if (route(c, "POST", /^\/account\/delete$/)) { needPassword(u, body.password); db.users = db.users.filter((x) => x.id !== u.id); delete db.data[u.id]; return undefined; }
  if (route(c, "POST", /^\/account\/security\/password$/)) {
    if (u.password !== body.current) throw new ApiError(403, "Current password is incorrect.", { current: "Current password is incorrect." });
    const err = passwordErr(body.next ?? ""); if (err) throw new ApiError(422, err, { next: err }); u.password = body.next;
    mail(db, u.email, "Your password was changed", "If this was not you, reset your password immediately."); return undefined;
  }
  if (route(c, "GET", /^\/account\/security\/sessions$/)) return d.authSessions.map((s): SessionInfo => ({ ...s, current: s.id === c.sid }));
  if (route(c, "POST", /^\/account\/security\/sessions\/revoke-others$/)) { d.authSessions = d.authSessions.filter((s) => s.id === c.sid); return undefined; }
  if ((m = route(c, "DELETE", /^\/account\/security\/sessions\/(.+)$/))) { if (dec(m[1]) === c.sid) throw new ApiError(400, "Use Sign out to end this session."); d.authSessions = d.authSessions.filter((s) => s.id !== dec(m![1])); return undefined; }
  if (route(c, "POST", /^\/account\/security\/2fa\/setup$/)) { const secret = Array.from({ length: 16 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"[Math.floor(Math.random() * 32)]).join(""); u.twoFactor.pending = secret; return { secret, otpauthUrl: `otpauth://totp/Career:${u.email}?secret=${secret}&issuer=Career` }; }
  if (route(c, "POST", /^\/account\/security\/2fa\/enable$/)) {
    if (!u.twoFactor.pending) throw new ApiError(400, "Start two-factor setup first.");
    if (body.code !== "123456") throw new ApiError(422, "That code is not correct. (Development adapter accepts 123456.)", { code: "Incorrect code" });
    u.twoFactor = { enabled: true, secret: u.twoFactor.pending }; return { backupCodes: Array.from({ length: 8 }, () => uid("").slice(-8).toUpperCase()) };
  }
  if (route(c, "POST", /^\/account\/security\/2fa\/disable$/)) { needPassword(u, body.password); u.twoFactor = { enabled: false }; return undefined; }
  if (route(c, "GET", /^\/account\/privacy$/)) return d.privacy;
  if (route(c, "PUT", /^\/account\/privacy$/)) { d.privacy = { ...d.privacy, ...body }; return d.privacy; }
  if (route(c, "POST", /^\/account\/privacy\/export$/)) {
    const { authSessions: _s, ...rest } = clone(d); void _s; const job: DataExportJob = { id: uid("x"), status: "ready", requestedAt: now(), inline: { exportedAt: now(), account: { name: u.name, email: u.email }, ...rest } }; exportsMap.set(job.id, job); return job;
  }
  if ((m = route(c, "GET", /^\/account\/privacy\/export\/(.+)$/))) { const j = exportsMap.get(dec(m[1])); if (!j) throw new ApiError(404, "Export not found."); return j; }
  if (route(c, "DELETE", /^\/account\/privacy\/career-data$/)) { const f = freshData(u); Object.assign(d, { apps: [], resumes: [], letters: [], preps: [], sessions: [], roadmap: [], linkedin: undefined, portfolio: undefined, profile: f.profile }); return undefined; }

  // ---- billing
  const sub = (): Subscription => ({
    plan: d.sub.plan, status: d.sub.status, interval: d.sub.interval, renewsAt: d.sub.renewsAt, cancelAtPeriodEnd: d.sub.cancelAtPeriodEnd, singleCredits: d.sub.singleCredits,
    usage: Object.keys(LABELS).map((k) => ({ key: k, label: LABELS[k], used: used(d, k), limit: limitOf(d, k) })), paymentMethodLabel: d.sub.plan === "free" ? undefined : "Development payment method (no card on file)",
  });
  if (route(c, "GET", /^\/billing\/subscription$/)) return sub();
  if (route(c, "GET", /^\/billing\/invoices$/)) return d.invoices;
  if (route(c, "POST", /^\/billing\/checkout$/)) {
    throw new ApiError(501, "Checkout is unavailable in development mock mode. No payment was taken and no paid entitlement was created.");
  }
  if (route(c, "POST", /^\/billing\/portal$/)) return { url: "/app/settings/billing?portal=dev" };
  if (route(c, "POST", /^\/billing\/cancel$/)) { if (d.sub.plan !== "plus") throw new ApiError(400, "There is no active subscription to cancel."); d.sub.cancelAtPeriodEnd = true; return sub(); }
  if (route(c, "POST", /^\/billing\/resume$/)) { d.sub.cancelAtPeriodEnd = false; return sub(); }
  return NO;
}
export { resetDb };
