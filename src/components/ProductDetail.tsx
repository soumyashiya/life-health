import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { projects, site } from "../data/site";
import { useRouter } from "../hooks/useRouter";
import { lockScroll } from "../lib/scrollLock";
import { Sheet } from "./Sheet";
import { usePresence } from "../hooks/usePresence";
import { useCart } from "../hooks/useCart";
import { productsKlymeStatusByName } from "../lib/api";

type Props = { id: string };

const formatUsd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

type TabKey = "package" | "storage" | "supply";

const RESEARCH_DISCLAIMER =
  "FOR RESEARCH PURPOSES ONLY. Not intended for human or veterinary use. Not intended to diagnose, treat, cure, or prevent any disease. Products are supplied strictly for laboratory and analytical research conducted by qualified professionals.";

export function ProductDetail({ id }: Props) {
  const product = projects.find((p) => p.id === id);
  const { navigate } = useRouter();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  /* Add-to-cart runs in three visible stages (2026-12-23, client reference):
     idle → adding (a short pulse over the product) → added (a check over the
     product, the button confirms) → idle. The cart is written on the tap
     itself; the stages are feedback only, so nothing waits on the animation. */
  const [stage, setStage] = useState<"idle" | "adding" | "added">("idle");
  const stageTimers = useRef<number[]>([]);
  const added = stage === "added";
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewerSwipe = useRef<number | null>(null);
  const [klymeEligible, setKlymeEligible] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("package");
  const [certOpen, setCertOpen] = useState(false);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const certPresence = usePresence(certOpen);
  const sheetPresence = usePresence(analysisOpen);
  const root = useRef<HTMLDivElement | null>(null);
  /* Phone buy bar (2026-12-23): shown while the main buy row is off screen,
     so price and Add to cart are always one tap away on a long page. */
  const buyRow = useRef<HTMLDivElement | null>(null);
  const [buyHidden, setBuyHidden] = useState(false);
  const swipeX = useRef<number | null>(null);
  const sheetTrigger = useRef<HTMLButtonElement | null>(null);
  const sheetPanel = useRef<HTMLDivElement | null>(null);
  const sheetClose = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    setActiveTab("package");
    // Open the lab analysis automatically every time a product page with lab
    // data is opened; the on-page trigger reopens it after it is closed.
    const hasLab = !!(product && "labAnalysis" in product && product.labAnalysis);
    setAnalysisOpen(hasLab);
    setCertOpen(false);
  }, [id, product]);

  useEffect(() => () => stageTimers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const el = buyRow.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      // Only once the row has been scrolled past or not reached — never while
      // it is on screen, or the page would show two Add buttons at once.
      setBuyHidden(!entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);

  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    const key = product.title.toLowerCase().replace(/\s+/g, " ").trim();
    setKlymeEligible(null);
    productsKlymeStatusByName([product.title])
      .then((res) => {
        if (cancelled) return;
        const settings = res.klyme_settings ?? {};
        setKlymeEligible(!!settings[key]);
      })
      .catch(() => {
        if (!cancelled) setKlymeEligible(false);
      });
    return () => {
      cancelled = true;
    };
  }, [product]);

  useEffect(() => {
    if (!root.current || !product) return;
    const ctx = gsap.context(() => {
      gsap.from(".pdp__media", {
        opacity: 0,
        y: 24,
        duration: 0.9,
        ease: "power3.out",
      });
      gsap.from(".pdp__details > *", {
        opacity: 0,
        y: 20,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.07,
        delay: 0.1,
      });
      gsap.from(".related__card", {
        opacity: 0,
        y: 30,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.08,
        delay: 0.4,
      });
    }, root);
    return () => ctx.revert();
  }, [product]);

  useEffect(() => {
    const anyOpen = certOpen || analysisOpen;
    if (!anyOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (certOpen) setCertOpen(false);
      else if (analysisOpen) setAnalysisOpen(false);
    };
    window.addEventListener("keydown", onKey);
    /* Shared counted lock: Lenis stopped, root locked, iOS rubber-band held. */
    const release = lockScroll();
    return () => {
      window.removeEventListener("keydown", onKey);
      release();
    };
  }, [certOpen, analysisOpen]);

  /* Certificate sheet: focus moves in on open, Tab stays inside, and focus
     returns to the trigger on close (unless the full report took over). */
  useEffect(() => {
    if (!analysisOpen) return;
    sheetClose.current?.focus();
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !sheetPanel.current) return;
      const items = sheetPanel.current.querySelectorAll<HTMLElement>(
        'button, a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onTab);
    const trigger = sheetTrigger.current;
    return () => {
      document.removeEventListener("keydown", onTab);
      if (trigger && !document.querySelector(".cert-modal")) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [analysisOpen]);

  const labAnalysis = useMemo(
    () =>
      product && "labAnalysis" in product
        ? (product as { labAnalysis?: LabAnalysis }).labAnalysis
        : undefined,
    [product]
  );

  const packageContents =
    product && "packageContents" in product
      ? (product as { packageContents?: string[] }).packageContents
      : undefined;
  const storageLogic =
    product && "storageLogic" in product
      ? (product as { storageLogic?: string[] }).storageLogic
      : undefined;
  const supplyChain =
    product && "supplyChain" in product
      ? (product as { supplyChain?: string[] }).supplyChain
      : undefined;
  const safetyProtocol =
    product && "safetyProtocol" in product
      ? (product as { safetyProtocol?: string }).safetyProtocol
      : undefined;

  if (!product) {
    return (
      <section className="container pdp pdp--missing">
        <h1>Product not found</h1>
        <button
          type="button"
          className="pdp__back"
          onClick={() => navigate({ name: "home" })}
        >
          Back to catalogue
        </button>
      </section>
    );
  }

  const gallerySources: string[] =
    "subImages" in product && Array.isArray(product.subImages) && product.subImages.length > 0
      ? product.subImages
      : [product.image];
  const activeImage = gallerySources[activeImageIdx] ?? gallerySources[0];

  const related = projects.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = () => {
    if (stage !== "idle") return;
    addItem(product.id, qty);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stageTimers.current.forEach(clearTimeout);
    if (reduced) {
      setStage("added");
      stageTimers.current = [window.setTimeout(() => setStage("idle"), 1600)];
      return;
    }
    setStage("adding");
    stageTimers.current = [
      window.setTimeout(() => setStage("added"), 700),
      window.setTimeout(() => setStage("idle"), 2300),
    ];
  };

  /* Swipe between gallery images on touch. */
  const onSwipeStart = (e: React.TouchEvent) => {
    swipeX.current = e.touches[0].clientX;
  };
  const onSwipeEnd = (e: React.TouchEvent) => {
    if (swipeX.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) < 40 || gallerySources.length < 2) return;
    const n = gallerySources.length;
    setActiveImageIdx((i) => (dx < 0 ? (i + 1) % n : (i - 1 + n) % n));
  };

  const stepImage = (dir: 1 | -1) => {
    const n = gallerySources.length;
    setActiveImageIdx((i) => (i + dir + n) % n);
  };

  const tabContent: Record<TabKey, string[] | undefined> = {
    package: packageContents,
    storage: storageLogic,
    supply: supplyChain,
  };

  const activeTabItems = tabContent[activeTab];

  return (
    <div className="pdp" ref={root}>
      <div className="container">
        <nav className="pdp__crumbs" aria-label="Breadcrumb">
          <button
            type="button"
            className="pdp__back"
            onClick={() => navigate({ name: "home" })}
            data-cursor
          >
            <span>Back to catalogue</span>
          </button>
          <span className="pdp__crumb-trail mono">
            Catalogue · {product.sector}
          </span>
        </nav>

        <div className="pdp__grid">
          <div className="pdp__gallery">
            <figure
              className="pdp__media"
              onTouchStart={onSwipeStart}
              onTouchEnd={onSwipeEnd}
            >
              {/* A tap opens the full-screen viewer. A swipe does not: the
                  browser fires no click after a touch that moved. */}
              <div className="pdp__media-inner" onClick={() => setViewerOpen(true)}>
                <img
                  key={activeImage}
                  src={activeImage}
                  alt={product.title}
                />
              </div>
              <button
                type="button"
                className="pdp__zoom"
                onClick={() => setViewerOpen(true)}
                aria-label="View image full screen"
                aria-haspopup="dialog"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                  <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
                </svg>
              </button>
              {/* Only over the plain packshot. The detail and lifestyle frames
                  carry their own headline and bullet list, so these corner tags
                  land on composed copy there — "Sealed & tested" sat across the
                  carton artwork, and the top-left tag crowds the headline. */}
              {activeImageIdx === 0 && (
                <>
                  <span className="pdp__media-tag pdp__media-tag--tl">
                    Verified supply
                  </span>
                  <span className="pdp__media-tag pdp__media-tag--br">
                    Sealed & tested
                  </span>
                </>
              )}
              <span className={`pdp__stage pdp__stage--${stage}`} aria-hidden>
                <span className="pdp__stage-rings">
                  <span />
                  <span />
                  <span />
                  <svg className="pdp__stage-bag" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M6 7h12l-1 12H7L6 7Z" />
                    <path d="M9 7a3 3 0 0 1 6 0" />
                  </svg>
                </span>
                <span className="pdp__stage-done">
                  <span className="pdp__stage-check">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  <span className="pdp__stage-label">Added</span>
                </span>
              </span>
              {gallerySources.length > 1 && (
                <span className="pdp__media-count mono" aria-hidden>
                  {activeImageIdx + 1} / {gallerySources.length}
                </span>
              )}
            </figure>
            {gallerySources.length > 1 && (
              <div className="pdp__thumbs" role="tablist" aria-label="Product images">
                {gallerySources.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    role="tab"
                    aria-selected={activeImageIdx === i}
                    className={`pdp__thumb${activeImageIdx === i ? " pdp__thumb--active" : ""}`}
                    onClick={() => setActiveImageIdx(i)}
                  >
                    <img src={src} alt={`${product.title} view ${i + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pdp__details">
            <div className="pdp__heading">
              <span className="eyebrow">{product.sector}</span>
              <h1 className="pdp__title">{product.title} (R&amp;D Only)</h1>
              <p className="pdp__price">{formatUsd(product.price)}</p>
              {klymeEligible && (
                <span className="pdp__badge mono">
                  Klyme card checkout available
                </span>
              )}
            </div>

            <p className="pdp__summary">{product.description}</p>

            {safetyProtocol && (
              <p className="pdp__safety">
                <strong>Safety Protocol:</strong> {safetyProtocol}
              </p>
            )}

            <p className="pdp__disclaimer" role="note">
              {RESEARCH_DISCLAIMER}
            </p>

            {labAnalysis && (
              <>
                <div className="pdp__cert-actions">
                  <button
                    type="button"
                    className="pdp__cert-link"
                    onClick={() => setCertOpen(true)}
                    data-cursor
                    aria-haspopup="dialog"
                  >
                    <span className="pdp__cert-link-dot" aria-hidden />
                    View Janoshik Analytical Report
                  </button>
                  <button
                    ref={sheetTrigger}
                    type="button"
                    className="pdp__cert-link pdp__cert-link--quiet"
                    onClick={() => setAnalysisOpen(true)}
                    data-cursor
                    aria-haspopup="dialog"
                  >
                    Read the batch certificate
                  </button>
                </div>

                <section className="lab" aria-label="Lab analysis">
                  <header className="lab__head">
                    <h3 className="lab__title">Janoshik Third-Party Lab Analysis</h3>
                    <p className="lab__sub">
                      Independently tested and verified by {labAnalysis.lab}.
                    </p>
                  </header>
                  <dl className="lab__meta">
                    <div className="lab__meta-item">
                      <dt>Batch Number</dt>
                      <dd>{labAnalysis.batchNumber}</dd>
                    </div>
                    <div className="lab__meta-item">
                      <dt>Fill Volume</dt>
                      <dd>{labAnalysis.fillVolume}</dd>
                    </div>
                    {labAnalysis.purity && (
                      <div className="lab__meta-item">
                        <dt>Purity</dt>
                        <dd>{labAnalysis.purity}</dd>
                      </div>
                    )}
                  </dl>
                  {/* The cells carry their column heading as `data-label` and the
                      ARIA roles are restated: ≤480px the CSS stacks each row into
                      a label/value block, and `display: block` strips a table's
                      implicit semantics. Three columns cannot fit a phone — the
                      wrap was a 170px sideways-scrolling window at 320. */}
                  <div className="lab__table-wrap">
                    <table className="lab__table" role="table">
                      <thead>
                        <tr>
                          <th scope="col">Compound</th>
                          <th scope="col">Concentration</th>
                          <th scope="col">Verified Content</th>
                        </tr>
                      </thead>
                      <tbody role="rowgroup">
                        {labAnalysis.compounds.map((c) => (
                          <tr key={c.name} role="row">
                            <td role="cell" data-label="Compound">{c.name}</td>
                            <td role="cell" data-label="Concentration">
                              {c.concentration}
                            </td>
                            <td role="cell" data-label="Verified content">
                              {c.verified}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="lab__note">
                    Concentration is measured per ml; verified content reflects
                    the total assayed mass across the stated fill volume.
                  </p>
                </section>
              </>
            )}

            {(packageContents || storageLogic || supplyChain) && (
              <div className="pdp__tabs">
                <div className="pdp__tabs-nav" role="tablist" aria-label="Product details">
                  {packageContents && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "package"}
                      className={`pdp__tab${activeTab === "package" ? " pdp__tab--active" : ""}`}
                      onClick={() => setActiveTab("package")}
                    >
                      Package Contents
                    </button>
                  )}
                  {storageLogic && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "storage"}
                      className={`pdp__tab${activeTab === "storage" ? " pdp__tab--active" : ""}`}
                      onClick={() => setActiveTab("storage")}
                    >
                      Storage Logic
                    </button>
                  )}
                  {supplyChain && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "supply"}
                      className={`pdp__tab${activeTab === "supply" ? " pdp__tab--active" : ""}`}
                      onClick={() => setActiveTab("supply")}
                    >
                      Supply Chain
                    </button>
                  )}
                </div>
                {activeTabItems && (
                  <ul className="pdp__tab-panel" role="tabpanel">
                    {activeTabItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <dl className="pdp__specs">
              {product.specs.map((s) => (
                <div className="pdp__spec" key={s.label}>
                  <dt className="mono">{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="pdp__buy" ref={buyRow}>
              <div
                className="pdp__qty"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  className="pdp__qty-btn"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="pdp__qty-value" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  className="pdp__qty-btn"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className={`pdp__add pdp__add--${stage}${added ? " is-added" : ""}`}
                aria-busy={stage === "adding"}
                onClick={handleAdd}
                aria-live="polite"
                data-cursor
              >
                <span>
                  {stage === "adding" ? "Adding…" : added ? "Added to cart" : "Add to cart"}
                </span>
                <svg className="pdp__add-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </button>
            </div>

            <p className="pdp__disclaimer pdp__disclaimer--buy" role="note">
              {RESEARCH_DISCLAIMER}
            </p>
          </div>
        </div>

        <div
          className={buyHidden ? "pdp__sticky is-visible" : "pdp__sticky"}
          aria-hidden={!buyHidden}
        >
          <div className="pdp__sticky-info">
            <span className="pdp__sticky-name">{product.title}</span>
            <span className="pdp__sticky-price">
              {formatUsd(product.price * qty)}
              {qty > 1 && <span className="mono"> · {qty} units</span>}
            </span>
          </div>
          <button
            type="button"
            className={`pdp__sticky-add${added ? " is-added" : ""}`}
            aria-busy={stage === "adding"}
            onClick={handleAdd}
            tabIndex={buyHidden ? 0 : -1}
          >
            {stage === "adding" ? "Adding…" : added ? "Added" : "Add to cart"}
          </button>
        </div>

        <section className="related">
          <header className="related__head">
            <span className="eyebrow">Related</span>
            <h2 className="related__title">You might also need</h2>
          </header>
          <div className="related__grid">
            {related.map((p) => (
              <a
                key={p.id}
                href={`#/product/${p.id}`}
                className="related__card"
                data-cursor
                data-cursor-text="View"
              >
                <div className="related__media">
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    style={{
                      transform:
                        "imageShift" in p && p.imageShift
                          ? `translateX(${p.imageShift})`
                          : undefined,
                    }}
                  />
                </div>
                <div className="related__body">
                  <span className="mono related__sector">{p.sector}</span>
                  <h3 className="related__name">{p.title}</h3>
                  <div className="related__row">
                    <span className="related__price">
                      {formatUsd(p.price)}
                    </span>
                    <span className="related__view">View</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <footer className="pdp__footer-disclaimer">
          <span className="mono">Compliance</span>
          <p role="note">{RESEARCH_DISCLAIMER}</p>
        </footer>
      </div>

      {sheetPresence.mounted && labAnalysis &&
        createPortal(
        <div className={`lab-sheet${sheetPresence.leaving ? " is-leaving" : ""}`} onClick={() => setAnalysisOpen(false)} data-lenis-prevent>
          <div
            ref={sheetPanel}
            className="lab-sheet__paper"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lab-sheet-title"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Restyled 2026-12-01 (requested: better modal styling): a
                burgundy masthead carrying the close control, the product and
                its batch, then the three figures as tiles — purity leads,
                since it is the number the sheet exists for. */}
            <header className="lab-sheet__head">
              <div className="lab-sheet__ref">
                <span className="lab-sheet__issuer">{site.name}</span>
                <h2 id="lab-sheet-title" className="lab-sheet__title">
                  Certificate summary
                </h2>
              </div>
              <button
                ref={sheetClose}
                type="button"
                className="lab-sheet__close"
                onClick={() => setAnalysisOpen(false)}
                aria-label="Close certificate summary"
              >
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              <p className="lab-sheet__product">{product.title}</p>
              <span className="lab-sheet__batch">
                Batch {labAnalysis.batchNumber}
              </span>
            </header>

            <div className="lab-sheet__body">
            <dl className="lab-sheet__facts">
              {labAnalysis.purity && (
                <div className="lab-sheet__fact lab-sheet__fact--key">
                  <dt>Purity</dt>
                  <dd>{labAnalysis.purity}</dd>
                </div>
              )}
              <div className="lab-sheet__fact">
                <dt>Fill volume</dt>
                <dd>{labAnalysis.fillVolume}</dd>
              </div>
              <div className="lab-sheet__fact">
                <dt>Batch</dt>
                <dd>{labAnalysis.batchNumber}</dd>
              </div>
            </dl>

            {/* Same stacking contract as the lab card's table — see the note
                there. The sheet is narrower still (a 321px body at 375), so it
                was the surface that actually overflowed, by 14px at 320. */}
            <table className="lab-sheet__table" role="table">
              <caption className="lab-sheet__caption">Compounds assayed</caption>
              <thead>
                <tr>
                  <th scope="col">Compound</th>
                  <th scope="col">Concentration</th>
                  <th scope="col">Verified content</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {labAnalysis.compounds.map((c) => (
                  <tr key={c.name} role="row">
                    <th scope="row" role="rowheader">{c.name}</th>
                    <td role="cell" data-label="Concentration">
                      {c.concentration}
                    </td>
                    <td role="cell" data-label="Verified content">
                      {c.verified}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="lab-sheet__note">
              Concentration is measured per ml; verified content reflects the
              total assayed mass across the stated fill volume.
            </p>

            <footer className="lab-sheet__foot">
              <span>Analysed independently by {labAnalysis.lab}</span>
              <button
                type="button"
                className="lab-sheet__report"
                onClick={() => {
                  setAnalysisOpen(false);
                  setCertOpen(true);
                }}
              >
                View full report <span aria-hidden>→</span>
              </button>
            </footer>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {certPresence.mounted && labAnalysis &&
        createPortal(
        <div
          className={`cert-modal${certPresence.leaving ? " is-leaving" : ""}`}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={`Janoshik certificate for ${product.title}`}
          onClick={() => setCertOpen(false)}
        >
          <div
            className="cert-modal__panel"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="cert-modal__head">
              <div>
                <span className="mono cert-modal__eyebrow">Certificate of Analysis</span>
                <h2 className="cert-modal__title">
                  {product.title} · Janoshik Report
                </h2>
              </div>
              <button
                type="button"
                className="cert-modal__close"
                onClick={() => setCertOpen(false)}
                aria-label="Close certificate"
              >
                ×
              </button>
            </header>

            <div className="cert-modal__body">
              <div className="cert-modal__meta">
                <div className="cert-modal__meta-item">
                  <span className="mono">Batch</span>
                  <strong>{labAnalysis.batchNumber}</strong>
                </div>
                <div className="cert-modal__meta-item">
                  <span className="mono">Fill Volume</span>
                  <strong>{labAnalysis.fillVolume}</strong>
                </div>
                {labAnalysis.purity && (
                  <div className="cert-modal__meta-item">
                    <span className="mono">Purity</span>
                    <strong>{labAnalysis.purity}</strong>
                  </div>
                )}
                <div className="cert-modal__meta-item">
                  <span className="mono">Lab</span>
                  <strong>{labAnalysis.lab}</strong>
                </div>
              </div>

              <div className="cert-modal__images">
                <figure className="cert-modal__report">
                  <img
                    src={labAnalysis.reportImages[0]}
                    alt={`Janoshik test report for ${product.title}`}
                  />
                  <figcaption className="mono">Full analytical report</figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
      <Sheet
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        title={`${product.title} — image ${activeImageIdx + 1} of ${gallerySources.length}`}
        hideTitle
        variant="viewer"
      >
        <div
          className="viewer"
          onTouchStart={(e) => {
            viewerSwipe.current = e.touches.length === 1 ? e.touches[0].clientX : null;
          }}
          onTouchEnd={(e) => {
            if (viewerSwipe.current === null) return;
            const dx = e.changedTouches[0].clientX - viewerSwipe.current;
            viewerSwipe.current = null;
            if (Math.abs(dx) > 40 && gallerySources.length > 1) stepImage(dx < 0 ? 1 : -1);
          }}
        >
          <img key={activeImage} className="viewer__img" src={activeImage} alt={product.title} />
          {gallerySources.length > 1 && (
            <>
              <button type="button" className="viewer__nav viewer__nav--prev" onClick={() => stepImage(-1)} aria-label="Previous image">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button type="button" className="viewer__nav viewer__nav--next" onClick={() => stepImage(1)} aria-label="Next image">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <div className="viewer__dots" aria-hidden>
                {gallerySources.map((src, i) => (
                  <span key={src} className={i === activeImageIdx ? "is-active" : undefined} />
                ))}
              </div>
            </>
          )}
        </div>
      </Sheet>
    </div>
  );
}

type LabAnalysis = {
  lab: string;
  batchNumber: string;
  fillVolume: string;
  purity?: string;
  compounds: { name: string; concentration: string; verified: string }[];
  reportUrl?: string;
  reportImages: string[];
};
