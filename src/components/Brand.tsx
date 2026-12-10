import { useEffect, useState } from "react";
import { site } from "../config/site";
import { useTheme } from "../theme";

/**
 * Official Resuway logo. Artwork is served untouched from /public/brand and is never recoloured or redrawn.
 * variant "on-dark" is for permanently dark surfaces (the app sidebar); "auto" follows the active theme.
 * If a supplied file is missing, the wordmark text is shown instead so the UI never shows a broken image.
 */
export function Brand({ variant = "auto", className = "h-8", showName = false }: { variant?: "auto" | "on-dark"; className?: string; showName?: boolean }) {
  const { resolved } = useTheme();
  const dark = variant === "on-dark" || resolved === "dark";
  const src = dark ? site.brand.logoDark : site.brand.logo;
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => setFailed(null), [src]);
  if (failed === src) return <span className="font-display text-xl font-semibold">{site.brand.name}</span>;
  return <span className="inline-flex items-center gap-2.5"><img src={src} alt={showName ? "" : site.brand.name} onError={() => setFailed(src)} className={`${className} w-auto shrink-0 select-none`} draggable={false} />{showName && <span className="font-display text-xl font-semibold">{site.brand.name}</span>}</span>;
}
