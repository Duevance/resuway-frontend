import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, ShieldAlert, ShieldCheck } from "lucide-react";
import { EmptyState, ErrorState, Field, Input, Modal, Select, Textarea, useToast } from "./kit";
import { btn } from "./common";
import { compact, validateRequired, validateUrl } from "../schemas/validation";

export interface FieldSpec { key: string; label: string; type?: "text" | "textarea" | "date" | "url" | "select"; required?: boolean; options?: string[]; hint?: string }
type Rec = Record<string, string>;

export function ConfirmDialog({ open, title, children, onConfirm, onClose }: { open: boolean; title: string; children: React.ReactNode; onConfirm: () => void; onClose: () => void }) {
  return <Modal open={open} title={title} onClose={onClose}><div className="text-mute">{children}</div>
    <div className="mt-6 flex flex-wrap justify-end gap-2"><button type="button" onClick={onClose} className={btn.ghost}>Cancel</button>
      <button type="button" onClick={onConfirm} className={btn.danger}>Delete</button></div></Modal>;
}

function ItemForm({ fields, initial, onSubmit }: { fields: FieldSpec[]; initial: Rec; onSubmit: (v: Rec) => Promise<void> }) {
  const [v, setV] = useState<Rec>(initial); const [errs, setErrs] = useState<Rec>({}); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const x = compact(Object.fromEntries(fields.map((f) => [f.key, (f.required ? validateRequired(v[f.key] ?? "", f.label.toLowerCase()) : "") || (f.type === "url" ? validateUrl(v[f.key] ?? "") : "")])));
    setErrs(x); if (Object.keys(x).length) return; setBusy(true); setErr("");
    try { await onSubmit(v); } catch (z) { setErr(z instanceof Error ? z.message : "Could not save."); setBusy(false); }
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {err && <ErrorState title="Could not save">{err}</ErrorState>}
      {fields.map((f) => <Field key={f.key} label={f.label + (f.required ? "" : " (optional)")} error={errs[f.key]} hint={f.hint}>{(p) =>
        f.type === "textarea" ? <Textarea {...p} rows={3} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
        : f.type === "select" ? <Select {...p} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}>{f.options!.map((o) => <option key={o}>{o}</option>)}</Select>
        : <Input {...p} type={f.type === "date" ? "date" : "text"} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />}</Field>)}
      <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>{busy ? "Saving…" : "Save"}</button>
    </form>
  );
}

/** Generic add / edit / delete list with validation and empty state. Data and persistence are supplied by the caller. */
export function CrudManager<T extends { id: string }>({ noun, items, fields, title, meta, evidenceKey, onCreate, onUpdate, onDelete }: {
  noun: string; items: T[]; fields: FieldSpec[]; title: (i: T) => string; meta: (i: T) => string; evidenceKey?: keyof T & string;
  onCreate: (v: Rec) => Promise<void>; onUpdate: (id: string, v: Rec) => Promise<void>; onDelete: (id: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState<T | "new" | null>(null); const [del, setDel] = useState<T | null>(null); const toast = useToast();
  const init = (i: T | "new"): Rec => (i === "new" ? {} : Object.fromEntries(fields.map((f) => [f.key, String((i as Record<string, unknown>)[f.key] ?? "")])));
  return (
    <div>
      <div className="mb-4 flex justify-end"><button type="button" onClick={() => setEditing("new")} className={`${btn.primary} ${btn.sm}`}><Plus aria-hidden className="h-4 w-4" />Add {noun}</button></div>
      {items.length === 0 ? <EmptyState title={`No ${noun} entries yet`}>Add one once and reuse it in every resume and application.</EmptyState> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card">{items.map((i) => (
          <li key={i.id} className="flex items-start justify-between gap-3 px-4 py-3.5 text-sm transition-colors hover:bg-violetbg/40">
            <div><p className="font-semibold">{title(i)}</p><p className="text-mute">{meta(i)}</p>
              {evidenceKey && (String(i[evidenceKey] ?? "").trim() ? <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-moss"><ShieldCheck aria-hidden className="h-3.5 w-3.5" />Evidence on file</p> : <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-ochre"><ShieldAlert aria-hidden className="h-3.5 w-3.5" />No evidence: unverified</p>)}</div>
            <div className="flex shrink-0 gap-1"><button type="button" aria-label={`Edit ${title(i)}`} onClick={() => setEditing(i)} className="rounded-lg p-2 text-mute transition-colors hover:bg-paper2 hover:text-ink"><Pencil aria-hidden className="h-4 w-4" /></button>
              <button type="button" aria-label={`Delete ${title(i)}`} onClick={() => setDel(i)} className="rounded-lg p-2 transition-colors hover:bg-emberbg"><Trash2 aria-hidden className="h-4 w-4 text-ember" /></button></div></li>))}</ul>)}
      {editing && <Modal open title={editing === "new" ? `Add ${noun}` : `Edit ${noun}`} onClose={() => setEditing(null)}>
        <ItemForm fields={fields} initial={init(editing)} onSubmit={async (v) => { if (editing === "new") await onCreate(v); else await onUpdate(editing.id, v); setEditing(null); toast("Saved"); }} /></Modal>}
      <ConfirmDialog open={!!del} title={`Delete this ${noun} entry?`} onClose={() => setDel(null)} onConfirm={async () => { try { await onDelete(del!.id); toast("Deleted"); setDel(null); } catch (e) { toast(e instanceof Error ? e.message : "Could not delete."); } }}>This cannot be undone. Resumes that use it will no longer include it.</ConfirmDialog>
    </div>
  );
}
