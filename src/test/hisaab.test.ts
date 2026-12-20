import { describe, expect, it } from "vitest";
import { partnerHisaab, partnerPayables } from "@/lib/hisaab";
import { seed, type Order } from "@/lib/store";

function deliveredOrder(id: string, at: number, base: number, app = base + 20): Order {
  return {
    id,
    number: 1001,
    customerName: "Test Customer",
    phone: "9999999999",
    zoneId: "z1",
    type: "food_only",
    landmark: "Test address",
    items: [{ productId: `${id}-product`, shopId: "s1", name: "Test item", qty: 1, base, app }],
    sub: { s1: { status: "PICKED" } },
    itemsTotal: app,
    partnerTotal: base,
    fee: 5,
    deliveryFee: 25,
    grandTotal: app + 30,
    riderPayout: 25,
    profit: app + 30 - base - 25,
    payment: "UPI_PREPAID",
    prepaid: app + 30,
    cod: 0,
    status: "DELIVERED",
    riderAssigned: true,
    createdAt: at - 30 * 60_000,
    deliveredAt: at,
  };
}

describe("partner settlement and earnings", () => {
  it("a payout settles earlier orders without hiding later payable orders", () => {
    const state = seed();
    state.orders = [deliveredOrder("old", 100, 20), deliveredOrder("new", 200, 30)];
    state.settlements = [
      { id: "pay-1", kind: "partner_payout", entity: "s1", amount: 20, at: 150 },
    ];
    const payable = partnerPayables(state).find((p) => p.shop.id === "s1");
    expect(payable?.amount).toBe(30);
    expect(payable?.orders.map((o) => o.id)).toEqual(["new"]);
  });

  it("a settled shop shows zero due until another order is delivered", () => {
    const state = seed();
    state.orders = [deliveredOrder("old", 100, 20)];
    state.settlements = [
      { id: "pay-1", kind: "partner_payout", entity: "s1", amount: 20, at: 150 },
    ];
    expect(partnerPayables(state).find((p) => p.shop.id === "s1")).toMatchObject({
      amount: 0,
      paid: true,
    });
  });

  it("today's earnings use delivered orders from the selected shop only", () => {
    const state = seed();
    const now = new Date(2026, 11, 1, 18, 0, 0).getTime();
    const today = new Date(2026, 11, 1, 12, 0, 0).getTime();
    const yesterday = new Date(2026, 10, 30, 12, 0, 0).getTime();
    state.orders = [deliveredOrder("today", today, 40), deliveredOrder("yesterday", yesterday, 60)];
    const result = partnerHisaab(state, "s1", now);
    expect(result.todayPayout).toBe(40);
    expect(result.lifetimePayout).toBe(100);
    expect(result.pendingPayout).toBe(100);
  });
});
