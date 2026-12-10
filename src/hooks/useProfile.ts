import { useEffect, useState } from "react";
import { useAsync } from "./useAsync";
import { profileApi } from "../api/resources";
import type { ProfileData } from "../types";
/** Single shared way every module reads the user's career profile. */
export function useProfile() {
  const { data, error, loading, reload } = useAsync((s) => profileApi.get(s), []);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  useEffect(() => { if (data) setProfile(data); }, [data]);
  return { profile, setProfile, error, loading: loading && !profile, reload };
}
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return; const h = (e: BeforeUnloadEvent) => { e.preventDefault(); }; window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
}
