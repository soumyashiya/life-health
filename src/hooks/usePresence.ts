import { useEffect, useState } from "react";

/* Keeps an overlay mounted for its exit animation. The older modals rendered
   as `open && <div>`, so closing removed them on the same frame and only the
   entrance ever animated. `leaving` is true for `exitMs` after `open` goes
   false — the CSS plays the reverse keyframe on `.is-leaving` — then the node
   unmounts. */
export function usePresence(open: boolean, exitMs = 300) {
  const [mounted, setMounted] = useState(open);
  /* Mount during render, React's pattern for state derived from a prop, so
     the overlay appears on the same commit that opened it. */
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open || !mounted) return;
    const t = window.setTimeout(() => setMounted(false), exitMs);
    return () => window.clearTimeout(t);
  }, [open, mounted, exitMs]);

  return { mounted, leaving: mounted && !open };
}
