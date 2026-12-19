import { expect, test } from "@playwright/test";

test("the four cursors build, replay, skip and pause", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await expect(page.locator(".agent")).toHaveCount(4);
  await expect(page.locator(".guide")).toHaveCount(8);
  await expect(page.getByText("Replay build")).toBeVisible({ timeout: 10000 });
  await expect(page.locator("h1>span").first()).toHaveCSS("opacity", "1");
  await page.getByText("Replay build").click();
  await page.getByText("Skip build").click();
  await expect(page.locator(".guide")).toHaveCount(0);
  await page.getByLabel("Pause motion").click();
  await expect(page.getByLabel("Resume motion")).toBeVisible();
  await page.getByLabel("Resume motion").click();
  await expect(page.locator("canvas")).toHaveAttribute("data-ready", "true");
  expect(errors).toEqual([]);
});

test("one strike per load, with no consecutive repeat", async ({ page }) => {
  await page.goto("/");
  let previous = "";
  for (let i = 0; i < 3; i++) {
    await expect(page.locator(".strike")).toHaveCount(1);
    const id = await page
      .locator(".strike")
      .evaluate((s) => s.closest("section")!.id);
    expect(id).not.toBe(previous);
    previous = id;
    if (i < 2) await page.reload();
  }
});

test("all three soundtracks are opt-in, playable, and can be muted", async ({
  page,
}) => {
  await page.goto("/");
  const player = page.locator("audio");
  await expect(player).toHaveJSProperty("paused", true);
  for (const name of ["Halo", "Prism", "Rush"]) {
    await page.getByLabel("Choose soundtrack").click();
    await page
      .getByRole("button", { name: new RegExp("^" + name + " ") })
      .click();
    await expect(player).toHaveAttribute(
      "src",
      "/" + name.toLowerCase() + ".mp3",
    );
    await expect
      .poll(() => player.evaluate((a) => (a as HTMLAudioElement).currentTime))
      .toBeGreaterThan(0.12);
  }
  await page.getByLabel("Mute music").click();
  await expect(player).toHaveJSProperty("paused", true);
});

test("projects, terminal, email, and resume work with reduced motion", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByLabel("Resume motion")).toBeVisible();
  await page.getByText("View projects").click();
  for (const name of [
    "TalentInfra",
    "SolSniff",
    "ChainSentinel AI",
    "Quadrant RAG",
    "Resume Analyzer",
    "Zen Heaven",
    "dcXspotify",
  ]) {
    await page.getByRole("button", { name: new RegExp(name) }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Repository")).toHaveAttribute(
      "href",
      /^https:\/\/github.com\/Abhilash-0322\//,
    );
    await page.keyboard.press("Escape");
  }
  const prompt = page.getByLabel("Portfolio command");
  await prompt.fill("clear");
  await prompt.press("Enter");
  await expect(page.getByRole("log")).toBeEmpty();
  await prompt.fill("backend");
  await prompt.press("Enter");
  await expect(page.getByRole("log")).toContainText("FastAPI");
  await prompt.press("ArrowUp");
  await expect(prompt).toHaveValue("backend");
  await page.getByLabel("Copy email").click();
  await expect(page.getByRole("status")).toContainText("Copied");
  const download = page.waitForEvent("download");
  await page.getByText("Résumé", { exact: true }).click();
  expect((await download).suggestedFilename()).toBe("Abhilash-Maurya.pdf");
});

test("mobile navigation, layout and canvas fallback", async ({ page }) => {
  await page.addInitScript(() => {
    const old = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (kind: string, opts: unknown) {
        return kind === "webgl" ? null : Reflect.apply(old, this, [kind, opts]);
      },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCSS(
    "background-image",
    /orbit.webp/,
  );
  await page.getByText("Skip build").click();
  await page.getByLabel("Navigation", { exact: true }).click();
  await page.getByRole("link", { name: "Stack", exact: true }).click();
  await expect(page).toHaveURL(/#stack/);
  for (const width of [320, 360, 390, 430, 720, 768, 912, 1024, 1366, 1600]) {
    await page.setViewportSize({ width, height: 820 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBe(width);
  }
});
