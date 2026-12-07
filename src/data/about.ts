import { aboutCopy, projects, site, testimonials, whyUs } from "./site";
/* Generated 2026-10-20 (Magnific) when the page was rebuilt for a shopper.
   The three they replace were made for the **dark theme** — a cyan/violet node
   lattice on near-black, a cool quality-control bench, a case of vials — and
   had been off-palette since the burgundy inversion. These are warm dispatch
   stills instead, which is also what the new copy is about.

   **No printed packaging in any of them** — plain kraft boxes, unbranded
   silver mailers, blank cold packs. Image models garble pack copy, which is
   how two other drops on this site ended up with mangled small print. Keep
   `no text, no labels, no logos, no printed packaging, no branded cartons` in
   any re-prompt. `hero-lattice.webp`, `operations.webp` and `compliance.webp`
   stay on disk, unused. */
/* ⚠ RE-SHOT 2026-10-21 (Magnific, requested: *"create images like home page"*).
   The set this replaces was five **object stills** — a dispatch bench, hands at
   a mailer, stacked boxes, a flat lay, a parcel on a step. Correct, but the
   home view runs **warm backlit lifestyle photography with people** (the
   `shop-categories` window scenes, the `drift` gallery portraits), so the two
   read as different sites. These five are shot in that language: golden window
   light, burgundy/rose/sand, a figure in four of them, seen from behind or with
   the face clear of the product.

   **⚠ ALL FIVE NOW CARRY THE REAL CARTON, COMPOSITED IN (2026-10-21,
   requested: the product in every image should be the ALLUVI box).** Each
   plate was generated holding a **completely blank** box and the catalogue's
   own `spotlight/cartons/p1.webp` — Retatrutide 20mg, a **stocked** lot — was
   mapped onto its face afterwards. Every pixel of printed artwork is real;
   none of it was drawn by a model. This is the Billboard / DocBand method,
   now the project's standard route, and the fourth time it has been used.

   Why it has to be done this way: image models re-draw printed packaging and
   garble it. The earlier take of `preparing` proved it again — it came back
   with a cold pack carrying **garbled blue print**, caught only by cropping it
   at 1:1. **Check any new drop at 1:1 before using it.**

   What this set cost, worth knowing before repeating it:
   - **Box proportions are the whole game, and you cannot prompt your way to
     them.** The carton is 2.17:1. Asking for "22 cm wide and 10 cm tall" gave
     ~1.5; "exactly twice as wide as it is tall" gave **3.34**; the same prompt
     again gave 1.8. Generate a batch and **pick the plate nearest 2.17** — the
     Campaign entry's advice, confirmed. Shipped faces are 1.65–2.45, i.e. up
     to ~30% stretch, which is invisible at render size (Billboard shipped 11%,
     ProductSpotlight 14%).
   - **Measure the face by eye off a grid overlay, not with a detector.** An
     auto largest-bright-region pass kept locking onto backlit windows, and
     tile-level estimates were out by 30%+ every time.
   - **A plate with fingers on the face needs the artwork masked to the blank
     area**, or the carton paints over the thumb and stops reading as held —
     the failure ProductSpotlight documents. The mask keys on *chromaticity*
     (skin is redder than the box) and is **one-sided**: a symmetric window
     also rejects the box's own highlight and leaves a torn white edge.
     Still lifes take `NOMASK=1` — with nothing occluding the face the mask
     only clips the artwork where the box falls into shadow.

   **No open compliance item**, which is rare here: the pack is stocked, so the
   alts name it; the printed copy is the real artwork rather than a model's
   attempt at it; nobody ingests anything and nothing reads as treatment. The
   eight earlier About images stay on disk, unused. */
/* ⚠ RE-SHOT AGAIN 2026-12-01 (Higgsfield `gpt_image_2_6`, requested: the images
   should match the website colour theme). **Nothing about the method changed —
   only the palette.** The 10-21 set below was shot in warm golden-hour light on
   honey wood and pale amber stone, which was right when the home view was the
   reference; against the burgundy-on-white tokens the two read as different
   sites. Sampled off the live set, that set's grounds were orange-amber while
   the page around them is `--brand-primary #8b1e2d` on `--brand-sand #f7f4f2`.

   These five are shot to the tokens: deep burgundy walls and a burgundy front
   door, `--brand-rose #b85a66` linen and textiles, soft sand stone and crisp
   white card, under **neutral diffused daylight**. The negation list carries
   `no warm amber, golden-hour, orange, yellow, honey, sepia or brown grade and
   no orange wood tones` — the model drifts warm otherwise, the same drift the
   imagery rules elsewhere in CLAUDE.md record.

   **⚠ ALL FIVE STILL CARRY THE REAL CARTON, COMPOSITED IN** — Billboard /
   DocBand method, fifth use, and the reason there is still no garbled pack copy
   anywhere on this page. Each plate was generated holding a **completely blank**
   white box and `spotlight/cartons/p1.webp` (Retatrutide 20mg, a **stocked**
   lot) was mapped onto its face afterwards. Verified at 1:1 on two of the five:
   the storage line still reads "Store in a refrigerator (2°C to 8°C)" and the
   dose line "4 doses of 5 mg", because those pixels are the catalogue render
   rather than a model's attempt at it.

   What this pass adds to the notes the 10-21 block already carries:
   - **The face is a general quad now, so the paste is a homography**, not the
     straight overlay the earlier About set used — solve unit-square → quad,
     invert per pixel, and multiply the sampled artwork by the plate's own
     luminance so it picks up the box's light instead of sitting on it as a
     decal. `delivered` leans against its parcel and could not have been done
     any other way.
   - **A threshold detector still cannot find the face, and for a new reason.**
     The 10-21 note says a bright-region pass locks onto backlit windows; on
     these plates the pale sand table, the white parcels and the box are all
     within ~10 levels of each other (sampled: box 226,223,225 vs table
     229,223,220), so brightness and chroma separate nothing. **Measure by eye
     off a grid overlay, then draw the quad back over the plate and look at it**
     — three of the five were out by 10–25px on the first reading and the
     drawn-quad check is what caught it.
   - Box ratios came in at 1.91–2.38 against the carton's 2.18, i.e. ≤14%
     stretch — inside the 1.65–2.45 band this project has already shipped.
   - **`plates/*-blank.webp` are the generated frames before the carton went
     on**, kept unused: the originals live only on Higgsfield and those URLs
     expire, so those files are the only way back to this set. Same reason
     `docband/plate.webp` is kept.

   **No open compliance item, and the four mitigations are unchanged**: the pack
   is stocked so the alts name it; the printed copy is real artwork; nobody
   ingests anything and nothing reads as treatment; and the hero's figure holds
   the carton at chest height with her face clear of it, the line the hero band
   has held since 2026-10-15. The ten earlier About images stay on disk. */
/* ⚠ FOUR OF THE FIVE ARE CLIENT DROPS AS OF 2026-12-04 (requested), saved into
   `assets/about/` named after the section each one belongs to and converted at
   1400w / q82 — `short-catalogue.webp`, `research.webp`, `how-ordering.webp`,
   `ready-to-order.webp` (all 1400x930, so **every intrinsic `height` in
   `AboutPage.tsx` moved to 930**). The jpegs stay beside them untouched. The
   `*-burgundy.webp` set stays on disk and `holding-box-burgundy` is still the
   hero — **no drop was named for it**, and neither unnamed file suits it: the
   hero needs the left half clear for type and both have the pack centred.

   All four picture **stocked** lots, so the alts name the pack: Retatrutide
   20mg under a UV torch (story), a Retatrutide pre-filled pen on linen
   (compliance), Tirzepatide 40mg beside a foil mailer (ordering), and an opened
   Tirzepatide kit (closing). Checked at 1:1 against `products/*-beige.webp`:

   - **The three stills are faithful** — seal, strapline, strength, dose and
     storage lines all match the client's own artwork. The garbled left spine
     ("ALLTIVI") is in the real carton art too, so it is not a re-render tell.
   - **⚠ COMPLIANCE, OPEN — the closing plate's kit lid prints a human body
     diagram.** `ready-to-order.webp` shows the kit open, and its lid carries a
     step-by-step injection sequence plus a **torso marked FRONT / BACK with
     injection sites in blue**. This page's own compliance block, two sections
     above it, reads "Not for human or veterinary consumption", and the note on
     `deliveryPanel` below says imagery here must not read as treatment. The
     kit's own leaflet does say *For Research Use Only · Not for Human Use!*,
     so the artwork argues with itself. Client-directed. **To close it:** crop
     the lid out (the tray fills the lower ~60% of the frame, so a 16/9 cut from
     the bottom keeps the pen and loses the diagram) or use one of the two
     unnamed UV drops instead.
   - Minor, in the drop: the needle caps read *ALUVI* / *ALITYI*. Illegible at
     render size and not worth a pass on its own. */

/* ⚠ THE HERO IS A CLIENT DROP AS OF 2026-12-07 (requested) — `about-banner.jpg`
   saved into `assets/about/`, converted to `about-banner.webp`. The jpeg stays
   beside it untouched, the usual convention. This is the drop the 12-04 note
   above says never arrived. `holding-box-burgundy.webp` is **not orphaned** by
   it — `data/navigation.ts` still reads it as the About dropdown's thumbnail,
   so don't delete it.

   It is **composed for this slot**: a burgundy room with the figure standing
   right and the whole left half clear wall and furniture, which is exactly what
   the directional scrim is built for. Measured on the source, the carton sits
   at **64.8%–81.3%** of the frame (16.5% wide) — further right and smaller than
   the plate it replaces, whose pack ran 55–86%. **Re-measure that span before
   touching `object-position` at ≤767px.**

   **No open compliance item.** The pack is **Retatrutide 40mg (`p6`), stocked**,
   and its printed copy is faithful at 1:1 against
   `products/retatrutide-40mg-beige.webp` — headline, the GLP-1/GIP/glucagon
   strapline, the ALLUVI HEALTHCARE lockup, the GMP seal (**genuine on this
   pack**, unlike the BPC/TB carton the Science page flags), 40mg, "4 doses of
   10 mg" and all three storage lines match. She holds the carton at chest
   height with her face clear of it — the line this band has held since
   2026-10-15 — and nothing reads as treatment. The hero `<img>` is `alt=""`
   inside an `aria-hidden` wrapper, so no alt names anything either way.

   **⚠ RE-ENCODED AT 2400w ON THE SAME DAY (requested: better quality), so the
   hero `<img>`'s intrinsic size is `2400x1340` in `AboutPage.tsx`** — it was
   1600x894 and before that 1600x900; a stale pair here reserves the wrong box.
   The first pass followed this file's usual 1600w / q82 recipe, which is sized
   for the *section* images further down the page. This one is **full-bleed**
   and measures 1905 CSS px at a 1920 viewport, so 1600 was being upscaled and
   the pack's printed copy rendered as mush. At 2400 / q85
   (`-compression_level 6 -preset photo`, lanczos) it is legible again —
   strapline, pen label, seal and storage lines all readable at 1:1. 52 → 111
   KB, which is worth it on the one `loading="eager"` image on the route.
   q88 was indistinguishable from q85 at +24 KB, and 2800w only marginally
   sharper at +35 KB; 2400 matches the Science hero's precedent. **Any future
   full-bleed banner should start at 2400, not at the 1400–1600 the section
   images use.** */
import heroImg from "../assets/about/about-banner.webp";
import operationsImg from "../assets/about/short-catalogue.webp";
import complianceImg from "../assets/about/research.webp";
import counterImg from "../assets/about/how-ordering.webp";
import doorstepImg from "../assets/about/ready-to-order.webp";

/**
 * Content for the About page.
 *
 * **The hero's headline and lead are the page's own as of 2026-10-20**
 * (requested: rebuild this page for a shopper, leaving the home band alone).
 * They used to be `aboutCopy.heading` / `.paragraph`, which the home about
 * band also reads — editing them there changed both, which is exactly what
 * had to be avoided. `aboutStats` and `aboutSignals` are still shared, and
 * should stay shared: those are published figures and must never disagree
 * between the two.
 *
 * The compliance wording further down is the same language already carried on
 * product pages and at checkout — a legal position, not marketing copy, so it
 * must not be paraphrased.
 */

export const aboutHero = {
  eyebrow: "About",
  /* Addressed to the person ordering, not to a laboratory. Every clause is
     something the site already publishes — the Janoshik reports, `promoCopy`'s
     packing claim, the WhatsApp channel — and none of it claims an outcome.
     The research-use-only position is unchanged: it sits in the compliance
     block below and on every product page. */
  title: "Know exactly what you're buying.",
  lead: "Our lots are tested by an independent lab, and each report goes on the product page: purity, batch number and the full breakdown, there to read before you add anything to the cart. Orders ship sealed and cold-packed, and when you have a question, a real person answers.",
  image: heroImg,
  /* The alt NAMES the lot, which is only allowed because the pack in frame is
     a stocked one and its artwork is the real catalogue render — see the
     import block. On the bands that picture a carton the shop does not stock,
     the alt must name no compound. */
  imageAlt: "A customer holding a Retatrutide 20mg carton in a softly lit room.",
  /* Both resolve: `#/shop` is the collection page, `#/science?s=reports` the
     deep link the Science rail already supports. */
  ctas: [
    { label: "Shop all products", href: "#/shop", primary: true },
    { label: "See a lab report", href: "#/science?s=reports", primary: false },
  ],
  /* Facts the site publishes elsewhere — the Janoshik reports, `promoCopy`'s
     packing claim, `whyUs[2]`. No offer, no shipping threshold, no guarantee:
     none of those is configured anywhere in this project, and inventing one on
     a live storefront is a real-money error (same rule as the announcement
     bar). */
  marks: [
    "Independent lab reports",
    "Sealed and cold-packed",
    "Tracked delivery worldwide",
  ],
};

export const aboutStats = aboutCopy.stats;
export const aboutSignals = aboutCopy.signals;

/**
 * The shop-promise strip under the hero. Read from `whyUs` rather than
 * restated, so this page and the `WhyChoose` band cannot drift — it renders
 * the short `note`, the form that layout was written for. The icon keys map
 * to the inline SVGs in `AboutPage.tsx`, in this order.
 */
export const valueProps = whyUs.map((row, i) => ({
  icon: (["repeat", "doc", "cold", "chat"] as const)[i] ?? "doc",
  title: row.title,
  note: row.note,
}));

/**
 * How ordering works — the storefront's own four steps.
 *
 * Every line describes something that exists: the catalogue's shelf specs, the
 * `labAnalysis` block on each product page, the real checkout (card via
 * Klyme/AabanPay or manual bank transfer, with the confirmation email the
 * `server/` app sends), and the packing format `promoCopy` already claims. The
 * links all resolve — three policy routes and the order tracker.
 */
export const ordering = {
  eyebrow: "How ordering works",
  title: "Four steps, and you can check our working at every one.",
  image: counterImg,
  imageAlt:
    "A Tirzepatide 40mg carton on a kitchen counter beside a foil mailer and a roll of tape, with an order being packed behind it.",
  steps: [
    {
      number: "01",
      title: "Browse the range",
      text: "A short catalogue of pre-filled lots, each listed with its form, total content and price before you open it.",
    },
    {
      number: "02",
      title: "Read the report",
      text: "Purity, batch number and the full compound breakdown sit on the product page. Read them before you add to cart.",
    },
    {
      number: "03",
      title: "Check out",
      text: "Pay by card or bank transfer. You get a confirmation email with your order number, and you can follow the order from your account.",
    },
    {
      number: "04",
      title: "Sealed, cold-packed, tracked",
      text: "Your order ships in an insulated mailer with a cold pack and an information sheet inside, and you get a tracking number.",
    },
  ],
  links: [
    { label: "Shipping policy", href: "#/policies/shipping-policy" },
    { label: "Refund policy", href: "#/policies/refund-policy" },
    { label: "Track an order", href: "#/track" },
  ],
};

/**
 * **⚠ NO LONGER RENDERED — the "Shop the range" band was removed from the page
 * on request, 2026-10-21.** Kept, with its `.about-page__shop-*` CSS, so the
 * band can come back as JSX alone; it is one commit back in git. Removing it
 * means the About page carries **no price and no add-to-cart** at all — it
 * links to `#/shop` from the hero, the ordering band and the closing CTA
 * instead.
 *
 * The shop band. `ids` are stocked lots with their own carton render — `p3`
 * (BPC-157 & TB-500) is left out for the same reason `ProductRange` hides it:
 * there is no render for that compound and it is visibly the odd one out. It
 * is still routable and still on `#/shop`, which the foot link goes to.
 */
export const shopPanel = {
  eyebrow: "Shop the range",
  title: "Every lot, with its paperwork.",
  lead: "Six pre-filled lots, each made to one spec. Prices are per unit, and the purity on each card is the exact figure from that lot's report.",
  ids: ["p1", "p2", "p4", "p5"],
  shopAll: { label: "Shop all products", href: "#/shop" },
  note: projects[0].safetyProtocol,
};

export const operating = {
  image: operationsImg,
  imageAlt:
    "A Retatrutide 20mg carton on a desk under a UV torch, the security mark on its face lit up.",
  /* Was "A supply chain built for people who have to show their working." over
     a paragraph opening "Laboratories do not buy on a brand promise" — true,
     but written about the buyer rather than to them. Same facts, told as what
     you get when you order. */
  title: "A short catalogue we can stand behind.",
  body: [
    "We keep the range small on purpose. Every kit comes from ALLUVI Healthcare through our authorised partnership, and batches are sampled and sent to Janoshik Analytical, an independent lab. The report comes back against that exact batch, and we publish it as we received it, not a summary.",
    "That way you can check what you're buying before you buy it, and if anything in a report isn't clear, you can ask us about it.",
  ],
  link: { label: "See how purity is verified", href: "#/science?s=purity" },
};

/**
 * Sits beside the research-use-only notice, so it must not show clinicians,
 * patients or anything that reads as treatment — that would contradict the
 * text next to it.
 */
export const deliveryPanel = {
  image: complianceImg,
  imageAlt:
    "An ALLUVI Retatrutide pre-filled pen resting on linen against a burgundy wall.",
};

/** The two shortest reviews — long pull-quotes read as filler. */
export const aboutQuotes = testimonials
  .slice()
  .sort((a, b) => a.quote.length - b.quote.length)
  .slice(0, 2);

/**
 * Verbatim from the product pages and the checkout compliance block. Do not
 * reword — this is the site's stated legal position.
 */
export const compliance = {
  title: "Research use only",
  points: [
    "Produced for laboratory research only. Not for human or veterinary consumption.",
    "These products are not intended to diagnose, treat, cure, or prevent any disease.",
    "Supplied in sealed, fixed-volume formats intended for laboratory analysis.",
  ],
};

export const aboutContact = {
  title: "Talk to us before you order",
  body: "Questions about a lot, its report, or how an order ships — message us and a real person answers, usually the same day.",
  email: site.email,
  socials: site.socials,
};

/**
 * The closing band. Claims nothing new: a heading, the packing fact
 * `promoCopy` already makes, and two links to routes that exist.
 */
export const closing = {
  title: "Ready to order?",
  text: "Pick a lot, check its report, and we'll ship it sealed and cold-packed with tracking.",
  image: doorstepImg,
  imageAlt:
    "An opened ALLUVI Tirzepatide kit showing its pre-filled pen, needle caps and research instruction leaflet.",
  ctas: [
    { label: "Shop all products", href: "#/shop", primary: true },
    { label: "Track an order", href: "#/track", primary: false },
  ],
};
