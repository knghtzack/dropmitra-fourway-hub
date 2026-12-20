import { describe, it, expect } from "vitest";
import { fullAddress, lookupPincode } from "@/lib/pincode";
describe("pincode", () => {
  it("combines manual, map, post office and PIN", () => {
    expect(
      fullAddress({
        landmark: "H-12, blue gate",
        mapAddress: "Main Road",
        postOffice: "Baroda House",
        pincode: "110001",
      }),
    ).toBe("H-12, blue gate, Main Road, Baroda House, 110001");
  });
  it("skips lookup for invalid PIN", async () => {
    expect(await lookupPincode("12a")).toEqual([]);
  });
});
