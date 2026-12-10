export const validateEmail = (v: string) => (!v.trim() ? "Enter your email address." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address.");
export const passwordChecks = (p: string) => [
  { label: "At least 8 characters", ok: p.length >= 8 }, { label: "Contains a letter", ok: /[A-Za-z]/.test(p) }, { label: "Contains a number", ok: /\d/.test(p) },
];
export const validatePassword = (p: string) => (!p ? "Enter a password." : passwordChecks(p).every((c) => c.ok) ? "" : "Password does not meet the requirements.");
export const validateRequired = (v: string, name: string) => (v.trim() ? "" : `Enter ${name}.`);
export const validateUrl = (v: string) => { if (!v.trim()) return ""; try { const u = new URL(v.trim()); return u.protocol === "http:" || u.protocol === "https:" ? "" : "Use an http or https link."; } catch { return "Enter a valid link, including https://"; } };
export const compact = (e: Record<string, string>) => Object.fromEntries(Object.entries(e).filter(([, v]) => v));
