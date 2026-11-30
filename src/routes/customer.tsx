import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Camera, User, LogOut, Clock, MapPin, CheckCircle2, Minus, Plus, Search, ShoppingCart } from "lucide-react";
import { Shell } from "@/components/dm/Shell";
import { BottomMenu, type BottomTab } from "@/components/dm/BottomMenu";
import { VoiceRecorder } from "@/components/dm/VoiceRecorder";
import { useDM, statusLabel, paymentLabel, type CartLine, type Order } from "@/lib/store";
import { allowedPayments, codToCollect, FOOD_MOV, GROCERY_MOV, quote, rupee, type PaymentMode } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { Languages } from "lucide-react";

export const Route = createFileRoute("/customer")({
  head: () => ({
    meta: [
      { title: "DropMitra — Khana aur Rashan mangwaiye" },
      { name: "description", content: "Mohalla chuniye, khana ya kirana cart mein daaliye, UPI ya cash se mangwaiye." },
      { property: "og:title", content: "DropMitra Customer App" },
      { property: "og:description", content: "Garma-garam khana aur ghar ka rashan, ek hi cart mein." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CustomerPage,
});

function CustomerPage() {
  const { state, actions, update } = useDM();
  const { lang, setLang, t: tr } = useLang();
  const [zoneId, setZoneId] = useState(state.profile.zoneId);
  const [profileOpen, setProfileOpen] = useState(false);
  const [view, setView] = useState<BottomTab>("home");
  const searchRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"food" | "grocery">("food");
  const [diet, setDiet] = useState<"all" | "veg" | "nonveg">("all");
  const [shopSel, setShopSel] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [myOrders, setMyOrders] = useState<number[]>([]);
  const zone = state.zones.find((z) => z.id === zoneId) ?? state.zones[0]!;
  const shopOf = (id: string) => state.shops.find((s) => s.id === id);

  useEffect(() => {
    if (view === "search") searchRef.current?.focus();
  }, [view]);

  const list = state.products.filter((p) => {
    const sh = shopOf(p.shopId);
    if (!sh || sh.type !== tab) return false;
    if (tab === "food" && diet === "veg" && !p.veg) return false;
    if (tab === "food" && diet === "nonveg" && p.veg) return false;
    if (shopSel && p.shopId !== shopSel) return false;
    if (cat && p.category !== cat) return false;
    const t = q.trim().toLowerCase();
    return !t || `${p.name} ${p.tags} ${p.category}`.toLowerCase().includes(t);
  });
  const qty = (id: string) => cart.find((c) => c.productId === id)?.qty ?? 0;
  const setQty = (id: string, n: number) =>
    setCart((c) => (n <= 0 ? c.filter((x) => x.productId !== id) : c.some((x) => x.productId === id) ? c.map((x) => (x.productId === id ? { ...x, qty: n } : x)) : [...c, { productId: id, qty: n }]));
  const count = cart.reduce((s, c) => s + c.qty, 0);

  const parchiUpload = (f: File | undefined) => {
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); const k = Math.min(1, 800 / img.width);
      c.width = img.width * k; c.height = img.height * k; c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      const image = c.toDataURL("image/jpeg", 0.7);
      update((s) => ({ ...s, parchis: [{ id: Math.random().toString(36).slice(2), customerName: "Customer", phone: "", zoneId, image, status: "NEW", createdAt: Date.now() }, ...s.parchis] }));
      toast.success("Parchi mil gayi! Admin bill bana kar aapko bhejega.");
    };
    img.src = URL.createObjectURL(f);
  };

  const tracked = state.orders.filter((o) => myOrders.includes(o.number) || (state.profile.phone && o.phone === state.profile.phone && o.status !== "DELIVERED" && o.status !== "CANCELLED"));

  return (
    <Shell
      center={
        <label className="relative ml-auto flex h-8 w-10 max-w-52 items-center justify-center gap-1.5 rounded-md border border-input bg-background shadow-sm sm:ml-0 sm:h-auto sm:w-full sm:justify-start sm:rounded-lg sm:px-2 sm:py-1 hover:border-primary">
          <MapPin className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 sm:flex-1">
            <span className="hidden whitespace-nowrap sm:block text-[10px] leading-tight font-semibold uppercase tracking-wide text-muted-foreground">{tr("Deliver karein", "Deliver to")}</span>
            <select aria-label="Mohalla" value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="absolute inset-0 w-full cursor-pointer opacity-0 sm:static sm:truncate sm:bg-transparent sm:opacity-100 font-display text-sm font-bold leading-tight outline-hidden">
              {state.zones.filter((z) => z.serviceable).map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
          </span>
        </label>
      }
      actions={<>
        <label className="relative flex h-8 w-10 items-center justify-center gap-1 rounded-md border border-input bg-background shadow-sm sm:h-9 sm:w-auto sm:px-2 hover:border-primary">
          <Languages className="size-4 shrink-0 text-primary" />
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as "hi" | "en")} className="absolute inset-0 cursor-pointer opacity-0 sm:static sm:bg-transparent sm:opacity-100 text-sm font-semibold outline-hidden">
            <option value="hi">हिंदी</option>
            <option value="en">English</option>
          </select>
        </label>
        <span className="hidden items-center gap-1 rounded-full bg-success-soft px-3 py-1.5 text-sm font-semibold md:flex"><Clock className="size-4 text-success" /> {zone.mins}–{zone.mins + 10} min</span>
        <Button variant="outline" className="h-8 w-10 px-0 sm:h-9 sm:w-auto sm:px-4" onClick={() => setProfileOpen(true)} aria-label="Profile">
          <User className="size-4 sm:size-5" /> <span className="hidden max-w-24 truncate sm:inline">{state.profile.name || tr("Account", "Account")}</span>
        </Button>
        <Button variant="outline" className="relative h-8 w-10 px-0 sm:h-9 sm:w-auto sm:px-4" onClick={() => count > 0 && setOpen(true)} aria-label="Cart">
          <ShoppingCart className="size-4 sm:size-5" />
          {count > 0 && <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{count}</span>}
        </Button>
      </>}
    >
      {state.rainSurge && <div className="mb-3 rounded-lg bg-warning-soft px-3 py-2 text-sm">🌧️ Baarish chal rahi hai — delivery fee mein +₹15 jud gaya hai.</div>}
      {state.broadcasts[0] && <div className="mb-3 rounded-lg bg-secondary px-3 py-2 text-sm">📢 {state.broadcasts[0].text}</div>}

      {view === "orders" ? (
        <OrdersPanel myOrders={myOrders} />
      ) : (
        <>
      {tracked.map((o) => <Tracker key={o.id} order={o} onCancel={() => actions.cancelOrder(o.id)} />)}

      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1">
        {(["food", "grocery"] as const).map((t) => (
          <button key={t} onClick={() => { setTab(t); setShopSel(null); setCat(null); }} className={cn("rounded-xl py-3 font-display text-lg font-bold", tab === t ? "bg-card shadow-pop" : "text-muted-foreground")}>
            {t === "food" ? tr("🍔 Garma-Garam Khana", "🍔 Hot Food") : tr("🛒 Ghar Ka Rashan", "🛒 Groceries")}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "food" ? tr("Thali, chowmein, litti…", "Thali, noodles, litti…") : tr("aata, haldi, chini, surf…", "flour, turmeric, sugar, detergent…")} className="pl-9" />
        </div>
      </div>

      {view === "home" && (
        <>
      <h2 className="mt-5 font-display text-xl font-bold">{tab === "food" ? tr("Restaurants", "Restaurants") : tr("Kirana Dukaanein", "Grocery Shops")}</h2>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
        {state.shops.filter((sh) => sh.type === tab).map((sh) => (
          <button key={sh.id} onClick={() => setShopSel(shopSel === sh.id ? null : sh.id)}
            className={cn("min-w-44 shrink-0 rounded-xl border bg-card p-3 text-left", shopSel === sh.id && "border-primary bg-secondary", !sh.open && "opacity-50")}>
            <div className="truncate font-semibold">{sh.name}</div>
            <div className="text-sm text-muted-foreground">{sh.address}{!sh.open && tr(" · Band", " · Closed")}</div>
            <Rating r={sh.rating} n={sh.ratingCount} />
          </button>
        ))}
      </div>
        </>
      )}

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {[null, ...new Set(state.products.filter((p) => shopOf(p.shopId)?.type === tab).map((p) => p.category))].map((c) => (
          <Chip key={c ?? "all"} on={cat === c} onClick={() => setCat(c)}>{c ?? tr("Sab", "All")}</Chip>
        ))}
      </div>
      {tab === "food" && (
        <div className="mt-2 flex gap-2">
          <Chip on={diet === "all"} onClick={() => setDiet("all")}>{tr("Sab", "All")}</Chip>
          <Chip on={diet === "veg"} onClick={() => setDiet("veg")}><span className="size-3 rounded-sm border-2 border-success" /> Veg</Chip>
          <Chip on={diet === "nonveg"} onClick={() => setDiet("nonveg")}><span className="size-3 rounded-sm border-2 border-destructive" /> Non-Veg</Chip>
        </div>
      )}

      {view === "home" && tab === "grocery" && (
        <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-primary/50 bg-secondary p-3">
          <Camera className="size-6 text-primary" />
          <div><div className="font-semibold">{tr("Parchi Upload kijiye", "Upload a shopping list")}</div><div className="text-sm text-muted-foreground">{tr("Kagaz par likhi list ka photo bhejiye — hum bill bana denge.", "Send a photo of your handwritten list — we'll make the bill.")}</div></div>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => parchiUpload(e.target.files?.[0])} />
        </label>
      )}

      <div className="mt-4 space-y-2 pb-36">
        {list.length === 0 && <p className="py-8 text-center text-muted-foreground">{tr("Kuch nahi mila. Doosra naam try kijiye.", "Nothing found. Try another name.")}</p>}
        {list.map((p) => {
          const sh = shopOf(p.shopId);
          const off = !p.inStock || !sh?.open;
          return (
            <div key={p.id} data-testid={`product-${p.id}`} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-3", off && "opacity-50")}>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn("size-3 shrink-0 rounded-sm border-2", p.veg ? "border-success" : "border-destructive")} />
                  <span className="truncate font-semibold">{p.name}</span>
                  {p.bestseller && <Badge variant="secondary">Bestseller</Badge>}
                </div>
                <div className="text-sm text-muted-foreground">{sh?.name} · {p.category}</div>
                {tab === "food" ? <Rating r={p.rating} n={p.ratingCount} /> : sh && <Rating r={sh.rating} n={sh.ratingCount} label="Seller" />}
                <div className="mt-1"><b>{rupee(p.appPrice)}</b> {p.mrp > p.appPrice && <s className="text-sm text-muted-foreground">{rupee(p.mrp)}</s>}</div>
              </div>
              {off ? <span className="text-sm">{sh?.open ? tr("Stock khatam", "Out of stock") : tr("Dukaan band", "Shop closed")}</span>
                : qty(p.id) === 0 ? <Button onClick={() => setQty(p.id, 1)}>Add</Button>
                : <div className="flex items-center gap-2 rounded-md border">
                    <Button size="icon" variant="ghost" onClick={() => setQty(p.id, qty(p.id) - 1)} aria-label="Kam"><Minus className="size-4" /></Button>
                    <b>{qty(p.id)}</b>
                    <Button size="icon" variant="ghost" onClick={() => setQty(p.id, qty(p.id) + 1)} aria-label="Zyada"><Plus className="size-4" /></Button>
                  </div>}
            </div>
          );
        })}
      </div>
        </>
      )}

      {count > 0 && (
        <button onClick={() => setOpen(true)} className="fixed inset-x-4 bottom-20 z-20 mx-auto flex max-w-3xl items-center gap-3 rounded-2xl bg-primary px-5 py-4 text-primary-foreground shadow-pop">
          <ShoppingCart className="size-4 sm:size-5" /> <b>{count} item</b> <span className="ml-auto font-display text-lg font-bold">{tr("Cart dekhein →", "View cart →")}</span>
        </button>
      )}
      <BottomMenu
        view={view}
        onView={setView}
        cartCount={count}
        activeOrders={tracked.length}
        onCart={() => (count > 0 ? setOpen(true) : toast.info(tr("Cart khaali hai — pehle kuch add kijiye.", "Your cart is empty — add something first.")))}
        onAccount={() => setProfileOpen(true)}
      />
      <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} />
      <Checkout open={open} onOpenChange={setOpen} cart={cart} zoneId={zoneId} onPlaced={(n) => { setMyOrders((m) => [n, ...m]); setCart([]); setOpen(false); }} />
    </Shell>
  );
}

function OrdersPanel({ myOrders }: { myOrders: number[] }) {
  const { state, actions } = useDM();
  const mine = state.orders.filter((o) => myOrders.includes(o.number) || (state.profile.phone && o.phone === state.profile.phone));
  return (
    <div className="space-y-3 pb-24">
      <h2 className="font-display text-xl font-bold">Mere Orders</h2>
      {mine.length === 0 && (
        <p className="py-8 text-center text-muted-foreground">
          {state.profile.phone ? "Abhi tak koi order nahi. Ghar ja kar kuch add kijiye." : "Profile mein mobile number bhariye, phir yahan orders dikhenge."}
        </p>
      )}
      {mine.map((o) => <Tracker key={o.id} order={o} onCancel={() => actions.cancelOrder(o.id)} />)}
    </div>
  );
}

function Tracker({ order: o, onCancel }: { order: Order; onCancel: () => void }) {
  const steps = ["Order Placed", "Dukaan par taiyaar", "Rider ne utha liya", "Delivered"];
  const idx = o.status === "DELIVERED" ? 3 : o.status === "OUT_FOR_DELIVERY" ? 2 : o.status === "AWAITING_PARTNER_CONFIRM" ? 0 : 1;
  const bad = o.status === "REJECTED_BY_PARTNER" || o.status === "CANCELLED";
  return (
    <div className="mb-4 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between"><b className="font-display text-lg">Order #{o.number}</b><span className="text-sm">{rupee(o.grandTotal)}</span></div>
      <p className={cn("text-sm", bad ? "text-destructive" : "text-muted-foreground")}>{statusLabel[o.status]}</p>
      {!bad && <div className="mt-3 grid grid-cols-4 gap-1">
        {steps.map((s, i) => <div key={s} className="text-center text-xs"><div className={cn("mb-1 h-1.5 rounded-full", i <= idx ? "bg-success" : "bg-muted")} />{s}</div>)}
      </div>}
      {o.status === "AWAITING_PARTNER_CONFIRM" && <Button variant="outline" size="sm" className="mt-3" onClick={onCancel}>Cancel karein (dukaan ke accept se pehle)</Button>}
      {o.status === "LOCKED_PREPARING" && o.type !== "grocery_only" && <p className="mt-3 rounded-lg bg-warning-soft p-2 text-sm">🔒 Khana banna shuru ho chuka hai — ab yeh order cancel ya refund nahi ho sakta.</p>}
      {o.status === "OUT_FOR_DELIVERY" && <a href="tel:9000000099" className="mt-3 inline-block text-sm font-semibold text-primary">📞 Rider ko call karein</a>}
    </div>
  );
}

function Checkout({ open, onOpenChange, cart, zoneId, onPlaced }: { open: boolean; onOpenChange: (o: boolean) => void; cart: CartLine[]; zoneId: string; onPlaced: (n: number) => void }) {
  const { state, actions } = useDM();
  const [name, setName] = useState(state.profile.name); const [phone, setPhone] = useState(state.profile.phone);
  const [landmark, setLandmark] = useState(state.profile.landmark);
  useEffect(() => {
    if (!open) return;
    const pr = state.profile;
    setName((v) => v || pr.name); setPhone((v) => v || pr.phone); setLandmark((v) => v || pr.landmark);
  }, [open, state.profile]); const [note, setNote] = useState("");
  const [voice, setVoice] = useState<string>();
  const [pay, setPay] = useState<PaymentMode>("UPI_PREPAID");
  const zone = state.zones.find((z) => z.id === zoneId)!;
  const lines = useMemo(() => cart.flatMap((c) => {
    const p = state.products.find((x) => x.id === c.productId); const sh = p && state.shops.find((s) => s.id === p.shopId);
    return p && sh ? [{ p, shopType: sh.type, qty: c.qty, basePrice: p.basePrice, appPrice: p.appPrice }] : [];
  }), [cart, state.products, state.shops]);
  const qt = quote(lines, zone, state.rainSurge);
  if (!qt) return null;
  const allowed = allowedPayments(qt.type);
  const mode = allowed.includes(pay) ? pay : allowed[0]!;
  const valid = name.trim() && /^\d{10}$/.test(phone) && landmark.trim() && !qt.groceryBelowMov;
  const place = () => {
    const n = actions.placeOrder({ cart, zoneId, customerName: name, phone, landmark, payment: mode, ...(voice ? { voiceNote: voice } : {}), ...(note ? { customNote: note } : {}) });
    toast.success(mode === "UPI_PREPAID" ? "UPI payment safal! Order dukaan ko bhej diya." : "Order ho gaya! Dukaan ko bhej diya.");
    if (n) onPlaced(n);
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader><SheetTitle className="font-display text-2xl">Aapka Cart</SheetTitle></SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          <div className="space-y-1 text-sm">
            {lines.map((l) => <div key={l.p.id} className="flex justify-between"><span>{l.qty} × {l.p.name}</span><span>{rupee(l.qty * l.appPrice)}</span></div>)}
            <hr className="my-2" />
            <Row k="Items" v={qt.itemsTotal} />
            <Row k={qt.fee === 15 ? `Small Cart Fee (₹${FOOD_MOV} se kam khana)` : "Packaging / Handling"} v={qt.fee} />
            <Row k={`Delivery (${zone.name}${qt.type === "combined" ? ", combined 2-stop" : ""}${state.rainSurge ? ", baarish" : ""})`} v={qt.deliveryFee} />
            <div className="flex justify-between font-display text-xl font-bold"><span>Total</span><span>{rupee(qt.grandTotal)}</span></div>
          </div>
          {qt.groceryBelowMov && <p className="rounded-lg bg-destructive-soft p-2 text-sm">Rashan ka kam se kam order ₹{GROCERY_MOV} hai. Thoda aur add kijiye.</p>}
          <div className="grid gap-2">
            <Label htmlFor="nm">Naam</Label><Input id="nm" value={name} onChange={(e) => setName(e.target.value)} />
            <Label htmlFor="ph">Mobile number</Label><Input id="ph" inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
            <Label htmlFor="lm">Landmark / Ghar ki pehchaan</Label><Input id="lm" placeholder="Hanuman Mandir ke peeche, neela gate" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
            <VoiceRecorder value={voice} onChange={setVoice} />
            <Label htmlFor="nt">Kuch aur chahiye?</Label><Textarea id="nt" placeholder="Raste se 1 packet Parle-G ya Odomos add kar dena" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Payment</Label>
            {(["UPI_PREPAID", "GROCERY_COD", "SPLIT_UPI_COD"] as PaymentMode[]).map((m) => {
              const ok = allowed.includes(m);
              if (!ok && m !== "GROCERY_COD") return null;
              return (
                <label key={m} className={cn("flex items-center gap-2 rounded-lg border p-3", mode === m && "border-primary bg-secondary", !ok && "opacity-50")}>
                  <input type="radio" disabled={!ok} checked={mode === m} onChange={() => setPay(m)} /> {paymentLabel[m]}
                  {!ok && <span className="ml-auto text-xs">Khane par COD nahi</span>}
                </label>
              );
            })}
          </div>
          <Button className="h-12 w-full text-lg" disabled={!valid} onClick={place}>
            {mode === "GROCERY_COD" ? "Order karein" : <>PhonePe / GPay / Paytm se {rupee(qt.grandTotal - codToCollect(qt, mode))} bharein</>}
          </Button>
          <p className="flex items-center gap-1 text-xs text-muted-foreground"><CheckCircle2 className="size-3" /> Demo: UPI payment abhi asli nahi kata jaata.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
const Row = ({ k, v }: { k: string; v: number }) => <div className="flex justify-between text-muted-foreground"><span>{k}</span><span>{rupee(v)}</span></div>;

function Rating({ r, n, label }: { r: number; n: number; label?: string }) {
  return (
    <div className="mt-0.5 flex items-center gap-1 text-xs">
      <span className="rounded bg-success px-1.5 py-0.5 font-bold text-success-foreground">★ {r.toFixed(1)}</span>
      <span className="text-muted-foreground">{label ? `${label} · ` : ""}{n} ratings</span>
    </div>
  );
}
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className={cn("flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-sm", on ? "border-primary bg-primary text-primary-foreground" : "bg-card")}>{children}</button>
  );
}

function ProfileSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, update } = useDM();
  const pr = state.profile;
  const [f, setF] = useState(pr);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const valid = f.name.trim() && /^\d{10}$/.test(f.phone);
  const history = pr.phone ? state.orders.filter((o) => o.phone === pr.phone) : [];
  return (
    <Sheet open={open} onOpenChange={(o) => { if (o) setF(pr); onOpenChange(o); }}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader><SheetTitle className="font-display text-2xl">{pr.name ? `Namaste, ${pr.name}` : "Mera Account"}</SheetTitle></SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          <div className="grid gap-2">
            <Label htmlFor="pf-nm">Naam</Label><Input id="pf-nm" value={f.name} onChange={(e) => set("name", e.target.value)} />
            <Label htmlFor="pf-ph">Mobile number</Label><Input id="pf-ph" inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} />
            <Label htmlFor="pf-zn">Mera mohalla</Label>
            <select id="pf-zn" value={f.zoneId} onChange={(e) => set("zoneId", e.target.value)} className="h-9 rounded-md border bg-background px-2">
              {state.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
            <Label htmlFor="pf-lm">Ghar ka landmark</Label><Input id="pf-lm" placeholder="Hanuman Mandir ke peeche, neela gate" value={f.landmark} onChange={(e) => set("landmark", e.target.value)} />
            <Button disabled={!valid} onClick={() => { update((s) => ({ ...s, profile: f })); toast.success("Profile save ho gayi"); }}>Save karein</Button>
          </div>
          {pr.phone && (
            <div>
              <h3 className="font-display text-lg font-bold">Mere Orders</h3>
              {history.length === 0 ? <p className="text-sm text-muted-foreground">Abhi tak koi order nahi.</p>
                : history.map((o) => (
                  <div key={o.id} className="mt-2 flex justify-between rounded-lg border p-2 text-sm">
                    <span>#{o.number} · {o.items.length} item</span><span>{rupee(o.grandTotal)} · {statusLabel[o.status]}</span>
                  </div>
                ))}
              <Button variant="ghost" className="mt-3" onClick={() => { update((s) => ({ ...s, profile: { name: "", phone: "", zoneId: "z1", landmark: "" } })); setF({ name: "", phone: "", zoneId: "z1", landmark: "" }); }}>
                <LogOut className="size-4" /> Logout
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
