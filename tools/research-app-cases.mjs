import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const targets = [
  {
    id: "duolingo",
    url: "https://www.duolingo.com/",
    focus: "짧은 목표, 연속 보상, 즉각 피드백을 가진 학습 앱",
  },
  {
    id: "candy-crush",
    url: "https://www.king.com/game/candycrush",
    focus: "단계형 퍼즐, 점수, 클리어 조건을 가진 대중 게임",
  },
  {
    id: "flow-free",
    url: "https://www.bigduckgames.com/flowfree",
    focus: "분리된 점들을 겹치지 않게 연결하는 직관적 퍼즐",
  },
];

const researchDir = new URL(
  "../step_archive/screenshots/research/",
  import.meta.url,
);
const archiveDir = new URL("../step_archive/", import.meta.url);

await mkdir(researchDir, { recursive: true });

const browser = await chromium.launch();

for (const target of targets) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 980 },
  });
  const startedAt = new Date().toISOString();
  const textPath = fileURLToPath(
    new URL(`research-raw-${target.id}.txt`, archiveDir),
  );
  const screenshotPath = fileURLToPath(
    new URL(`screenshots/research/${target.id}.png`, archiveDir),
  );

  try {
    await page.goto(target.url, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    await page.waitForTimeout(2200);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    const content = await page.evaluate(() => document.body.innerText);
    await writeFile(
      textPath,
      [
        `source: ${target.url}`,
        `focus: ${target.focus}`,
        `collected_at: ${startedAt}`,
        "",
        content.trim(),
        "",
      ].join("\n"),
      "utf8",
    );
  } catch (error) {
    await writeFile(
      textPath,
      [
        `source: ${target.url}`,
        `focus: ${target.focus}`,
        `collected_at: ${startedAt}`,
        `status: FAILED`,
        `error: ${error instanceof Error ? error.message : String(error)}`,
        "",
      ].join("\n"),
      "utf8",
    );
  } finally {
    await page.close();
  }
}

await browser.close();
