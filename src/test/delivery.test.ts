import { describe, expect, it } from "vitest";
import { deliveryRouteKey, parseRoadDistance, validCoordinate } from "@/lib/delivery";
import { DELIVERY_MILEAGE_KMPL, deliveryFuelCost, quote, type Zone } from "@/lib/pricing";

const zone: Zone = {
  id: "z1",
  name: "Test",
  deliveryFee: 25,
  riderPayout: 25,
  mins: 25,
  serviceable: true,
};
const food = { shopType: "food" as const, qty: 1, basePrice: 100, appPrice: 120 };
describe("distance delivery", () => {
  it("uses the requested 45 km per litre", () => {
    expect(DELIVERY_MILEAGE_KMPL).toBe(45);
    expect(deliveryFuelCost(45, 100)).toBe(100);
    expect(deliveryFuelCost(4.5, 100)).toBe(10);
  });
  it("calculates fuel cost from unrounded road kilometres", () =>
    expect(deliveryFuelCost(1.23456, 105)).toBe(2.88));
  it("uses saved store coordinates followed by the customer's coordinates", () => {
    expect(
      deliveryRouteKey(
        [
          { id: "s1", name: "A", location: { lat: 24.1, lng: 87.1 } },
          { id: "s2", name: "B", location: { lat: 24.2, lng: 87.2 } },
        ],
        { lat: 24.3, lng: 87.3 },
      ),
    ).toBe("87.1,24.1;87.2,24.2;87.3,24.3");
  });
  it("does not invent a location when a store is unconfigured", () =>
    expect(deliveryRouteKey([{ id: "s1", name: "A" }], { lat: 24, lng: 87 })).toBeNull());
  it("requires the customer pin", () =>
    expect(
      deliveryRouteKey([{ id: "s1", name: "A", location: { lat: 24, lng: 87 } }], undefined),
    ).toBeNull());
  it("rejects invalid coordinates instead of charging against them", () => {
    expect(validCoordinate({ lat: 91, lng: 87 })).toBe(false);
    expect(validCoordinate({ lat: 24, lng: NaN })).toBe(false);
    expect(validCoordinate({ lat: 0, lng: 0 })).toBe(true);
  });
  it("converts road metres into kilometres without rounding", () =>
    expect(parseRoadDistance({ code: "Ok", routes: [{ distance: 1234.56 }] })).toBeCloseTo(
      1.23456,
      10,
    ));
  it("rejects unavailable road routes instead of treating them as free delivery", () => {
    expect(() => parseRoadDistance({ code: "NoRoute" })).toThrow();
    expect(() => parseRoadDistance({ code: "Ok", routes: [{}] })).toThrow();
  });
  it("overrides zone charges with distance fuel cost without changing rider payout", () => {
    const q = quote([food], zone, false, { distanceKm: 4.5, petrolPricePerLitre: 100 });
    expect(q?.deliveryFee).toBe(10);
    expect(q?.grandTotal).toBe(135);
    expect(q?.riderPayout).toBe(25);
  });
  it("keeps the existing ₹15 rain surcharge separate from fuel cost", () =>
    expect(
      quote([food], zone, true, { distanceKm: 4.5, petrolPricePerLitre: 100 })?.deliveryFee,
    ).toBe(25));
  it("preserves zone charges before settings are supplied", () =>
    expect(quote([food], zone, false)?.deliveryFee).toBe(25));
  it("rejects missing or invalid petrol pricing", () => {
    expect(() => deliveryFuelCost(5, 0)).toThrow();
    expect(() => deliveryFuelCost(-1, 100)).toThrow();
  });
});
