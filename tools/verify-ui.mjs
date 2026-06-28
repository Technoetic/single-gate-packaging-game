import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const outputDir = "step_archive/screenshots";
await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });

await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
await page.screenshot({
  path: `${outputDir}/final-desktop-initial.png`,
  fullPage: true,
});

const bodyText = await page.locator("body").innerText();
const bannedTerms = [
  "function",
  "class",
  "const ",
  "=>",
  "리팩토링",
  "코드 스니펫",
];
const leakedTerms = bannedTerms.filter((term) => bodyText.includes(term));

const levelTileIds = [
  ["tone", "path", "state"],
  ["tone", "path", "rank"],
  ["tone", "path", "state", "rank"],
];

for (const [index, tileIds] of levelTileIds.entries()) {
  for (const tileId of tileIds) {
    await page.locator(`[data-tile-id="${tileId}"]:not(:disabled)`).click();
  }

  await page.locator('[data-action="run"]').click();
  await page.getByText("출고 상자가 준비됐습니다.").waitFor({ timeout: 3000 });

  if (index === 0) {
    await page.screenshot({
      path: `${outputDir}/final-desktop-cleared.png`,
      fullPage: true,
    });
  }

  if (index < levelTileIds.length - 1) {
    await page.getByRole("button", { name: /다음/ }).click();
  }
}

await page.screenshot({
  path: `${outputDir}/final-desktop-all-cleared.png`,
  fullPage: true,
});

const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
});
await mobile.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
await mobile.screenshot({
  path: `${outputDir}/final-mobile-initial.png`,
  fullPage: true,
});

await writeFile(
  "step_archive/ui-verify-result.json",
  JSON.stringify(
    {
      desktopInitial: "step_archive/screenshots/final-desktop-initial.png",
      desktopCleared: "step_archive/screenshots/final-desktop-cleared.png",
      desktopAllCleared:
        "step_archive/screenshots/final-desktop-all-cleared.png",
      leakedTerms,
      mobileInitial: "step_archive/screenshots/final-mobile-initial.png",
      passed: leakedTerms.length === 0,
    },
    null,
    2,
  ),
  "utf8",
);

await browser.close();

if (leakedTerms.length > 0) {
  throw new Error(`Visible banned terms: ${leakedTerms.join(", ")}`);
}
