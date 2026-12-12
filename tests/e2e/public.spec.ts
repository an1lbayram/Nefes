import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/kriz", "/rehber", "/resmi-destek", "/nikitabs", "/gizlilik", "/panel"];
const EN_PAGES = ["/en", "/en/crisis", "/en/guide", "/en/support", "/en/nikitabs", "/en/privacy", "/en/panel"];

for (const path of [...PAGES, ...EN_PAGES]) {
  test(`${path} renders with metadata and no serious accessibility issues`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Nefes/);
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBeTruthy();
    expect(await page.locator("html").getAttribute("lang")).toBe(path.startsWith("/en") ? "en" : "tr");
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious.map((v) => [v.id, v.nodes.map((n) => n.target)]), null, 2)).toEqual([]);
  });
}

test("home page has structured data and links to the panel", async ({ page }) => {
  await page.goto("/");
  const ld = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(ld ?? "{}")["@type"]).toBe("WebApplication");
  await page.getByRole("link", { name: "Takibe başla" }).click();
  await expect(page).toHaveURL(/\/panel$/);
});

test("robots, sitemap and manifest are served", async ({ request }) => {
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/resmi-destek");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.short_name).toBe("Nefes");
  const sw = await request.get("/sw.js");
  expect(sw.status()).toBe(200);
  expect(sw.headers()["cache-control"]).toContain("no-cache");
});

test("security headers are set", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("crisis page: timer and breathing work", async ({ page }) => {
  await page.clock.install();
  await page.goto("/kriz");
  await page.getByRole("button", { name: "5 dakikayı başlat" }).click();
  await page.clock.runFor(61_000);
  await expect(page.getByRole("timer")).toHaveText(/^3:5\d$|^4:0\d$/);
  await page.getByRole("button", { name: "Nefes egzersizini başlat" }).click();
  await expect(page.getByText("Nefes al")).toBeVisible();
  await expect(page.getByRole("link", { name: /ALO 171.i ara/ })).toHaveAttribute("href", "tel:171");
});

test("the reminder API refuses cross-site and malformed requests", async ({ request }) => {
  const forged = await request.post("/api/reminders", { headers: { origin: "https://evil.example" }, data: {} });
  expect(forged.status()).toBe(403);
});

test("the signature button sits under the logo and in the footer", async ({ page }) => {
  await page.goto("/");
  for (const placement of ["header", "footer"]) {
    const credit = page.getByTestId(`credit-link-${placement}`);
    await expect(credit).toContainText("<Created by an1lbayram/>");
    await expect(credit).toContainText("(yeni sekmede açılır)");
    await expect(credit).toHaveAttribute("href", "https://an1lbayram.vercel.app");
    await expect(credit).toHaveAttribute("target", "_blank");
  }
  const logo = await page.getByRole("link", { name: "Nefes ana sayfa" }).boundingBox();
  const badge = await page.getByTestId("credit-link-header").boundingBox();
  expect(logo && badge && badge.y >= logo.y + logo.height - 1).toBe(true);
});

test("the back-to-top button appears after scrolling and returns to the top", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/rehber");
  const button = page.getByRole("button", { name: "Sayfanın başına dön" });
  await expect(button).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(button).toHaveCount(0);
  await expect(page.locator("#icerik")).toBeFocused();
});

test("the language switch keeps the same page", async ({ page }) => {
  await page.goto("/kriz");
  await page.getByTestId("language-switch").first().click();
  await expect(page).toHaveURL(/\/en\/crisis$/);
  expect(await page.locator("html").getAttribute("lang")).toBe("en");
  await expect(page.getByRole("button", { name: "Start the breathing exercise" })).toBeVisible();
  await page.getByTestId("language-switch").first().click();
  await expect(page).toHaveURL(/\/kriz$/);
});

test("the sitemap lists both languages", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/en/crisis");
  expect(sitemap).toContain('hreflang="tr"');
});
