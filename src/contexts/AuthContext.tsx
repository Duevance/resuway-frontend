import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi, type SignupResult } from "../api/auth"; import { setToken, setUnauthorizedHandler } from "../api/client"; import { store } from "../utils/storage";
import type { AuthSession, SignupInput, User } from "../types";
type Ctx = {
  user: User | null; loading: boolean; login: (e: string, p: string, code?: string) => Promise<void>; signup: (i: SignupInput) => Promise<SignupResult>; logout: () => void;
  /** Replace the cached user after a server change (verification, onboarding, plan). */
  setUser: (u: User) => void; refresh: () => Promise<void>;
};
const C = createContext<Ctx | null>(null);
export const useAuth = () => { const c = useContext(C); if (!c) throw new Error("useAuth outside AuthProvider"); return c; };
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [loading, setLoading] = useState(true);
  const clear = useCallback(() => { setToken(null); store.del("token"); setUser(null); }, []);
  const logout = useCallback(() => { authApi.logout().catch(() => {}).finally(clear); }, [clear]);
  const accept = async (s: AuthSession) => {
    setToken(s.token); store.set("token", s.token);
    // Fetch the authoritative app user (including persisted onboarding state) after Supabase login.
    try { setUser(await authApi.me()); }
    catch (error) { setToken(null); store.del("token"); throw error; }
  };
  useEffect(() => {
    setUnauthorizedHandler(clear);
    const t = store.get("token"); if (!t) { setLoading(false); return; }
    setToken(t); authApi.me().then(setUser, clear).finally(() => setLoading(false));
  }, [clear]);
  const refresh = useCallback(async () => { setUser(await authApi.me()); }, []);
  const value = useMemo<Ctx>(() => ({ user, loading, logout, setUser, refresh, login: async (e, p, code) => await accept(await authApi.login(e, p, code)), signup: async (i) => { const result = await authApi.signup(i); if (result.status === "authenticated") await accept(result.session); return result; } }), [user, loading, logout, refresh]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
