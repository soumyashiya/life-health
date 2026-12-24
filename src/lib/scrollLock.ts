import { getLenis } from "../hooks/useSmoothScroll";

/* One page-scroll lock shared by every overlay (cart, menu, sheets, modals).

   Why a shared, counted lock rather than each overlay toggling a class:
   overlays stack (the certificate sheet opens the full report; a confirm
   dialog opens over the account menu), and the old per-component
   `classList.toggle("scroll-lock")` calls released the page the moment the
   *first* of two overlays closed.

   Three things have to happen for the page to actually hold still:
   1. **Lenis is stopped.** It drives the scroll itself and keeps going through
      `overflow: hidden` (the PartnerModal lesson). A stopped Lenis cancels
      wheel events, so every overlay root carries `data-lenis-prevent` — that
      is what lets its own inner lists scroll with a wheel or trackpad.
   2. **`html.is-scroll-locked`** sets `overflow: hidden` + `overscroll-behavior:
      none` on the root, which is enough on Android and desktop.
   3. **iOS Safari still rubber-bands the page under `overflow: hidden`**, so a
      non-passive `touchmove` listener cancels any touch drag that is not inside
      a box that can genuinely scroll. Inner boxes carry
      `overscroll-behavior: contain` in CSS so reaching their end does not
      chain the gesture out to the page either. Body `position: fixed` was not
      used: it jumps the page to the top and ScrollTrigger re-measures every
      pinned band against a zero scroll position. */

let count = 0;

const canScroll = (el: HTMLElement) => {
  const s = getComputedStyle(el);
  const y = /(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
  const x = /(auto|scroll)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
  return x || y;
};

const onTouchMove = (e: TouchEvent) => {
  if (e.touches.length > 1) return; // leave pinch-zoom alone
  let node = e.target as HTMLElement | null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (canScroll(node)) return;
    node = node.parentElement;
  }
  if (e.cancelable) e.preventDefault();
};

export function lockScroll(): () => void {
  count += 1;
  if (count === 1) {
    getLenis()?.stop();
    document.documentElement.classList.add("is-scroll-locked");
    document.addEventListener("touchmove", onTouchMove, { passive: false });
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    count = Math.max(0, count - 1);
    if (count === 0) {
      document.documentElement.classList.remove("is-scroll-locked");
      document.removeEventListener("touchmove", onTouchMove);
      getLenis()?.start();
    }
  };
}

export const isScrollLocked = () => count > 0;
