import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useDM, type Order } from "@/lib/store";
import { rupee } from "@/lib/pricing";
import { hoursLabel, isShopOpen } from "@/lib/shopHours";
import { CANCEL_WINDOW_MS } from "@/lib/orderWorkflow";
import { cn } from "@/lib/utils";

const card = "rounded-2xl border bg-card p-4";
const DAY = 86_400_000;
const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const ACTIVE = (o: Order) => o.status !== "DELIVERED" && o.status !== "CANCELLED";

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
  hint?: string;
  tone?: "bad" | "good" | undefined;
}) {
  return (
    <div className={card}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4 shrink-0" />
        <span className="truncate">{label}</span>
      </div>
      <div
        className={cn(
          "mt-1 font-display text-2xl font-bold",
          tone === "bad" && "text-destructive",
          tone === "good" && "text-success",
        )}
      >
        {value}
      </div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function AdminOverview({ go }: { go: (section: string) => void }) {
  const { state } = useDM();
  const now = Date.now();
  const today = startOfDay(now);
  const data = useMemo(() => {
    const todays = state.orders.filter((o) => o.createdAt >= today);
    const delivered = state.orders.filter((o) => o.status === "DELIVERED");
    const deliveredToday = delivered.filter((o) => (o.deliveredAt ?? o.createdAt) >= today);
    const days = Array.from({ length: 7 }, (_, i) => {
      const from = today - (6 - i) * DAY;
      const list = delivered.filter((o) => {
        const t = o.deliveredAt ?? o.createdAt;
        return t >= from && t < from + DAY;
      });
      return {
        day: new Date(from).toLocaleDateString("en-IN", { weekday: "short" }),
        sales: list.reduce((s, o) => s + o.grandTotal, 0),
        orders: list.length,
      };
    });
    const hours = Array.from({ length: 24 }, (_, h) => ({
      hour: `${h}`,
      orders: state.orders.filter((o) => new Date(o.createdAt).getHours() === h).length,
    }));
    const customers = new Set(state.orders.map((o) => o.phone));
    const repeat = [...customers].filter(
      (p) => state.orders.filter((o) => o.phone === p).length > 1,
    ).length;
    return { todays, delivered, deliveredToday, days, hours, customers: customers.size, repeat };
  }, [state.orders, today]);

  const gmv = data.delivered.reduce((s, o) => s + o.grandTotal, 0);
  const profit = data.delivered.reduce((s, o) => s + o.profit, 0);
  const cancelled = state.orders.filter((o) => o.status === "CANCELLED").length;
  const active = state.orders.filter(ACTIVE);
  const rejected = state.orders.filter((o) => o.status === "REJECTED_BY_PARTNER");
  const late = state.orders.filter(
    (o) =>
      Object.values(o.sub).some((s) => s.status === "PENDING") &&
      now - o.createdAt >= CANCEL_WINDOW_MS,
  );
  const closedShops = state.shops.filter((s) => !isShopOpen(s));
  const outOfStock = state.products.filter((p) => !p.inStock);
  const lowRated = [...state.shops, ...state.products].filter(
    (x) => x.ratingCount > 0 && x.rating < 3.5,
  );
  const newParchis = state.parchis.filter((p) => p.status === "NEW").length;
  const unanswered = state.supportThreads.filter(
    (t) => t.messages.at(-1)?.sender === "customer",
  ).length;

  const alerts: { text: string; to: string; bad?: boolean }[] = [
    ...(rejected.length
      ? [
          {
            text: `${rejected.length} order(s) rejected for stock — call the customer`,
            to: "dispatch",
            bad: true,
          },
        ]
      : []),
    ...(late.length
      ? [
          {
            text: `${late.length} order(s) waiting too long for a shop to accept`,
            to: "dispatch",
            bad: true,
          },
        ]
      : []),
    ...(newParchis ? [{ text: `${newParchis} new grocery list(s) to bill`, to: "parchi" }] : []),
    ...(unanswered
      ? [{ text: `${unanswered} support chat(s) waiting for a reply`, to: "support" }]
      : []),
    ...(outOfStock.length
      ? [{ text: `${outOfStock.length} product(s) out of stock`, to: "products" }]
      : []),
    ...(closedShops.length
      ? [{ text: `${closedShops.length} shop(s) closed right now`, to: "shops" }]
      : []),
    ...(lowRated.length
      ? [{ text: `${lowRated.length} shop/product(s) rated below 3.5★`, to: "reviews" }]
      : []),
  ];

  const axis = { stroke: "var(--muted-foreground)", fontSize: 12 };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          icon={ShoppingBag}
          label="Orders today"
          value={String(data.todays.length)}
          hint={`${active.length} active now`}
        />
        <Kpi
          icon={Wallet}
          label="Sales (delivered)"
          value={rupee(gmv)}
          hint={`${rupee(data.deliveredToday.reduce((s, o) => s + o.grandTotal, 0))} today`}
        />
        <Kpi
          icon={TrendingUp}
          label="Net profit"
          value={rupee(profit)}
          tone="good"
          hint={`Avg order ${rupee(data.delivered.length ? Math.round(gmv / data.delivered.length) : 0)}`}
        />
        <Kpi
          icon={XCircle}
          label="Cancelled"
          value={String(cancelled)}
          tone={cancelled ? "bad" : undefined}
          hint={`${state.orders.length ? Math.round((cancelled / state.orders.length) * 100) : 0}% of all orders`}
        />
        <Kpi
          icon={Users}
          label="Customers"
          value={String(data.customers)}
          hint={`${data.repeat} ordered again`}
        />
        <Kpi
          icon={Store}
          label="Shops open now"
          value={`${state.shops.length - closedShops.length}/${state.shops.length}`}
        />
        <Kpi
          icon={AlertTriangle}
          label="Out of stock"
          value={`${outOfStock.length}/${state.products.length}`}
          tone={outOfStock.length ? "bad" : undefined}
        />
        <Kpi
          icon={Star}
          label="Avg shop rating"
          value={
            state.shops.length
              ? `★ ${(state.shops.reduce((s, x) => s + x.rating, 0) / state.shops.length).toFixed(1)}`
              : "—"
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className={cn(card, "lg:col-span-2")}>
          <h3 className="font-display text-lg font-bold">Sales — last 7 days</h3>
          <div className="mt-2 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.days}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" {...axis} />
                <YAxis {...axis} width={48} />
                <Tooltip
                  formatter={(v: number) => rupee(v)}
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="sales" name="Sales" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={card}>
          <h3 className="font-display text-lg font-bold">Needs attention</h3>
          {alerts.length === 0 ? (
            <p className="mt-2 text-sm text-success">All clear — nothing waiting.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {alerts.map((a) => (
                <li key={a.text}>
                  <button
                    onClick={() => go(a.to)}
                    className={cn(
                      "w-full rounded-lg border p-2 text-left text-sm hover:bg-muted",
                      a.bad &&
                        "border-destructive bg-destructive-soft font-semibold text-destructive",
                    )}
                  >
                    {a.text} →
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className={cn(card, "lg:col-span-2")}>
          <h3 className="font-display text-lg font-bold">Busy hours (all orders)</h3>
          <div className="mt-2 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.hours}>
                <XAxis dataKey="hour" {...axis} interval={2} />
                <YAxis {...axis} width={28} allowDecimals={false} />
                <Tooltip
                  labelFormatter={(h) => `${h}:00`}
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                  }}
                />
                <Bar
                  dataKey="orders"
                  name="Orders"
                  fill="var(--accent-foreground)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={card}>
          <h3 className="font-display text-lg font-bold">Shops today</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {state.shops.map((s) => {
              const open = isShopOpen(s);
              const n = data.todays.filter((o) => o.sub[s.id]).length;
              return (
                <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{s.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {hoursLabel(s)} · ★ {s.rating} · {n} orders
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 self-center rounded-full px-2 py-0.5 text-xs font-bold",
                      open
                        ? "bg-success-soft text-success"
                        : "bg-destructive-soft text-destructive",
                    )}
                  >
                    {open ? "Open" : "Closed"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function AdminReviews() {
  const { state, update } = useDM();
  const [kind, setKind] = useState<"shops" | "products">("shops");
  const [onlyLow, setOnlyLow] = useState(false);
  const rows = (
    kind === "shops"
      ? state.shops.map((s) => ({
          id: s.id,
          name: s.name,
          sub: s.type === "food" ? "Restaurant" : "Grocery",
          rating: s.rating,
          count: s.ratingCount,
        }))
      : state.products.map((p) => ({
          id: p.id,
          name: p.name,
          sub: state.shops.find((s) => s.id === p.shopId)?.name ?? "",
          rating: p.rating,
          count: p.ratingCount,
        }))
  )
    .filter((r) => !onlyLow || (r.count > 0 && r.rating < 3.5))
    .sort((a, b) => a.rating - b.rating);
  const set = (id: string, patch: { rating?: number; ratingCount?: number }) =>
    update((s) =>
      kind === "shops"
        ? { ...s, shops: s.shops.map((x) => (x.id === id ? { ...x, ...patch } : x)) }
        : { ...s, products: s.products.map((x) => (x.id === id ? { ...x, ...patch } : x)) },
    );
  const all = kind === "shops" ? state.shops : state.products;
  const rated = all.filter((x) => x.ratingCount > 0);
  const avg = rated.length ? rated.reduce((s, x) => s + x.rating, 0) / rated.length : 0;
  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    n: rated.filter((x) => Math.round(x.rating) === star).length,
  }));
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        <div className={card}>
          <div className="text-sm text-muted-foreground">Average rating</div>
          <div className="font-display text-3xl font-bold">★ {avg.toFixed(1)}</div>
          <div className="text-xs text-muted-foreground">
            {rated.reduce((s, x) => s + x.ratingCount, 0)} ratings across {rated.length} {kind}
          </div>
        </div>
        <div className={cn(card, "md:col-span-2")}>
          <div className="text-sm text-muted-foreground">Rating spread</div>
          <div className="mt-2 space-y-1">
            {dist.map((d) => (
              <div
                key={d.star}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)_2rem] items-center gap-2 text-sm"
              >
                <span>{d.star}★</span>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${rated.length ? (d.n / rated.length) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-right">{d.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={kind === "shops" ? "default" : "outline"}
          onClick={() => setKind("shops")}
        >
          Shops
        </Button>
        <Button
          size="sm"
          variant={kind === "products" ? "default" : "outline"}
          onClick={() => setKind("products")}
        >
          Products
        </Button>
        <Button
          size="sm"
          variant={onlyLow ? "destructive" : "outline"}
          onClick={() => setOnlyLow(!onlyLow)}
        >
          Only below 3.5★
        </Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-2">{kind === "shops" ? "Shop" : "Product"}</th>
              <th className="p-2">Rating</th>
              <th className="p-2">No. of ratings</th>
              <th className="p-2">Health</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-2">
                  {r.name}
                  <div className="text-xs text-muted-foreground">{r.sub}</div>
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    step="0.1"
                    min={0}
                    max={5}
                    className="h-8 w-20"
                    aria-label={`${r.name} rating`}
                    value={r.rating}
                    onChange={(e) =>
                      set(r.id, { rating: Math.min(5, Math.max(0, Number(e.target.value))) })
                    }
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min={0}
                    className="h-8 w-24"
                    aria-label={`${r.name} rating count`}
                    value={r.count}
                    onChange={(e) =>
                      set(r.id, { ratingCount: Math.max(0, Math.round(Number(e.target.value))) })
                    }
                  />
                </td>
                <td className="p-2">
                  {r.count === 0 ? (
                    <span className="text-muted-foreground">No ratings</span>
                  ) : r.rating < 3.5 ? (
                    <span className="font-semibold text-destructive">Needs action</span>
                  ) : r.rating >= 4.3 ? (
                    <span className="font-semibold text-success">Excellent</span>
                  ) : (
                    "Good"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Customers cannot submit ratings from the app yet, so these numbers are set here by admin.
      </p>
    </div>
  );
}
