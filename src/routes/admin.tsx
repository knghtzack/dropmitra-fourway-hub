import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Shell, Stat } from "@/components/dm/Shell";
import { useDM, statusLabel, paymentLabel, type Order, type CartLine } from "@/lib/store";
import { partnerPayables, riderHisaab } from "@/lib/hisaab";
import { rupee } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { DeliveryControls } from "@/components/dm/DeliveryControls";
import { StockResolution } from "@/components/dm/StockResolution";
import { CANCEL_WINDOW_MS } from "@/lib/orderWorkflow";
import { useSiren } from "@/components/dm/useSiren";
import { AdminSupportInbox } from "@/components/dm/SupportChat";
import { AdminGate } from "@/components/dm/AdminGate";
import { AdminCustomers, AdminOrders, AdminProducts, AdminReports, AdminShops } from "@/components/dm/AdminManage";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "DropMitra Super Admin — Dispatch aur Hisaab" },
      { name: "description", content: "Live dispatch board, parchi builder, catalog markup aur raat ka settlement." },
      { property: "og:title", content: "DropMitra Super Admin" },
      { property: "og:description", content: "Shehar ka poora delivery control ek jagah." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return <AdminGate><AdminScreen /></AdminGate>;
}

function AdminScreen() {
  const { state } = useDM();
  const [sound, setSound] = useState(false);
  const rejected = state.orders.filter((o) => o.status === "REJECTED_BY_PARTNER");
  useSiren(rejected.length > 0, sound, rejected.map((o) => o.id).sort().join(","));
  const today = state.orders.filter((o) => o.status === "DELIVERED");
  return (
    <Shell wide app="Admin">
      <Button variant="outline" className="mb-3" disabled={sound} onClick={() => setSound(true)}>{sound ? "Stock alert sound enabled" : "Enable stock alert sound"}</Button>
      {rejected.length > 0 && <div role="alert" className="mb-4 border-l-4 border-destructive bg-destructive-soft p-3 font-semibold text-destructive">{rejected.length} stock rejection(s) — call the customer to arrange a swap or demo refund.</div>}
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat k="Aaj ke orders" v={String(state.orders.length)} />
        <Stat k="Delivered" v={String(today.length)} />
        <Stat k="GMV" v={rupee(today.reduce((s, o) => s + o.grandTotal, 0))} />
        <Stat k="DropMitra net profit" v={rupee(today.reduce((s, o) => s + o.profit, 0))} />
      </div>
      <Tabs defaultValue="dispatch">
        <TabsList className="flex w-full overflow-x-auto">
          <TabsTrigger value="dispatch">Live Dispatch</TabsTrigger><TabsTrigger value="orders">All Orders</TabsTrigger><TabsTrigger value="shops">Shops</TabsTrigger><TabsTrigger value="products">Products</TabsTrigger><TabsTrigger value="customers">Customers</TabsTrigger><TabsTrigger value="reports">Reports</TabsTrigger><TabsTrigger value="parchi">Parchi Builder ({state.parchis.filter((p) => p.status === "NEW").length})</TabsTrigger>
          <TabsTrigger value="catalog">Catalog & Markup</TabsTrigger><TabsTrigger value="delivery">Store Locations & Delivery</TabsTrigger><TabsTrigger value="settle">Raat 10 Baje Hisaab</TabsTrigger><TabsTrigger value="city">City Controls</TabsTrigger>
          <TabsTrigger value="support">Support Chat</TabsTrigger>
        </TabsList>
        <TabsContent value="dispatch"><Kanban /></TabsContent>
        <TabsContent value="orders"><AdminOrders /></TabsContent>
        <TabsContent value="shops"><AdminShops /></TabsContent>
        <TabsContent value="products"><AdminProducts /></TabsContent>
        <TabsContent value="customers"><AdminCustomers /></TabsContent>
        <TabsContent value="reports"><AdminReports /></TabsContent>
        <TabsContent value="parchi"><ParchiBuilder /></TabsContent>
        <TabsContent value="catalog"><Catalog /></TabsContent>
        <TabsContent value="delivery"><DeliveryControls /></TabsContent>
        <TabsContent value="settle"><Settlement /></TabsContent>
        <TabsContent value="city"><City /></TabsContent>
        <TabsContent value="support"><AdminSupportInbox /></TabsContent>
      </Tabs>
    </Shell>
  );
}

function useNow() {
  const [n, setN] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setN(Date.now()), 1000); return () => clearInterval(i); }, []);
  return n;
}

function Kanban() {
  const { state, actions } = useDM();
  const now = useNow();
  const cols: { title: string; filter: (o: Order) => boolean }[] = [
    { title: "New Unaccepted", filter: (o) => o.status === "AWAITING_PARTNER_CONFIRM" || o.status === "REJECTED_BY_PARTNER" },
    { title: "Preparing / Packing", filter: (o) => o.status === "LOCKED_PREPARING" || o.status === "READY_FOR_PICKUP" },
    { title: "Out for Delivery", filter: (o) => o.status === "OUT_FOR_DELIVERY" },
    { title: "Completed", filter: (o) => o.status === "DELIVERED" || o.status === "CANCELLED" },
  ];
  return (
    <div className="grid gap-3 md:grid-cols-4">
      {cols.map((c) => {
        const list = state.orders.filter(c.filter);
        return (
          <div key={c.title} className="rounded-2xl bg-muted p-2">
            <div className="px-2 py-1 font-display font-bold">{c.title} ({list.length})</div>
            <div className="space-y-2">
              {list.map((o) => {
                const late = Object.values(o.sub).some((s) => s.status === "PENDING") && now - o.createdAt >= CANCEL_WINDOW_MS;
                const rejected = o.status === "REJECTED_BY_PARTNER";
                return (
                  <div key={o.id} className={cn("rounded-xl border bg-card p-3 text-sm", (late || rejected) && "animate-blink border-2 border-destructive bg-destructive-soft")}>
                    <div className="flex justify-between"><b>#{o.number}</b><span>{rupee(o.grandTotal)}</span></div>
                    <div>{o.customerName} · {state.zones.find((z) => z.id === o.zoneId)?.name}</div>
                    <div className="text-muted-foreground">{o.type.replace("_", " ")} · {paymentLabel[o.payment]}</div>
                    <div className="text-xs">{statusLabel[o.status]}</div>
                    {Object.entries(o.sub).map(([sid, v]) => <div key={sid} className="text-xs text-muted-foreground">{state.shops.find((s) => s.id === sid)?.name}: {v.status}</div>)}
                    {(late || rejected) && (
                      <div className="mt-2 grid gap-1">
                        <Button asChild size="sm" variant="outline"><a href={`tel:${rejected ? o.phone : state.shops.find((s) => o.sub[s.id]?.status === "PENDING")?.phone ?? ""}`}>📞 {rejected ? "Customer" : "Partner"} ko call</a></Button>
                        {!rejected && <Button size="sm" onClick={() => actions.forceAccept(o.id)}>Force-Accept + Rider Assign</Button>}
                        {rejected && <>
                          <StockResolution order={o} />
                          <Button size="sm" variant="destructive" onClick={() => { actions.refund(o.id); toast.info(`Demo refund recorded: ${rupee(o.prepaid)}. No real UPI transfer.`); }}>1-Click Demo UPI Refund · {rupee(o.prepaid)}</Button>
                          <p className="text-xs text-muted-foreground">No payment provider connected; this does not send money.</p>
                        </>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ParchiBuilder() {
  const { state, update, actions } = useDM();
  const [cart, setCart] = useState<Record<string, CartLine[]>>({});
  const [phone, setPhone] = useState<Record<string, string>>({});
  const grocery = state.products.filter((p) => state.shops.find((s) => s.id === p.shopId)?.type === "grocery");
  if (state.parchis.length === 0) return <p className="py-8 text-center text-muted-foreground">Abhi koi parchi nahi aayi.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {state.parchis.map((p) => {
        const c = cart[p.id] ?? [];
        const add = (id: string) => setCart((x) => ({ ...x, [p.id]: c.some((l) => l.productId === id) ? c.map((l) => (l.productId === id ? { ...l, qty: l.qty + 1 } : l)) : [...c, { productId: id, qty: 1 }] }));
        return (
          <div key={p.id} className="rounded-2xl border bg-card p-3">
            <img src={p.image} alt="Customer ki parchi" className="max-h-72 w-full rounded-lg object-contain" loading="lazy" />
            {p.status === "BILLED" ? <p className="mt-2 font-semibold text-success">✅ Bill bhej diya</p> : <>
              <div className="mt-2 flex flex-wrap gap-1">{grocery.map((g) => <Button key={g.id} size="sm" variant="outline" onClick={() => add(g.id)}>+ {g.name}</Button>)}</div>
              <ul className="mt-2 text-sm">{c.map((l) => <li key={l.productId}>{l.qty} × {state.products.find((x) => x.id === l.productId)?.name}</li>)}</ul>
              <Input className="mt-2" placeholder="Customer mobile (10 digit)" value={phone[p.id] ?? ""} onChange={(e) => setPhone((x) => ({ ...x, [p.id]: e.target.value.replace(/\D/g, "").slice(0, 10) }))} />
              <Button className="mt-2 w-full" disabled={c.length === 0 || (phone[p.id] ?? "").length !== 10} onClick={() => {
                const number = actions.placeOrder({ cart: c, zoneId: p.zoneId, customerName: "Parchi Customer", phone: phone[p.id] ?? "", landmark: "Phone par confirm karein", payment: "GROCERY_COD" });
                if (!number) { toast.error("Customer must confirm a map location and delivery quote in checkout first."); return; }
                update((s) => ({ ...s, parchis: s.parchis.map((x) => (x.id === p.id ? { ...x, status: "BILLED" } : x)) }));
                toast.success("Order bana diya aur customer ko confirmation bheja");
              }}>Order banayein + confirmation bhejein</Button>
            </>}
          </div>
        );
      })}
    </div>
  );
}

function Catalog() {
  const { state, update } = useDM();
  const set = (id: string, k: "basePrice" | "appPrice" | "mrp", v: number) =>
    update((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, [k]: v } : p)) }));
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left"><tr><th className="p-2">Item</th><th className="p-2">Dukaan</th><th className="p-2">Partner Base</th><th className="p-2">App Price</th><th className="p-2">MRP</th><th className="p-2">Markup</th></tr></thead>
        <tbody>
          {state.products.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="p-2">{p.name}</td><td className="p-2 text-muted-foreground">{state.shops.find((s) => s.id === p.shopId)?.name}</td>
              {(["basePrice", "appPrice", "mrp"] as const).map((k) => (
                <td key={k} className="p-2"><Input type="number" className="h-8 w-24" value={p[k]} onChange={(e) => set(p.id, k, Number(e.target.value))} aria-label={`${p.name} ${k}`} /></td>
              ))}
              <td className="p-2">{p.basePrice ? `${Math.round(((p.appPrice - p.basePrice) / p.basePrice) * 100)}%` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Settlement() {
  const { state, update } = useDM();
  const h = riderHisaab(state);
  const add = (kind: "partner_payout" | "rider_cash_handover", entity: string, amount: number) =>
    update((s) => ({ ...s, settlements: [...s.settlements, { id: Math.random().toString(36).slice(2), kind, entity, amount, at: Date.now() }] }));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border bg-card p-4">
        <h3 className="font-display text-xl font-bold">Rider Cash Settlement</h3>
        <div className="mt-2 space-y-1 text-sm">
          <div className="flex justify-between"><span>COD cash rider ke paas</span><b>{rupee(h.cash)}</b></div>
          <div className="flex justify-between"><span>− Rider payout ({h.done.length} orders)</span><b>{rupee(h.base)}</b></div>
          <div className="flex justify-between"><span>− Daily bonus</span><b>{rupee(h.bonus)}</b></div>
          <div className="flex justify-between border-t pt-1 text-lg"><span>Net cash collect karein</span><b>{rupee(h.netToDeposit)}</b></div>
        </div>
        <Button className="mt-3 w-full" disabled={h.done.length === 0} onClick={() => { add("rider_cash_handover", "rider", h.netToDeposit); toast.success("Rider ka hisaab settle ho gaya"); }}>Cash le liya — Settle karein</Button>
      </div>
      <div className="rounded-2xl border bg-card p-4">
        <h3 className="font-display text-xl font-bold">Partner UPI Payouts</h3>
        {partnerPayables(state).map(({ shop, amount, paid }) => (
          <div key={shop.id} className="mt-2 flex items-center justify-between rounded-lg border p-2 text-sm">
            <span>{shop.name}</span><b>{rupee(amount)}</b>
            {paid ? <span className="text-success">✅ Settled</span>
              : <Button size="sm" disabled={amount === 0} onClick={() => add("partner_payout", shop.id, amount)}>UPI bhej diya</Button>}
          </div>
        ))}
      </div>
    </div>
  );
}

function City() {
  const { state, update, actions } = useDM();
  const [msg, setMsg] = useState("");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border bg-card p-4">
        <h3 className="font-display text-xl font-bold">Mohalla / Zone Fees</h3>
        {state.zones.map((z) => (
          <div key={z.id} className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-2 text-sm">
            <span className="truncate">{z.name}</span>
            <Input type="number" className="h-8 w-20" value={z.deliveryFee} aria-label={`${z.name} delivery fee`} onChange={(e) => update((s) => ({ ...s, zones: s.zones.map((x) => (x.id === z.id ? { ...x, deliveryFee: Number(e.target.value) } : x)) }))} />
            <Input type="number" className="h-8 w-20" value={z.riderPayout} aria-label={`${z.name} rider payout`} onChange={(e) => update((s) => ({ ...s, zones: s.zones.map((x) => (x.id === z.id ? { ...x, riderPayout: Number(e.target.value) } : x)) }))} />
            <Switch checked={z.serviceable} aria-label={`${z.name} chalu`} onCheckedChange={(v) => update((s) => ({ ...s, zones: s.zones.map((x) => (x.id === z.id ? { ...x, serviceable: v } : x)) }))} />
          </div>
        ))}
        <p className="mt-1 text-xs text-muted-foreground">Customer fee · Rider payout · Chalu</p>
      </div>
      <div className="space-y-4">
        <label className="flex items-center justify-between rounded-2xl border bg-card p-4 font-display text-lg font-bold">
          🌧️ Rain Surge (+₹15) <Switch checked={state.rainSurge} onCheckedChange={(v) => update((s) => ({ ...s, rainSurge: v }))} />
        </label>
        <div className="rounded-2xl border bg-card p-4">
          <h3 className="font-display text-xl font-bold">Sabko Notification</h3>
          <Input className="mt-2" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Aaj Litti Chokha par ₹10 off!" />
          <Button className="mt-2" disabled={!msg.trim()} onClick={() => { update((s) => ({ ...s, broadcasts: [{ text: msg, at: Date.now() }, ...s.broadcasts] })); setMsg(""); toast.success("Bhej diya"); }}>Bhejein</Button>
        </div>
        <Button variant="outline" onClick={() => { if (confirm("Saara demo data mita kar shuru se?")) actions.reset(); }}>Demo data reset karein</Button>
      </div>
    </div>
  );
}
