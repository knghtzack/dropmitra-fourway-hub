import { describe, expect, it } from "vitest";
import { INDIA_CC, isFullPhone, normalizePhoneInput, phoneWithCC } from "@/lib/phone";

describe("phone input", () => {
  it("keeps typed digits as-is", () => expect(normalizePhoneInput("98765")).toBe("98765"));
  it("drops a pasted +91 country code", () =>
    expect(normalizePhoneInput("+91 98765 43210")).toBe("9876543210"));
  it("drops 00 and 0 trunk prefixes", () => {
    expect(normalizePhoneInput("00919876543210")).toBe("9876543210");
    expect(normalizePhoneInput("09876543210")).toBe("9876543210");
  });
  it("never keeps more than 10 digits", () =>
    expect(normalizePhoneInput("9876543210123")).toBe("9876543210"));
  it("a 10-digit number starting with 91 is not treated as a country code", () =>
    expect(normalizePhoneInput("9123456789")).toBe("9123456789"));
  it("shows the number with +91 in front", () =>
    expect(phoneWithCC("9876543210")).toBe("+91 9876543210"));
  it("10 digits is a complete number", () =>
    expect([isFullPhone("987654321"), isFullPhone("9876543210")]).toEqual([false, true]));
  it("the country code is +91", () => expect(INDIA_CC).toBe("+91"));
});
