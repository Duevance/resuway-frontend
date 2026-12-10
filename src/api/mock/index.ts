// DEVELOPMENT ONLY. Entry point of the mock adapter. Imported dynamically by api/client.ts when VITE_API_MODE=mock in dev.
import { ApiError } from "../errors";
import { clone, load, save } from "./db";
import { NO, resolve, type Ctx, type Handler } from "./ctx";
import { authAccount } from "./account";
import { core } from "./core";

const handlers: Handler[] = [authAccount, core];
export async function handle<T>(method: string, path: string, body: any, token: string | null): Promise<T> {
  const delay = (globalThis as { __MOCK_DELAY__?: number }).__MOCK_DELAY__ ?? 220;
  if (delay) await new Promise((r) => setTimeout(r, delay));
  const db = load(); const [p, qs] = path.split("?"); const { user, sid } = resolve(db, token);
  const ctx: Ctx = { method, path: p, q: new URLSearchParams(qs ?? ""), body: body ? clone(body) : {}, db, user, sid };
  for (const h of handlers) {
    const out = h(ctx);
    if (out !== NO) { if (user) { const s = db.data[user.id]?.authSessions.find((x) => x.id === sid); if (s) s.lastActiveAt = new Date().toISOString(); } save(); return (out === undefined ? undefined : clone(out)) as T; }
  }
  throw new ApiError(404, "Not found.");
}
