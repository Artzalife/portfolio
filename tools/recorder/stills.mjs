// Export 2x PNG stills of the reskinned screens for the case study.
// Run: npm run stills   (from tools/recorder)
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";

const OUT = fileURLToPath(new URL("../../assets/images/ai-recommendations/", import.meta.url));
const BASE = "/prototypes/ai-recommendations/";

// file name (as used in the redacted Obsidian note) → screen + artboard size
const STILLS = [
  ["001-hero.png", "setup-ready.html", 1862],
  ["005-before-manual-search.png", "manual-search.html", 2000],
  // Skeleton animation stills (review frames before motion)
  ["anim-01-columns-still.png", "anim/01-columns.html", 1200],
  ["anim-02-guidance-still.png", "anim/02-guidance.html", 1200],
  ["anim-03-removal-still.png", "anim/03-removal.html", 1200],
];

await mkdir(OUT, { recursive: true });
const { server, origin } = await serve();
const browser = await chromium.launch();
try {
  for (const [name, page, width] of STILLS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const tab = await ctx.newPage();
    await tab.goto(origin + BASE + page, { waitUntil: "networkidle" });
    await tab.evaluate(() => document.fonts.ready);
    // Animation frames: crop to the artboard so there's no empty viewport below it.
    const board = await tab.$(".artboard");
    if (board) await board.screenshot({ path: OUT + name });
    else await tab.screenshot({ path: OUT + name, fullPage: true });
    console.log("saved", name);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
