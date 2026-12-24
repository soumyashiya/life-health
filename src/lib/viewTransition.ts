import { flushSync } from "react-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { View } from "../hooks/useRouter";
import { prefersReducedMotion } from "./motion";

/* Route transitions and scroll restoration for the hash router (2026-12-24).

   Two jobs, both done here so `useRouter` stays a parser plus a state setter:

   1. **A real cross-fade between pages.** The browser's View Transitions API
      snapshots the old page, lets React commit the new one, and fades between
      the two — so there is never a frame of bare white between routes, and no
      unmount is delayed behind an animation (which is what breaks back/forward
      in hand-rolled exit transitions). Where the API is missing the caller
      falls back to the enter-only GSAP rise in `App.tsx`.

   2. **Scroll restoration.** Every navigation used to jump to the top,
      including Back. Each history entry now carries a key in `history.state`;
      the scroll position is saved under the outgoing entry's key and restored
      when an entry that already has a key is revisited. A fresh navigation has
      no key yet, so it still starts at the top. */

/** What counts as "a different page". A shop filter, a Science `?s=` section
 *  or a home anchor changes the hash but not this key — and must not replay
 *  the page transition. */
export function viewKey(view: View): string {
  switch (view.name) {
    case "product":
      return `product:${view.id}`;
    case "policy":
      return `policy:${view.slug}`;
    case "payment-capture":
      return `payment-capture:${view.token}`;
    default:
      return view.name;
  }
}

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

export function supportsViewTransitions(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof (document as TransitionDocument).startViewTransition === "function"
  );
}

/** True while a browser cross-fade is carrying the route change, so the GSAP
 *  fallback in `App.tsx` stands down instead of animating the page twice. */
let transitioning = false;
export function isViewTransitioning(): boolean {
  return transitioning;
}

/** Commit a route change, cross-faded when it is a different page and the
 *  browser can do it. `update` sets the router state and is flushed
 *  synchronously, so the new view is in the DOM both for the browser's snapshot
 *  and for `after`, which positions the scroll against the new page's height. */
export function commitRoute(changedPage: boolean, update: () => void, after: () => void): void {
  const run = () => {
    flushSync(update);
    after();
  };
  const doc = document as TransitionDocument;
  if (!changedPage || prefersReducedMotion() || !doc.startViewTransition) {
    run();
    return;
  }
  transitioning = true;
  let ran = false;
  const done = () => {
    transitioning = false;
  };
  try {
    const transition = doc.startViewTransition(() => {
      ran = true;
      run();
    });
    transition.finished.then(done, done);
  } catch {
    // A transition that cannot start must never cost the navigation itself.
    done();
    if (!ran) run();
  }
}

/* ---- scroll restoration ---- */

const positions = new Map<string, number>();
let currentKey = "";
let counter = 0;

const newKey = () => `${Date.now().toString(36)}-${(counter += 1)}`;

const stateKey = (): string | null => {
  const state = history.state as { routeKey?: string } | null;
  return state && typeof state.routeKey === "string" ? state.routeKey : null;
};

/** Call once on mount: take over from the browser's own restoration (which
 *  runs before React has rendered the page it is restoring into) and make
 *  sure the entry we loaded on has a key. */
export function initScrollMemory(): void {
  /* **Through ScrollTrigger, not by assigning `history.scrollRestoration`.**
     ScrollTrigger flips that property to "manual" for the length of every
     refresh and then puts back the mode *it* remembers — "auto" — so a plain
     assignment here is undone by the first refresh. With "auto" the browser
     restores the scroll itself before `hashchange` fires, and `rememberScroll`
     then files the incoming page's position under the outgoing page's key:
     every Back landed one entry out. `clearScrollMemory("manual")` changes the
     mode ScrollTrigger restores to. */
  ScrollTrigger.clearScrollMemory("manual");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  currentKey = stateKey() ?? newKey();
  if (!stateKey()) {
    history.replaceState({ ...(history.state ?? {}), routeKey: currentKey }, "");
  }
}

/** Save where the outgoing entry was scrolled to. Call before the view swaps. */
export function rememberScroll(): void {
  if (currentKey) positions.set(currentKey, window.scrollY);
}

/** After the URL has changed: returns the scroll position to restore when the
 *  entry is one we have been to (Back / Forward), or `null` for a fresh
 *  navigation — which is also given its key here. */
export function resolveEntry(): number | null {
  const existing = stateKey();
  if (existing) {
    currentKey = existing;
    return positions.get(existing) ?? 0;
  }
  currentKey = newKey();
  history.replaceState({ ...(history.state ?? {}), routeKey: currentKey }, "");
  return null;
}

/** Key for an entry the router is about to push itself (the bare-URL home). */
export function claimNewEntry(): { routeKey: string } {
  currentKey = newKey();
  return { routeKey: currentKey };
}
