import { riderDailyBonus } from "./pricing";
import type { DMState, Order } from "./store";

/** Rider totals since the last cash handover to Admin. */
export function riderHisaab(s: DMState) {
  const last = Math.max(
    0,
    ...s.settlements.filter((x) => x.kind === "rider_cash_handover").map((x) => x.at),
  );
  const done = s.orders.filter((o) => o.status === "DELIVERED" && (o.deliveredAt ?? 0) > last);
  const base = done.reduce((t, o) => t + o.riderPayout, 0);
  const bonus = riderDailyBonus(done.length);
  const cash = done.reduce((t, o) => t + o.cod, 0);
  return { done, base, bonus, earned: base + bonus, cash, netToDeposit: cash - base - bonus };
}

export const partnerOrderPayout = (o: Order, shopId: string) =>
  o.items
    .filter((i) => i.shopId === shopId)
    .reduce((total, item) => total + item.base * item.qty, 0);

/** Only completed/out-for-delivery work after the shop's latest payout is payable. */
export function partnerPayables(s: DMState) {
  return s.shops.map((shop) => {
    const last = Math.max(
      0,
      ...s.settlements
        .filter((x) => x.kind === "partner_payout" && x.entity === shop.id)
        .map((x) => x.at),
    );
    const orders = s.orders.filter(
      (o) =>
        (o.status === "DELIVERED" || o.status === "OUT_FOR_DELIVERY") &&
        (o.deliveredAt ?? o.createdAt) > last &&
        Boolean(o.sub[shop.id]),
    );
    const amount = orders.reduce((total, order) => total + partnerOrderPayout(order, shop.id), 0);
    return { shop, orders, amount, paid: amount === 0 && last > 0, lastSettlement: last || null };
  });
}

export function partnerHisaab(s: DMState, shopId: string, now = Date.now()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const mine = s.orders.filter((o) => o.sub[shopId]);
  const delivered = mine.filter((o) => o.status === "DELIVERED");
  const today = mine.filter((o) => o.createdAt >= start.getTime() && o.status !== "CANCELLED");
  const todayDelivered = delivered.filter((o) => (o.deliveredAt ?? o.createdAt) >= start.getTime());
  const payable = partnerPayables(s).find((p) => p.shop.id === shopId);
  const days = Array.from({ length: 7 }, (_, index) => {
    const from = new Date(start);
    from.setDate(from.getDate() - (6 - index));
    const to = from.getTime() + 86_400_000;
    const orders = delivered.filter((o) => {
      const at = o.deliveredAt ?? o.createdAt;
      return at >= from.getTime() && at < to;
    });
    return {
      day: from.toLocaleDateString("en-IN", { weekday: "short" }),
      payout: orders.reduce((total, order) => total + partnerOrderPayout(order, shopId), 0),
      orders: orders.length,
    };
  });
  return {
    mine,
    delivered,
    today,
    todayDelivered,
    todayPayout: todayDelivered.reduce(
      (total, order) => total + partnerOrderPayout(order, shopId),
      0,
    ),
    lifetimePayout: delivered.reduce(
      (total, order) => total + partnerOrderPayout(order, shopId),
      0,
    ),
    pendingPayout: payable?.amount ?? 0,
    lastSettlement: payable?.lastSettlement ?? null,
    days,
  };
}
