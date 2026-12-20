import { DEFAULT_FEE_REWARDS, type FeeRewards } from "./pricing";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  codToCollect,
  quote,
  type PaymentMode,
  type OrderType,
  type ShopType,
  type Zone,
} from "./pricing";
import { loadRemote, saveRemote } from "./persist";
import { dbEnabled } from "./db";
import { deliveryRouteKey, validCoordinate, type Coordinate } from "./delivery";
import {
  acceptPartnerOrder,
  cancelCustomerOrder,
  deriveOrderStatus,
  rejectPartnerOrder,
  swapRejectedItem,
} from "./orderWorkflow";

export interface Shop {
  id: string;
  name: string;
  type: ShopType;
  address: string;
  open: boolean;
  phone: string;
  rating: number;
  ratingCount: number;
  location?: Coordinate;
  opensAt?: string;
  closesAt?: string;
}
export interface Product {
  id: string;
  shopId: string;
  category: string;
  name: string;
  tags: string;
  basePrice: number;
  appPrice: number;
  mrp: number;
  veg: boolean;
  inStock: boolean;
  bestseller?: boolean;
  rating: number;
  ratingCount: number;
}
export type OrderStatus =
  | "AWAITING_PARTNER_CONFIRM"
  | "LOCKED_PREPARING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "REJECTED_BY_PARTNER"
  | "CANCELLED";
export type SubStatus = "PENDING" | "ACCEPTED" | "READY" | "PICKED" | "REJECTED";
export interface OrderItem {
  productId: string;
  shopId: string;
  name: string;
  qty: number;
  base: number;
  app: number;
}
export interface Order {
  id: string;
  number: number;
  customerName: string;
  phone: string;
  zoneId: string;
  type: OrderType;
  landmark: string;
  pin?: { lat: number; lng: number; address?: string };
  voiceNote?: string;
  customNote?: string;
  items: OrderItem[];
  sub: Record<string, { status: SubStatus; prepMins?: number }>;
  itemsTotal: number;
  partnerTotal: number;
  fee: number;
  deliveryFee: number;
  grandTotal: number;
  riderPayout: number;
  profit: number;
  payment: PaymentMode;
  prepaid: number;
  cod: number;
  status: OrderStatus;
  riderAssigned: boolean;
  createdAt: number;
  deliveredAt?: number;
  distanceKm?: number;
  petrolPricePerLitre?: number;
  deliveryRoute?: string;
  demoRefund?: { amount: number; at: number };
  lockedAt?: number;
}
export interface Parchi {
  id: string;
  customerName: string;
  phone: string;
  zoneId: string;
  image: string;
  status: "NEW" | "BILLED";
  createdAt: number;
  note?: string;
}
export interface Settlement {
  id: string;
  kind: "partner_payout" | "rider_cash_handover";
  entity: string;
  amount: number;
  at: number;
}
export interface SupportMessage {
  id: string;
  sender: "customer" | "admin";
  text: string;
  at: number;
}
export interface SupportThread {
  id: string;
  topic: string;
  name: string;
  messages: SupportMessage[];
}

export interface Profile {
  name: string;
  phone: string;
  zoneId: string;
  landmark: string;
  mapAddress?: string;
  pincode?: string;
  postOffice?: string;
}
export interface DMState {
  zones: Zone[];
  shops: Shop[];
  products: Product[];
  orders: Order[];
  parchis: Parchi[];
  settlements: Settlement[];
  rainSurge: boolean;
  riderOnDuty: boolean;
  codLimit: number;
  broadcasts: { text: string; at: number }[];
  nextNumber: number;
  profile: Profile;
  petrolPricePerLitre: number | null;
  feeRewards: FeeRewards;
  supportThreads: SupportThread[];
}

const p = (
  id: string,
  shopId: string,
  category: string,
  name: string,
  tags: string,
  base: number,
  app: number,
  mrp: number,
  veg = true,
  bestseller = false,
  rating = 4.2,
  ratingCount = 48,
): Product => ({
  id,
  shopId,
  category,
  name,
  tags,
  basePrice: base,
  appPrice: app,
  mrp,
  veg,
  inStock: true,
  bestseller,
  rating,
  ratingCount,
});

export const seed = (): DMState => ({
  zones: [
    { id: "z1", name: "Main Bazar", deliveryFee: 25, riderPayout: 25, mins: 25, serviceable: true },
    {
      id: "z2",
      name: "Station Road",
      deliveryFee: 25,
      riderPayout: 25,
      mins: 30,
      serviceable: true,
    },
    {
      id: "z3",
      name: "Block Chowk",
      deliveryFee: 25,
      riderPayout: 25,
      mins: 30,
      serviceable: true,
    },
    {
      id: "z4",
      name: "Nawab Chowk",
      deliveryFee: 40,
      riderPayout: 38,
      mins: 35,
      serviceable: true,
    },
    { id: "z5", name: "Barmasia", deliveryFee: 40, riderPayout: 38, mins: 40, serviceable: true },
  ],
  shops: [
    {
      id: "s1",
      name: "Sharma Bhojnalaya",
      type: "food",
      address: "Main Bazar",
      open: true,
      phone: "9000000001",
      rating: 4.4,
      ratingCount: 312,
    },
    {
      id: "s2",
      name: "Raju Chinese Corner",
      type: "food",
      address: "Station Road",
      open: true,
      phone: "9000000002",
      rating: 4.1,
      ratingCount: 187,
    },
    {
      id: "s3",
      name: "Gupta Kirana Store",
      type: "grocery",
      address: "Block Chowk",
      open: true,
      phone: "9000000003",
      rating: 4.6,
      ratingCount: 254,
    },
  ],
  products: [
    p(
      "p1",
      "s1",
      "Thali",
      "Veg Thali (Dal, Chawal, Sabzi, 4 Roti)",
      "thali khana",
      100,
      120,
      140,
      true,
      true,
      4.5,
      210,
    ),
    p("p2", "s1", "Thali", "Chicken Thali", "chicken murga", 150, 180, 210, false, true, 4.6, 156),
    p("p3", "s1", "Nashta", "Litti Chokha (4 pc)", "litti", 50, 60, 70, true, false, 4.7, 98),
    p("p4", "s1", "Nashta", "Samosa (2 pc)", "samosa", 20, 25, 30, true, false, 4.0, 64),
    p("p5", "s2", "Chinese", "Veg Chowmein", "chowmin noodles", 60, 72, 85, true, true, 4.2, 133),
    p(
      "p6",
      "s2",
      "Chinese",
      "Chilli Chicken",
      "chilli chicken",
      120,
      145,
      170,
      false,
      false,
      3.9,
      71,
    ),
    p("p7", "s2", "Chinese", "Egg Roll", "anda roll egg", 40, 50, 60, false, true, 4.3, 120),
    p("p8", "s3", "Aata & Chawal", "Aashirvaad Aata 5kg", "aata atta gehu", 245, 265, 290),
    p("p9", "s3", "Aata & Chawal", "Sona Masoori Chawal 5kg", "chawal rice", 300, 325, 360),
    p("p10", "s3", "Masala", "Haldi Powder 200g", "haldi turmeric", 38, 45, 52),
    p("p11", "s3", "Masala", "Dhaniya Powder 200g", "dhaniya coriander", 36, 42, 50),
    p("p12", "s3", "Daily Need", "Chini 1kg", "chini cheeni sugar", 44, 48, 52),
    p("p13", "s3", "Daily Need", "Surf Excel 1kg", "surf detergent sabun", 120, 130, 145),
    p("p14", "s3", "Biscuit & Snacks", "Parle-G (Family Pack)", "biscuit parle", 45, 50, 55),
    p("p15", "s3", "Daily Need", "Odomos Cream", "odomos machhar", 75, 82, 90),
  ],
  orders: [],
  parchis: [],
  settlements: [],
  broadcasts: [],
  rainSurge: false,
  riderOnDuty: true,
  codLimit: 3000,
  nextNumber: 1001,
  profile: { name: "", phone: "", zoneId: "z1", landmark: "" },
  petrolPricePerLitre: null,
  feeRewards: DEFAULT_FEE_REWARDS,
  supportThreads: [],
});

const KEY = "dropmitra-demo-v2";
const uid = () => Math.random().toString(36).slice(2, 10);

export interface CartLine {
  productId: string;
  qty: number;
}
export interface PlaceInput {
  cart: CartLine[];
  zoneId: string;
  customerName: string;
  phone: string;
  landmark: string;
  pin?: { lat: number; lng: number; address?: string };
  voiceNote?: string;
  customNote?: string;
  payment: PaymentMode;
  deliveryRoute?: { key: string; distanceKm: number };
}

const derive = deriveOrderStatus;

export type SyncStatus = "connecting" | "saving" | "saved" | "offline";

function useDMStore() {
  const [state, setState] = useState<DMState>(seed);
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("connecting");
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const lastSaved = useRef<DMState | null>(null);
  const dirty = useRef(false);
  const ready = useRef(false);
  const refreshing = useRef(false);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw)
      try {
        setState({ ...seed(), ...(JSON.parse(raw) as Partial<DMState>) });
      } catch {
        /* keep seed */
      }
    setLoaded(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue)
        try {
          setState({ ...seed(), ...(JSON.parse(e.newValue) as Partial<DMState>) });
        } catch {
          /* ignore invalid storage */
        }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* quota */
    }
  }, [state, loaded]);

  // The owner's database is authoritative once loaded. The browser copy keeps
  // the UI instant and retains the customer's private checkout profile locally.
  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    const local = stateRef.current;
    if (!dbEnabled) {
      lastSaved.current = local;
      dirty.current = false;
      ready.current = true;
      setSyncStatus("offline");
      return;
    }
    (async () => {
      setSyncStatus("connecting");
      const remote = await loadRemote();
      if (cancelled) return;
      try {
        if (remote) {
          lastSaved.current = remote;
          setState((s) => ({ ...remote, profile: s.profile }));
        } else {
          await saveRemote(seed(), local);
          lastSaved.current = local;
        }
        dirty.current = false;
        ready.current = true;
        setLastSyncedAt(Date.now());
        setSyncStatus("saved");
      } catch {
        lastSaved.current = local;
        dirty.current = true;
        ready.current = true;
        setSyncStatus("offline");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loaded]);

  useEffect(() => {
    if (!loaded || !ready.current || !dbEnabled) return;
    const prev = lastSaved.current ?? seed();
    const target = state;
    dirty.current = true;
    setSyncStatus("saving");
    const t = setTimeout(() => {
      saveRemote(prev, target)
        .then(() => {
          if (lastSaved.current === prev) lastSaved.current = target;
          if (stateRef.current === target) {
            dirty.current = false;
            setLastSyncedAt(Date.now());
            setSyncStatus("saved");
          }
        })
        .catch(() => {
          dirty.current = true;
          setSyncStatus("offline");
        });
    }, 500);
    return () => clearTimeout(t);
  }, [state, loaded]);

  const refresh = useCallback(async () => {
    if (!dbEnabled) {
      setSyncStatus("offline");
      return;
    }
    if (!ready.current || refreshing.current) return;
    refreshing.current = true;
    if (dirty.current) {
      setSyncStatus("saving");
      try {
        const target = stateRef.current;
        await saveRemote(lastSaved.current ?? seed(), target);
        lastSaved.current = target;
        dirty.current = false;
      } catch {
        setSyncStatus("offline");
        refreshing.current = false;
        return;
      }
    }
    const remote = await loadRemote();
    refreshing.current = false;
    if (!remote) {
      setSyncStatus("offline");
      return;
    }
    // Never replace a change made while the network request was in flight.
    if (dirty.current) {
      setSyncStatus("saving");
      return;
    }
    if (JSON.stringify(remote) !== JSON.stringify(lastSaved.current)) {
      lastSaved.current = remote;
      dirty.current = false;
      setState((s) => ({ ...remote, profile: s.profile }));
    }
    setLastSyncedAt(Date.now());
    setSyncStatus("saved");
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const timer = window.setInterval(() => {
      if (!dirty.current) void refresh();
    }, 5000);
    const onFocus = () => {
      if (!dirty.current) void refresh();
    };
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onFocus);
    };
  }, [loaded, refresh]);

  const update = useCallback((fn: (s: DMState) => DMState) => setState(fn), []);
  const updOrder = useCallback(
    (id: string, fn: (o: Order) => Order) =>
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === id
            ? (() => {
                const n = fn(o);
                return { ...n, status: derive(n) };
              })()
            : o,
        ),
      })),
    [],
  );

  const actions = {
    reset: () => setState(seed()),
    placeOrder: (inp: PlaceInput): number | null => {
      let num: number | null = null;
      setState((s) => {
        const zone = s.zones.find((z) => z.id === inp.zoneId);
        const items: OrderItem[] = inp.cart.flatMap((c) => {
          const pr = s.products.find((x) => x.id === c.productId);
          return pr
            ? [
                {
                  productId: pr.id,
                  shopId: pr.shopId,
                  name: pr.name,
                  qty: c.qty,
                  base: pr.basePrice,
                  app: pr.appPrice,
                },
              ]
            : [];
        });
        const lines = items.map((i) => ({
          shopType: s.shops.find((sh) => sh.id === i.shopId)?.type ?? "grocery",
          qty: i.qty,
          basePrice: i.base,
          appPrice: i.app,
        }));
        const pickups = s.shops.filter((sh) => items.some((i) => i.shopId === sh.id));
        const configured = Boolean(
          s.petrolPricePerLitre &&
          pickups.length &&
          pickups.every((sh) => validCoordinate(sh.location)),
        );
        const routeKey = deliveryRouteKey(pickups, inp.pin);
        if (
          configured &&
          (!inp.deliveryRoute ||
            !routeKey ||
            inp.deliveryRoute.key !== routeKey ||
            !Number.isFinite(inp.deliveryRoute.distanceKm) ||
            inp.deliveryRoute.distanceKm < 0)
        )
          return s;
        const distance =
          configured && inp.deliveryRoute && s.petrolPricePerLitre
            ? {
                distanceKm: inp.deliveryRoute.distanceKm,
                petrolPricePerLitre: s.petrolPricePerLitre,
              }
            : undefined;
        const q =
          zone && quote(lines, zone, s.rainSurge, distance, s.feeRewards ?? DEFAULT_FEE_REWARDS);
        if (!q) return s;
        const cod = codToCollect(q, inp.payment);
        num = s.nextNumber;
        const order: Order = {
          id: uid(),
          number: s.nextNumber,
          customerName: inp.customerName,
          phone: inp.phone,
          zoneId: inp.zoneId,
          type: q.type,
          landmark: inp.landmark,
          items,
          sub: Object.fromEntries(
            [...new Set(items.map((i) => i.shopId))].map((id) => [
              id,
              { status: "PENDING" as SubStatus },
            ]),
          ),
          itemsTotal: q.itemsTotal,
          partnerTotal: q.partnerTotal,
          fee: q.fee,
          deliveryFee: q.deliveryFee,
          grandTotal: q.grandTotal,
          riderPayout: q.riderPayout,
          profit: q.profit,
          payment: inp.payment,
          prepaid: q.grandTotal - cod,
          cod,
          status: "AWAITING_PARTNER_CONFIRM",
          riderAssigned: false,
          createdAt: Date.now(),
          ...(distance && routeKey ? { ...distance, deliveryRoute: routeKey } : {}),
          ...(inp.pin ? { pin: inp.pin } : {}),
          ...(inp.voiceNote ? { voiceNote: inp.voiceNote } : {}),
          ...(inp.customNote ? { customNote: inp.customNote } : {}),
        };
        return { ...s, orders: [order, ...s.orders], nextNumber: s.nextNumber + 1 };
      });
      return num;
    },
    cancelOrder: (id: string) => updOrder(id, (o) => cancelCustomerOrder(o, Date.now())),
    partnerAccept: (id: string, shopId: string, prepMins: number) =>
      updOrder(id, (o) => acceptPartnerOrder(o, shopId, prepMins)),
    partnerReject: (id: string, shopId: string) =>
      updOrder(id, (o) => rejectPartnerOrder(o, shopId)),
    swapItem: (id: string, productId: string, replacementId: string, confirmed: boolean) => {
      const replacement = state.products.find((p) => p.id === replacementId);
      if (replacement) updOrder(id, (o) => swapRejectedItem(o, productId, replacement, confirmed));
    },
    partnerReady: (id: string, shopId: string) =>
      updOrder(id, (o) => ({
        ...o,
        sub: { ...o.sub, [shopId]: { ...o.sub[shopId], status: "READY" } },
      })),
    forceAccept: (id: string) =>
      updOrder(id, (o) =>
        o.status === "CANCELLED" || o.status === "REJECTED_BY_PARTNER"
          ? o
          : {
              ...o,
              lockedAt: o.lockedAt ?? Date.now(),
              riderAssigned: true,
              sub: Object.fromEntries(
                Object.entries(o.sub).map(([k, v]) => [
                  k,
                  v.status === "PENDING" ? { status: "ACCEPTED" as SubStatus, prepMins: 25 } : v,
                ]),
              ),
            },
      ),
    adminCancel: (id: string) =>
      updOrder(id, (o) => (o.status === "DELIVERED" ? o : { ...o, status: "CANCELLED" })),
    assignRider: (id: string) => updOrder(id, (o) => ({ ...o, riderAssigned: true })),
    refund: (id: string) =>
      updOrder(id, (o) =>
        o.status === "REJECTED_BY_PARTNER"
          ? { ...o, status: "CANCELLED", demoRefund: { amount: o.prepaid, at: Date.now() } }
          : o,
      ),
    riderPick: (id: string, shopId: string) =>
      updOrder(id, (o) => {
        const sub = { ...o.sub, [shopId]: { ...o.sub[shopId], status: "PICKED" as SubStatus } };
        const all = Object.values(sub).every((v) => v.status === "PICKED");
        return { ...o, riderAssigned: true, sub, status: all ? "OUT_FOR_DELIVERY" : o.status };
      }),
    riderDeliver: (id: string) =>
      updOrder(id, (o) => ({ ...o, status: "DELIVERED", deliveredAt: Date.now() })),
  };
  return { state, update, actions, loaded, syncStatus, lastSyncedAt, refresh };
}

type Ctx = ReturnType<typeof useDMStore>;
const DMContext = createContext<Ctx | null>(null);
export function DMProvider({ children }: { children: ReactNode }) {
  const v = useDMStore();
  return <DMContext.Provider value={v}>{children}</DMContext.Provider>;
}
export function useDM() {
  const c = useContext(DMContext);
  if (!c) throw new Error("useDM outside DMProvider");
  return c;
}

export const statusLabel: Record<OrderStatus, string> = {
  AWAITING_PARTNER_CONFIRM: "Dukaan ke confirm ka intezaar",
  LOCKED_PREPARING: "Ban raha hai / Pack ho raha hai",
  READY_FOR_PICKUP: "Rider ke liye taiyaar",
  OUT_FOR_DELIVERY: "Rider raste mein hai",
  DELIVERED: "Deliver ho gaya",
  REJECTED_BY_PARTNER: "Dukaan ne mana kiya — Admin call karega",
  CANCELLED: "Cancel / Refund",
};
export const paymentLabel: Record<PaymentMode, string> = {
  UPI_PREPAID: "UPI Prepaid",
  GROCERY_COD: "Cash on Delivery",
  SPLIT_UPI_COD: "Khana UPI + Rashan Cash",
};
