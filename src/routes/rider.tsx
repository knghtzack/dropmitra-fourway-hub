import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { Shell, Stat } from "@/components/dm/Shell";
import { DemoGate } from "@/components/dm/DemoGate";
import { useDM, type Order } from "@/lib/store";
import { riderHisaab } from "@/lib/hisaab";
import { rupee } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/rider")({
  head: () => ({
    meta: [
      { title: "DropMitra Rider — Aaj ki deliveries" },
      { name: "description", content: "Duty ON kijiye, pickup aur drop step-by-step, aaj ka hisaab." },
      { property: "og:title", content: "DropMitra Rider App" },
      { property: "og:description", content: "Rider ke liye 2-stop pickup aur roz ki kamai." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <DemoGate role="rider"><RiderPage /></DemoGate>,
});

function RiderPage() {
  const { state, update } = useDM();
  const h = riderHisaab(state);
  const pct = Math.min(100, (h.cash / state.codLimit) * 100);
  const tasks = state.orders.filter((o) => ["LOCKED_PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"].includes(o.status));
  return (
    <Shell app="Rider" right={
      <div className="mx-auto max-w-3xl px-4 pb-2">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 font-display text-lg font-bold">
            <Switch checked={state.riderOnDuty} onCheckedChange={(v) => update((s) => ({ ...s, riderOnDuty: v }))} />
            Duty {state.riderOnDuty ? "ON" : "OFF"}
          </label>
          <span className="ml-auto text-sm">COD Cash: <b>{rupee(h.cash)}</b> / {rupee(state.codLimit)}</span>
        </div>
        <Progress value={pct} className={cn("mt-1 h-2", pct > 80 && "[&>div]:bg-destructive")} />
      </div>
    }>
      <Tabs defaultValue="tasks">
        <TabsList className="w-full"><TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger><TabsTrigger value="hisaab">Daily Hisaab</TabsTrigger></TabsList>
        <TabsContent value="tasks" className="space-y-4">
          {!state.riderOnDuty ? <p className="py-8 text-center text-muted-foreground">Duty OFF hai. Order lene ke liye ON kijiye.</p>
            : h.cash >= state.codLimit ? <p className="rounded-lg bg-destructive-soft p-3">COD limit poori ho gayi. Pehle Admin ko cash jama kijiye.</p>
            : tasks.length === 0 ? <p className="py-8 text-center text-muted-foreground">Abhi koi task nahi. Thodi der mein naya order aayega.</p>
            : tasks.map((o) => <Task key={o.id} o={o} />)}
        </TabsContent>
        <TabsContent value="hisaab">
          <div className="grid grid-cols-2 gap-3">
            <Stat k="Aaj ke orders" v={String(h.done.length)} />
            <Stat k="Base kamai" v={rupee(h.base)} />
            <Stat k="Daily bonus" v={rupee(h.bonus)} />
            <Stat k="Haath mein cash" v={rupee(h.cash)} />
          </div>
          <div className="mt-3 rounded-xl bg-secondary p-4">
            <div className="text-sm">Shaam ko Admin ko jama karna hai</div>
            <div className="font-display text-3xl font-bold">{rupee(Math.max(0, h.netToDeposit))}</div>
            {h.netToDeposit < 0 && <div className="text-sm">Admin aapko {rupee(-h.netToDeposit)} dega.</div>}
            <p className="mt-1 text-xs text-muted-foreground">Bonus: 8+ orders ₹20, 12+ ₹40, 15+ ₹60</p>
          </div>
        </TabsContent>
      </Tabs>
    </Shell>
  );
}

function Task({ o }: { o: Order }) {
  const { state, actions } = useDM();
  const zone = state.zones.find((z) => z.id === o.zoneId);
  const shops = Object.keys(o.sub).map((id) => state.shops.find((s) => s.id === id)!).filter(Boolean).sort((a) => (a.type === "grocery" ? -1 : 1));
  const pending = shops.find((s) => o.sub[s.id]?.status !== "PICKED");
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="flex justify-between"><b className="font-display text-xl">#{o.number}</b><span className="text-sm">Kamai {rupee(o.riderPayout)}</span></div>
      <ol className="mt-3 space-y-3">
        {shops.map((s, i) => {
          const st = o.sub[s.id]?.status;
          const isNow = pending?.id === s.id;
          return (
            <li key={s.id} className={cn("rounded-xl border p-3", st === "PICKED" && "opacity-50", isNow && "border-primary")}>
              <div className="text-xs font-semibold text-muted-foreground">STEP {i + 1} · PICKUP {s.type === "grocery" ? "RASHAN" : "KHANA"}</div>
              <div className="font-semibold">{s.name} <span className="text-sm text-muted-foreground">· {s.address}</span></div>
              <ul className="text-sm">{o.items.filter((x) => x.shopId === s.id).map((x) => <li key={x.productId}>☐ {x.qty} × {x.name}</li>)}</ul>
              {st === "PICKED" ? <div className="text-sm text-success">✓ Utha liya</div>
                : <Button disabled={!isNow || st !== "READY"} className="mt-2 w-full" onClick={() => actions.riderPick(o.id, s.id)}>
                    {st === "READY" ? `Picked Up ${s.type === "grocery" ? "Grocery" : "Food"}` : "Dukaan taiyaar kar rahi hai…"}
                  </Button>}
            </li>
          );
        })}
        <li className={cn("rounded-xl border p-3", o.status === "OUT_FOR_DELIVERY" && "border-primary")}>
          <div className="text-xs font-semibold text-muted-foreground">STEP {shops.length + 1} · CUSTOMER DROP</div>
          <div className="font-semibold">{o.customerName} · {zone?.name}</div>
          <div className="text-sm">📍 {o.landmark}</div>
          {o.pin && <a href={`https://www.openstreetmap.org/?mlat=${o.pin.lat}&mlon=${o.pin.lng}#map=18/${o.pin.lat}/${o.pin.lng}`} target="_blank" rel="noreferrer" className="block text-sm font-semibold text-primary">🗺️ Naksha kholein{o.pin.address ? ` — ${o.pin.address}` : ""}</a>}
          {o.customNote && <div className="text-sm">📝 {o.customNote}</div>}
          {o.voiceNote && <audio controls src={o.voiceNote} className="mt-2 h-9 w-full" aria-label="Customer voice note" />}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button asChild variant="outline"><a href={`tel:${o.phone}`}><Phone className="size-4" /> Call</a></Button>
            <Button asChild variant="outline"><a href={`https://wa.me/91${o.phone}?text=${encodeURIComponent("DropMitra rider: kripya apni location bhejiye")}`} target="_blank" rel="noreferrer"><MessageCircle className="size-4" /> WhatsApp Location</a></Button>
          </div>
          {o.cod === 0
            ? <div className="mt-3 rounded-lg bg-success p-3 text-center font-bold text-success-foreground">👍 {rupee(o.grandTotal)} ONLINE PAID HAI — CUSTOMER SE PAISA NAHI LENA HAI</div>
            : <div className="mt-3 rounded-lg bg-destructive p-3 text-center font-bold text-destructive-foreground">👍 CUSTOMER SE {rupee(o.cod)} CASH LEIN (Ya Admin QR Scan Karayein)</div>}
          <Button disabled={o.status !== "OUT_FOR_DELIVERY"} className="mt-2 h-12 w-full text-lg" onClick={() => actions.riderDeliver(o.id)}>✅ Delivered</Button>
        </li>
      </ol>
    </div>
  );
}
