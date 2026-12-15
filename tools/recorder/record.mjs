// Record the skeleton animations as sharp, silent MP4 (H.264) + WebM (VP9) clips.
// Each page's CSS timeline is paused and stepped frame by frame, so every frame is exact.
// Run: npm run record            (all clips)
//      npm run record -- 02      (only clips whose name contains "02")
import { chromium } from "playwright";
import { mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";
import { serve } from "./serve.mjs";

const OUT = fileURLToPath(new URL("../../assets/images/ai-recommendations/", import.meta.url));
const FRAMES = fileURLToPath(new URL("./.out/frames/", import.meta.url));
const FPS = 30;

// name → page, artboard width, length in ms (loops: length = one cycle, last frame left out)
const CLIPS = [
  ["anim-01-columns", "anim/01-columns.html", 1200, 6000],
  ["anim-02-guidance", "anim/02-guidance.html", 1200, 11000],
  ["anim-03-removal", "anim/03-removal.html", 1200, 6500],
];

const only = process.argv[2];
const { server, origin } = await serve();
const browser = await chromium.launch();
try {
  for (const [name, page, width, ms] of CLIPS.filter(([n]) => !only || n.includes(only))) {
    const dir = `${FRAMES}${name}/`;
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });

    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    const tab = await ctx.newPage();
    await tab.goto(`${origin}/prototypes/ai-recommendations/${page}`, { waitUntil: "networkidle" });
    await tab.evaluate(() => document.fonts.ready);
    await tab.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
    const box = await (await tab.$(".artboard")).boundingBox();

    const count = Math.round((ms / 1000) * FPS);
    for (let i = 0; i < count; i++) {
      const t = (i * 1000) / FPS;
      await tab.evaluate((t) => document.getAnimations().forEach((a) => (a.currentTime = t)), t);
      await tab.screenshot({ path: `${dir}${String(i).padStart(4, "0")}.png`, clip: box });
    }
    await ctx.close();

    const input = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${dir}%04d.png`];
    execFileSync(ffmpeg, [...input, "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${OUT}${name}.mp4`]);
    execFileSync(ffmpeg, [...input, "-c:v", "libvpx-vp9", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-cpu-used", "4", "-pix_fmt", "yuv420p", `${OUT}${name}.webm`]);
    console.log(`saved ${name}.mp4 + .webm (${count} frames)`);
  }
} finally {
  await browser.close();
  server.close();
}
