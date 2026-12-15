// Dev helper: screenshot an animation page at given times (ms) to check frames.
// Usage: node peek.mjs anim/01-columns.html 1200 0,1500,2300
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";

const OUT = fileURLToPath(new URL("./.out/peek/", import.meta.url));
const [page, width, times] = process.argv.slice(2);
await mkdir(OUT, { recursive: true });
const { server, origin } = await serve();
const browser = await chromium.launch();
const tab = await (await browser.newContext({ viewport: { width: +width, height: 900 } })).newPage();
await tab.goto(`${origin}/prototypes/ai-recommendations/${page}`, { waitUntil: "networkidle" });
await tab.evaluate(() => document.fonts.ready);
await tab.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
for (const t of times.split(",").map(Number)) {
  await tab.evaluate((t) => document.getAnimations().forEach((a) => (a.currentTime = t)), t);
  await (await tab.$(".artboard")).screenshot({ path: `${OUT}${t}.png` });
}
await browser.close();
server.close();
