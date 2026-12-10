const mem = new Map<string, string>();
export const store = {
  get: (k: string) => { try { return localStorage.getItem(k) ?? mem.get(k) ?? null; } catch { return mem.get(k) ?? null; } },
  set: (k: string, v: string) => { mem.set(k, v); try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del: (k: string) => { mem.delete(k); try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
export const fmtDate = (iso?: string) => (iso ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(iso)) : "None");
