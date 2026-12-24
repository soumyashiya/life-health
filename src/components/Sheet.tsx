import { useEffect, useId, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { useOverlay } from "../hooks/useOverlay";

/* The one overlay primitive for new surfaces: quick view, filter & sort, the
   image viewer and confirm dialogs. It owns what every overlay needs —
   enter/exit transitions, scrim, scroll lock, Escape, focus trap — so each use
   only supplies content.

   - `sheet`  : a bottom sheet on phones (≤767), a centred modal above that.
   - `dialog` : a small centred card at every width (confirmations).
   - `viewer` : full screen on a dark ground (image preview).

   It renders through a portal into <body>. Several bands animate a
   `transform` on an ancestor, and a fixed element inside a transformed parent
   is positioned against that parent, not the viewport — which is how a modal
   ends up scrolled half off-screen on iOS. */

type Variant = "sheet" | "dialog" | "viewer";

type Props = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Visually hide the title (it still names the dialog). */
  hideTitle?: boolean;
  variant?: Variant;
  className?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** `alertdialog` for confirmations, so screen readers announce it as one. */
  role?: "dialog" | "alertdialog";
  initialFocus?: React.RefObject<HTMLElement | null>;
};

const EXIT_MS = 360;

export function Sheet({
  open,
  onClose,
  title,
  hideTitle,
  variant = "sheet",
  className,
  children,
  footer,
  role = "dialog",
  initialFocus,
}: Props) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<{ y: number; t: number } | null>(null);

  /* Mount on open during render (React's pattern for deriving state from a
     prop) — the exit needs the node to outlive `open`, so it cannot simply be
     `open && <div>`. */
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    if (open) {
      /* Reading a layout property flushes the closed styles, so the browser has
         a "from" state to transition out of. Without it iOS Safari can batch
         the mount and the class flip into one style pass and skip the slide.
         Then one frame later the class flips. */
      void panel.current?.offsetHeight;
      const r = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(r);
    }
    const r = requestAnimationFrame(() => {
      setShown(false);
      setDrag(0);
    });
    const t = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => {
      cancelAnimationFrame(r);
      window.clearTimeout(t);
    };
  }, [open, mounted]);

  useOverlay(open, onClose, panel, { initialFocus });

  /* Drag the handle down to dismiss — phones only in practice, since the
     handle is hidden above 767. Pointer events cover iOS and Android alike. */
  const onDown = (e: PointerEvent) => {
    if (variant !== "sheet") return;
    dragStart.current = { y: e.clientY, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragStart.current) return;
    setDrag(Math.max(0, e.clientY - dragStart.current.y));
  };
  const onUp = (e: PointerEvent) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (!start) return;
    const dy = Math.max(0, e.clientY - start.y);
    const speed = dy / Math.max(1, performance.now() - start.t);
    if (dy > 110 || speed > 0.6) onClose();
    else setDrag(0);
  };

  if (!mounted) return null;

  return createPortal(
    <div
      className={clsx("sheet", `sheet--${variant}`, shown && "is-shown", drag > 0 && "is-dragging", className)}
      data-lenis-prevent
    >
      <div className="sheet__scrim" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        className="sheet__panel"
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={drag ? { translate: `0 ${drag}px` } : undefined}
      >
        <div
          className="sheet__grab"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <span className="sheet__handle" aria-hidden />
          <div className="sheet__head">
            <h2 id={titleId} className={clsx("sheet__title", hideTitle && "sr-only")}>
              {title}
            </h2>
            <button
              type="button"
              className="sheet__close"
              onClick={onClose}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Close"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
        <div className="sheet__body">{children}</div>
        {footer && <div className="sheet__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/* A confirmation built on the dialog variant. The safe action is focused
   first, so a stray Enter cancels rather than confirms. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  danger,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <Sheet
      open={open}
      onClose={onCancel}
      title={title}
      variant="dialog"
      role="alertdialog"
      initialFocus={cancelRef}
      footer={
        <>
          <button ref={cancelRef} type="button" className="sheet__btn sheet__btn--ghost" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={clsx("sheet__btn", danger ? "sheet__btn--danger" : "sheet__btn--primary")}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="sheet__message">{message}</p>
    </Sheet>
  );
}
