import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import {
  learnPanel,
  navEntries,
  shopPanel,
  supportPanel,
  utilityLinks,
  type NavId,
  type NavLink,
  type NavRow,
} from "../data/navigation";
import { projects, site } from "../data/site";
import { researchAreas, researchAreaHref } from "../data/research";
import { parse, useRouter, type View } from "../hooks/useRouter";
import { useAuth } from "../hooks/useAuth";

type Props = {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
};

type Panel = {
  rows: NavRow[];
  groupLabel?: string;
  groupLinks?: NavLink[];
  allLink?: NavLink;
};

const PANELS: Record<NavId, Panel> = {
  shop: shopPanel,
  learn: learnPanel,
  support: supportPanel,
};

/* What a row is called inside each sub-panel. */
const ROW_LABEL: Record<NavId, string> = {
  shop: "Products",
  learn: "Learn",
  support: "Help",
};

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

/** Does `href` point at the page currently on screen? */
function isCurrent(href: string, view: View): boolean {
  if (href === "#home") return view.name === "home";
  if (!href.startsWith("#/")) return false;
  const v = parse(href);
  if (v.name !== view.name) return false;
  switch (v.name) {
    case "shop":
      return (v.research ?? null) === ((view as typeof v).research ?? null);
    case "science":
      return (v.section ?? null) === ((view as typeof v).section ?? null);
    case "product":
      return v.id === (view as typeof v).id;
    case "policy":
      return v.slug === (view as typeof v).slug;
    default:
      return true;
  }
}

/**
 * Mobile navigation — rebuilt 2026-12-23 to a premium-app reference: a panel
 * that slides in from the left over a dimmed page, a search field with live
 * product suggestions, and drill-down sub-panels ("‹ Shop") instead of
 * accordions. Every link comes from `data/navigation.ts`, as before.
 */
export function MobileNav({ open, onClose, onNavigate }: Props) {
  const { view } = useRouter();
  const { account } = useAuth();
  const [level, setLevel] = useState<NavId | null>(null);
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const backRef = useRef<HTMLButtonElement | null>(null);
  const drag = useRef<{ x: number; y: number; dx: number } | null>(null);
  const [dragX, setDragX] = useState(0);

  const close = useCallback(() => {
    onClose();
    // Reset once the panel has slid away, so it reopens at the top level.
    window.setTimeout(() => {
      setLevel(null);
      setQuery("");
    }, 400);
  }, [onClose]);

  const go = (href: string) => {
    onNavigate(href);
    window.setTimeout(() => {
      setLevel(null);
      setQuery("");
    }, 400);
  };

  /* Focus: the close button on open, back into the sub-panel on drill-down. */
  useEffect(() => {
    if (open) window.setTimeout(() => closeRef.current?.focus(), 60);
  }, [open]);
  useEffect(() => {
    if (level) window.setTimeout(() => backRef.current?.focus(), 60);
  }, [level]);

  /* Escape steps back a level, then closes; Tab stays inside the panel. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (level) setLevel(null);
        else close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = [
        ...panelRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input",
        ),
      ].filter((el) => el.offsetParent !== null && !el.closest("[inert]"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, level, close]);

  /* Swipe the panel back to the left edge to close it. */
  const onTouchStart = (e: React.TouchEvent) => {
    drag.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0 };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.touches[0].clientX - d.x;
    const dy = e.touches[0].clientY - d.y;
    if (Math.abs(dy) > Math.abs(dx) && d.dx === 0) {
      drag.current = null; // a vertical scroll, not a swipe
      return;
    }
    d.dx = Math.min(0, dx);
    setDragX(d.dx);
  };
  const onTouchEnd = () => {
    const d = drag.current;
    drag.current = null;
    setDragX(0);
    if (d && d.dx < -70) close();
  };

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      q
        ? projects.filter((p) =>
            [p.title, p.sector, p.summary].join(" ").toLowerCase().includes(q),
          )
        : [],
    [q],
  );

  const link = (l: NavLink, className: string, children?: React.ReactNode) => {
    const current = isCurrent(l.href, view);
    return (
      <a
        className={clsx(className, current && "is-current")}
        href={l.href}
        aria-current={current ? "page" : undefined}
        onClick={(e) => {
          e.preventDefault();
          go(l.href);
        }}
      >
        {children ?? l.label}
      </a>
    );
  };

  const sub = level ? PANELS[level] : null;
  const subEntry = navEntries.find((e) => e.id === level);

  return (
    <div
      className={clsx("mnav", open && "is-open")}
      aria-hidden={!open}
      inert={!open}
    >
      <div className="mnav__scrim" onClick={close} aria-hidden />

      <div
        className="mnav__panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        style={dragX ? { translate: `${dragX}px 0`, transition: "none" } : undefined}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="mnav__head">
          <span className="mnav__brand">
            {site.brandMark} <span>{site.brandSub}</span>
          </span>
          <button
            type="button"
            className="mnav__close"
            onClick={close}
            aria-label="Close menu"
            ref={closeRef}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <label className="mnav__search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search products</span>
          <input
            type="search"
            placeholder="Search products"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLevel(null);
            }}
            enterKeyHint="search"
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) go(`#/product/${results[0].id}`);
            }}
          />
          {query && (
            <button
              type="button"
              className="mnav__search-clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </label>

        <div className="mnav__body">
          {q ? (
            /* ---------- search results ---------- */
            <div className="mnav__view mnav__view--search" data-lenis-prevent>
              <p className="mnav__label mono" aria-live="polite">
                {results.length
                  ? `${results.length} product${results.length === 1 ? "" : "s"}`
                  : "No products match"}
              </p>
              {results.length > 0 ? (
                <ul className="mnav__tiles">
                  {results.map((p) => (
                    <li key={p.id}>
                      {link(
                        { label: p.title, href: `#/product/${p.id}` },
                        "mnav__tile",
                        <>
                          <span className="mnav__tile-media">
                            <img src={p.image} alt="" loading="eager" decoding="async" />
                          </span>
                          <span className="mnav__tile-name">{p.title}</span>
                          <span className="mnav__tile-price">{usd(p.price)}</span>
                        </>,
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="mnav__chips">
                  {researchAreas.map((a) => (
                    <li key={a.id}>
                      {link({ label: a.name, href: researchAreaHref(a) }, "mnav__chip")}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className={clsx("mnav__track", level && "is-sub")}>
              {/* ---------- level 1 ---------- */}
              <div className="mnav__view" inert={!!level} data-lenis-prevent>
                <ul className="mnav__list">
                  <li>
                    {link({ label: "Home", href: "#home" }, "mnav__item", (
                      <>
                        <span>Home</span>
                      </>
                    ))}
                  </li>
                  {navEntries.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        className={clsx(
                          "mnav__item",
                          PANELS[entry.id].rows.some((r) => isCurrent(r.href, view)) && "is-current",
                        )}
                        onClick={() => setLevel(entry.id)}
                        aria-haspopup="true"
                      >
                        <span>{entry.label}</span>
                        <svg className="mnav__chev" viewBox="0 0 24 24" fill="none" aria-hidden>
                          <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>

                <p className="mnav__label mono">Shop by line</p>
                <ul className="mnav__chips">
                  {researchAreas.map((a) => (
                    <li key={a.id}>
                      {link({ label: a.name, href: researchAreaHref(a) }, "mnav__chip")}
                    </li>
                  ))}
                </ul>

                <div className="mnav__foot">
                  {link(
                    account
                      ? { label: "My account", href: "#/account" }
                      : { label: "Sign in", href: "#/login" },
                    "mnav__foot-link",
                  )}
                  {utilityLinks.map((l) => (
                    <span key={l.href}>{link(l, "mnav__foot-link")}</span>
                  ))}
                </div>
              </div>

              {/* ---------- level 2: the chosen panel ---------- */}
              <div className="mnav__view mnav__view--sub" inert={!level} data-lenis-prevent>
                {sub && subEntry && (
                  <>
                    <button
                      type="button"
                      className="mnav__back"
                      onClick={() => setLevel(null)}
                      ref={backRef}
                    >
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="m15 6-6 6 6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>{subEntry.label}</span>
                    </button>

                    <p className="mnav__label mono">{ROW_LABEL[subEntry.id]}</p>
                    <ul className="mnav__rows">
                      {sub.rows.map((row) => (
                        <li key={row.id}>
                          {link(
                            { label: row.label, href: row.href },
                            "mnav__row",
                            <>
                              <span className="mnav__row-thumb">
                                <img
                                  src={row.image}
                                  alt=""
                                  loading="eager"
                                  decoding="async"
                                  style={row.imagePosition ? { objectPosition: row.imagePosition } : undefined}
                                />
                              </span>
                              <span className="mnav__row-text">
                                <span className="mnav__row-label">{row.label}</span>
                                <span className="mnav__row-meta">{row.meta}</span>
                              </span>
                            </>,
                          )}
                        </li>
                      ))}
                    </ul>

                    {sub.groupLinks && (
                      <>
                        <p className="mnav__label mono">{sub.groupLabel}</p>
                        <ul className="mnav__links">
                          {sub.groupLinks.map((l) => (
                            <li key={l.href}>{link(l, "mnav__link")}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    {sub.allLink && link(sub.allLink, "mnav__all")}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
