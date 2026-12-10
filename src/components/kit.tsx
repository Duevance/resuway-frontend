// Reusable UI foundation: toast, modal, form controls, tabs, and loading/empty/error states.
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import { X, Loader2, Inbox, AlertCircle } from "lucide-react";

type ToastAction = { label: string; to: string };
type ToastItem = { id: number; msg: string; action?: ToastAction };
const ToastCtx = createContext<(msg: string, action?: ToastAction) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((msg: string, action?: ToastAction) => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s, { id, msg, action }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), action ? 8000 : 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:left-auto lg:right-6 lg:items-end">
        {items.map((t) => <p key={t.id} className="rise pointer-events-auto flex max-w-md items-start gap-3 rounded-xl bg-night px-4 py-3 text-sm leading-snug text-white shadow-pop ring-1 ring-white/10"><span aria-hidden className="mt-[0.4rem] h-2 w-2 shrink-0 rounded-full bg-teal shadow-[0_0_0_3px_rgb(15_181_164/0.3)]" /><span>{t.msg}{t.action && <> <Link to={t.action.to} className="font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">{t.action.label}</Link></>}</span></p>)}
      </div>
    </ToastCtx.Provider>
  );
}

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null); const id = useId();
  const closeRef = useRef(onClose); closeRef.current = onClose; // latest handler without re-running the focus effect
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && ref.current) { // keep focus inside the dialog
        const f = ref.current.querySelectorAll<HTMLElement>("button,a[href],input,select,textarea");
        if (!f.length) return; const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; prev?.focus(); };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fade fixed inset-0 z-50 flex items-end justify-center bg-scrim/60 backdrop-blur-[4px] sm:items-center sm:p-6" onMouseDown={() => closeRef.current()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id} onMouseDown={(e) => e.stopPropagation()} className="sheet flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-2xl border border-line bg-surface shadow-pop sm:max-h-[min(90dvh,48rem)] sm:rounded-2xl overflow-hidden">
        <div className="relative flex items-start justify-between gap-4 border-b border-line bg-wash px-5 py-4 sm:px-6"><span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand" /><h2 id={id} className="font-display text-xl leading-tight">{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={() => closeRef.current()} className="-mr-1.5 -mt-1 rounded-lg p-1.5 text-mute transition-colors hover:bg-surface/70 hover:text-ink"><X aria-hidden className="h-5 w-5" /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

const control = "w-full rounded-lg border border-field bg-surface px-3 py-2.5 text-sm text-ink shadow-xs transition-[border-color,box-shadow] placeholder:text-mute/60 hover:border-violet/60 focus-visible:border-violet focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-violet/20 disabled:cursor-not-allowed disabled:bg-paper2 disabled:text-mute aria-[invalid=true]:border-ember aria-[invalid=true]:focus-visible:ring-ember/20";
const chevron = "appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%238a85b8' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 8 5 5 5-5'/%3E%3C/svg%3E\")] bg-[length:1.1rem] bg-[position:right_0.7rem_center] bg-no-repeat pr-9";

type FieldProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
};

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode | ((p: FieldProps) => ReactNode);
}) {
  const id = useId();
  const d = error ? `${id}-e` : hint ? `${id}-h` : undefined;

  const fieldProps: FieldProps = {
    id,
    "aria-invalid": !!error,
    "aria-describedby": d,
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>

      {typeof children === "function"
        ? children(fieldProps)
        : children}

      {error ? (
        <p id={`${id}-e`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-ember"><span aria-hidden className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-h`} className="mt-1.5 text-xs text-mute">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`${control} ${p.className ?? ""}`} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={`${control} ${p.className ?? ""}`} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`${control} ${chevron} ${p.className ?? ""}`} />;

export const Spinner = ({ label = "Loading" }: { label?: string }) => <span role="status" className="inline-flex items-center gap-2 text-sm text-mute"><Loader2 aria-hidden className="h-4 w-4 animate-spin text-violet" />{label}</span>;
export const EmptyState = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) =>
  <div className="route-bg rounded-2xl border border-dashed border-violet/30 bg-surface/70 px-6 py-12 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand shadow-glow"><Inbox aria-hidden className="h-5 w-5 text-white" /></span><p className="mt-3 font-display text-lg">{title}</p><p className="mx-auto mt-1 max-w-sm text-sm text-mute">{children}</p>{action && <div className="mt-4">{action}</div>}</div>;
export const ErrorState = ({ title, children }: { title: string; children?: ReactNode }) =>
  <div role="alert" className="flex gap-3 rounded-xl border border-ember/25 bg-emberbg p-4 text-sm"><AlertCircle aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" /><div><p className="font-semibold text-ink">{title}</p><p className="mt-0.5 text-mute">{children}</p></div></div>;

export function Tabs({ label, tabs, active, onActive }: { label: string; tabs: { id: string; label: string; content: ReactNode }[]; active?: number; onActive?: (i: number) => void }) {
  const [own, setOwn] = useState(0); const i = active ?? own; const setI = (n: number) => { setOwn(n); onActive?.(n); }; const base = useId(); const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent) => {
    const n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (n >= 0) { e.preventDefault(); setI(n); refs.current[n]?.focus(); }
  };
  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKey} className="flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {tabs.map((t, k) => <button key={t.id} ref={(el) => { refs.current[k] = el; }} role="tab" id={`${base}-t${k}`} aria-selected={i === k} aria-controls={`${base}-p${k}`} tabIndex={i === k ? 0 : -1} onClick={() => setI(k)}
          className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors ${i === k ? "border-violet text-violet" : "border-transparent text-mute hover:border-edge hover:text-ink"}`}>{t.label}</button>)}
      </div>
      <div role="tabpanel" id={`${base}-p${i}`} aria-labelledby={`${base}-t${i}`} className="mt-6">{tabs[i].content}</div>
    </div>
  );
}
