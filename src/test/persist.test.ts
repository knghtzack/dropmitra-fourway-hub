import { describe, expect, it } from "vitest";
import { productFrom, shopFrom } from "../lib/persist";

// PostgREST sends numeric and bigint columns back as strings, so the mapping
// must turn them into real numbers or prices and ratings break silently.
describe("database row mapping", () => {
  it("reads shop columns that arrive as numeric strings", () => {
    const shop = shopFrom({
      id: "s1",
      name: "Sharma Bhojnalaya",
      type: "food",
      address: "Main Bazar",
      open: true,
      phone: "9000000001",
      rating: "4.4",
      rating_count: "312",
    });
    expect(shop.rating).toBe(4.4);
    expect(shop.ratingCount).toBe(312);
    expect(shop.location).toBeUndefined();
  });

  it("maps a product row onto the app's product shape", () => {
    const product = productFrom({
      id: "p1",
      shop_id: "s1",
      category: "Thali",
      name: "Veg Thali",
      tags: "thali khana",
      base_price: "100.00",
      app_price: "120.00",
      mrp: "140.00",
      veg: true,
      in_stock: false,
      bestseller: true,
      rating: "4.5",
      rating_count: "210",
    });
    expect(product).toMatchObject({
      id: "p1",
      shopId: "s1",
      basePrice: 100,
      appPrice: 120,
      mrp: 140,
      inStock: false,
      bestseller: true,
      rating: 4.5,
      ratingCount: 210,
    });
  });

  it("keeps an unreadable number out of the price", () => {
    const product = productFrom({ id: "p9", shop_id: "s1", name: "Broken", base_price: "n/a" });
    expect(product.basePrice).toBe(0);
  });
});
