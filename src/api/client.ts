import { env } from "../config/env";
import { ApiError } from "./errors";
export { ApiError };

let token: string | null = null;
let onUnauthorized: () => void = () => {};
export const setToken = (t: string | null) => { token = t; };
export const setUnauthorizedHandler = (f: () => void) => { onUnauthorized = f; };

export async function request<T>(method: string, path: string, opts: { body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  if (env.useMock) { // development only; dead-code-eliminated from production builds
    const { handle } = await import("./mock");
    return handle<T>(method, path, opts.body, token);
  }
  let res: Response;
  try {
    res = await fetch(env.apiBaseUrl + path, {
      method, signal: opts.signal,
      headers: { Accept: "application/json", ...(opts.body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new ApiError(0, "Cannot reach the server. Check your connection or try again later.");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (res.ok && data === null) throw new ApiError(res.status, "The server returned an unexpected response. Check the API configuration.");
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized(); // session expired
    throw new ApiError(res.status, data?.message ?? `Request failed (${res.status})`, data?.fieldErrors, data?.code);
  }
  return data as T;
}


export async function uploadFile<T>(path: string, file: File): Promise<T> {
  const data = new FormData(); data.append("file", file);
  let res: Response;
  try {
    res = await fetch(env.apiBaseUrl + path, { method: "POST", body: data, headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
  } catch { throw new ApiError(0, "Cannot reach the server. Check your connection or try again later."); }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.message ?? `Upload failed (${res.status})`);
  return body as T;
}

export async function downloadFile(path: string, body: unknown): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch(env.apiBaseUrl + path, { method: "POST", headers: { Accept: "application/octet-stream", "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  } catch { throw new ApiError(0, "Cannot reach the server. Check your connection or try again later."); }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(res.status, data?.message ?? `Export failed (${res.status})`);
  }
  return res.blob();
}

export async function downloadGet(path: string): Promise<Blob> {
  let res: Response;
  try { res = await fetch(env.apiBaseUrl + path, { method: "GET", headers: { Accept: "application/octet-stream", ...(token ? { Authorization: `Bearer ${token}` } : {}) } }); }
  catch { throw new ApiError(0, "Cannot reach the server. Check your connection or try again later."); }
  if (!res.ok) { const data=await res.json().catch(()=>null); if(res.status===401&&token)onUnauthorized(); throw new ApiError(res.status,data?.message??`Download failed (${res.status})`); }
  return res.blob();
}
