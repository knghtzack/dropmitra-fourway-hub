import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Award,
  Banknote,
  Bike,
  CheckCircle2,
  Clock3,
  History,
  LogOut,
  MessageCircle,
  Navigation,
  PackageCheck,
  Phone,
  Route as RouteIcon,
  Wallet,
} from "lucide-react";
import { Logo } from "@/components/dm/Shell";
import { DemoGate } from "@/components/dm/DemoGate";
import { OrderItems } from "@/components/dm/OrderItems";
import { EmptyPanel, PanelMetric, SyncControl, formatDayTime } from "@/components/dm/WorkPanel";
import { useDM, statusLabel, type Order } from "@/lib/store";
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
      { title: "DropMitra Rider — Deliveries, Cash & Earnings" },
      {
        name: "description",
        content: "Manage pickups, customer drops, COD cash, delivery history and rider earnings.",
      },
      { property: "og:title", content: "DropMitra Rider Panel" },
      { property: "og:description", content: "The complete working panel for DropMitra riders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <DemoGate role="rider">{(logout) => <RiderPage onLogout={logout} />}</DemoGate>,
});

function RiderPage({ onLogout }: { onLogout: () => void }) {
  const { state, update } = useDM();
  const h = riderHisaab(state);
  const pct = Math.min(100, (h.cash / state.codLimit) * 100);
  const tasks = state.orders
    .filter((o) => ["LOCKED_PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"].includes(o.status))
    .sort((a, b) => a.createdAt - b.createdAt);
  const delivered = state.orders
    .filter((o) => o.status === "DELIVERED")
    .sort((a, b) => (b.deliveredAt ?? 0) - (a.deliveredAt ?? 0));
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayDelivered = delivered.filter((o) => (o.deliveredAt ?? 0) >= todayStart.getTime());
  const todayBase = todayDelivered.reduce((sum, o) => sum + o.riderPayout, 0);
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-3 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <Logo app="Rider" className="text-xl sm:text-2xl" />
            <div className="ml-auto flex items-center gap-1">
              <SyncControl />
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
          <div className="mt-3 rounded-2xl border bg-background p-3">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">
                <Switch
                  aria-label="Rider duty"
                  checked={state.riderOnDuty}
                  onCheckedChange={(v) => update((s) => ({ ...s, riderOnDuty: v }))}
                />
                <span>
                  <b className={state.riderOnDuty ? "text-success" : "text-muted-foreground"}>
                    Duty {state.riderOnDuty ? "ON" : "OFF"}
                  </b>
                  <span className="block text-xs text-muted-foreground">
                    {state.riderOnDuty ? "Receiving delivery tasks" : "Tasks are paused"}
                  </span>
                </span>
              </label>
              <div className="ml-auto text-right">
                <div className="text-xs text-muted-foreground">COD cash in hand</div>
                <div className="font-display text-lg font-bold">
                  {rupee(h.cash)}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    / {rupee(state.codLimit)}
                  </span>
                </div>
              </div>
            </div>
            <Progress
              value={pct}
              className={cn("mt-2 h-2", pct > 80 && "[&>div]:bg-destructive")}
            />
            {h.cash >= state.codLimit && (
              <p className="mt-2 text-xs font-semibold text-destructive">
                COD limit reached. Settle cash with Admin before more deliveries.
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:px-5 sm:py-6">
        <div>
          <p className="text-sm text-muted-foreground">Rider workspace</p>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Aaj ki deliveries</h1>
        </div>
        <section aria-label="Rider summary" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <PanelMetric
            icon={Bike}
            label="Active tasks"
            value={String(tasks.length)}
            hint={state.riderOnDuty ? "Duty is on" : "Duty is off"}
            tone={tasks.length ? "primary" : undefined}
          />
          <PanelMetric
            icon={CheckCircle2}
            label="Delivered today"
            value={String(todayDelivered.length)}
            hint={`${rupee(todayBase)} base earning`}
          />
          <PanelMetric
            icon={Wallet}
            label="Current earnings"
            value={rupee(h.earned)}
            hint={`${rupee(h.bonus)} bonus included`}
            tone="good"
          />
          <PanelMetric
            icon={Banknote}
            label="Cash to deposit"
            value={rupee(Math.max(0, h.netToDeposit))}
            hint={
              h.netToDeposit < 0 ? `Admin owes ${rupee(-h.netToDeposit)}` : "After rider earnings"
            }
          />
        </section>

        <Tabs defaultValue="tasks" className="space-y-4">
          <TabsList className="grid h-auto w-full grid-cols-3 rounded-xl p-1">
            <TabsTrigger value="tasks" className="gap-1.5 py-2 text-xs sm:text-sm">
              <Bike className="size-4" />
              Deliveries ({tasks.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1.5 py-2 text-xs sm:text-sm">
              <History className="size-4" />
              History
            </TabsTrigger>
            <TabsTrigger value="earnings" className="gap-1.5 py-2 text-xs sm:text-sm">
              <Wallet className="size-4" />
              Earnings
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tasks" className="space-y-4">
            {!state.riderOnDuty ? (
              <EmptyPanel
                icon={Clock3}
                title="Duty is off"
                text="Turn Duty ON above when you are ready to take deliveries."
              />
            ) : h.cash >= state.codLimit ? (
              <EmptyPanel
                icon={Banknote}
                title="Cash settlement needed"
                text="Your COD cash limit is full. Hand over cash to Admin before continuing."
              />
            ) : tasks.length === 0 ? (
              <EmptyPanel
                icon={PackageCheck}
                title="No active delivery"
                text="New accepted orders appear here automatically. Keep this panel open."
              />
            ) : (
              <div className="grid items-start gap-4 xl:grid-cols-2">
                {tasks.map((o) => (
                  <Task key={o.id} o={o} />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="history">
            <DeliveryHistory orders={delivered} />
          </TabsContent>
          <TabsContent value="earnings">
            <RiderEarnings />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function Task({ o }: { o: Order }) {
  const { state, actions } = useDM();
  const zone = state.zones.find((z) => z.id === o.zoneId);
  const shops = Object.keys(o.sub)
    .map((id) => state.shops.find((s) => s.id === id))
    .filter((s) => Boolean(s))
    .sort((a) => (a?.type === "grocery" ? -1 : 1));
  const pending = shops.find((s) => s && o.sub[s.id]?.status !== "PICKED");
  const pickupDone = shops.filter((s) => s && o.sub[s.id]?.status === "PICKED").length;
  return (
    <article className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b bg-muted/40 p-4">
        <div>
          <div className="font-display text-xl font-bold">Order #{o.number}</div>
          <div className="text-xs text-muted-foreground">
            {statusLabel[o.status]} · {formatDayTime(o.createdAt)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Your earning</div>
          <div className="font-display text-xl font-bold text-success">{rupee(o.riderPayout)}</div>
        </div>
      </div>
      <div className="p-4">
        <div className="mb-4 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <PackageCheck className="size-4" />
            {pickupDone}/{shops.length} pickups
          </span>
          {o.distanceKm !== undefined && (
            <span className="flex items-center gap-1">
              <RouteIcon className="size-4" />
              {o.distanceKm.toFixed(1)} km
            </span>
          )}
          <span className="ml-auto">{o.items.reduce((sum, item) => sum + item.qty, 0)} items</span>
        </div>
        <ol className="space-y-3">
          {shops.map((s, i) => {
            if (!s) return null;
            const st = o.sub[s.id]?.status;
            const isNow = pending?.id === s.id;
            return (
              <li
                key={s.id}
                className={cn(
                  "rounded-xl border p-3",
                  st === "PICKED" && "bg-muted/50 opacity-70",
                  isNow && "border-primary",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-muted-foreground">
                    STOP {i + 1} · {s.type === "grocery" ? "GROCERY" : "FOOD"} PICKUP
                  </span>
                  {st === "PICKED" && (
                    <span className="text-xs font-bold text-success">Collected ✓</span>
                  )}
                </div>
                <div className="mt-1 font-semibold">{s.name}</div>
                <div className="text-xs text-muted-foreground">{s.address}</div>
                <div className="mt-3">
                  <OrderItems items={o.items.filter((x) => x.shopId === s.id)} />
                </div>
                <div className="mt-3 flex gap-2">
                  <Button asChild size="sm" variant="outline">
                    <a href={`tel:${s.phone}`}>
                      <Phone className="size-4" />
                      Call shop
                    </a>
                  </Button>
                  {st !== "PICKED" && (
                    <Button
                      size="sm"
                      className="flex-1"
                      disabled={!isNow || st !== "READY"}
                      onClick={() => actions.riderPick(o.id, s.id)}
                    >
                      {st === "READY" ? "Confirm pickup" : "Shop is preparing"}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
          <li
            className={cn(
              "rounded-xl border p-3",
              o.status === "OUT_FOR_DELIVERY" && "border-primary",
            )}
          >
            <div className="text-xs font-bold text-muted-foreground">
              FINAL STOP · CUSTOMER DROP
            </div>
            <div className="mt-1 font-display text-lg font-bold">{o.customerName}</div>
            <div className="text-sm">
              {zone?.name} · {o.landmark}
            </div>
            {o.pin && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${o.pin.lat}&mlon=${o.pin.lng}#map=18/${o.pin.lat}/${o.pin.lng}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-start gap-2 rounded-lg bg-secondary p-2 text-sm font-semibold text-secondary-foreground"
              >
                <Navigation className="mt-0.5 size-4 shrink-0" />
                <span>
                  Open navigation
                  {o.pin.address ? (
                    <span className="block text-xs font-normal">{o.pin.address}</span>
                  ) : null}
                </span>
              </a>
            )}
            {o.customNote && (
              <div className="mt-2 rounded-lg bg-muted p-2 text-sm">Note: {o.customNote}</div>
            )}
            {o.voiceNote && (
              <audio
                controls
                src={o.voiceNote}
                className="mt-2 h-9 w-full"
                aria-label="Customer voice note"
              />
            )}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button asChild variant="outline">
                <a href={`tel:${o.phone}`}>
                  <Phone className="size-4" />
                  Call
                </a>
              </Button>
              <Button asChild variant="outline">
                <a
                  href={`https://wa.me/91${o.phone}?text=${encodeURIComponent("DropMitra rider: kripya apni location bhejiye")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp
                </a>
              </Button>
            </div>
            {o.cod === 0 ? (
              <div className="mt-3 rounded-xl bg-success-soft p-3 text-center text-sm font-bold text-success">
                {rupee(o.grandTotal)} already paid online — collect no cash
              </div>
            ) : (
              <div className="mt-3 rounded-xl bg-destructive-soft p-3 text-center text-destructive">
                <div className="text-xs">COLLECT FROM CUSTOMER</div>
                <div className="font-display text-2xl font-bold">{rupee(o.cod)} CASH</div>
              </div>
            )}
            <Button
              disabled={o.status !== "OUT_FOR_DELIVERY"}
              className="mt-3 h-12 w-full text-base"
              onClick={() => actions.riderDeliver(o.id)}
            >
              <CheckCircle2 className="size-5" />
              {o.status === "OUT_FOR_DELIVERY"
                ? "Confirm delivered"
                : "Complete every pickup first"}
            </Button>
          </li>
        </ol>
      </div>
    </article>
  );
}

function DeliveryHistory({ orders }: { orders: Order[] }) {
  const { state } = useDM();
  const [query, setQuery] = useState("");
  const list = orders.filter((o) =>
    `${o.number} ${o.customerName} ${o.phone}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="space-y-3">
      <input
        aria-label="Search delivery history"
        className="h-10 w-full rounded-md border bg-card px-3 text-sm"
        placeholder="Search order, customer or phone"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {list.length === 0 ? (
        <EmptyPanel
          icon={History}
          title="No deliveries found"
          text="Completed deliveries will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          {list.map((o) => (
            <div key={o.id} className="border-b p-3 last:border-0 sm:p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-success-soft">
                  <CheckCircle2 className="size-5 text-success" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">
                    #{o.number} · {o.customerName}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {formatDayTime(o.deliveredAt ?? o.createdAt)} ·{" "}
                    {state.zones.find((z) => z.id === o.zoneId)?.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-success">+{rupee(o.riderPayout)}</div>
                  <div className="text-xs text-muted-foreground">
                    {o.cod ? `${rupee(o.cod)} cash` : "Online paid"}
                  </div>
                </div>
              </div>
              <div className="mt-3 border-t pt-3">
                <OrderItems items={o.items} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RiderEarnings() {
  const { state } = useDM();
  const h = riderHisaab(state);
  const next =
    h.done.length < 8
      ? { at: 8, bonus: 20 }
      : h.done.length < 12
        ? { at: 12, bonus: 40 }
        : h.done.length < 15
          ? { at: 15, bonus: 60 }
          : null;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <PanelMetric
          icon={PackageCheck}
          label="Unsettled deliveries"
          value={String(h.done.length)}
        />
        <PanelMetric icon={Wallet} label="Base earnings" value={rupee(h.base)} />
        <PanelMetric icon={Award} label="Daily bonus" value={rupee(h.bonus)} tone="good" />
        <PanelMetric icon={Banknote} label="COD cash" value={rupee(h.cash)} />
      </div>
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="font-display text-lg font-bold">Bonus progress</h2>
        <p className="text-sm text-muted-foreground">8+ deliveries ₹20 · 12+ ₹40 · 15+ ₹60</p>
        {next ? (
          <>
            <div className="mt-4 flex justify-between text-sm">
              <b>{h.done.length} completed</b>
              <span>
                {next.at - h.done.length} more for ₹{next.bonus}
              </span>
            </div>
            <Progress value={(h.done.length / next.at) * 100} className="mt-2" />
          </>
        ) : (
          <p className="mt-3 rounded-xl bg-success-soft p-3 font-semibold text-success">
            Highest ₹60 bonus unlocked.
          </p>
        )}
      </section>
      <section className="rounded-2xl border bg-card p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">Cash settlement</h2>
            <p className="text-sm text-muted-foreground">
              COD cash minus your base earning and bonus.
            </p>
          </div>
          <Banknote className="size-6 text-muted-foreground" />
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Cash collected</dt>
            <dd>{rupee(h.cash)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Your earnings</dt>
            <dd>− {rupee(h.earned)}</dd>
          </div>
          <div className="flex justify-between border-t pt-2 text-lg font-bold">
            <dt>{h.netToDeposit < 0 ? "Admin owes you" : "Deposit to Admin"}</dt>
            <dd>{rupee(Math.abs(h.netToDeposit))}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          Admin records the handover in Night Settlement. This screen then starts a fresh settlement
          total.
        </p>
      </section>
    </div>
  );
}
