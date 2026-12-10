import { request } from "./client"; import { endpoints as E } from "./endpoints";
import type { AccountSettings, DataExportJob, NotificationPrefs, PrivacyPrefs, SessionInfo, TwoFactorSetup } from "../types";
export const accountApi = {
  get: (signal?: AbortSignal) => request<AccountSettings>("GET", E.account, { signal }),
  update: (b: Partial<Pick<AccountSettings, "name" | "timezone" | "locale">>) => request<AccountSettings>("PATCH", E.account, { body: b }),
  changeEmail: (email: string, password: string) => request<AccountSettings>("POST", E.accountEmail, { body: { email, password } }),
  notifications: (signal?: AbortSignal) => request<NotificationPrefs>("GET", E.notifications, { signal }),
  saveNotifications: (b: Partial<NotificationPrefs>) => request<NotificationPrefs>("PUT", E.notifications, { body: b }),
  deleteAccount: (password: string) => request<void>("POST", E.delete, { body: { password } }),
  changePassword: (current: string, next: string) => request<void>("POST", E.changePassword, { body: { current, next } }),
  sessions: (signal?: AbortSignal) => request<SessionInfo[]>("GET", E.sessions, { signal }),
  revokeSession: (id: string) => request<void>("DELETE", E.session(id)),
  revokeOthers: () => request<void>("POST", E.revokeOthers),
  twoFactorSetup: () => request<TwoFactorSetup>("POST", E.twoFactorSetup),
  twoFactorEnable: (code: string) => request<{ backupCodes: string[] }>("POST", E.twoFactorEnable, { body: { code } }),
  twoFactorDisable: (password: string) => request<void>("POST", E.twoFactorDisable, { body: { password } }),
  privacy: (signal?: AbortSignal) => request<PrivacyPrefs>("GET", E.privacy, { signal }),
  savePrivacy: (b: Partial<PrivacyPrefs>) => request<PrivacyPrefs>("PUT", E.privacy, { body: b }),
  requestExport: () => request<DataExportJob>("POST", E.dataExport),
  getExport: (id: string) => request<DataExportJob>("GET", `${E.dataExport}/${encodeURIComponent(id)}`),
  deleteCareerData: () => request<void>("DELETE", E.deleteCareerData),
};
