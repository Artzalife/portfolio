// Export 2x PNG stills of the reskinned screens for the case study.
// Run: npm run stills   (from tools/recorder)
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";

const OUT = fileURLToPath(new URL("../../assets/images/ai-recommendations/", import.meta.url));
const BASE = "/prototypes/ai-recommendations/";

// file name (as used in the redacted Obsidian note) → screen + artboard size [+ options]
// Homepage card: just the product screen, no state list, no page frame, transparent
// gaps, so the card adds its own even padding around it (--card-media-inset).
const CARD_SCREEN = {
  css: ".triggers { display: none !important; } .artboard { grid-template-columns: 1fr !important; } html, body { background: transparent !important; }",
  crop: ".page",
};
const STILLS = [
  ["001-hero.png", "setup-ready.html", 1862],
  // Case study hero: skeleton screen inside the SalesSignal shell, cropped wide
  ["001-hero-skeleton.png", "hero-skeleton.html", 1600, { crop: ".app" }],
  ["005-before-manual-search.png", "manual-search.html", 2000],
  // Case study before: the old flat topic list as a skeleton in the same shell
  ["005-before-skeleton.png", "before-skeleton.html", 1600, { crop: ".app" }],
  // Case study: PM's one table vs the two-table proposal (no shell)
  ["006-one-table-vs-two.png", "one-table-vs-two.html", 1600, { crop: ".artboard" }],
  // Case study final design, skeletons in the shell
  ["011-final-general-topics.png", "final-general-topics.html", 1600, { crop: ".app" }],
  ["012-final-categories.png", "final-categories.html", 1600, { crop: ".app" }],
  // Skeleton animation stills (review frames before motion)
  ["anim-01-columns-still.png", "anim/01-columns.html", 1200],
  ["anim-02-guidance-still.png", "anim/02-guidance.html", 1200],
  ["anim-03-removal-still.png", "anim/03-removal.html", 1200],
  // Homepage card: the guidance screen on its own, without the state list beside it
  ["card-guidance.png", "anim/02-guidance.html", 1200, CARD_SCREEN],
];

// Case study 2: the privacy screens, rebuilt in SalesSignal for the Larkspur workspace.
const SHELL_HERO = ".app { height: 860px !important; min-height: 0 !important; overflow: hidden; }";
const FLAT_DIALOG = ".dialog { box-shadow: none !important; border: 1px solid var(--ss-border); }";
const PRIVACY_STILLS = [
  // Hero: the new controls page in the shell, cut off below the fold
  ["001-privacy-hero.png", "controls.html", 1600, { crop: ".app", css: SHELL_HERO }],
  ["005-old-privacy-page.png", "before.html", 1600, { crop: ".app" }],
  // The controls page on the Ignore list, three rows selected, Delete active
  ["006-ignore-list-bulk-delete.png", "controls.html?tab=ignore&select=2,3,6", 1600, { crop: ".app" }],
  ["007-subtext-tabs.png", "tabs.html", 900, { crop: ".artboard" }],
  // Zoomed in on the dialog, with a little of the darkened page around it
  ["008-bulk-upload.png", "controls.html?modal=upload", 1600, { crop: ".dialog", pad: 72 }],
  ["009-privacy-wizard.png", "wizard.html", 820, { crop: ".dialog", css: FLAT_DIALOG }],
  ["009-privacy-wizard-confirmed.png", "wizard.html?state=confirmed", 820, { crop: ".dialog", css: FLAT_DIALOG }],
  // 03: existing accounts, email and in-app dialog side by side
  ["010-existing-accounts-nudge.png", "nudges.html", 1440, { crop: ".artboard" }],
  // Homepage card: the page content only, no shell
  ["card-controls.png", "controls.html", 1200, { crop: ".main", css: "body { width: 1200px; } .topbar, .sidebar { display: none !important; } .app { grid-template-columns: 1fr; grid-template-areas: 'main'; grid-template-rows: auto; min-height: 0; } .pager { display: none; }" }],
];

const GROUPS = [
  { out: OUT, base: BASE, stills: STILLS },
  { out: fileURLToPath(new URL("../../assets/images/privacy/", import.meta.url)), base: "/prototypes/privacy/", stills: PRIVACY_STILLS },
];

// Optional: pass file names to export only those, e.g. `npm run stills -- card-guidance.png`
const ONLY = process.argv.slice(2);

for (const g of GROUPS) await mkdir(g.out, { recursive: true });
const { server, origin } = await serve();
const browser = await chromium.launch();
try {
  for (const { out: OUT, base: BASE, stills } of GROUPS) for (const [name, page, width, opts = {}] of stills) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const tab = await ctx.newPage();
    await tab.goto(origin + BASE + page, { waitUntil: "networkidle" });
    if (opts.css) await tab.addStyleTag({ content: opts.css });
    await tab.evaluate(() => document.fonts.ready);
    // Animation frames: crop to the artboard so there's no empty viewport below it.
    const board = await tab.$(opts.crop ?? ".artboard");
    if (board && opts.pad) {
      // Zoomed crop: the element plus `pad` px of what's around it
      const box = await board.boundingBox();
      const clip = { x: box.x - opts.pad, y: box.y - opts.pad, width: box.width + opts.pad * 2, height: box.height + opts.pad * 2 };
      await tab.screenshot({ path: OUT + name, clip });
    } else if (board) await board.screenshot({ path: OUT + name, omitBackground: Boolean(opts.crop) });
    else await tab.screenshot({ path: OUT + name, fullPage: true });
    console.log("saved", name);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
