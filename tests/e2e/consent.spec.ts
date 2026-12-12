import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

/** Vercel Web Analytics and Speed Insights load their scripts from /_vercel/. */
function watchStatistics(page: Page) {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/_vercel/")) urls.push(request.url());
  });
  return urls;
}

async function storedConsent(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("nefes:consent") ?? "null"));
}

async function seriousViolations(page: Page, include: string) {
  const results = await new AxeBuilder({ page }).include(include).withTags(["wcag2a", "wcag2aa"]).analyze();
  return results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
}

test("a first visit asks, loads no statistics and passes accessibility checks", async ({ page }) => {
  const statistics = watchStatistics(page);
  await page.goto("/");
  const banner = page.getByRole("region", { name: "Ziyaret istatistiklerine izin verir misin?" });
  await expect(banner).toBeVisible();
  for (const name of ["Reddet", "Kabul et", "Özelleştir"]) {
    await expect(banner.getByRole("button", { name })).toBeVisible();
  }
  await expect(banner.getByRole("link", { name: "Ayrıntılar" })).toHaveAttribute("href", "/gizlilik#cerezler");
  expect(await seriousViolations(page, '[data-testid="consent-banner"]')).toEqual([]);
  await page.waitForTimeout(500);
  expect(statistics).toEqual([]);
});

test("rejecting hides the banner for good and keeps statistics off", async ({ page }) => {
  const statistics = watchStatistics(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Reddet" }).click();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  expect(await storedConsent(page)).toMatchObject({ version: 1, statistics: false });
  await page.reload();
  await page.getByRole("heading", { level: 1 }).waitFor();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(statistics).toEqual([]);
});

test("accepting loads statistics only after the choice", async ({ page }) => {
  const statistics = watchStatistics(page);
  await page.goto("/");
  await expect(page.getByTestId("consent-banner")).toBeVisible();
  expect(statistics).toEqual([]);
  await page.getByRole("button", { name: "Kabul et" }).click();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  expect(await storedConsent(page)).toMatchObject({ statistics: true });
  await expect.poll(() => statistics.length).toBeGreaterThan(0);
});

test("the preferences panel opens from the banner and the footer and can withdraw consent", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Özelleştir" }).click();
  const dialog = page.getByRole("dialog", { name: "Çerez tercihleri" });
  await expect(dialog).toBeVisible();
  const toggle = dialog.getByRole("switch", { name: "Ziyaret istatistikleri" });
  await expect(toggle).not.toBeChecked();
  await expect(dialog.getByText("Her zaman açık")).toBeVisible();
  expect(await seriousViolations(page, "dialog")).toEqual([]);

  await toggle.check();
  await dialog.getByRole("button", { name: "Seçimimi kaydet" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  expect(await storedConsent(page)).toMatchObject({ statistics: true });

  await page.getByRole("contentinfo").getByRole("button", { name: "Çerez tercihleri" }).click();
  await expect(dialog).toBeVisible();
  await expect(toggle).toBeChecked();
  await expect(dialog.getByText(/Son seçimin:/)).toBeVisible();
  await dialog.getByRole("button", { name: "Tümünü reddet" }).click();
  await expect(dialog).toBeHidden();
  expect(await storedConsent(page)).toMatchObject({ statistics: false });
});

test("Escape closes the panel without saving", async ({ page }) => {
  await page.goto("/gizlilik");
  // The banner can sit over this button on small screens, so use the keyboard like many visitors do.
  await page.getByRole("button", { name: "Çerez tercihlerini aç" }).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Çerez tercihleri" });
  await dialog.getByRole("switch", { name: "Ziyaret istatistikleri" }).check();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(await storedConsent(page)).toBeNull();
  await expect(page.getByTestId("consent-banner")).toBeVisible();
});

test("a choice older than a year is asked again", async ({ page }) => {
  await page.addInitScript(() => {
    const old = new Date(Date.now() - 400 * 86_400_000).toISOString();
    localStorage.setItem("nefes:consent", JSON.stringify({ version: 1, decidedAt: old, statistics: true }));
  });
  const statistics = watchStatistics(page);
  await page.goto("/");
  await expect(page.getByTestId("consent-banner")).toBeVisible();
  await page.waitForTimeout(500);
  expect(statistics).toEqual([]);
});

test("the banner fits a 320px screen without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const banner = page.getByTestId("consent-banner");
  await expect(banner).toBeVisible();
  const box = await banner.locator(".consent-banner-inner").boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 320).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
