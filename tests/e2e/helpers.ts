import type { Page } from "@playwright/test";

/** Istanbul is UTC+3 all year. */
export const T = (date: string, time: string) => new Date(`${date}T${time}:00+03:00`);

export async function freeze(page: Page, when: Date) {
  await page.clock.install({ time: when });
}

export async function onboard(page: Page, opts: { cigarettes?: string; price?: string } = {}) {
  await page.goto("/panel");
  await page.getByRole("heading", { name: "Planını birlikte kuralım" }).waitFor();
  await page.getByLabel("Günde ortalama adet").fill(opts.cigarettes ?? "20");
  await page.getByLabel("Paket fiyatı (TL)").fill(opts.price ?? "100");
  await page.getByRole("checkbox", { name: /kullanma talimatını okudum/ }).check();
  await page.getByRole("button", { name: "Planı kaydet ve başla" }).click();
  await page.getByRole("heading", { name: "Bugün", exact: true }).waitFor();
}
