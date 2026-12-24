import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";

/* Feedback popups for actions whose inline message can be off screen or gone
   a moment later: an item removed from the cart (with Undo), a subscribe form,
   a promo code. They do NOT replace the inline messages — those stay where the
   form is, for screen readers and for anyone looking at the form. A toast
   never takes focus and never locks the page. */

type Tone = "success" | "error" | "info";
type ToastInput = { message: string; tone?: Tone; action?: { label: string; onClick: () => void } };
type Toast = ToastInput & { id: number; leaving: boolean };

const ToastContext = createContext<((t: ToastInput) => void) | null>(null);

const SHOW_MS = 4200;
const EXIT_MS = 260;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    window.setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), EXIT_MS);
  }, []);

  const push = useCallback(
    (input: ToastInput) => {
      const id = nextId.current++;
      /* Three at most: a fourth pushes the oldest out rather than stacking a
         wall of pills over the bottom of a phone screen. */
      setToasts((all) => [...all.slice(-2), { ...input, id, leaving: false }]);
      window.setTimeout(() => dismiss(id), SHOW_MS);
    },
    [dismiss],
  );

  const value = useMemo(() => push, [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={clsx("toast", `toast--${t.tone ?? "info"}`, t.leaving && "is-leaving")}>
              <span className="toast__icon" aria-hidden>
                {t.tone === "error" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 7v6M12 17h.01" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
              </span>
              <span className="toast__msg">{t.message}</span>
              {t.action && (
                <button
                  type="button"
                  className="toast__action"
                  onClick={() => {
                    t.action?.onClick();
                    dismiss(t.id);
                  }}
                >
                  {t.action.label}
                </button>
              )}
              <button type="button" className="toast__close" onClick={() => dismiss(t.id)} aria-label="Dismiss">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M7 7l10 10M17 7L7 17" />
                </svg>
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  /* Outside the provider (never in this app) a toast is simply dropped. */
  return ctx ?? (() => {});
}
