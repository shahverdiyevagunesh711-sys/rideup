import type { Price } from "./types";

/** Total price for a ride of `minutes`. Cheaper bundle always wins. */
export function computePrice(p: Price, minutes: number): number {
  if (!Number.isFinite(minutes) || minutes <= 0) return 0;
  const m = Math.ceil(minutes);
  const days = Math.floor(m / 1440);
  const rest = m - days * 1440;
  const restCost =
    rest === 0
      ? 0
      : Math.min(rest * p.perMinute, Math.ceil(rest / 60) * p.perHour, p.perDay);
  return Math.round((days * p.perDay + restCost) * 100) / 100;
}

export function formatAzn(n: number): string {
  return `${n.toFixed(2)} ₼`;
}
