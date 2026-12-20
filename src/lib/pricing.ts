// DropMitra pricing rules (PRD §2–3). Pure functions so they can be tested.
export type ShopType = "food" | "grocery";
export type OrderType = "food_only" | "grocery_only" | "combined";
export type PaymentMode = "UPI_PREPAID" | "GROCERY_COD" | "SPLIT_UPI_COD";

export const FOOD_MOV = 120;
export const GROCERY_MOV = 150;
export const SMALL_CART_FEE = 15;
export const RAIN_SURGE = 15;
export const COMBINED_DELIVERY_FEE = 35;
export const COMBINED_RIDER_BONUS = 10;
export const DELIVERY_MILEAGE_KMPL = 45;
/** Default cart values from which handling / base delivery fees are waived (Admin can change or turn off; null = off). */
export const FREE_HANDLING_AT = 299;
export const FREE_DELIVERY_AT = 499;
export interface FeeRewards {
  handlingFreeAt: number | null;
  deliveryFreeAt: number | null;
}
export const DEFAULT_FEE_REWARDS: FeeRewards = {
  handlingFreeAt: FREE_HANDLING_AT,
  deliveryFreeAt: FREE_DELIVERY_AT,
};

export interface DistancePricing {
  distanceKm: number;
  petrolPricePerLitre: number;
}
export function deliveryFuelCost(distanceKm: number, petrolPricePerLitre: number): number {
  if (
    !Number.isFinite(distanceKm) ||
    distanceKm < 0 ||
    !Number.isFinite(petrolPricePerLitre) ||
    petrolPricePerLitre <= 0
  )
    throw new Error("Invalid delivery pricing inputs");
  return Math.round((distanceKm / DELIVERY_MILEAGE_KMPL) * petrolPricePerLitre * 100) / 100;
}

export interface Zone {
  id: string;
  name: string;
  deliveryFee: number;
  riderPayout: number;
  mins: number;
  serviceable: boolean;
}

export interface PriceLine {
  shopType: ShopType;
  qty: number;
  basePrice: number;
  appPrice: number;
}

export function orderTypeOf(lines: PriceLine[]): OrderType | null {
  const f = lines.some((l) => l.shopType === "food");
  const g = lines.some((l) => l.shopType === "grocery");
  if (f && g) return "combined";
  if (f) return "food_only";
  if (g) return "grocery_only";
  return null;
}

export function allowedPayments(type: OrderType): PaymentMode[] {
  if (type === "food_only") return ["UPI_PREPAID"]; // khana 100% prepaid
  if (type === "grocery_only") return ["UPI_PREPAID", "GROCERY_COD"];
  return ["UPI_PREPAID", "SPLIT_UPI_COD"];
}

export function handlingFee(itemsTotal: number, foodTotal: number, type: OrderType): number {
  if (type !== "grocery_only" && foodTotal < FOOD_MOV) return SMALL_CART_FEE;
  return itemsTotal >= 200 ? 10 : 5;
}

export interface Quote {
  type: OrderType;
  itemsTotal: number;
  foodTotal: number;
  groceryTotal: number;
  partnerTotal: number;
  fee: number;
  deliveryFee: number;
  /** Fees before cart-value discounts. */
  feeBeforeDiscount: number;
  deliveryFeeBeforeDiscount: number;
  discount: number;
  grandTotal: number;
  riderPayout: number;
  profit: number;
  groceryBelowMov: boolean;
  distanceKm?: number;
  petrolPricePerLitre?: number;
}

export function quote(
  lines: PriceLine[],
  zone: Zone,
  rainSurge: boolean,
  distance?: DistancePricing,
  rewards: FeeRewards = DEFAULT_FEE_REWARDS,
): Quote | null {
  const type = orderTypeOf(lines);
  if (!type) return null;
  const sum = (t: ShopType | null, k: "appPrice" | "basePrice") =>
    lines.filter((l) => !t || l.shopType === t).reduce((s, l) => s + l[k] * l.qty, 0);
  const itemsTotal = sum(null, "appPrice");
  const foodTotal = sum("food", "appPrice");
  const groceryTotal = sum("grocery", "appPrice");
  const partnerTotal = sum(null, "basePrice");
  const feeBeforeDiscount = handlingFee(itemsTotal, foodTotal, type);
  const fee =
    rewards.handlingFreeAt !== null && itemsTotal >= rewards.handlingFreeAt ? 0 : feeBeforeDiscount;
  const surge = rainSurge ? RAIN_SURGE : 0;
  const combined = type === "combined";
  const baseDelivery = distance
    ? deliveryFuelCost(distance.distanceKm, distance.petrolPricePerLitre)
    : combined
      ? Math.max(COMBINED_DELIVERY_FEE, zone.deliveryFee)
      : zone.deliveryFee;
  const deliveryFeeBeforeDiscount = baseDelivery + surge;
  const deliveryFee =
    (rewards.deliveryFreeAt !== null && itemsTotal >= rewards.deliveryFreeAt ? 0 : baseDelivery) +
    surge;
  const riderPayout =
    (combined ? zone.riderPayout + COMBINED_RIDER_BONUS : zone.riderPayout) + surge;
  const grandTotal = itemsTotal + fee + deliveryFee;
  return {
    type,
    itemsTotal,
    foodTotal,
    groceryTotal,
    partnerTotal,
    fee,
    deliveryFee,
    feeBeforeDiscount,
    deliveryFeeBeforeDiscount,
    discount: feeBeforeDiscount - fee + deliveryFeeBeforeDiscount - deliveryFee,
    grandTotal,
    riderPayout,
    profit: grandTotal - partnerTotal - riderPayout,
    groceryBelowMov: type === "grocery_only" && groceryTotal < GROCERY_MOV,
    ...(distance
      ? { distanceKm: distance.distanceKm, petrolPricePerLitre: distance.petrolPricePerLitre }
      : {}),
  };
}

/** How much the rider must collect in cash at the door. */
export function codToCollect(q: Quote, mode: PaymentMode): number {
  if (mode === "UPI_PREPAID") return 0;
  if (mode === "GROCERY_COD") return q.grandTotal;
  return q.grandTotal - q.foodTotal; // split: khana UPI se, baaki cash
}

export function riderDailyBonus(count: number): number {
  if (count >= 15) return 60;
  if (count >= 12) return 40;
  if (count >= 8) return 20;
  return 0;
}

export const rupee = (n: number) => `₹${Math.round(n * 100) / 100}`;

/** Next cart-value reward the customer can unlock, or null when all are unlocked. */
export function nextReward(
  itemsTotal: number,
  rewards: FeeRewards = DEFAULT_FEE_REWARDS,
): { kind: "handling" | "delivery"; at: number; remaining: number } | null {
  const tiers = (
    [
      ["handling", rewards.handlingFreeAt],
      ["delivery", rewards.deliveryFreeAt],
    ] as const
  )
    .filter((t): t is readonly ["handling" | "delivery", number] => t[1] !== null)
    .sort((a, b) => a[1] - b[1]);
  const next = tiers.find(([, at]) => itemsTotal < at);
  return next ? { kind: next[0], at: next[1], remaining: next[1] - itemsTotal } : null;
}
