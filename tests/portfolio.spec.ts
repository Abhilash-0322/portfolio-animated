import { expect, test } from "@playwright/test";

test("letters, crop and pen strokes share a clock with pause, speed and replay", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  const first = page.locator("[data-build=first]");
  await expect(first).toHaveText(/^Ab[ih]?$/);
  await page.getByLabel("Pause build").click();
  const partial = await first.textContent();
  const time = await page.locator("output").textContent();
  await page.waitForTimeout(500);
  expect(await first.textContent()).toBe(partial);
  expect(await page.locator("output").textContent()).toBe(time);
  await page.getByLabel("Build speed").click();
  await expect(page.getByLabel("Build speed")).toHaveText("2×");
  await page.getByLabel("Resume build").click();
  await expect(page.locator(".pointer")).toHaveCount(6);
  await expect(page.locator("[data-orbit='0']")).toHaveAttribute(
    "style",
    /stroke-dashoffset/,
  );
  await expect(page.locator(".ghost .btn")).toHaveCount(1);
  await expect(page.getByText("Replay build")).toBeVisible({ timeout: 10000 });
  await expect(first).toHaveText("Abhilash");
  await expect(page.locator("h1 em")).toHaveText("Maurya.");
  await expect(page.locator(".pending")).toHaveCount(0);
  await expect(page.locator(".layer > *")).toHaveCount(0);
  await page.getByText("Replay build").click();
  await expect(page.locator(".pending")).not.toHaveCount(0);
  await page.getByText("Skip", { exact: true }).click();
  await expect(page.getByText("Replay build")).toBeVisible();
  await expect(page.locator("nav a")).toHaveText([
    "Work",
    "Experience",
    "Stack",
    "About",
    "Contact",
  ]);
  await expect(page.locator(".hero .intro p")).toHaveText(
    /I build Python APIs.*running\./,
  );
  expect(errors).toEqual([]);
});

test("work is accessible during an interrupted build", async ({ page }) => {
  await page.goto("/");
  await page.locator(".pointer").first().waitFor();
  await page.mouse.wheel(0, 800);
  await expect(page.getByText("Replay build")).toBeVisible();
  await expect(page.locator("h1")).toContainText("Abhilash");
  await page.getByRole("button", { name: /TalentInfra/ }).click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName("TalentInfra");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByLabel("Switch to light theme").click();
  await expect(page.locator("html")).toHaveClass("light");
  await page.getByLabel("Switch to dark theme").click();
});

test("reduced motion, project links, terminal, copy, and download", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByLabel("Resume motion")).toBeVisible();
  await expect(page.locator(".pointer")).toHaveCount(0);
  await page.getByText("View work").click();
  for (const name of [
    "TalentInfra",
    "SolSniff",
    "ChainSentinel AI",
    "Quadrant RAG",
    "Resume Analyzer",
    "Zen Heaven",
    "dcXspotify",
  ]) {
    await page
      .getByRole("button", { name: new RegExp(name) })
      .first()
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Repository")).toHaveAttribute(
      "href",
      /^https:\/\/github.com\/Abhilash-0322\//,
    );
    await page.keyboard.press("Escape");
  }
  const prompt = page.getByLabel("Portfolio command");
  await page.getByText("trace quadrant", { exact: true }).click();
  await expect(page.locator(".diagram figcaption")).toContainText(
    "Quadrant RAG",
  );
  await prompt.fill("clear");
  await prompt.press("Enter");
  await expect(page.getByRole("log")).toBeEmpty();
  await prompt.fill("backend");
  await prompt.press("Enter");
  await expect(page.getByRole("log")).toContainText("FastAPI");
  await prompt.press("ArrowUp");
  await expect(prompt).toHaveValue("backend");
  await page.getByLabel("Copy email").click();
  await expect(page.locator(".feedback")).toHaveText("Copied");
  const download = page.waitForEvent("download");
  await page.getByText("Résumé", { exact: true }).click();
  expect((await download).suggestedFilename()).toBe("Abhilash-Maurya.pdf");
});

test("mobile build, navigation and responsive widths", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Build speed").click();
  await expect(page.getByText("Replay build")).toBeVisible({ timeout: 9500 });
  await expect(page.locator("[data-build=last]")).toHaveText("Maurya.");
  await page.getByLabel("Navigation", { exact: true }).click();
  await page.getByRole("link", { name: "Stack", exact: true }).click();
  await expect(page).toHaveURL(/#stack/);
  for (const width of [320, 360, 390, 430, 720, 768, 902, 1024, 1366, 1600]) {
    await page.setViewportSize({ width, height: 820 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBe(width);
  }
});
