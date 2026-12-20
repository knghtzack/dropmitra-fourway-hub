import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock3,
  History,
  LogOut,
  PackageCheck,
  Search,
  ShoppingBag,
  Star,
  Store,
  Volume2,
  Wallet,
} from "lucide-react";
import { Logo } from "@/components/dm/Shell";
import { DemoGate } from "@/components/dm/DemoGate";
import { OrderItems } from "@/components/dm/OrderItems";
import {
  EmptyPanel,
  PanelMetric,
  SyncControl,
  formatDayTime,
  formatTime,
} from "@/components/dm/WorkPanel";
import { useSiren } from "@/components/dm/useSiren";
import { useDM, paymentLabel, type Order, type Shop } from "@/lib/store";
import { partnerHisaab, partnerOrderPayout } from "@/lib/hisaab";
import { rupee } from "@/lib/pricing";
import { hoursLabel, isShopOpen } from "@/lib/shopHours";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { CANCEL_WINDOW_MS, useOrderClock } from "@/lib/orderWorkflow";

export const Route = createFileRoute("/partner")({
  head: () => ({
    meta: [
      { title: "DropMitra Partner — Orders, Stock & Earnings" },
      {
        name: "description",
        content: "Manage live orders, preparation times, stock, shop hours and partner payouts.",
      },
      { property: "og:title", content: "DropMitra Partner Panel" },
      { property: "og:description", content: "The complete working panel for DropMitra shops." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <DemoGate role="partner">{(logout) => <PartnerPage onLogout={logout} />}</DemoGate>
  ),
});

type OrderView = "new" | "preparing" | "ready" | "history";

function PartnerPage({ onLogout }: { onLogout: () => void }) {
  const { state, update } = useDM();
  const [shopId, setShopId] = useState("s1");
  const [sound, setSound] = useState(false);
  const [view, setView] = useState<OrderView>("new");
  const now = useOrderClock();
  const shop = state.shops.find((s) => s.id === shopId) ?? state.shops[0];
  const mine = useMemo(
    () => (shop ? state.orders.filter((o) => o.sub[shop.id]) : []),
    [state.orders, shop],
  );
  const fresh = mine.filter(
    (o) =>
      !["DELIVERED", "CANCELLED"].includes(o.status) &&
      ["PENDING", "REJECTED"].includes(o.sub[shop?.id ?? ""]?.status ?? ""),
  );
  const preparing = mine.filter(
    (o) => o.sub[shop?.id ?? ""]?.status === "ACCEPTED" && o.status !== "CANCELLED",
  );
  const ready = mine.filter(
    (o) =>
      ["READY", "PICKED"].includes(o.sub[shop?.id ?? ""]?.status ?? "") &&
      !["DELIVERED", "CANCELLED"].includes(o.status),
  );
  const history = mine.filter((o) => ["DELIVERED", "CANCELLED"].includes(o.status));
  useSiren(
    fresh.some((o) => o.sub[shop?.id ?? ""]?.status === "PENDING"),
    sound,
    fresh
      .map((o) => o.id)
      .sort()
      .join(","),
  );
  if (!shop)
    return (
      <EmptyPanel
        icon={Store}
        title="No shop yet"
        text="Admin needs to add a shop before the partner panel can open."
      />
    );
  const h = partnerHisaab(state, shop.id);
  const currentlyOpen = isShopOpen(shop);
  const setShop = (patch: Partial<Shop>) =>
    update((s) => ({
      ...s,
      shops: s.shops.map((x) => (x.id === shop.id ? { ...x, ...patch } : x)),
    }));
  const views: { id: OrderView; label: string; count: number }[] = [
    { id: "new", label: "New orders", count: fresh.length },
    { id: "preparing", label: "Preparing", count: preparing.length },
    { id: "ready", label: "Ready / picked", count: ready.length },
    { id: "history", label: "History", count: history.length },
  ];
  const visible =
    view === "new" ? fresh : view === "preparing" ? preparing : view === "ready" ? ready : history;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-3 py-3 sm:px-5">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <Logo app="Partner" className="text-xl sm:text-2xl" />
            <div className="ml-auto flex items-center gap-0.5 sm:gap-2">
              <SyncControl />
              <Button
                variant={sound ? "secondary" : "ghost"}
                size="icon"
                className="size-8"
                aria-label={sound ? "Order alert sound on" : "Turn on order alert sound"}
                aria-pressed={sound}
                onClick={() => setSound(!sound)}
              >
                <Volume2 className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Log out"
                onClick={onLogout}
              >
                <LogOut className="size-4" />
              </Button>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-background p-3">
            <label className="min-w-0">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                Working shop
              </span>
              <select
                aria-label="Dukaan"
                value={shop.id}
                onChange={(e) => {
                  setShopId(e.target.value);
                  setView("new");
                }}
                className="h-9 w-full min-w-0 rounded-md border bg-card px-2 text-sm font-semibold"
              >
                {state.shops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
              <span className="text-right">
                <span
                  className={cn(
                    "block text-sm font-bold",
                    currentlyOpen ? "text-success" : "text-destructive",
                  )}
                >
                  {currentlyOpen ? "Open" : "Closed"}
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  {shop.open ? hoursLabel(shop) : "Manually closed"}
                </span>
              </span>
              <Switch
                aria-label="Shop accepting orders"
                checked={shop.open}
                onCheckedChange={(v) => setShop({ open: v })}
              />
            </label>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:px-5 sm:py-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm text-muted-foreground">Partner workspace</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Namaste, {shop.name}</h1>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            ★ {shop.rating.toFixed(1)} · {shop.ratingCount} ratings
            <br />
            {shop.address}
          </div>
        </div>

        <section aria-label="Shop summary" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <PanelMetric
            icon={BellRing}
            label="Needs action"
            value={String(fresh.length)}
            hint={fresh.length ? "Accept or reject now" : "No waiting orders"}
            tone={fresh.length ? "primary" : undefined}
          />
          <PanelMetric
            icon={ChefHat}
            label="In kitchen"
            value={String(preparing.length)}
            hint={`${ready.length} ready / picked`}
          />
          <PanelMetric
            icon={ShoppingBag}
            label="Today's orders"
            value={String(h.today.length)}
            hint={`${h.todayDelivered.length} delivered`}
          />
          <PanelMetric
            icon={Wallet}
            label="Pending payout"
            value={rupee(h.pendingPayout)}
            hint={`${rupee(h.todayPayout)} earned today`}
            tone="good"
          />
        </section>

        <Tabs defaultValue="orders" className="space-y-4">
          <TabsList className="grid h-auto w-full grid-cols-4 rounded-xl p-1">
            <TabsTrigger
              value="orders"
              className="flex-col gap-0.5 px-1 py-2 text-xs sm:flex-row sm:gap-1.5 sm:text-sm"
            >
              <ShoppingBag className="size-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger
              value="stock"
              className="flex-col gap-0.5 px-1 py-2 text-xs sm:flex-row sm:gap-1.5 sm:text-sm"
            >
              <PackageCheck className="size-4" />
              Stock
            </TabsTrigger>
            <TabsTrigger
              value="earnings"
              className="flex-col gap-0.5 px-1 py-2 text-xs sm:flex-row sm:gap-1.5 sm:text-sm"
            >
              <Wallet className="size-4" />
              Earnings
            </TabsTrigger>
            <TabsTrigger
              value="shop"
              className="flex-col gap-0.5 px-1 py-2 text-xs sm:flex-row sm:gap-1.5 sm:text-sm"
            >
              <Store className="size-4" />
              Shop
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {views.map((item) => (
                <Button
                  key={item.id}
                  size="sm"
                  variant={view === item.id ? "default" : "outline"}
                  className="shrink-0"
                  onClick={() => setView(item.id)}
                >
                  {item.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs",
                      view === item.id ? "bg-primary-foreground text-primary" : "bg-muted",
                    )}
                  >
                    {item.count}
                  </span>
                </Button>
              ))}
            </div>
            {view === "new" && fresh.length > 0 && (
              <div className="flex items-start gap-2 rounded-xl border border-primary/30 bg-warning-soft p-3 text-sm">
                <BellRing className="mt-0.5 size-4 shrink-0 text-primary" />
                <p>
                  <b>Confirm stock before accepting.</b> Accepting locks the order and starts the
                  preparation timer.
                </p>
              </div>
            )}
            {visible.length === 0 ? (
              <EmptyPanel
                icon={view === "history" ? History : CheckCircle2}
                title={view === "history" ? "No completed orders" : "You're all caught up"}
                text={
                  view === "history"
                    ? "Delivered and cancelled orders will appear here."
                    : "New orders and status updates appear automatically."
                }
              />
            ) : (
              <div className="grid items-start gap-3 lg:grid-cols-2">
                {visible.map((order) => (
                  <PartnerOrderCard
                    key={order.id}
                    order={order}
                    shop={shop}
                    now={now}
                    historical={view === "history"}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="stock">
            <StockManager shopId={shop.id} />
          </TabsContent>
          <TabsContent value="earnings">
            <PartnerEarnings shopId={shop.id} />
          </TabsContent>
          <TabsContent value="shop">
            <ShopSettings shop={shop} setShop={setShop} orderCount={mine.length} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function PartnerOrderCard({
  order,
  shop,
  now,
  historical,
}: {
  order: Order;
  shop: Shop;
  now: number;
  historical: boolean;
}) {
  const { actions } = useDM();
  const [prep, setPrep] = useState(25);
  const items = order.items.filter((i) => i.shopId === shop.id);
  const sub = order.sub[shop.id];
  const payout = partnerOrderPayout(order, shop.id);
  const isNew = sub?.status === "PENDING";
  const isRejected = sub?.status === "REJECTED";
  const remaining = Math.max(0, Math.ceil((order.createdAt + CANCEL_WINDOW_MS - now) / 1000));
  const readyBy = (order.lockedAt ?? order.createdAt) + (sub?.prepMins ?? 25) * 60_000;
  const prepRemaining = Math.ceil((readyBy - now) / 60_000);
  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-sm",
        isNew && "border-primary/60",
        isRejected && "border-destructive",
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b bg-muted/40 px-4 py-3">
        <div>
          <div className="font-display text-xl font-bold">Order #{order.number}</div>
          <div className="text-xs text-muted-foreground">
            {formatDayTime(order.createdAt)} · {order.customerName}
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-xs font-bold",
            isNew
              ? "bg-primary text-primary-foreground"
              : isRejected || order.status === "CANCELLED"
                ? "bg-destructive-soft text-destructive"
                : order.status === "DELIVERED"
                  ? "bg-success-soft text-success"
                  : "bg-secondary text-secondary-foreground",
          )}
        >
          {historical
            ? order.status === "DELIVERED"
              ? "Delivered"
              : "Cancelled"
            : isRejected
              ? "Stock rejected"
              : sub?.status === "READY"
                ? "Ready"
                : sub?.status === "PICKED"
                  ? "Rider picked"
                  : sub?.status === "ACCEPTED"
                    ? "Preparing"
                    : "New"}
        </span>
      </div>
      <div className="p-4">
        <OrderItems items={items} price="base" />
        <div className="mt-3 flex items-center justify-between rounded-xl bg-muted p-3">
          <span className="text-sm text-muted-foreground">Your payout</span>
          <b className="font-display text-2xl">{rupee(payout)}</b>
        </div>
        <div className="mt-2 flex justify-between gap-2 text-xs text-muted-foreground">
          <span>{paymentLabel[order.payment]}</span>
          <span>{items.reduce((n, i) => n + i.qty, 0)} items</span>
        </div>

        {isNew && (
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 text-sm">
              <b>Preparation time</b>
              <span
                className={cn(
                  "text-xs",
                  remaining === 0 ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {remaining > 0 ? `${remaining}s customer cancel window` : "Cancel window over"}
              </span>
            </div>
            <div
              className="mt-2 grid grid-cols-3 gap-2"
              role="group"
              aria-label={`Preparation time for order ${order.number}`}
            >
              {[15, 25, 35].map((minutes) => (
                <Button
                  key={minutes}
                  type="button"
                  variant={prep === minutes ? "default" : "outline"}
                  className="min-w-0 px-1"
                  aria-pressed={prep === minutes}
                  onClick={() => setPrep(minutes)}
                >
                  <Clock3 className="size-4" />
                  {minutes} min
                </Button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <Button
                className="h-11 min-w-0 bg-success text-success-foreground hover:bg-success/90"
                onClick={() => {
                  actions.partnerAccept(order.id, shop.id, prep);
                  toast.success(`Order #${order.number} accepted · ${prep} min`);
                }}
              >
                Accept · {prep} min
              </Button>
              <Button
                variant="destructive"
                className="h-11"
                onClick={() => {
                  if (
                    confirm(
                      `Reject order #${order.number} for stock? Admin will contact the customer.`,
                    )
                  )
                    actions.partnerReject(order.id, shop.id);
                }}
              >
                Reject
              </Button>
            </div>
          </div>
        )}
        {sub?.status === "ACCEPTED" && (
          <div className="mt-4">
            <div
              className={cn(
                "mb-2 flex items-center gap-2 text-sm",
                prepRemaining < 0 ? "text-destructive" : "text-muted-foreground",
              )}
            >
              <Clock3 className="size-4" />
              {prepRemaining >= 0
                ? `${prepRemaining} min remaining`
                : `${Math.abs(prepRemaining)} min over prep time`}{" "}
              · Target {formatTime(readyBy)}
            </div>
            <Button
              className="h-11 w-full"
              onClick={() => {
                actions.partnerReady(order.id, shop.id);
                toast.success(`Order #${order.number} is ready for pickup`);
              }}
            >
              <PackageCheck className="size-4" />
              Packet ready for rider
            </Button>
            <Button
              variant="ghost"
              className="mt-1 w-full text-destructive"
              onClick={() => {
                if (confirm("Reject this accepted order for stock?"))
                  actions.partnerReject(order.id, shop.id);
              }}
            >
              Stock unavailable — reject
            </Button>
          </div>
        )}
        {sub?.status === "READY" && (
          <p className="mt-3 rounded-xl bg-success-soft p-3 text-sm font-semibold text-success">
            Packed and waiting for rider pickup.
          </p>
        )}
        {sub?.status === "PICKED" && (
          <p className="mt-3 rounded-xl bg-secondary p-3 text-sm">
            Rider has collected this shop's packet.
          </p>
        )}
        {isRejected && (
          <p className="mt-3 rounded-xl bg-destructive-soft p-3 text-sm text-destructive">
            Admin is handling the replacement or demo refund with the customer.
          </p>
        )}
        {historical && order.deliveredAt && (
          <p className="mt-3 text-xs text-muted-foreground">
            Delivered {formatDayTime(order.deliveredAt)}
          </p>
        )}
      </div>
    </article>
  );
}

function StockManager({ shopId }: { shopId: string }) {
  const { state, update } = useDM();
  const [query, setQuery] = useState("");
  const [onlyOut, setOnlyOut] = useState(false);
  const all = state.products.filter((p) => p.shopId === shopId);
  const products = all.filter(
    (p) =>
      (!onlyOut || !p.inStock) &&
      `${p.name} ${p.category} ${p.tags}`.toLowerCase().includes(query.toLowerCase()),
  );
  const out = all.filter((p) => !p.inStock).length;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        <PanelMetric
          icon={PackageCheck}
          label="Available"
          value={`${all.length - out}/${all.length}`}
        />
        <PanelMetric
          icon={BellRing}
          label="Out of stock"
          value={String(out)}
          tone={out ? "bad" : undefined}
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            aria-label="Search stock"
            className="pl-9"
            placeholder="Search product or category"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button variant={onlyOut ? "default" : "outline"} onClick={() => setOnlyOut(!onlyOut)}>
          {onlyOut ? "Showing unavailable" : "Only unavailable"}
        </Button>
        {out > 0 && (
          <Button
            variant="outline"
            onClick={() => {
              update((s) => ({
                ...s,
                products: s.products.map((p) =>
                  p.shopId === shopId ? { ...p, inStock: true } : p,
                ),
              }));
              toast.success("All products marked in stock");
            }}
          >
            Mark all available
          </Button>
        )}
      </div>
      {products.length === 0 ? (
        <EmptyPanel
          icon={Search}
          title="No products found"
          text="Try another search or stock filter."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          {products.map((p) => (
            <div key={p.id} className="flex items-center gap-3 border-b p-3 last:border-0 sm:p-4">
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">
                  {p.veg ? "🟢" : "🔴"} {p.name}
                </div>
                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                  {p.category} · App {rupee(p.appPrice)} · Your price {rupee(p.basePrice)}
                  {p.bestseller ? " · Bestseller" : ""}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <Switch
                  aria-label={`${p.name} in stock`}
                  checked={p.inStock}
                  onCheckedChange={(inStock) =>
                    update((s) => ({
                      ...s,
                      products: s.products.map((x) => (x.id === p.id ? { ...x, inStock } : x)),
                    }))
                  }
                />
                <div
                  className={cn("mt-1 text-xs", p.inStock ? "text-success" : "text-destructive")}
                >
                  {p.inStock ? "Available" : "Unavailable"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PartnerEarnings({ shopId }: { shopId: string }) {
  const { state } = useDM();
  const h = partnerHisaab(state, shopId);
  const max = Math.max(1, ...h.days.map((d) => d.payout));
  const recent = [...h.delivered]
    .sort((a, b) => (b.deliveredAt ?? 0) - (a.deliveredAt ?? 0))
    .slice(0, 8);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <PanelMetric
          icon={Wallet}
          label="Today's earnings"
          value={rupee(h.todayPayout)}
          hint={`${h.todayDelivered.length} delivered`}
          tone="good"
        />
        <PanelMetric
          icon={Clock3}
          label="Settlement due"
          value={rupee(h.pendingPayout)}
          hint="After latest payout"
        />
        <PanelMetric
          icon={History}
          label="Lifetime earnings"
          value={rupee(h.lifetimePayout)}
          hint={`${h.delivered.length} delivered`}
        />
        <PanelMetric
          icon={ShoppingBag}
          label="Average delivered"
          value={rupee(h.delivered.length ? Math.round(h.lifetimePayout / h.delivered.length) : 0)}
        />
      </div>
      <section className="rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Last 7 days</h2>
          <span className="text-xs text-muted-foreground">Delivered partner payout</span>
        </div>
        <div className="mt-5 grid h-40 grid-cols-7 items-end gap-2">
          {h.days.map((d) => (
            <div key={d.day} className="flex h-full min-w-0 flex-col justify-end text-center">
              <div className="mb-1 truncate text-[10px] text-muted-foreground">
                {d.payout ? rupee(d.payout) : ""}
              </div>
              <div
                className="mx-auto w-full max-w-10 rounded-t-md bg-primary/80"
                style={{ height: `${Math.max(d.payout ? 8 : 2, (d.payout / max) * 100)}%` }}
              />
              <div className="mt-2 text-xs text-muted-foreground">{d.day}</div>
            </div>
          ))}
        </div>
      </section>
      <div className="rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Night settlement</h2>
            <p className="text-sm text-muted-foreground">
              Admin marks your payout after sending it at 10 PM.
            </p>
          </div>
          <div className="text-right">
            <div className="font-display text-2xl font-bold text-success">
              {rupee(h.pendingPayout)}
            </div>
            <div className="text-xs text-muted-foreground">
              {h.lastSettlement
                ? `Last paid ${formatDayTime(h.lastSettlement)}`
                : "No payout recorded yet"}
            </div>
          </div>
        </div>
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card">
        <h2 className="border-b p-4 font-display text-lg font-bold">Recent delivered orders</h2>
        {recent.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">No delivered orders yet.</p>
        ) : (
          recent.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between gap-3 border-b p-3 text-sm last:border-0"
            >
              <div>
                <b>#{o.number}</b>
                <div className="text-xs text-muted-foreground">
                  {formatDayTime(o.deliveredAt ?? o.createdAt)}
                </div>
              </div>
              <b>{rupee(partnerOrderPayout(o, shopId))}</b>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

function ShopSettings({
  shop,
  setShop,
  orderCount,
}: {
  shop: Shop;
  setShop: (patch: Partial<Shop>) => void;
  orderCount: number;
}) {
  const open = isShopOpen(shop);
  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="font-display text-lg font-bold">Shop profile</h2>
        <dl className="mt-3 space-y-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Name</dt>
            <dd className="font-semibold">{shop.name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Address</dt>
            <dd>{shop.address}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Phone</dt>
            <dd>+91 {shop.phone}</dd>
          </div>
          <div className="flex gap-5">
            <span>
              ★ {shop.rating.toFixed(1)} ({shop.ratingCount})
            </span>
            <span>{orderCount} total orders</span>
          </div>
        </dl>
        <p className="mt-4 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          Admin controls the shop name, address, phone and product prices.
        </p>
      </section>
      <section className="rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">Opening hours</h2>
            <p className="text-sm text-muted-foreground">
              Customers can order only when both switches and hours allow it.
            </p>
          </div>
          <span
            className={cn(
              "rounded-full px-2 py-1 text-xs font-bold",
              open ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
            )}
          >
            {open ? "Open now" : "Closed now"}
          </span>
        </div>
        <label className="mt-4 flex items-center justify-between rounded-xl border p-3">
          <span>
            <b>Accepting orders</b>
            <span className="block text-xs text-muted-foreground">Manual open / close switch</span>
          </span>
          <Switch checked={shop.open} onCheckedChange={(value) => setShop({ open: value })} />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">
            Opens at
            <Input
              type="time"
              className="mt-1"
              value={shop.opensAt ?? ""}
              onChange={(e) => setShop({ opensAt: e.target.value })}
            />
          </label>
          <label className="text-sm font-medium">
            Closes at
            <Input
              type="time"
              className="mt-1"
              value={shop.closesAt ?? ""}
              onChange={(e) => setShop({ closesAt: e.target.value })}
            />
          </label>
        </div>
        <Button
          variant="outline"
          className="mt-3 w-full"
          onClick={() => setShop({ opensAt: "", closesAt: "" })}
        >
          Open all day
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">
          Overnight hours are supported. Changes save automatically and appear in Admin and Customer
          screens.
        </p>
      </section>
    </div>
  );
}
