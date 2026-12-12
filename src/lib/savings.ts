import { INTL_LOCALE, type Locale } from "./i18n";
import { DAY } from "./time";

export interface SavingsInput {
  perDay: number;
  packSize: number;
  packPrice: number;
}

export interface Savings {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
  soFar: number;
  itemsNotUsed: number;
  packsNotBought: number;
}

/** Average month length used for the monthly estimate. */
export const DAYS_PER_MONTH = 30.44;

/** Estimated money kept, from the person's own numbers. Never negative. */
export function computeSavings(input: SavingsInput, elapsedMs: number): Savings {
  const perDay = Math.max(0, input.perDay);
  const packSize = Math.max(1, input.packSize);
  const price = Math.max(0, input.packPrice);
  const daily = (perDay / packSize) * price;
  const days = Math.max(0, elapsedMs) / DAY;
  const itemsNotUsed = Math.floor(days * perDay);
  return {
    daily,
    weekly: daily * 7,
    monthly: daily * DAYS_PER_MONTH,
    yearly: daily * 365,
    soFar: daily * days,
    itemsNotUsed,
    packsNotBought: Math.floor(itemsNotUsed / packSize),
  };
}

const moneyFormatters = new Map<string, Intl.NumberFormat>();

/** Turkish lira in either language; English keeps the ₺ sign. */
export function formatMoney(value: number, precise = false, locale: Locale = "tr"): string {
  const key = `${locale}:${precise}`;
  let f = moneyFormatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: "currency",
      currency: "TRY",
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: precise ? 2 : 0,
    });
    moneyFormatters.set(key, f);
  }
  return f.format(value);
}

export function formatNumber(value: number, locale: Locale = "tr"): string {
  return value.toLocaleString(INTL_LOCALE[locale]);
}
