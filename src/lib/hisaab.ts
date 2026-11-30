import { riderDailyBonus } from "./pricing";
import type { DMState } from "./store";

/** Rider totals since the last cash handover to Admin. */
export function riderHisaab(s: DMState) {
  const last = Math.max(0, ...s.settlements.filter((x) => x.kind === "rider_cash_handover").map((x) => x.at));
  const done = s.orders.filter((o) => o.status === "DELIVERED" && (o.deliveredAt ?? 0) > last);
  const base = done.reduce((t, o) => t + o.riderPayout, 0);
  const bonus = riderDailyBonus(done.length);
  const cash = done.reduce((t, o) => t + o.cod, 0);
  return { done, base, bonus, earned: base + bonus, cash, netToDeposit: cash - base - bonus };
}

export function partnerPayables(s: DMState) {
  return s.shops.map((sh) => {
    const paid = s.settlements.some((x) => x.kind === "partner_payout" && x.entity === sh.id);
    const amount = s.orders
      .filter((o) => o.status === "DELIVERED" || o.status === "OUT_FOR_DELIVERY")
      .flatMap((o) => o.items.filter((i) => i.shopId === sh.id))
      .reduce((t, i) => t + i.base * i.qty, 0);
    return { shop: sh, amount, paid };
  });
}
