import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BellRing, Volume2 } from "lucide-react";
import { Shell, Stat } from "@/components/dm/Shell";
import { DemoGate } from "@/components/dm/DemoGate";
import { useSiren } from "@/components/dm/useSiren";
import { useDM } from "@/lib/store";
import { rupee } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { CANCEL_WINDOW_MS, useOrderClock } from "@/lib/orderWorkflow";

export const Route = createFileRoute("/partner")({
  head: () => ({
    meta: [
      { title: "DropMitra Partner — Dukaan ke orders" },
      { name: "description", content: "Naye order accept kijiye, stock on/off kijiye aur aaj ka galla dekhiye." },
      { property: "og:title", content: "DropMitra Partner App" },
      { property: "og:description", content: "Zero commission — dukaandar ke liye order app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <DemoGate role="partner"><PartnerPage /></DemoGate>,
});

function PartnerPage() {
  const { state, update, actions } = useDM();
  const [shopId, setShopId] = useState("s1");
  const [sound, setSound] = useState(false);
  const now = useOrderClock();
  const shop = state.shops.find((s) => s.id === shopId)!;
  const mine = state.orders.filter((o) => o.sub[shopId] && o.status !== "CANCELLED");
  const fresh = mine.filter((o) => o.sub[shopId]?.status === "PENDING");
  const queue = mine.filter((o) => o.sub[shopId]?.status === "ACCEPTED");
  useSiren(fresh.length > 0, sound, fresh.map((o) => o.id).sort().join(","));
  const myItems = (o: (typeof mine)[number]) => o.items.filter((i) => i.shopId === shopId);
  const payout = (o: (typeof mine)[number]) => myItems(o).reduce((s, i) => s + i.base * i.qty, 0);
  const today = mine.filter((o) => ["READY", "PICKED"].includes(o.sub[shopId]?.status ?? ""));
  const todayTotal = today.reduce((s, o) => s + payout(o), 0);
  const settled = state.settlements.some((s) => s.kind === "partner_payout" && s.entity === shopId);

  return (
    <Shell app="Partner" right={
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 pb-2">
        <select aria-label="Dukaan" value={shopId} onChange={(e) => setShopId(e.target.value)} className="rounded-md border bg-background px-2 py-1 font-semibold">
          {state.shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button onClick={() => update((s) => ({ ...s, shops: s.shops.map((x) => (x.id === shopId ? { ...x, open: !x.open } : x)) }))}
          className={cn("ml-auto rounded-full px-5 py-2 font-display text-lg font-bold", shop.open ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground")}>
          {shop.open ? "● Dukaan KHULI" : "● Dukaan BAND"}
        </button>
      </div>
    }>
      {!sound && <Button variant="outline" className="mb-3 w-full" onClick={() => setSound(true)}><Volume2 className="size-4" /> Order ki ghanti chalu karein</Button>}

      {fresh.map((o) => (
        <div key={o.id} className="mb-3 animate-blink rounded-2xl border-2 border-primary bg-card p-4 shadow-pop">
          <div className="flex items-center gap-2 font-display text-xl font-bold"><BellRing className="size-5 text-primary" /> Naya Order #{o.number}</div>
          <ul className="my-2 text-lg">{myItems(o).map((i) => <li key={i.productId}>{i.qty} × {i.name}</li>)}</ul>
          <div className="text-muted-foreground">Aapko milega: <b className="text-2xl text-foreground">{rupee(payout(o))}</b></div>
          <div className="mt-3 text-sm font-semibold">Accept — kitni der mein taiyaar?</div>
          {now > 0 && <p className="text-sm text-warning">{Math.max(0, Math.ceil((o.createdAt + CANCEL_WINDOW_MS - now) / 1000))} seconds left · {now - o.createdAt >= CANCEL_WINDOW_MS ? "Admin follow-up required" : "Confirm stock"}</p>}
          <div className="mt-1 grid grid-cols-4 gap-2">
            {[15, 25, 35].map((m) => <Button key={m} className="h-12 bg-success text-success-foreground hover:bg-success/90" onClick={() => actions.partnerAccept(o.id, shopId, m)}>Accept · {m} min</Button>)}
            <Button variant="destructive" className="h-12" onClick={() => actions.partnerReject(o.id, shopId)}>Reject</Button>
          </div>
        </div>
      ))}

      <Tabs defaultValue="queue">
        <TabsList className="w-full"><TabsTrigger value="queue">Kitchen Queue ({queue.length})</TabsTrigger><TabsTrigger value="stock">Stock</TabsTrigger><TabsTrigger value="galla">Daily Galla</TabsTrigger></TabsList>
        <TabsContent value="queue" className="space-y-2">
          {queue.length === 0 && <p className="py-8 text-center text-muted-foreground">Abhi koi order ban nahi raha.</p>}
          {queue.map((o) => (
            <div key={o.id} className="rounded-xl border bg-card p-3">
              <div className="flex justify-between"><b>#{o.number}</b><span className="text-sm text-muted-foreground">{o.sub[shopId]?.prepMins} min</span></div>
              <ul className="text-sm">{myItems(o).map((i) => <li key={i.productId}>{i.qty} × {i.name}</li>)}</ul>
              <Button className="mt-2 w-full" onClick={() => actions.partnerReady(o.id, shopId)}>📦 Packet Ready for Rider</Button>
              <Button variant="destructive" className="mt-2 w-full" onClick={() => actions.partnerReject(o.id, shopId)}>Reject — Out of stock</Button>
            </div>
          ))}
        </TabsContent>
        <TabsContent value="stock" className="space-y-2">
          {state.products.filter((p) => p.shopId === shopId).map((p) => (
            <label key={p.id} className="flex items-center justify-between rounded-xl border bg-card p-3">
              <span>{p.name} <span className="text-sm text-muted-foreground">· {rupee(p.basePrice)}</span></span>
              <span className="flex items-center gap-2 text-sm">{p.inStock ? "In Stock" : "Khatam"}
                <Switch checked={p.inStock} onCheckedChange={(v) => update((s) => ({ ...s, products: s.products.map((x) => (x.id === p.id ? { ...x, inStock: v } : x)) }))} /></span>
            </label>
          ))}
        </TabsContent>
        <TabsContent value="galla">
          <div className="grid grid-cols-2 gap-3">
            <Stat k="Aaj ke orders" v={String(today.length)} />
            <Stat k="Aaj ki kamai" v={rupee(todayTotal)} />
          </div>
          <p className={cn("mt-3 rounded-lg p-3", settled ? "bg-success-soft" : "bg-warning-soft")}>
            {settled ? "✅ Aaj ka UPI payout mil gaya." : "⏳ Raat 10 baje Admin UPI se payout bhejega."}
          </p>
        </TabsContent>
      </Tabs>
    </Shell>
  );
}
