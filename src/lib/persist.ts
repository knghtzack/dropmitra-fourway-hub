import { dbEnabled, dmDb } from "./db";
import type {
  DMState,
  Order,
  Parchi,
  Product,
  Settlement,
  Shop,
  SupportMessage,
  SupportThread,
} from "./store";
import type { Zone } from "./pricing";
import type { Coordinate } from "./delivery";

type Row = Record<string, unknown>;
type Job = PromiseLike<unknown>;

// PostgREST returns numeric/bigint columns as strings, so every number read
// back from a column goes through these helpers.
const num = (v: unknown, fallback = 0): number => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : fallback;
};
const numOrNull = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};
const bool = (v: unknown, fallback = false): boolean => (typeof v === "boolean" ? v : fallback);
const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export const shopFrom = (r: Row): Shop => {
  const shop: Shop = {
    id: str(r["id"]),
    name: str(r["name"]),
    type: r["type"] === "food" ? "food" : "grocery",
    address: str(r["address"]),
    open: bool(r["open"], true),
    phone: str(r["phone"]),
    rating: num(r["rating"]),
    ratingCount: num(r["rating_count"]),
  };
  const location = r["location"];
  if (location && typeof location === "object") shop.location = location as Coordinate;
  if (typeof r["opens_at"] === "string" && r["opens_at"]) shop.opensAt = r["opens_at"];
  if (typeof r["closes_at"] === "string" && r["closes_at"]) shop.closesAt = r["closes_at"];
  return shop;
};

export const productFrom = (r: Row): Product => ({
  id: str(r["id"]),
  shopId: str(r["shop_id"]),
  category: str(r["category"]),
  name: str(r["name"]),
  tags: str(r["tags"]),
  basePrice: num(r["base_price"]),
  appPrice: num(r["app_price"]),
  mrp: num(r["mrp"]),
  veg: bool(r["veg"], true),
  inStock: bool(r["in_stock"], true),
  bestseller: bool(r["bestseller"]),
  rating: num(r["rating"]),
  ratingCount: num(r["rating_count"]),
});

const threadFrom = (r: Row): SupportThread => ({
  id: str(r["id"]),
  topic: str(r["topic"]),
  name: str(r["name"]),
  messages: arr<SupportMessage>(r["messages"]),
});

const payloadOf = <T>(r: Row): T => r["payload"] as T;

const shopRow = (s: Shop, sort: number): Row => ({
  id: s.id,
  name: s.name,
  type: s.type,
  address: s.address,
  open: s.open,
  phone: s.phone,
  rating: s.rating,
  rating_count: s.ratingCount,
  location: s.location ?? null,
  opens_at: s.opensAt ?? null,
  closes_at: s.closesAt ?? null,
  sort,
});

const productRow = (p: Product, sort: number): Row => ({
  id: p.id,
  shop_id: p.shopId,
  category: p.category,
  name: p.name,
  tags: p.tags,
  base_price: p.basePrice,
  app_price: p.appPrice,
  mrp: p.mrp,
  veg: p.veg,
  in_stock: p.inStock,
  bestseller: p.bestseller ?? false,
  rating: p.rating,
  rating_count: p.ratingCount,
  sort,
});

const orderRow = (o: Order): Row => ({
  id: o.id,
  number: o.number,
  status: o.status,
  customer_name: o.customerName,
  phone: o.phone,
  zone_id: o.zoneId,
  created_at: o.createdAt,
  payload: o,
});

const parchiRow = (p: Parchi): Row => ({
  id: p.id,
  status: p.status,
  customer_name: p.customerName,
  phone: p.phone,
  zone_id: p.zoneId,
  created_at: p.createdAt,
  payload: p,
});

const settlementRow = (s: Settlement): Row => ({
  id: s.id,
  kind: s.kind,
  entity: s.entity,
  amount: s.amount,
  at: s.at,
  payload: s,
});

const threadRow = (t: SupportThread): Row => ({
  id: t.id,
  topic: t.topic,
  name: t.name,
  messages: t.messages,
  updated_at: new Date().toISOString(),
});

const settingsRow = (s: DMState): Row => ({
  id: 1,
  zones: s.zones,
  rain_surge: s.rainSurge,
  rider_on_duty: s.riderOnDuty,
  cod_limit: s.codLimit,
  next_number: s.nextNumber,
  petrol_price_per_litre: s.petrolPricePerLitre,
  broadcasts: s.broadcasts,
  fee_rewards: s.feeRewards,
  updated_at: new Date().toISOString(),
});

const settingsKey = (s: DMState): string =>
  JSON.stringify([
    s.zones,
    s.rainSurge,
    s.riderOnDuty,
    s.codLimit,
    s.nextNumber,
    s.petrolPricePerLitre,
    s.broadcasts,
    s.feeRewards,
  ]);

function diff<T extends { id: string }>(prev: T[], next: T[]) {
  const prevMap = new Map(prev.map((r) => [r.id, r]));
  const nextIds = new Set(next.map((r) => r.id));
  const changed = next.filter((r) => {
    const before = prevMap.get(r.id);
    return !before || JSON.stringify(before) !== JSON.stringify(r);
  });
  const removed = prev.filter((r) => !nextIds.has(r.id)).map((r) => r.id);
  return { changed, removed };
}

function sync<T extends { id: string }>(
  table: string,
  prev: T[],
  next: T[],
  row: (item: T, index: number) => Row,
): Job[] {
  const { changed, removed } = diff(prev, next);
  const jobs: Job[] = [];
  if (changed.length)
    jobs.push(dmDb.from(table).upsert(changed.map((c) => row(c, next.indexOf(c)))));
  if (removed.length) jobs.push(dmDb.from(table).delete().in("id", removed));
  return jobs;
}

/** Reads the whole app state. Returns null when the database is unreachable
 *  or not yet initialised, so the caller can keep the local copy. */
export async function loadRemote(): Promise<DMState | null> {
  if (!dbEnabled) return null;
  const [settings, shops, products, orders, parchis, settlements, threads] = await Promise.all([
    dmDb.from("dm_settings").select("*").eq("id", 1).maybeSingle(),
    dmDb.from("dm_shops").select("*").order("sort", { ascending: true }),
    dmDb.from("dm_products").select("*").order("sort", { ascending: true }),
    dmDb.from("dm_orders").select("*").order("created_at", { ascending: false }),
    dmDb.from("dm_parchis").select("*").order("created_at", { ascending: false }),
    dmDb.from("dm_settlements").select("*").order("at", { ascending: false }),
    dmDb.from("dm_support_threads").select("*").order("updated_at", { ascending: false }),
  ]);
  const failed = [settings, shops, products, orders, parchis, settlements, threads].some(
    (r) => r.error,
  );
  if (failed || !settings.data) return null;

  const s = settings.data as Row;
  return {
    zones: arr<Zone>(s["zones"]),
    shops: arr<Row>(shops.data).map(shopFrom),
    products: arr<Row>(products.data).map(productFrom),
    orders: arr<Row>(orders.data).map(payloadOf<Order>),
    parchis: arr<Row>(parchis.data).map(payloadOf<Parchi>),
    settlements: arr<Row>(settlements.data).map(payloadOf<Settlement>),
    rainSurge: bool(s["rain_surge"]),
    riderOnDuty: bool(s["rider_on_duty"], true),
    codLimit: num(s["cod_limit"], 3000),
    broadcasts: arr<{ text: string; at: number }>(s["broadcasts"]),
    nextNumber: num(s["next_number"], 1001),
    profile: { name: "", phone: "", zoneId: "z1", landmark: "" },
    petrolPricePerLitre: numOrNull(s["petrol_price_per_litre"]),
    feeRewards: (() => {
      const r = (s["fee_rewards"] ?? {}) as Record<string, unknown>;
      const t = (v: unknown, d: number) => (v === null ? null : (numOrNull(v) ?? d));
      return {
        handlingFreeAt: t(r["handlingFreeAt"], 299),
        deliveryFreeAt: t(r["deliveryFreeAt"], 499),
      };
    })(),
    supportThreads: arr<Row>(threads.data).map(threadFrom),
  };
}

/** Writes only what changed between the previous snapshot and the new one. */
export async function saveRemote(prev: DMState, next: DMState): Promise<void> {
  if (!dbEnabled) return;
  const jobs: Job[] = [];
  if (settingsKey(prev) !== settingsKey(next))
    jobs.push(dmDb.from("dm_settings").upsert(settingsRow(next)));
  jobs.push(...sync("dm_shops", prev.shops, next.shops, shopRow));
  jobs.push(...sync("dm_products", prev.products, next.products, productRow));
  jobs.push(...sync("dm_orders", prev.orders, next.orders, orderRow));
  jobs.push(...sync("dm_parchis", prev.parchis, next.parchis, parchiRow));
  jobs.push(...sync("dm_settlements", prev.settlements, next.settlements, settlementRow));
  jobs.push(...sync("dm_support_threads", prev.supportThreads, next.supportThreads, threadRow));
  const results = await Promise.all(jobs);
  for (const result of results) {
    if (!result || typeof result !== "object" || !("error" in result)) continue;
    const error = (result as { error?: unknown }).error;
    if (error) throw error instanceof Error ? error : new Error("The database rejected a change.");
  }
}
