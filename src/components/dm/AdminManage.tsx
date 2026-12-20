import { Fragment, useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  useDM,
  statusLabel,
  paymentLabel,
  type OrderStatus,
  type Product,
  type Shop,
} from "@/lib/store";
import { rupee } from "@/lib/pricing";
import { isShopOpen } from "@/lib/shopHours";
import { OrderItems } from "@/components/dm/OrderItems";

const uid = (p: string) => `${p}${Math.random().toString(36).slice(2, 8)}`;
const fmt = (t: number) =>
  new Date(t).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const card = "rounded-2xl border bg-card p-4";

export function AdminOrders() {
  const { state, actions } = useDM();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [open, setOpen] = useState<string | null>(null);
  const list = state.orders.filter(
    (o) =>
      (status === "ALL" || o.status === status) &&
      (!q.trim() ||
        `${o.number} ${o.customerName} ${o.phone}`.toLowerCase().includes(q.trim().toLowerCase())),
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-2 top-2.5 size-4 text-muted-foreground" />
          <Input
            aria-label="Search orders"
            className="pl-8"
            placeholder="Order #, name or phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by status"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus | "ALL")}
        >
          <option value="ALL">All statuses</option>
          {(Object.keys(statusLabel) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>
      {list.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">No orders found.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left">
              <tr>
                <th className="p-2">#</th>
                <th className="p-2">Customer</th>
                <th className="p-2">Placed</th>
                <th className="p-2">Total</th>
                <th className="p-2">Payment</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <Fragment key={o.id}>
                  <tr
                    className="cursor-pointer border-t hover:bg-muted/50"
                    onClick={() => setOpen(open === o.id ? null : o.id)}
                  >
                    <td className="p-2 font-bold">{o.number}</td>
                    <td className="min-w-56 p-2">
                      {o.customerName}
                      <div className="text-xs text-muted-foreground">+91 {o.phone}</div>
                      <div className="mt-2">
                        <OrderItems items={o.items} />
                      </div>
                    </td>
                    <td className="p-2 text-xs">{fmt(o.createdAt)}</td>
                    <td className="p-2 font-semibold">{rupee(o.grandTotal)}</td>
                    <td className="p-2 text-xs">{paymentLabel[o.payment]}</td>
                    <td className="p-2 text-xs">{o.status.replaceAll("_", " ")}</td>
                  </tr>
                  {open === o.id && (
                    <tr key={`${o.id}-d`} className="border-t bg-muted/30">
                      <td colSpan={6} className="p-3">
                        <div className="grid gap-3 md:grid-cols-3">
                          <div>
                            <b>Items</b>
                            <div className="mt-2">
                              <OrderItems items={o.items} price="app" />
                            </div>
                          </div>
                          <div>
                            <b>Bill</b>
                            <div>
                              Items {rupee(o.itemsTotal)} · Handling {rupee(o.fee)} · Delivery{" "}
                              {rupee(o.deliveryFee)}
                            </div>
                            <div>
                              Prepaid {rupee(o.prepaid)} · Cash {rupee(o.cod)}
                            </div>
                            <div>
                              Partner {rupee(o.partnerTotal)} · Rider {rupee(o.riderPayout)} ·
                              Profit {rupee(o.profit)}
                            </div>
                          </div>
                          <div>
                            <b>Address</b>
                            <div>
                              {o.pin?.address ?? ""} {o.landmark}
                            </div>
                            {o.customNote && <div className="text-xs">Note: {o.customNote}</div>}
                            <div className="mt-2 flex flex-wrap gap-2">
                              <Button asChild size="sm" variant="outline">
                                <a href={`tel:${o.phone}`}>Call customer</a>
                              </Button>
                              {o.status !== "DELIVERED" && o.status !== "CANCELLED" && (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    if (confirm(`Cancel order #${o.number}?`)) {
                                      actions.adminCancel(o.id);
                                      toast.success("Order cancelled");
                                    }
                                  }}
                                >
                                  Cancel order
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ShopRow({ shop }: { shop: Shop }) {
  const { state, update } = useDM();
  const set = (patch: Partial<Shop>) =>
    update((s) => ({
      ...s,
      shops: s.shops.map((x) => (x.id === shop.id ? { ...x, ...patch } : x)),
    }));
  const count = state.products.filter((p) => p.shopId === shop.id).length;
  return (
    <div className={`${card} space-y-2`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Input
          aria-label="Shop name"
          value={shop.name}
          onChange={(e) => set({ name: e.target.value })}
        />
        <label className="flex items-center gap-2 text-sm">
          Open
          <Switch checked={shop.open} onCheckedChange={(v) => set({ open: v })} />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Input
          aria-label="Shop address"
          value={shop.address}
          onChange={(e) => set({ address: e.target.value })}
        />
        <Input
          aria-label="Shop phone"
          value={shop.phone}
          onChange={(e) => set({ phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
        />
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 text-sm">
        <span className="text-muted-foreground">Hours</span>
        <Input
          type="time"
          aria-label={`${shop.name} opens at`}
          value={shop.opensAt ?? ""}
          onChange={(e) => set({ opensAt: e.target.value })}
        />
        <Input
          type="time"
          aria-label={`${shop.name} closes at`}
          value={shop.closesAt ?? ""}
          onChange={(e) => set({ closesAt: e.target.value })}
        />
        <span
          className={
            isShopOpen(shop) ? "font-semibold text-success" : "font-semibold text-destructive"
          }
        >
          {isShopOpen(shop) ? "Open now" : "Closed now"}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Leave hours empty to stay open all day. Customers can order only while open.
      </p>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {shop.type === "food" ? "Restaurant" : "Grocery"} · {count} products · ★ {shop.rating}
        </span>
        <Button
          size="sm"
          variant="ghost"
          aria-label={`Delete ${shop.name}`}
          onClick={() => {
            if (
              state.orders.some(
                (o) => o.sub[shop.id] && o.status !== "DELIVERED" && o.status !== "CANCELLED",
              )
            ) {
              toast.error("This shop has active orders");
              return;
            }
            if (confirm(`Delete ${shop.name} and its products?`))
              update((s) => ({
                ...s,
                shops: s.shops.filter((x) => x.id !== shop.id),
                products: s.products.filter((p) => p.shopId !== shop.id),
              }));
          }}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function AdminShops() {
  const { state, update } = useDM();
  const [f, setF] = useState({ name: "", type: "food" as Shop["type"], address: "", phone: "" });
  const ok = f.name.trim() && f.address.trim() && f.phone.length === 10;
  return (
    <div className="space-y-4">
      <div className={`${card} space-y-2`}>
        <h3 className="font-display text-lg font-bold">Add shop</h3>
        <div className="grid gap-2 md:grid-cols-4">
          <Input
            aria-label="New shop name"
            placeholder="Shop name"
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
          <select
            aria-label="New shop type"
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={f.type}
            onChange={(e) => setF({ ...f, type: e.target.value as Shop["type"] })}
          >
            <option value="food">Restaurant</option>
            <option value="grocery">Grocery</option>
          </select>
          <Input
            aria-label="New shop address"
            placeholder="Address"
            value={f.address}
            onChange={(e) => setF({ ...f, address: e.target.value })}
          />
          <Input
            aria-label="New shop phone"
            placeholder="Phone (10 digit)"
            value={f.phone}
            onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
          />
        </div>
        <Button
          disabled={!ok}
          onClick={() => {
            update((s) => ({
              ...s,
              shops: [
                ...s.shops,
                {
                  id: uid("s"),
                  name: f.name.trim(),
                  type: f.type,
                  address: f.address.trim(),
                  phone: f.phone,
                  open: true,
                  rating: 0,
                  ratingCount: 0,
                },
              ],
            }));
            setF({ name: "", type: "food", address: "", phone: "" });
            toast.success("Shop added. Set its location in the Delivery tab.");
          }}
        >
          <Plus className="size-4" />
          Add shop
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {state.shops.map((s) => (
          <ShopRow key={s.id} shop={s} />
        ))}
      </div>
    </div>
  );
}

export function AdminProducts() {
  const { state, update } = useDM();
  const [shopId, setShopId] = useState("ALL");
  const blank = {
    name: "",
    category: "",
    shopId: state.shops[0]?.id ?? "",
    base: "",
    app: "",
    mrp: "",
    veg: true,
  };
  const [f, setF] = useState(blank);
  const set = (id: string, patch: Partial<Product>) =>
    update((s) => ({
      ...s,
      products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  const n = (v: string) => Number(v);
  const ok =
    f.name.trim() &&
    f.category.trim() &&
    f.shopId &&
    n(f.base) > 0 &&
    n(f.app) >= n(f.base) &&
    n(f.mrp) >= n(f.app);
  const list = state.products.filter((p) => shopId === "ALL" || p.shopId === shopId);
  return (
    <div className="space-y-4">
      <div className={`${card} space-y-2`}>
        <h3 className="font-display text-lg font-bold">Add product</h3>
        <div className="grid gap-2 md:grid-cols-4">
          <Input
            aria-label="Product name"
            placeholder="Product name"
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
          <Input
            aria-label="Product category"
            placeholder="Category"
            value={f.category}
            onChange={(e) => setF({ ...f, category: e.target.value })}
          />
          <select
            aria-label="Product shop"
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={f.shopId}
            onChange={(e) => setF({ ...f, shopId: e.target.value })}
          >
            {state.shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            Veg
            <Switch checked={f.veg} onCheckedChange={(v) => setF({ ...f, veg: v })} />
          </label>
          <div className="space-y-1">
            <Label htmlFor="np-base">Partner base (₹)</Label>
            <Input
              id="np-base"
              type="number"
              value={f.base}
              onChange={(e) => setF({ ...f, base: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="np-app">App price (₹)</Label>
            <Input
              id="np-app"
              type="number"
              value={f.app}
              onChange={(e) => setF({ ...f, app: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="np-mrp">MRP (₹)</Label>
            <Input
              id="np-mrp"
              type="number"
              value={f.mrp}
              onChange={(e) => setF({ ...f, mrp: e.target.value })}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          App price must be at least the partner base, and MRP at least the app price.
        </p>
        <Button
          disabled={!ok}
          onClick={() => {
            update((s) => ({
              ...s,
              products: [
                ...s.products,
                {
                  id: uid("p"),
                  shopId: f.shopId,
                  category: f.category.trim(),
                  name: f.name.trim(),
                  tags: f.name.trim().toLowerCase(),
                  basePrice: n(f.base),
                  appPrice: n(f.app),
                  mrp: n(f.mrp),
                  veg: f.veg,
                  inStock: true,
                  rating: 0,
                  ratingCount: 0,
                },
              ],
            }));
            setF(blank);
            toast.success("Product added");
          }}
        >
          <Plus className="size-4" />
          Add product
        </Button>
      </div>
      <select
        aria-label="Filter products by shop"
        className="h-9 rounded-md border bg-background px-2 text-sm"
        value={shopId}
        onChange={(e) => setShopId(e.target.value)}
      >
        <option value="ALL">All shops</option>
        {state.shops.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-2">Product</th>
              <th className="p-2">Shop</th>
              <th className="p-2">In stock</th>
              <th className="p-2">Bestseller</th>
              <th className="p-2">Price</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">
                  {p.veg ? "🟢" : "🔴"} {p.name}
                  <div className="text-xs text-muted-foreground">{p.category}</div>
                </td>
                <td className="p-2 text-muted-foreground">
                  {state.shops.find((s) => s.id === p.shopId)?.name}
                </td>
                <td className="p-2">
                  <Switch
                    aria-label={`${p.name} in stock`}
                    checked={p.inStock}
                    onCheckedChange={(v) => set(p.id, { inStock: v })}
                  />
                </td>
                <td className="p-2">
                  <Switch
                    aria-label={`${p.name} bestseller`}
                    checked={p.bestseller ?? false}
                    onCheckedChange={(v) => set(p.id, { bestseller: v })}
                  />
                </td>
                <td className="p-2">{rupee(p.appPrice)}</td>
                <td className="p-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => {
                      if (confirm(`Delete ${p.name}?`))
                        update((s) => ({
                          ...s,
                          products: s.products.filter((x) => x.id !== p.id),
                        }));
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Edit prices and markup in the Catalog & Markup tab.
      </p>
    </div>
  );
}

export function AdminCustomers() {
  const { state } = useDM();
  const rows = useMemo(() => {
    const m = new Map<
      string,
      { name: string; phone: string; orders: number; spent: number; last: number }
    >();
    for (const o of state.orders) {
      const r = m.get(o.phone) ?? {
        name: o.customerName,
        phone: o.phone,
        orders: 0,
        spent: 0,
        last: 0,
      };
      r.orders += 1;
      if (o.status === "DELIVERED") r.spent += o.grandTotal;
      if (o.createdAt > r.last) {
        r.last = o.createdAt;
        r.name = o.customerName;
      }
      m.set(o.phone, r);
    }
    return [...m.values()].sort((a, b) => b.last - a.last);
  }, [state.orders]);
  if (!rows.length)
    return <p className="py-8 text-center text-muted-foreground">No customers yet.</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th className="p-2">Customer</th>
            <th className="p-2">Orders</th>
            <th className="p-2">Spent (delivered)</th>
            <th className="p-2">Last order</th>
            <th className="p-2" />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.phone} className="border-t">
              <td className="p-2">
                {r.name}
                <div className="text-xs text-muted-foreground">+91 {r.phone}</div>
              </td>
              <td className="p-2">{r.orders}</td>
              <td className="p-2">{rupee(r.spent)}</td>
              <td className="p-2 text-xs">{fmt(r.last)}</td>
              <td className="p-2">
                <Button asChild size="sm" variant="outline">
                  <a href={`tel:${r.phone}`}>Call</a>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="p-2 text-xs text-muted-foreground">
        Grouped by the mobile number on each order.
      </p>
    </div>
  );
}

export function AdminReports() {
  const { state } = useDM();
  const done = state.orders.filter((o) => o.status === "DELIVERED");
  const sum = (f: (o: (typeof done)[number]) => number) =>
    rupee(done.reduce((t, o) => t + f(o), 0));
  const byShop = state.shops
    .map((sh) => ({
      sh,
      sales: done
        .flatMap((o) => o.items.filter((i) => i.shopId === sh.id))
        .reduce((t, i) => t + i.app * i.qty, 0),
    }))
    .sort((a, b) => b.sales - a.sales);
  const top = Object.values(
    done
      .flatMap((o) => o.items)
      .reduce<Record<string, { name: string; qty: number }>>((m, i) => {
        const r = m[i.productId] ?? { name: i.name, qty: 0 };
        r.qty += i.qty;
        m[i.productId] = r;
        return m;
      }, {}),
  )
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);
  const cancelled = state.orders.filter((o) => o.status === "CANCELLED").length;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className={card}>
        <h3 className="font-display text-lg font-bold">Money (delivered orders)</h3>
        <div className="mt-2 space-y-1 text-sm">
          {(
            [
              ["Sales", sum((o) => o.grandTotal)],
              ["Paid to partners", sum((o) => o.partnerTotal)],
              ["Rider payouts", sum((o) => o.riderPayout)],
              ["Handling fees", sum((o) => o.fee)],
              ["Delivery fees", sum((o) => o.deliveryFee)],
              ["Prepaid (UPI)", sum((o) => o.prepaid)],
              ["Cash collected", sum((o) => o.cod)],
              ["Net profit", sum((o) => o.profit)],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
          <div className="flex justify-between border-t pt-1">
            <span>Cancelled orders</span>
            <b>{cancelled}</b>
          </div>
        </div>
      </div>
      <div className={card}>
        <h3 className="font-display text-lg font-bold">Sales by shop</h3>
        {byShop.map(({ sh, sales }) => (
          <div key={sh.id} className="mt-1 flex justify-between text-sm">
            <span>{sh.name}</span>
            <b>{rupee(sales)}</b>
          </div>
        ))}
      </div>
      <div className={card}>
        <h3 className="font-display text-lg font-bold">Top products</h3>
        {top.length ? (
          top.map((t) => (
            <div key={t.name} className="mt-1 flex justify-between text-sm">
              <span>{t.name}</span>
              <b>{t.qty} sold</b>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No deliveries yet.</p>
        )}
      </div>
    </div>
  );
}
