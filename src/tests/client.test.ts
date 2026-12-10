import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, request, setToken, setUnauthorizedHandler } from "../api/client";
const res = (status: number, body?: unknown) => new Response(body === undefined ? null : JSON.stringify(body), { status });
afterEach(() => { vi.unstubAllGlobals(); setToken(null); setUnauthorizedHandler(() => {}); });
describe("api client (live mode)", () => {
  it("returns parsed JSON", async () => { vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res(200, { ok: 1 }))); expect(await request("GET", "/x")).toEqual({ ok: 1 }); });
  it("sends the bearer token", async () => { const f = vi.fn().mockResolvedValue(res(200, {})); vi.stubGlobal("fetch", f); setToken("abc"); await request("GET", "/x"); expect(f.mock.calls[0][1].headers.Authorization).toBe("Bearer abc"); });
  it("reports an unreachable backend", async () => { vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fail"))); await expect(request("GET", "/x")).rejects.toMatchObject({ status: 0 }); });
  it("surfaces field errors", async () => { vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res(422, { message: "Bad", fieldErrors: { email: "Taken" } }))); const e = (await request("POST", "/x", { body: {} }).catch((x) => x)) as ApiError; expect(e).toBeInstanceOf(ApiError); expect(e.fieldErrors?.email).toBe("Taken"); });
  it("rejects a non-JSON success response", async () => { vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html></html>", { status: 200 }))); await expect(request("GET", "/x")).rejects.toMatchObject({ message: expect.stringContaining("unexpected response") }); });
  it("signals session expiry on 401 with a token", async () => { const h = vi.fn(); setUnauthorizedHandler(h); setToken("t"); vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res(401, { message: "Expired" }))); await request("GET", "/x").catch(() => {}); expect(h).toHaveBeenCalled(); });
});
