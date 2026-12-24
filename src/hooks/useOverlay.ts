import { useEffect, useRef, type RefObject } from "react";
import { lockScroll } from "../lib/scrollLock";

/* Shared behaviour for anything that sits over the page: scroll lock, Escape,
   a focus trap, and focus returned to whatever opened it.

   Overlays stack, so only the **topmost** one answers Escape and owns Tab —
   otherwise one keypress closes a confirm dialog *and* the account sheet
   under it. The stack is module state: one page, one stack. */

type Entry = { id: number; close: () => void; panel: RefObject<HTMLElement | null>; trap: boolean };
const stack: Entry[] = [];
let nextId = 1;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const onKeyDown = (e: KeyboardEvent) => {
  const top = stack[stack.length - 1];
  if (!top) return;
  if (e.key === "Escape") {
    e.stopPropagation();
    top.close();
    return;
  }
  if (e.key !== "Tab" || !top.trap || !top.panel.current) return;
  const items = Array.from(top.panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
  if (!items.length) {
    e.preventDefault();
    top.panel.current.focus();
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !top.panel.current.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || !top.panel.current.contains(active))) {
    e.preventDefault();
    first.focus();
  }
};

export type OverlayOptions = {
  /** Element that receives focus on open; defaults to the panel itself. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Lock the page while open (default true). Toasts pass false. */
  lock?: boolean;
  /** Trap Tab inside the panel (default true). */
  trap?: boolean;
  /** Return focus to the opener on close (default true). */
  restoreFocus?: boolean;
};

export function useOverlay(
  open: boolean,
  onClose: () => void,
  panel: RefObject<HTMLElement | null>,
  { initialFocus, lock = true, trap = true, restoreFocus = true }: OverlayOptions = {},
) {
  /* The latest close callback, without re-running the effect (and so
     re-locking and re-focusing) every time a parent re-renders. */
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const entry: Entry = { id: nextId++, close: () => closeRef.current(), panel, trap };
    stack.push(entry);
    if (stack.length === 1) document.addEventListener("keydown", onKeyDown, true);
    const release = lock ? lockScroll() : () => {};

    /* A frame later, so the panel is visible and focusable (it may still be
       `visibility: hidden` on the commit that opened it). */
    const raf = requestAnimationFrame(() => {
      const target = initialFocus?.current ?? panel.current;
      target?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(raf);
      const i = stack.findIndex((s) => s.id === entry.id);
      if (i >= 0) stack.splice(i, 1);
      if (!stack.length) document.removeEventListener("keydown", onKeyDown, true);
      release();
      if (restoreFocus && opener && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [open, lock, trap, restoreFocus, panel, initialFocus]);
}
