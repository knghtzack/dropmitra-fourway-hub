import { describe, expect, it } from "vitest";
import { allowedPayments, codToCollect, quote, riderDailyBonus, type Zone } from "@/lib/pricing";

const z1: Zone = {
  id: "a",
  name: "Main Bazar",
  deliveryFee: 25,
  riderPayout: 25,
  mins: 30,
  serviceable: true,
};
const z2: Zone = {
  id: "b",
  name: "Barmasia",
  deliveryFee: 40,
  riderPayout: 38,
  mins: 40,
  serviceable: true,
};
const food = (app: number, base: number) => ({
  shopType: "food" as const,
  qty: 1,
  appPrice: app,
  basePrice: base,
});
const groc = (app: number, base: number) => ({
  shopType: "grocery" as const,
  qty: 1,
  appPrice: app,
  basePrice: base,
});

describe("pricing", () => {
  it("food-only allows only UPI", () =>
    expect(allowedPayments("food_only")).toEqual(["UPI_PREPAID"]));
  it("grocery allows COD", () => expect(allowedPayments("grocery_only")).toContain("GROCERY_COD"));
  it("food below ₹120 gets ₹15 small cart fee", () =>
    expect(quote([food(85, 70)], z1, false)!.fee).toBe(15));
  it("₹200+ orders pay ₹10 handling", () =>
    expect(quote([food(240, 200)], z1, false)!.fee).toBe(10));
  it("normal orders pay ₹5 handling", () =>
    expect(quote([food(150, 125)], z1, false)!.fee).toBe(5));
  it("zone 2 delivery fee ₹40, rider ₹38", () => {
    const q = quote([food(150, 125)], z2, false)!;
    expect([q.deliveryFee, q.riderPayout]).toEqual([40, 38]);
  });
  it("combined order: ₹35 fee, rider ₹25+₹10", () => {
    const q = quote([food(150, 125), groc(150, 130)], z1, false)!;
    expect([q.type, q.deliveryFee, q.riderPayout]).toEqual(["combined", 35, 35]);
  });
  it("rain surge adds ₹15", () => expect(quote([food(150, 125)], z1, true)!.deliveryFee).toBe(40));
  it("grocery under ₹150 is blocked", () =>
    expect(quote([groc(100, 90)], z1, false)!.groceryBelowMov).toBe(true));
  it("split COD excludes food amount", () => {
    const q = quote([food(200, 170), groc(300, 260)], z1, false)!;
    expect(codToCollect(q, "SPLIT_UPI_COD")).toBe(q.grandTotal - 200);
  });
  it("rider bonus tiers", () =>
    expect([7, 8, 12, 15].map(riderDailyBonus)).toEqual([0, 20, 40, 60]));
});

import { quote as q2, nextReward, FREE_HANDLING_AT, FREE_DELIVERY_AT } from "@/lib/pricing";
describe("cart value fee discounts", () => {
  const zone = { id: "z1", name: "Z1", deliveryFee: 25, riderPayout: 25 } as never;
  const line = (n: number) => [{ shopType: "grocery" as const, qty: 1, appPrice: n, basePrice: n }];
  it("charges handling and delivery below ₹299", () => {
    const r = q2(line(250), zone, false)!;
    expect(r.fee).toBe(10);
    expect(r.deliveryFee).toBe(25);
  });
  it("waives handling from ₹299", () => {
    const r = q2(line(FREE_HANDLING_AT), zone, false)!;
    expect(r.fee).toBe(0);
    expect(r.deliveryFee).toBe(25);
    expect(r.discount).toBe(10);
  });
  it("waives delivery from ₹499 but keeps rain surge", () => {
    const r = q2(line(FREE_DELIVERY_AT), zone, true)!;
    expect(r.fee).toBe(0);
    expect(r.deliveryFee).toBe(15);
  });
  it("next reward", () => {
    expect(nextReward(200)).toEqual({ kind: "handling", at: 299, remaining: 99 });
    expect(nextReward(300)?.kind).toBe("delivery");
    expect(nextReward(600)).toBeNull();
  });
});

describe("admin-set fee discounts", () => {
  const zone = { id: "z1", name: "Z1", deliveryFee: 25, riderPayout: 25, mins: 20 } as never;
  const line = (n: number) => [{ shopType: "grocery" as const, qty: 1, appPrice: n, basePrice: n }];
  it("uses admin thresholds", () => {
    const r = q2(line(400), zone, false, undefined, { handlingFreeAt: 500, deliveryFreeAt: 350 })!;
    expect(r.fee).toBe(10);
    expect(r.deliveryFee).toBe(0);
  });
  it("turned off charges full fees", () => {
    const r = q2(line(1000), zone, false, undefined, {
      handlingFreeAt: null,
      deliveryFreeAt: null,
    })!;
    expect(r.discount).toBe(0);
    expect(nextReward(10, { handlingFreeAt: null, deliveryFreeAt: null })).toBeNull();
  });
});
