import { request } from "./client";
import { ApiError } from "./errors";
import { endpoints as E } from "./endpoints";
import type { AuthSession, SignupInput, User } from "../types";

type SupabaseAuthResponse = {
  error?: string;
  id?: string;
  email?: string;
  email_confirmed_at?: string | null;
  user_metadata?: { full_name?: string; name?: string };
  identities?: Array<{ identity_id?: string; id?: string }>;
  access_token?: string;
  token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: { id?: string; email?: string; email_confirmed_at?: string | null; user_metadata?: { full_name?: string; name?: string }; identities?: Array<{ identity_id?: string; id?: string }> };
};

export type SignupResult =
  | { status: "authenticated"; session: AuthSession }
  | { status: "confirmation_required"; email: string };

function normalizeSession(raw: SupabaseAuthResponse): AuthSession {
  const token = raw.access_token || raw.token;
  if (!token) throw new Error("Supabase did not return an access token. Check whether email confirmation is required and complete it before signing in.");
  const supaUser = raw.user || {};
  const user: User = {
    id: supaUser.id || "",
    email: supaUser.email || "",
    name: supaUser.user_metadata?.full_name || supaUser.user_metadata?.name || (supaUser.email || "").split("@")[0],
    emailVerified: Boolean(supaUser.email_confirmed_at),
    onboardingComplete: false,
    plan: "free",
  };
  return { token, user };
}

export const authApi = {
  login: async (email: string, password: string, code?: string) => {
    try {
      return normalizeSession(await request<SupabaseAuthResponse>("POST", E.login, { body: { email, password, code } }));
    } catch (error) {
      if (error instanceof ApiError && [400, 401, 403].includes(error.status)) {
        const detail = `${error.message} ${JSON.stringify(error.fieldErrors ?? {})}`.toLowerCase();
        if (detail.includes("email not confirmed") || detail.includes("email_not_confirmed") || detail.includes("email is not confirmed")) {
          throw new ApiError(error.status, "Please verify your email before signing in.", undefined, "email_not_confirmed");
        }
        throw new ApiError(error.status, "Email or password is incorrect.", undefined, "invalid_credentials");
      }
      throw error;
    }
  },
  signup: async (i: SignupInput): Promise<SignupResult> => {
    let raw: SupabaseAuthResponse;
    try {
      raw = await request<SupabaseAuthResponse>("POST", E.signup, { body: i });
    } catch (error) {
      if (error instanceof ApiError) {
        const detail = `${error.message} ${JSON.stringify(error.fieldErrors ?? {})}`.toLowerCase();
        if (detail.includes("already registered") || detail.includes("user already exists") || detail.includes("email already exists")) {
          throw new ApiError(409, "Account already exists. Please sign in.", undefined, "account_exists");
        }
      }
      throw error;
    }
    // Supabase returns { user, session: null } when email confirmation is enabled.
    // This is a successful signup, but there is no authenticated session yet.
    if (raw.access_token || raw.token) {
      return { status: "authenticated", session: normalizeSession(raw) };
    }
    const createdUser = raw.user || (raw.id ? raw : undefined);
    // With email confirmation enabled, Supabase may return an obfuscated existing
    // account with an empty identities array instead of an explicit duplicate error.
    if (createdUser?.id && Array.isArray(createdUser.identities) && createdUser.identities.length === 0) {
      throw new ApiError(409, "Account already exists. Please sign in.", undefined, "account_exists");
    }
    if (createdUser?.id) {
      return { status: "confirmation_required", email: createdUser.email || i.email };
    }
    throw new Error("Supabase accepted the signup request but returned no user or session. Please try again.");
  },
  me: (signal?: AbortSignal) => request<User>("GET", E.me, { signal }),
  logout: () => request<void>("POST", E.logout),
  forgotPassword: (email: string) => request<void>("POST", E.forgotPassword, { body: { email } }),
  validateResetToken: (token: string) => request<{ valid: boolean }>("POST", E.validateResetToken, { body: { token } }),
  resetPassword: (token: string, password: string) => request<void>("POST", E.resetPassword, { body: { token, password } }),
  verifyEmail: (token: string) => request<User>("POST", E.verifyEmail, { body: { token } }),
  resendVerification: (email?: string) => request<void>("POST", E.resendVerification, email ? { body: { email } } : {}),
};
