import { expect, test } from "@playwright/test";
import { freeze, onboard, T } from "./helpers";

test.describe("onboarding", () => {
  test("shows validation errors and only informs about a quit date after day 5", async ({ page }) => {
    await freeze(page, T("2026-03-02", "09:00"));
    await page.goto("/panel");
    await page.getByRole("button", { name: "Planı kaydet ve başla" }).click();
    await expect(page.getByText("1 ile 200 arasında bir sayı gir.")).toBeVisible();
    await expect(page.getByText("Devam etmek için bu kutuyu işaretlemelisin.")).toBeVisible();
    const box = page.locator("#f-confirmed");
    await expect(box).toHaveAttribute("aria-invalid", "true");
    await expect(box).toHaveAttribute("aria-describedby", "e-confirmed");
    await expect(page.locator("#e-confirmed")).toHaveText("Devam etmek için bu kutuyu işaretlemelisin.");
    await box.check();
    await expect(box).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#e-confirmed")).toHaveCount(0);
    await box.uncheck();
    await page.getByLabel("Bırakma tarihi").fill("2026-03-08");
    await expect(page.getByText(/Tarihi istediğin gibi seçebilirsin/)).toBeVisible();
    await page.getByRole("button", { name: "Planı kaydet ve başla" }).click();
    await expect(page.getByText(/en geç tedavinin 5\. gününde bırakılmalı/)).toHaveCount(0);
  });

  test("a personal plan above the KT cannot be saved", async ({ page }) => {
    await freeze(page, T("2026-03-02", "09:00"));
    await page.goto("/panel");
    await page.getByRole("radio", { name: /Hekimimin verdiği plan/ }).check();
    await page.getByLabel("1. aşama günlük en fazla tablet").fill("8");
    await expect(page.getByText(/üst sınır 6 tablet; 8 girilemez/).first()).toBeVisible();
    await page.getByRole("checkbox", { name: /kullanma talimatını okudum/ }).check();
    await page.getByRole("button", { name: "Planı kaydet ve başla" }).click();
    await expect(page.getByText("Planda düzeltilmesi gereken yerler var.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Bugün", exact: true })).toHaveCount(0);
  });
});

test.describe("tablet tracking", () => {
  test("first tablet, early warning, skip rules and persistence", async ({ page }) => {
    await freeze(page, T("2026-03-02", "08:05"));
    await onboard(page);
    await expect(page.getByText("1. gün / 25")).toBeVisible();
    await expect(page.getByText("Bırakma anına kalan")).toBeVisible();

    await page.getByRole("button", { name: "İlk tableti aldım" }).click();
    await page.getByLabel("Saat").fill("08:00");
    await page.getByRole("button", { name: "Kaydet" }).click();
    await expect(page.getByText("1 / 6")).toBeVisible();
    await expect(page.getByText("Sıradaki planlı saat:")).toContainText("10:00");
    await expect(page.getByText("İlk tablet kaydedildi.")).toBeVisible();

    // Not taken is not allowed before the planned time.
    await expect(page.getByRole("button", { name: "Almadım" })).toBeDisabled();

    // Taking early shows a warning but the plan does not move.
    await page.getByRole("button", { name: "Aldım", exact: true }).click();
    await expect(page.getByText(/planlanan saatten \(10:00\) önce/)).toBeVisible();
    await page.getByRole("button", { name: "Vazgeç" }).click();

    // Survives a reload.
    await page.reload();
    await expect(page.getByText("1 / 6")).toBeVisible();
  });

  test("skipping never offers a compensating tablet or moves the next time", async ({ page }) => {
    await freeze(page, T("2026-03-02", "08:00"));
    await onboard(page);
    await page.getByRole("button", { name: "İlk tableti aldım" }).click();
    await page.getByRole("button", { name: "Kaydet" }).click();

    await page.clock.setFixedTime(T("2026-03-02", "10:05"));
    await page.reload();
    await page.getByRole("button", { name: "Almadım" }).click();
    await expect(page.getByText(/telafi amacıyla/)).toBeVisible();
    await page.getByRole("button", { name: "İşaretle" }).click();
    await expect(page.getByText("Planlanan saat geldi:").or(page.getByText("Sıradaki planlı saat:"))).toContainText("12:00");
  });

  test("the daily maximum cannot be exceeded", async ({ page }) => {
    await freeze(page, T("2026-03-02", "08:00"));
    await onboard(page);
    await page.getByRole("button", { name: "İlk tableti aldım" }).click();
    await page.getByRole("button", { name: "Kaydet" }).click();
    for (const time of ["10:00", "12:00", "14:00", "16:00", "18:00"]) {
      await page.clock.setFixedTime(T("2026-03-02", time));
      await page.reload();
      await page.getByRole("button", { name: "Aldım", exact: true }).click();
      await page.getByLabel("Saat").fill(time);
      await page.getByRole("button", { name: "Kaydet" }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    await expect(page.getByText("6 / 6")).toBeVisible();
    await expect(page.getByText(/Bugünün üst sınırına ulaşıldı/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Aldım", exact: true })).toHaveCount(0);
    await page.clock.setFixedTime(T("2026-03-02", "23:00"));
    await page.reload();
    await expect(page.getByRole("button", { name: "Aldım", exact: true })).toHaveCount(0);
  });

  test("a new tracking day starts at 04:00", async ({ page }) => {
    await freeze(page, T("2026-03-02", "21:00"));
    await onboard(page);
    await page.getByRole("button", { name: "İlk tableti aldım" }).click();
    await page.getByRole("button", { name: "Kaydet" }).click();
    await page.clock.setFixedTime(T("2026-03-03", "01:00"));
    await page.reload();
    await expect(page.getByText("1. gün / 25")).toBeVisible();
    await page.clock.setFixedTime(T("2026-03-03", "04:01"));
    await page.reload();
    await expect(page.getByText("2. gün / 25")).toBeVisible();
    await expect(page.getByRole("button", { name: "İlk tableti aldım" })).toBeVisible();
  });

  test("after the quit moment the counter and savings appear", async ({ page }) => {
    await freeze(page, T("2026-03-02", "08:00"));
    await onboard(page, { cigarettes: "20", price: "100" });
    await page.clock.setFixedTime(T("2026-03-08", "08:00"));
    await page.reload();
    await expect(page.getByText("Yeni başlangıcından bu yana")).toBeVisible();
    await expect(page.getByText("Biriken tutar")).toBeVisible();
    await expect(page.getByText(/₺\s?200|200\s?₺/).first()).toBeVisible();
    await expect(page.getByText("İlk 24 saat").first()).toBeVisible();
  });
});

test.describe("settings and data", () => {
  test("export, delete and import", async ({ page }) => {
    await freeze(page, T("2026-03-02", "08:00"));
    await onboard(page);
    await page.goto("/panel/ayarlar");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Yedeği indir (JSON)" }).click();
    const file = await download;
    const path = await file.path();
    expect(path).toBeTruthy();

    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Tüm verilerimi sil" }).click();
    await expect(page.getByRole("heading", { name: "Henüz kayıt yok" })).toBeVisible();

    await page.locator('input[type="file"]').setInputFiles(path!);
    await expect(page.getByRole("heading", { name: "Ayarlar", exact: true })).toBeVisible();
  });

  test("the progress page shows totals", async ({ page }) => {
    await freeze(page, T("2026-03-02", "08:00"));
    await onboard(page);
    await page.getByRole("button", { name: "İlk tableti aldım" }).click();
    await page.getByRole("button", { name: "Kaydet" }).click();
    await page.goto("/panel/ilerleme");
    await expect(page.getByText("takip edilen gün")).toBeVisible();
    await page.getByText(/tablet kayıtları|Tablet kayıtları|Kayıt geçmişi/).first().click().catch(() => {});
    await expect(page.getByText(/1\. gün · 1 tablet/)).toBeAttached();
    await expect(page.getByRole("heading", { name: "Grafikler" })).toBeVisible();
    await expect(page.getByText("1/25", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("img", { name: /toplam 1 tablet kaydı/ })).toBeAttached();
    await expect(page.getByText(/En çok 08:00 ile 09:00 arasında/).first()).toBeVisible();
  });
});

test.describe("narrow screens", () => {
  test.use({ viewport: { width: 320, height: 700 } });

  const noOverflow = async (page: import("@playwright/test").Page) => {
    const offenders = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      return [...document.querySelectorAll("input, select, textarea, button")]
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .filter((el) => {
          const box = el.getBoundingClientRect();
          const card = el.closest(".card");
          const limit = card ? card.getBoundingClientRect().right : width;
          return box.right > limit + 0.5;
        })
        .map((el) => el.id || el.getAttribute("name") || el.tagName);
    });
    expect(offenders).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  };

  test("form fields stay inside their cards at 320px", async ({ page }) => {
    await freeze(page, T("2026-03-02", "09:00"));
    await page.goto("/panel");
    await page.getByRole("heading", { name: "Planını birlikte kuralım" }).waitFor();
    await noOverflow(page);
    await page.getByRole("radio", { name: /Hekimimin verdiği plan/ }).check();
    await noOverflow(page);
    await onboard(page);
    await page.goto("/panel/ayarlar");
    await page.getByRole("heading", { name: "Ayarlar", exact: true }).waitFor();
    await noOverflow(page);
  });
});
