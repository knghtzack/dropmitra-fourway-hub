import { describe, expect, it } from "vitest";
import { isShopOpen } from "@/lib/shopHours";

const at = (h: number, m = 0) => new Date(2026, 0, 1, h, m);
describe("isShopOpen", () => {
  it("closed when switched off, whatever the hours", () =>
    expect(isShopOpen({ open: false }, at(12))).toBe(false));
  it("open all day without hours", () => expect(isShopOpen({ open: true }, at(3))).toBe(true));
  it("respects daytime hours", () => {
    const s = { open: true, opensAt: "09:00", closesAt: "22:00" };
    expect(isShopOpen(s, at(8, 59))).toBe(false);
    expect(isShopOpen(s, at(9))).toBe(true);
    expect(isShopOpen(s, at(22))).toBe(false);
  });
  it("supports overnight hours", () => {
    const s = { open: true, opensAt: "18:00", closesAt: "02:00" };
    expect(isShopOpen(s, at(23))).toBe(true);
    expect(isShopOpen(s, at(1))).toBe(true);
    expect(isShopOpen(s, at(12))).toBe(false);
  });
});
