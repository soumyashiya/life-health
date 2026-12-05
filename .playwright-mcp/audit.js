async (page) => {
  const base = "http://localhost:5191/";
  const routes = ["#", "#/shop", "#/shop?research=metabolic", "#/product/p1", "#/product/p3", "#/cart", "#/checkout", "#/login", "#/account", "#/track", "#/policies/shipping-policy", "#/find", "#/about", "#/science"];
  const sizes = [[320, 568], [344, 882], [375, 667], [393, 852], [412, 915], [440, 956], [667, 375], [744, 1133], [852, 393], [882, 1104], [1024, 1366], [1032, 1376], [1280, 800], [1440, 960]];
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  await page.evaluate(() => { try { localStorage.setItem("liora.partner.v1", "1"); localStorage.setItem("liora.cart.v1", JSON.stringify([{ id: "p1", qty: 1 }])); } catch {} });
  const out = [];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    for (const r of routes) {
      await page.goto(base + r);
      await page.addStyleTag({ content: ".preloader{display:none!important}" });
      await page.waitForTimeout(r === "#" ? 1800 : 900);
      const res = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const skip = ".stories__rail,.announce__track,.hero__model,.range__rail,.science__rail-inner,.shop-page__chips,.lab__table-wrap,.cats__grid[data-rail]";
        const clippedBy = (el) => {
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            const ox = getComputedStyle(a).overflowX;
            if (ox !== "visible") { const b = a.getBoundingClientRect(); if (b.right <= vw + 1 && b.left >= -1) return true; }
          }
          return false;
        };
        const over = [];
        const view = document.querySelector("main:not([hidden])") || document.body;
        const scope = [...document.querySelectorAll("main:not([hidden]) *, .nav *, .footer *")];
        for (const el of scope) {
          if (!el.offsetWidth || el.closest(skip)) continue;
          const b = el.getBoundingClientRect();
          if ((b.right > vw + 1 || b.left < -1) && !clippedBy(el)) {
            if (!over.some((o) => o.el.contains(el))) over.push({ el, d: Math.round(Math.max(b.right - vw, -b.left)) });
          }
        }
        // text clipped inside its own box (no ellipsis intent)
        const clip = [];
        for (const el of scope) {
          if (!el.offsetWidth || el.closest(skip) || !el.childNodes.length) continue;
          const cs = getComputedStyle(el);
          if (cs.overflowX === "visible" || cs.textOverflow === "ellipsis") continue;
          if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.scrollWidth > el.clientWidth + 2) clip.push(el.className || el.tagName);
        }
        const name = (e) => (typeof e.className === "string" && e.className ? "." + e.className.split(" ")[0] : e.tagName);
        return { over: over.slice(0, 6).map((o) => name(o.el) + "+" + o.d), clip: [...new Set(clip)].slice(0, 5), errs: 0 };
      });
      if (res.over.length || res.clip.length) out.push(`${w}x${h} ${r} :: over[${res.over.join(", ")}] clip[${res.clip.join(", ")}]`);
    }
  }
  return out.join("\n") || "clean";
}
