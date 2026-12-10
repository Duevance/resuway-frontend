import { useMemo, useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { findUnsupported } from "../utils/truthguard";
import type { ProfileData } from "../types";

export function useTruthGuard(text: string, profile: ProfileData | null) {
  const [acked, setAcked] = useState<string[]>([]);
  const flags = useMemo(() => (profile ? findUnsupported(text, profile) : []), [text, profile]);
  return { flags, acked, unresolved: flags.filter((f) => !acked.includes(f.text)), ack: (t: string) => setAcked((a) => [...a, t]) };
}
export function TruthGuardPanel({ g }: { g: ReturnType<typeof useTruthGuard> }) {
  return (
    <section aria-label="TruthGuard check" className={`rounded-2xl border p-4 text-sm ${g.unresolved.length ? "border-coral/40 bg-emberbg" : "border-teal/40 bg-mossbg"}`}>
      <h3 className="flex items-center gap-2 font-semibold">{g.unresolved.length ? <ShieldAlert aria-hidden className="h-4 w-4 text-ember" /> : <ShieldCheck aria-hidden className="h-4 w-4 text-moss" />}TruthGuard</h3>
      {g.flags.length === 0 && <p className="mt-1 text-mute">No unsupported figures or leadership claims found. This is a heuristic check against your profile, not proof that everything is accurate.</p>}
      <ul className="mt-2 space-y-3">{g.flags.map((f) => (
        <li key={f.text}><p className="font-medium">“{f.text}”</p><p className="text-ember">{f.reason}</p>
          {g.acked.includes(f.text) ? <p className="text-mute">Confirmed by you. Shown as user-confirmed, not verified from your profile.</p>
            : <button type="button" onClick={() => g.ack(f.text)} className="mt-1 rounded-lg border border-edge bg-surface px-3 py-1.5 text-xs font-semibold transition-colors hover:border-violet/50 hover:bg-violetbg/60">I confirm this is accurate</button>}</li>))}</ul>
      {g.unresolved.length > 0 && <p className="mt-3 text-xs text-mute">Add evidence to your profile, edit the text, or confirm each claim yourself before using this content.</p>}
    </section>
  );
}
