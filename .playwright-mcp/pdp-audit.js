async (page) => {
  const base = "http://localhost:5191/";
  const routes = ["#/product/p1", "#/product/p3"];
  const sizes = [
    [320, 568], [344, 882], [360, 640], [375, 667], [393, 852], [412, 915],
    [430, 932], [440, 956], [540, 720], [667, 375], [744, 1133], [852, 393],
    [882, 1104], [991, 900], [1024, 1366], [1280, 800], [1440, 960], [1920, 1080],
  ];
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  await page.evaluate(() => {
    try { localStorage.setItem("liora.partner.v1", "1"); } catch {}
  });

  const probe = `(() => {
    const vw = document.documentElement.clientWidth;
    const skip = ".lab__table-wrap,.sr-only";
    const name = (e) => (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\\s+/)[0] : e.tagName);
    const clippedBy = (el, root) => {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX !== "visible") {
          const b = a.getBoundingClientRect();
          if (b.right <= vw + 1 && b.left >= -1) return true;
        }
        if (a === root) break;
      }
      return false;
    };
    const scan = (root, label) => {
      if (!root) return { over: [], clip: [], tiny: [] };
      const scope = [...root.querySelectorAll("*")];
      const over = [], clip = [], tiny = [];
      // overflow past the viewport
      for (const el of scope) {
        if (!el.offsetWidth || el.closest(skip)) continue;
        const b = el.getBoundingClientRect();
        if ((b.right > vw + 1 || b.left < -1) && !clippedBy(el, root)) {
          if (!over.some((o) => o.el.contains(el))) over.push({ el, d: Math.round(Math.max(b.right - vw, -b.left)) });
        }
      }
      // overflow past its own scroll parent / container (catches clipped content)
      for (const el of scope) {
        if (!el.offsetWidth || el.closest(skip)) continue;
        const cs = getComputedStyle(el);
        if (cs.overflowX === "visible" || cs.textOverflow === "ellipsis") continue;
        if (el.scrollWidth > el.clientWidth + 2) clip.push(name(el) + "+" + (el.scrollWidth - el.clientWidth));
      }
      // tap targets below 24px (WCAG 2.5.8) on interactive elements
      for (const el of scope) {
        if (!el.matches("button, a[href], input, select, [role=tab], [role=button]")) continue;
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        if (b.width < 24 || b.height < 24) tiny.push(name(el) + "=" + Math.round(b.width) + "x" + Math.round(b.height));
      }
      return {
        label,
        over: over.slice(0, 8).map((o) => name(o.el) + "+" + o.d),
        clip: [...new Set(clip)].slice(0, 8),
        tiny: [...new Set(tiny)].slice(0, 8),
      };
    };
    const res = [];
    res.push(scan(document.querySelector(".pdp"), "page"));
    res.push(scan(document.querySelector(".lab-sheet"), "sheet"));
    res.push(scan(document.querySelector(".cert-modal"), "cert"));
    return res;
  })()`;

  const out = [];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    for (const r of routes) {
      await page.goto(base + r);
      await page.addStyleTag({ content: ".preloader{display:none!important}" });
      await page.waitForTimeout(700);

      // STATE 1: the auto-opened certificate sheet
      let res = await page.evaluate(probe);
      for (const s of res) {
        if (s.label !== "sheet") continue;
        if (s.over.length || s.clip.length || s.tiny.length)
          out.push(`${w}x${h} ${r} SHEET :: over[${s.over}] clip[${s.clip}] tap[${s.tiny}]`);
      }
      // sheet vertical fit
      const fit = await page.evaluate(() => {
        const p = document.querySelector(".lab-sheet__paper");
        if (!p) return null;
        return { h: Math.round(p.getBoundingClientRect().height), sh: p.scrollHeight, vh: innerHeight, top: Math.round(p.getBoundingClientRect().top) };
      });
      if (fit && fit.top < 0) out.push(`${w}x${h} ${r} SHEET top=${fit.top} h=${fit.h}/${fit.vh}`);

      // STATE 2: page itself
      await page.keyboard.press("Escape");
      await page.waitForTimeout(350);
      res = await page.evaluate(probe);
      for (const s of res) {
        if (s.label !== "page") continue;
        if (s.over.length || s.clip.length || s.tiny.length)
          out.push(`${w}x${h} ${r} PAGE :: over[${s.over}] clip[${s.clip}] tap[${s.tiny}]`);
      }

      // STATE 3: full certificate modal
      const cert = await page.$(".pdp__cert-link:not(.pdp__cert-link--quiet)");
      if (cert) {
        await cert.click();
        await page.waitForTimeout(500);
        res = await page.evaluate(probe);
        for (const s of res) {
          if (s.label !== "cert") continue;
          if (s.over.length || s.clip.length || s.tiny.length)
            out.push(`${w}x${h} ${r} CERT :: over[${s.over}] clip[${s.clip}] tap[${s.tiny}]`);
        }
      }
    }
  }
  return out.join("\n") || "clean";
}
