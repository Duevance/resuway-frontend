import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { CtaContext } from "../components/ui";
import { site } from "../config/site";
import { Nav } from "../sections/Top";
import { Footer } from "../sections/Close";
import { useAuth } from "../contexts/AuthContext";
import { store } from "../utils/storage";

/** Shared chrome for every public page. Resolves marketing CTA intents to real routes. */
export default function PublicLayout({ children }: { children: ReactNode }) {
  const nav = useNavigate(); const { user } = useAuth();
  const go = (intent: string) => {
    if (intent === site.intents.signIn) return nav(user ? "/app" : "/login");
    const plan = intent === site.intents.single ? "single" : intent === site.intents.plus ? "plus" : "";
    if (plan) store.set("intent_plan", plan);
    nav(user ? (plan ? "/app/settings/billing" : "/app") : "/signup");
  };
  return <CtaContext.Provider value={go}><Nav /><main id="main">{children}</main><Footer /></CtaContext.Provider>;
}
