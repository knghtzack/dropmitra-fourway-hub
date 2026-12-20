import { describe, expect, it } from "vitest";
import {
  acceptPartnerOrder,
  canCustomerCancel,
  CANCEL_WINDOW_MS,
  cancelCustomerOrder,
  deriveOrderStatus,
  rejectPartnerOrder,
  SIREN_DURATION_MS,
  swapRejectedItem,
} from "@/lib/orderWorkflow";
import { seed, type Order } from "@/lib/store";

const makeOrder = (): Order => ({
  id: "o1",
  number: 1001,
  customerName: "Test",
  phone: "9000000019",
  zoneId: "z1",
  type: "food_only",
  landmark: "Gate",
  items: [{ productId: "p1", shopId: "s1", name: "Thali", qty: 1, base: 100, app: 120 }],
  sub: { s1: { status: "PENDING" } },
  itemsTotal: 120,
  partnerTotal: 100,
  fee: 5,
  deliveryFee: 25,
  grandTotal: 150,
  riderPayout: 25,
  profit: 25,
  payment: "UPI_PREPAID",
  prepaid: 150,
  cod: 0,
  status: "AWAITING_PARTNER_CONFIRM",
  riderAssigned: false,
  createdAt: 1000,
});
describe("order confirmation policy", () => {
  it("allows cancellation for at most 60 seconds", () => {
    const o = makeOrder();
    expect(CANCEL_WINDOW_MS).toBe(60_000);
    expect(canCustomerCancel(o, 60_999)).toBe(true);
    expect(canCustomerCancel(o, 61_000)).toBe(false);
    expect(cancelCustomerOrder(o, 61_000)).toBe(o);
    expect(cancelCustomerOrder(o, 60_999).status).toBe("CANCELLED");
  });
  it("locks immediately on first acceptance even when another store is pending", () => {
    const o = makeOrder();
    o.sub["s2"] = { status: "PENDING" };
    const accepted = acceptPartnerOrder(o, "s1", 15);
    expect(deriveOrderStatus(accepted)).toBe("LOCKED_PREPARING");
    expect(canCustomerCancel(accepted, 1001)).toBe(false);
    expect(cancelCustomerOrder(accepted, 1001)).toBe(accepted);
  });
  it("does not resurrect cancelled orders when partner accepts", () => {
    const o = cancelCustomerOrder(makeOrder(), 1001);
    expect(acceptPartnerOrder(o, "s1", 15)).toBe(o);
  });
  it("sets a 30-second siren duration", () => expect(SIREN_DURATION_MS).toBe(30_000));
  it("does not unlock cancellation after a stock replacement of accepted food", () => {
    const accepted = acceptPartnerOrder(makeOrder(), "s1", 15);
    const rejected = {
      ...rejectPartnerOrder(accepted, "s1"),
      status: "REJECTED_BY_PARTNER" as const,
    };
    const replacement = seed().products.find((p) => p.id === "p3");
    if (!replacement) throw new Error("Missing fixture");
    const swapped = swapRejectedItem(rejected, "p1", replacement, true);
    expect(canCustomerCancel({ ...swapped, status: deriveOrderStatus(swapped) }, 1001)).toBe(false);
  });
  it("immediately routes stock rejection to Admin even after acceptance", () => {
    const o = rejectPartnerOrder(acceptPartnerOrder(makeOrder(), "s1", 15), "s1");
    expect(deriveOrderStatus(o)).toBe("REJECTED_BY_PARTNER");
    expect(canCustomerCancel(o, 1001)).toBe(false);
  });
  it("requires customer agreement and keeps paid amount on same-store replacement", () => {
    const rejected = {
      ...rejectPartnerOrder(makeOrder(), "s1"),
      status: "REJECTED_BY_PARTNER" as const,
    };
    const replacement = seed().products.find((p) => p.id === "p2");
    if (!replacement) throw new Error("Missing fixture");
    expect(swapRejectedItem(rejected, "p1", replacement, false)).toBe(rejected);
    const swapped = swapRejectedItem(rejected, "p1", replacement, true);
    expect(swapped.items[0]?.productId).toBe("p2");
    expect(swapped.items[0]?.app).toBe(120);
    expect(swapped.grandTotal).toBe(150);
    expect(swapped.partnerTotal).toBe(150);
    expect(swapped.sub["s1"]?.status).toBe("PENDING");
  });
});
