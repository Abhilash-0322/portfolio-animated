import { expect, test } from "@playwright/test";
import { cursorConfig, cursorSpeeds } from "../app/cursor.config";

test("the opening uses the configured speed and can be paused, sped up, and replayed", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const speed = page.getByLabel("Build speed");
  await expect(speed).toHaveText(cursorConfig.defaultSpeed + "×");
  const first = page.locator("[data-build=first]");
  await page.waitForFunction(() => {
    const text =
      document.querySelector("[data-build=first]")?.textContent ?? "";
    if (text.length > 0 && text.length < 8) {
      document
        .querySelector<HTMLButtonElement>('[aria-label="Pause build"]')
        ?.click();
      return true;
    }
    return false;
  });
  const partial = await first.textContent();
  const progress = await page.locator("output").textContent();
  await page.waitForTimeout(500);
  await expect(first).toHaveText(partial!);
  await expect(page.locator("output")).toHaveText(progress!);
  const next =
    cursorSpeeds[
      (cursorSpeeds.indexOf(cursorConfig.defaultSpeed) + 1) %
        cursorSpeeds.length
    ];
  await speed.click();
  await expect(speed).toHaveText(next + "×");
  while ((await speed.textContent()) !== "2×") await speed.click();
  await page.getByLabel("Resume build").click();
  await expect(page.locator(".pointer")).toHaveCount(5);
  await expect(page.locator(".print img")).toHaveAttribute(
    "src",
    "/Abhilash.jpeg",
  );
  await expect(page.locator("[data-orbit], .satellite")).toHaveCount(0);
  await expect(page.locator(".ghost .btn")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Replay build" })).toBeVisible({
    timeout: 10000,
  });
  await expect(first).toHaveText("Abhilash");
  await expect(page.locator("h1 em")).toHaveText("Maurya.");
  await expect(page.locator(".intro .pending")).toHaveCount(0);
  await page.getByRole("button", { name: "Replay build" }).click();
  await expect(page.locator(".intro .pending")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Replay build" }),
  ).toBeVisible();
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

test("scrolling past the opening lets agents type inline case studies and experience", async ({
  page,
}) => {
  await page.goto("/");
  const speed = page.getByLabel("Build speed");
  await speed.click();
  await speed.click();

  const detail = page.locator(".project-detail > p").nth(1);
  const fullDetail = await detail.textContent();
  await expect(detail).toHaveCSS("opacity", "0");
  await detail.scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: "Replay build" }),
  ).toBeAttached();
  await expect(detail).toHaveClass(/pending/);
  await expect(detail).toHaveText(/^I built a single FastAPI.{0,60}$/);
  expect(await detail.textContent()).not.toBe(fullDetail);
  await expect(detail).toHaveText(fullDetail!, { timeout: 30000 });
  await expect(detail).toHaveCSS("opacity", "1");
  await expect(page.locator("dialog")).toHaveCount(0);

  const experience = page.locator("#experience .job p").first();
  await expect(experience).toHaveCSS("opacity", "0");
  await experience.scrollIntoViewIfNeeded();
  await expect(experience).toHaveClass(/pending/, { timeout: 30000 });
  await expect(experience).toHaveClass(/placed/, { timeout: 30000 });

  await page.getByLabel("Switch to light theme").click();
  await expect(page.locator("html")).toHaveClass("light");
  await page.getByLabel("Switch to dark theme").click();
});

test("agents draw the terminal layout before typing its contents", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const terminal = page.locator(".terminal");
  const frame = terminal.locator(".console > .drawing-frame rect");
  const title = terminal.locator(".term-bar strong");
  const graphFrame = terminal.locator(".diagram > .drawing-frame rect");
  const connector = terminal.locator(".flow-connector").first();

  await expect(frame).toHaveCSS("opacity", "0");
  await expect(connector).toHaveCSS("opacity", "0");
  await page.getByRole("link", { name: "Stack", exact: true }).click();
  await expect(frame).toHaveAttribute("style", /stroke-dashoffset: 0\.\d+/, {
    timeout: 8000,
  });
  await expect(title).toHaveCSS("opacity", "0");
  await expect(frame).toHaveClass("placed", { timeout: 8000 });
  await expect(title).toHaveCSS("opacity", "1", { timeout: 30000 });
  await expect(title).toHaveText("abhilash@portfolio ~");
  await expect(graphFrame).toHaveClass("placed");
  await expect(connector).toHaveClass(/\bplaced\b/, { timeout: 14000 });
});

test("reduced motion exposes all project details, terminal, copy, and download", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByLabel("Resume motion")).toBeVisible();
  await expect(page.locator(".pointer")).toHaveCount(0);
  await page.getByText("View work").click();
  const projects = page.locator(".project");
  await expect(projects.locator("h3")).toHaveText([
    "TalentInfra",
    "SolSniff",
    "ChainSentinel AI",
    "Quadrant RAG",
    "Resume Analyzer",
    "Zen Heaven",
    "dcXspotify",
  ]);
  for (const project of await projects.all()) {
    await expect(project.locator(".project-detail > p")).toHaveCount(2);
    await expect(
      project.getByRole("link", { name: "Repository" }),
    ).toHaveAttribute("href", /^https:\/\/github.com\/Abhilash-0322\//);
    await expect(project.locator(".project-detail > p").last()).toHaveCSS(
      "opacity",
      "1",
    );
  }
  const prompt = page.getByLabel("Portfolio command");
  await page.getByText("trace quadrant", { exact: true }).click();
  await expect(page.locator(".diagram figcaption")).toContainText(
    "Quadrant RAG",
  );
  await expect(page.locator(".diagram-label")).toHaveText([
    "Documents",
    "Ingest & chunk",
    "Embeddings",
    "Vector index",
    "Query vector",
    "Retrieve relevant chunks",
    "Generate answer",
  ]);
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

test("mobile navigation is typed when opened and the page fits supported widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await page.getByLabel("Navigation", { exact: true }).click();
  const stack = page.getByRole("link", { name: "Stack", exact: true });
  await expect(stack).toHaveClass(/pending/, { timeout: 8000 });
  await expect(stack).toHaveClass(/placed/, { timeout: 8000 });
  await stack.click();
  await expect(page).toHaveURL(/#stack/);
  for (const width of [320, 360, 390, 430, 720, 768, 902, 1024, 1366, 1600]) {
    await page.setViewportSize({ width, height: 820 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBe(width);
  }
});
