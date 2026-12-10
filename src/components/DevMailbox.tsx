// DEVELOPMENT ONLY. Shows emails the mock adapter "sent", so verification and reset flows can be exercised without a mail server.
// Renders nothing (and its code is removed from the build) unless the mock adapter is active.
import { Link } from "react-router-dom";
import { useAsync } from "../hooks/useAsync";
import { env } from "../config/env";
import { devApi } from "../api/dev";

function Inner() {
  const { data, loading, reload } = useAsync(() => devApi.outbox(), []);
  return (
    <aside aria-label="Development mailbox" className="mt-8 rounded-2xl border border-dashed border-amber/70 bg-ochrebg p-4 text-sm">
      <div className="flex items-center justify-between gap-2"><p className="font-semibold">Development mailbox</p><button type="button" onClick={reload} className="text-xs font-semibold text-violet underline">Refresh</button></div>
      <p className="mt-1 text-xs text-mute">No real email is sent in development. Messages the backend would send appear here.</p>
      {loading && <p className="mt-2">Loading…</p>}
      <ul className="mt-2 space-y-2">{(data ?? []).slice(0, 4).map((m) => <li key={m.id} className="rounded-xl border border-line bg-surface p-2.5"><p className="font-semibold">{m.subject}</p><p className="text-xs text-mute">To {m.to}</p>{m.link && <Link to={m.link} className="mt-1 inline-block font-semibold text-violet underline decoration-violet/30 decoration-2 underline-offset-4 hover:text-violet-deep hover:decoration-violet">Open link from this email</Link>}</li>)}</ul>
      {data?.length === 0 && <p className="mt-2 text-mute">No messages yet.</p>}
    </aside>
  );
}
export const DevMailbox = () => (env.useMock ? <Inner /> : null);
