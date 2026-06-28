import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

await mkdir("step_archive/perf", { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
const startedAt = performance.now();

await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });

const elapsedMs = Math.round(performance.now() - startedAt);
const metrics = await page.evaluate(() => {
  const nav = performance.getEntriesByType("navigation")[0];

  return {
    domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
    loadEventMs: Math.round(nav.loadEventEnd),
    transferSize: nav.transferSize,
  };
});

await writeFile(
  "step_archive/perf/playwright-smoke.json",
  JSON.stringify({ elapsedMs, ...metrics }, null, 2),
  "utf8",
);

await browser.close();
