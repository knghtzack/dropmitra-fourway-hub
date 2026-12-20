import { useEffect, useState } from "react";
import type { Order, Product } from "./store";

export const CANCEL_WINDOW_MS = 60_000;
export const SIREN_DURATION_MS = 30_000;
export function useOrderClock() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  return now;
}
export function canCustomerCancel(o: Order, now: number): boolean {
  return (
    o.lockedAt === undefined &&
    o.status === "AWAITING_PARTNER_CONFIRM" &&
    Object.values(o.sub).every((s) => s.status === "PENDING") &&
    now >= o.createdAt &&
    now - o.createdAt < CANCEL_WINDOW_MS
  );
}
export function cancelCustomerOrder(o: Order, now: number): Order {
  return canCustomerCancel(o, now) ? { ...o, status: "CANCELLED" } : o;
}
export function acceptPartnerOrder(o: Order, shopId: string, prepMins: number): Order {
  if (o.status === "CANCELLED" || o.status === "DELIVERED" || o.sub[shopId]?.status !== "PENDING")
    return o;
  return {
    ...o,
    lockedAt: o.lockedAt ?? Date.now(),
    sub: { ...o.sub, [shopId]: { status: "ACCEPTED", prepMins } },
  };
}
export function rejectPartnerOrder(o: Order, shopId: string): Order {
  if (
    o.status === "CANCELLED" ||
    o.status === "DELIVERED" ||
    !["PENDING", "ACCEPTED"].includes(o.sub[shopId]?.status ?? "")
  )
    return o;
  return { ...o, sub: { ...o.sub, [shopId]: { status: "REJECTED" } } };
}
export function deriveOrderStatus(o: Order): Order["status"] {
  if (["CANCELLED", "DELIVERED", "OUT_FOR_DELIVERY"].includes(o.status)) return o.status;
  const subs = Object.values(o.sub);
  if (subs.some((s) => s.status === "REJECTED")) return "REJECTED_BY_PARTNER";
  if (subs.length && subs.every((s) => s.status === "READY" || s.status === "PICKED"))
    return "READY_FOR_PICKUP";
  if (subs.some((s) => ["ACCEPTED", "READY", "PICKED"].includes(s.status)))
    return "LOCKED_PREPARING";
  return "AWAITING_PARTNER_CONFIRM";
}
export function swapRejectedItem(
  o: Order,
  productId: string,
  replacement: Product,
  customerConfirmed: boolean,
): Order {
  const item = o.items.find((i) => i.productId === productId);
  if (
    !customerConfirmed ||
    !item ||
    o.status !== "REJECTED_BY_PARTNER" ||
    o.sub[item.shopId]?.status !== "REJECTED" ||
    !replacement.inStock ||
    replacement.shopId !== item.shopId ||
    replacement.id === item.productId
  )
    return o;
  const items = o.items.map((i) =>
    i.productId === productId
      ? { ...i, productId: replacement.id, name: replacement.name, base: replacement.basePrice }
      : i,
  );
  const partnerTotal = items.reduce((sum, i) => sum + i.base * i.qty, 0);
  return {
    ...o,
    items,
    partnerTotal,
    profit: o.grandTotal - partnerTotal - o.riderPayout,
    sub: { ...o.sub, [item.shopId]: { status: "PENDING" } },
  };
}
