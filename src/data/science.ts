import { projects, whyUs } from "./site";
/* ⚠ IMAGERY RE-SHOT 2026-10-21 (Magnific, requested: *"create images like home
   page"*). The three it replaces were stock laboratory photography — a lit
   facility, an HPLC bench, a research team — kept on disk and still used as nav
   dropdown thumbnails (`data/navigation.ts`), so nothing is orphaned.

   They had been off-palette since the burgundy inversion and, more to the
   point, they are the reason this page read as a laboratory microsite rather
   than part of the shop: the home view runs warm backlit lifestyle photography
   (`shop-categories`, `drift`) and these were cool clinical frames.

   **All three carry the real carton, composited in** — the Billboard /
   DocBand / About method, fifth use. Each plate was generated holding or
   standing a **completely blank** box and the catalogue's own
   `spotlight/cartons/p1.webp` (Retatrutide 20mg, a **stocked** lot) was mapped
   onto its face afterwards through a homography. Every pixel of printed
   artwork is real; none of it was drawn by a model — which is the whole point,
   since image models re-draw printed packaging and garble it.

   What this set confirmed, on top of the About notes:
   - **Re-prompting for box proportions DID work here**, as it did for DocBand.
     The first batch of twelve came back with faces at 1.16–1.92; a second
     batch asking for "a long flat pack, very wide and short, about 22 cm
     across and only 10 cm tall, like a slim medicine carton" landed faces at
     2.2–2.7. Shipped faces are 2.2, 2.23 and 2.7 against the carton's 2.18 —
     the closest set this project has had. Generate a batch and pick nearest
     anyway; one prompt is not reliable on its own.
   - **The held plate needs the one-sided skin mask** (fingers cross the face's
     ends); the two still frames do not, and masking them would clip the
     artwork where the box falls into shadow.

   **No open compliance item**, the same as the About set: the pack is stocked,
   so the alts name it; the printed copy is the real artwork; nobody ingests
   anything and nothing reads as treatment. */
/* ⚠ RE-SHOT AGAIN 2026-12-01 (Higgsfield gpt_image_2_6, requested: better
   images in the site's burgundy/sand styling, using the product folder).
   Three editorial still lifes, no people, each generated with that lot's
   `products/*-beige.webp` packshot as the image reference — Retatrutide 20mg
   (hero), Tirzepatide 40mg (purity), Glow 70mg (closing). All stocked, so the
   alts name them. The printed copy was checked at 1:1 and comes through
   faithfully (doses, storage line, strengths); the GMP seal ring is garbled
   near-text, which is also true of the client's own artwork. The 10-21 set
   described above stays on disk, unused. */
/* Hero replaced again the same day (requested: "banner image is not good"):
   the three-lot range on travertine blocks, a 21:9 plate generated with all
   three packshots as references and the group prompted into the right
   third, so the right-anchored cover crop keeps it clear of the headline. */
/* ⚠ THE PURITY AND CLOSING IMAGES ARE CLIENT DROPS AS OF 2026-12-04
   (requested) — `science/verified.jpeg` and `science/paper work.jpeg`, saved
   into the assets folder under those names and converted at 1400w/q82 to
   `verified-latest.webp` (1400x930) and `paperwork-latest.webp` (1400x1044).
   The jpegs stay beside them untouched as the source of truth, the usual
   convention; `purity-still.webp` / `delivery-still.webp` stay on disk, unused,
   and `delivery-still.webp` is STILL the Learn dropdown's thumbnail
   (`data/navigation.ts`), so neither is orphaned.

   Both are on palette — burgundy wall, warm window light, no clinical framing —
   and both picture **stocked** lots, so the alts name the pack. Two things were
   checked at 1:1 against the real artwork in `products/*-beige.webp`, and the
   second is open:

   - **The NAD+ plate is faithful.** Seal, strapline, `1,000 mg`, the storage and
     subcutaneous lines all match the client's own carton exactly.
   - **⚠ THE BPC-157 & TB-500 PACK WAS RE-RENDERED, AND ITS COPY IS WRONG.** The
     pen label reads *"Solution for injection in pro-filled oco"* (real:
     *"in pre-filled pen"*), the spine reads *ALLTIVI* (real: *ALLUVI*), and the
     blue seal reads **GOOD MANUFACTURING PRACTICE · ALLUVI CERTIFIED** where
     that lot's real seal reads *PHARMACEUTICAL EXCELLENCE · QUALITY RESULTS*.
     The GMP seal is real **on the NAD+ carton**, so it is not invented from
     nothing — but it is a certification mark this pack does not carry, it is
     legible at the size the card renders, and "never fabricate certifications"
     is the rule it lands on. Raised when the drop came in; client-directed.
     **To close it:** composite the real `products/bpc-tb-500-40mg-beige.webp`
     face onto the plate (the Billboard / DocBand homography method), or ask for
     the plate to be re-shot around the real carton.
   - **Also worth knowing: the purity plate pictures NAD+ 1000mg (`p5`), the one
     lot in the catalogue with NO `labAnalysis`.** Section 02 is the testing
     section and the plate includes a sealed certificate, so the page now
     illustrates "verified purity" with the only product that has no published
     report. Nothing in the copy claims otherwise — the 2026-12-04 pass already
     cut this page back to "each tested lot" — but a lot that carries a report
     (`p1`, `p2`, `p3`, `p4`, `p6`) would say it better. */
/* ⚠ HERO REPLACED BY A CLIENT DROP, 2026-12-07 (requested) — `science-banner.png`
   saved into `assets/science/`, converted at native size / q88 to
   `science-banner.webp` (**1600x685**, so the hero `<img>`'s intrinsic size
   is 1600x685 in `SciencePage.tsx`). The png stays beside it untouched.
   `hero-range.webp` stays on disk, unused.

   **The client re-cut this drop the same day and the second cut is what is
   live.** The first was 5504x3072 (**1.79:1**) and cost a round of framing
   work that has all been reverted — a `42vw` min-height floor, the hero
   parallax cut 12 → 6, a `30% center` rule for ≤1399, and `vw` caps on the
   title and lead. The re-cut is **2.336:1, the band's own shape**, with the
   packs at **x 56.3–91.1%, y 24.8–90.1%**, so the original CSS fits it and
   every one of those changes is out. Each still carries a note at its own
   site explaining what it was for — they are the levers if a future banner
   is squarer or puts its subject further left.

   **⚠ RESOLUTION: this drop is only 1600px wide**, where the band measures
   ~1905 CSS px at a 1920 viewport, so it upscales ~19% there. That is the
   exact softness the About banner was re-encoded at 2400w to fix the same
   day. Nothing can be done from this side — **ask the client for a 2400w
   export** and re-run the conversion if the banner looks soft on a large
   display.

   **⚠⚠ COMPLIANCE — THIS REOPENS AN ITEM THE 12-01 PLATE HAD CLOSED, and it
   is the sharpest version of it on the site. Client-directed.**
   The three cartons are **MOTS-C, TESAMORELIN and CJC-1295 — none of which
   this catalogue stocks** (not in `projects`, no price, no Janoshik report).
   The plate it replaces pictured Retatrutide 20mg, Tirzepatide 40mg and Glow
   70mg, all stocked, which is why its alt was allowed to name them.
   Worse than the usual case for two reasons:
   - **Every one of the three prints a consumer benefit claim, and at 2400w
     they are legible**: "BOOST ENERGY, IMPROVE METABOLIC, INCREASE ENDURANCE"
     (MOTS-C), "TARGETED BODY FAT · IMPROVE DEFINITION · PRESERVE LEAN MASS"
     (TESAMORELIN), "GH RELEASE · LEAN MASS · METABOLIC SUPPORT" (CJC-1295).
     That is the exact register every product page disclaims.
   - It is the banner of the **Science page**, whose subject is what gets
     tested and published — so three unstocked, unreported packs sit directly
     above copy about certificates and batch numbers.
   Mitigations applied, and they are not optional while this plate is live:
   **no word in `scienceHero` may describe the packs**, `imageAlt` names no
   compound, and the `<img>` is `alt=""` inside an `aria-hidden` wrapper.
   **To close it:** point this import back at `hero-range.webp`, which is one
   line and still on disk. */
import heroPack from "../assets/science/science-banner.webp";
import verifiedImg from "../assets/science/verified-latest.webp";
import paperworkImg from "../assets/science/paperwork-latest.webp";

/**
 * Content for the Science page.
 *
 * Everything measurable here is derived from `projects` in ./site — batch
 * numbers, purity figures and compound breakdowns are the same values printed
 * on each product page. Nothing on this page may assert a result we do not
 * already publish against a specific lot.
 */

export type ScienceSection = "standards" | "purity" | "reports";

export const scienceSections: { id: ScienceSection; label: string }[] = [
  { id: "standards", label: "Our standards" },
  { id: "purity", label: "Verified purity" },
  { id: "reports", label: "Lab reports" },
];

export const isScienceSection = (value: string): value is ScienceSection =>
  scienceSections.some((s) => s.id === value);

export const scienceHero = {
  eyebrow: "Science",
  /* Addressed to the person buying, not to a laboratory — the same move the
     About hero made on 2026-10-20. Every clause is evidence this page itself
     shows further down; nothing here claims an outcome, and the
     research-use-only position is untouched (it is printed on every lot in
     section 03 and on every product page). */
  title: "Read the report before you buy.",
  lead: "Each tested lot is listed with its own certificate from an independent lab: purity, batch number and the full compound breakdown, published exactly as it came back.",
  image: heroPack,
  /* ⚠ THE ALT NAMES NO COMPOUND, and with the 12-07 drop that is mandatory,
     not stylistic: the three cartons in frame are lots this catalogue does
     not stock, and naming one would read as an offer. It named the three
     stocked lots until 12-07, which was allowed because they *were* stocked —
     see the import block. Restore the named version only if this points back
     at `hero-range.webp`. */
  imageAlt: "Research cartons standing on a dark burgundy studio ground.",
  /* Added 2026-10-21 with the storefront pass. Both resolve: the reports
     section is on this page, `#/shop` is the collection page. The page is the
     evidence layer, so the primary action is to READ a report — the shop link
     is the secondary one, the opposite weighting to the About hero. */
  ctas: [
    { label: "Read a lab report", href: "#/science?s=reports", primary: true },
    { label: "Shop all products", href: "#/shop", primary: false },
  ],
  /* Facts this page itself publishes below — the report count, the named
     analyst, and what every certificate carries. No claim here needs evidence
     the page does not already show. */
  marks: [
    "Independent lab analysis",
    "Batch-specific certificate",
    "Published as received",
  ],
};

/* ------------------------------------------------------------- standards */

export const standards = [
  {
    number: "01",
    title: "Verified sourcing",
    body: "Every kit comes from ALLUVI Healthcare through our authorised partnership, so each lot can be traced back to its maker.",
  },
  {
    number: "02",
    title: "Controlled processes",
    body: "Each lot is made to one fixed spec and fill, so a reorder matches the unit you had before. A reference material is only useful if it doesn't drift.",
  },
  {
    number: "03",
    title: "Sealed packaging",
    body: "Tamper-evident kits, kept refrigerated and shipped in an insulated mailer with a cold pack.",
  },
  {
    number: "04",
    title: "Published as received",
    body: "Reports go up exactly as the lab sends them, original scan included, so the figures you read are the lab's own.",
  },
];

/* ---------------------------------------------------------------- purity */

/**
 * ⚠ `image` / `imageAlt` are also read by `LabProof` (unmounted) — the method
 * circle in its mosaic. Nothing else consumes them.
 */
export const purityMethod = {
  image: verifiedImg,
  imageAlt:
    "An ALLUVI NAD+ 1000mg carton on a desk in window light, with a brass magnifier resting on an analysis report showing a chromatogram trace.",
  steps: [
    {
      label: "Reverse-phase HPLC",
      body: "Separates the target compound from related substances and quantifies purity as a percentage of total peak area.",
    },
    {
      label: "High-resolution mass spectrometry",
      body: "Confirms molecular identity against the expected mass — purity alone does not prove you have the right molecule.",
    },
    {
      label: "Independent verification",
      body: "Analysis is carried out by Janoshik Analytical rather than in-house, and the report is published as received.",
    },
  ],
  documentation: [
    "Lot number",
    "HPLC purity",
    "Mass-spec confirmation",
    "Fill volume",
    "Storage and handling notes",
  ],
};

/** Same note as `purityMethod`: `LabProof` reads this too. */
export const teamPanel = {
  image: paperworkImg,
  imageAlt:
    "Hands lifting an ALLUVI BPC-157 & TB-500 40mg carton out of a foil-lined shipping box packed with two cold packs.",
};

/**
 * The shop-promise strip under the banner. Read from `whyUs` — the same source
 * the About page's strip and the `WhyChoose` band use — so the three cannot
 * drift. It renders the short `note`, the form that layout was written for.
 * The icon keys map to the inline SVGs in `SciencePage.tsx`, in this order.
 */
export const sciencePromises = whyUs.map((row, i) => ({
  icon: (["doc", "lab", "cold", "chat"] as const)[i] ?? "doc",
  title: row.title,
  note: row.note,
}));

/* --------------------------------------------------------------- reports */

export type ScienceReport = {
  productId: string;
  title: string;
  href: string;
  image: string;
  /** The lot's real catalogue price — this band sells, as of 2026-10-21. */
  price: number;
  /** Shelf line, built from the lot's own specs: "Pre-filled pen · 20 mg total". */
  shelf: string;
  /** The lot's own research-use-only line. Printed under the price. */
  note: string;
  lab: string;
  batchNumber: string;
  purity: string;
  /** Numeric form of `purity`, for the meter. NaN if it ever stops parsing. */
  purityValue: number;
  fillVolume: string;
  compounds: { name: string; concentration: string; verified: string }[];
  /** The actual certificate scans, revealed when a row is expanded. */
  reportImages: string[];
};

/**
 * Only products that actually carry a published analysis appear here — the
 * list is filtered, never padded, so an absent report stays absent.
 */
export const scienceReports: ScienceReport[] = projects
  .filter((product) => product.labAnalysis)
  .map((product) => {
    const lab = product.labAnalysis!;
    /* Form and total content, the two specs a buyer reads off a shelf — the
       same pair `Catalogue` and `ProductRange` print on a card. A spec that is
       missing is dropped rather than guessed. */
    const shelf = ["Form", "Total content"]
      .map((label) => product.specs.find((s) => s.label === label)?.value)
      .filter(Boolean)
      .join(" · ");
    return {
      productId: product.id,
      title: product.title,
      href: `#/product/${product.id}`,
      image: product.image,
      price: product.price,
      shelf,
      note: product.safetyProtocol,
      lab: lab.lab,
      batchNumber: lab.batchNumber,
      purity: lab.purity,
      purityValue: Number.parseFloat(lab.purity),
      fillVolume: lab.fillVolume,
      compounds: lab.compounds,
      reportImages: lab.reportImages ?? [],
    };
  });

export const scienceStats = [
  { value: String(scienceReports.length), label: "Published reports" },
  { value: "Janoshik", label: "Independent analyst" },
  { value: "Per lot", label: "Batch-specific COA" },
];

/* ------------------------------------------------------------ home teaser */

/**
 * Copy for the home-page "proof" section. The lot count and analyst name are
 * read from `scienceReports`, so the sentence stays true as lots are added.
 */
export const proofCopy = {
  mark: "Proof",
  titleLead: "Every batch comes",
  titleAccent: "with its paperwork.",
  text: `${scienceReports.length} lots in the shop ship with a report from ${
    scienceReports[0]?.lab ?? "an independent laboratory"
  } — an outside lab, not ours. Open any product and you can read it before you buy: batch number, purity, fill volume and what's actually in the device.`,
  cta: { label: "Read the reports", href: "#/science?s=reports" },
  crumb: { parent: "Science", parentHref: "#/science", label: "Lab reports" },
  disclaimer: "For laboratory research only. Not for human or veterinary use.",
};
