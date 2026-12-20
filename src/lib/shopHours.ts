import type { Shop } from "./store";

const mins = (t?: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t ?? "");
  if (!m) return null;
  const h = Number(m[1]),
    mm = Number(m[2]);
  return h < 24 && mm < 60 ? h * 60 + mm : null;
};

/** A shop takes orders only when its manual switch is on and, if hours are set, the time is inside them (overnight hours supported). */
export function isShopOpen(
  shop: Pick<Shop, "open" | "opensAt" | "closesAt">,
  now: Date = new Date(),
): boolean {
  if (!shop.open) return false;
  const o = mins(shop.opensAt),
    c = mins(shop.closesAt);
  if (o === null || c === null || o === c) return true;
  const n = now.getHours() * 60 + now.getMinutes();
  return o < c ? n >= o && n < c : n >= o || n < c;
}

export const hoursLabel = (s: Pick<Shop, "opensAt" | "closesAt">) =>
  mins(s.opensAt) !== null && mins(s.closesAt) !== null ? `${s.opensAt}–${s.closesAt}` : "All day";
