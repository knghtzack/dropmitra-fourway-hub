import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Camera,
  User,
  LogOut,
  Clock,
  CheckCircle2,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Store,
  LocateFixed,
  Loader2,
  ArrowLeft,
  Phone,
  ChevronRight,
  FileText,
  ShieldCheck,
  Headset,
  Pencil,
  MapPin,
  Package,
  Save,
  Gift,
  Truck,
  Flame,
} from "lucide-react";
import { Logo, Shell } from "@/components/dm/Shell";
import { BottomMenu, type BottomTab } from "@/components/dm/BottomMenu";
import { CustomerFooter } from "@/components/dm/CustomerFooter";
import { productImages } from "@/lib/productImages";
import { OrderItems } from "@/components/dm/OrderItems";
import { PromoBanners, FlashDeals } from "@/components/dm/Promos";
import { MapPicker, locateMe, type Pin } from "@/components/dm/MapPicker";
import { Textarea } from "@/components/ui/textarea";
import { lookupPincode, fullAddress, type PostOffice } from "@/lib/pincode";
import { VoiceRecorder } from "@/components/dm/VoiceRecorder";
import { PhoneInput } from "@/components/dm/PhoneInput";
import { useDM, type CartLine, type Order } from "@/lib/store";
import { isShopOpen } from "@/lib/shopHours";
import {
  allowedPayments,
  codToCollect,
  GROCERY_MOV,
  quote,
  rupee,
  type PaymentMode,
  nextReward,
} from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  accountClient,
  useSession,
  loadOrCreateProfile,
  saveProfile,
  phoneToEmail,
  signUpAccount,
} from "@/lib/account";
import { isFullPhone } from "@/lib/phone";
import { SUPPORT_PHONE } from "@/lib/brand";
import { useLang, useTx } from "@/lib/i18n";
import { Languages, Navigation, Radio } from "lucide-react";
import { deliveryRouteKey, useDeliveryRoute, validCoordinate } from "@/lib/delivery";
import { DELIVERY_MILEAGE_KMPL } from "@/lib/pricing";
import { canCustomerCancel, CANCEL_WINDOW_MS, useOrderClock } from "@/lib/orderWorkflow";

export const Route = createFileRoute("/customer")({
  head: () => ({
    meta: [
      { title: "DropMitra — खाना और राशन मँगवाइए" },
      {
        name: "description",
        content: "मोहल्ला चुनिए, खाना या किराना थैले में डालिए, यूपीआई या नकद से मँगवाइए।",
      },
      { property: "og:title", content: "DropMitra Customer App" },
      { property: "og:description", content: "गरमा-गरम खाना और घर का राशन, एक ही थैले में।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CustomerPage,
});

function CustomerPage() {
  const { state, actions, update } = useDM();
  const { lang, setLang, t: tr } = useLang();
  const tx = useTx();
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
  const [here, setHere] = useState<Pin>();
  const [detail, setDetail] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const fetchHere = async () => {
    setLocating(true);
    try {
      const p = await locateMe(lang);
      setHere(p);
      if (!p.address) toast.success(tr("आपकी जगह मिल गई", "Location found"));
    } catch {
      toast.error(
        tr(
          "आपकी जगह नहीं मिल पाई। जगह की अनुमति दीजिए।",
          "Couldn't get your location. Please allow location access.",
        ),
      );
    } finally {
      setLocating(false);
    }
  };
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
    setCart((c) =>
      n <= 0
        ? c.filter((x) => x.productId !== id)
        : c.some((x) => x.productId === id)
          ? c.map((x) => (x.productId === id ? { ...x, qty: n } : x))
          : [...c, { productId: id, qty: n }],
    );
  const count = cart.reduce((s, c) => s + c.qty, 0);

  const parchiUpload = (f: File | undefined) => {
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      const k = Math.min(1, 800 / img.width);
      c.width = img.width * k;
      c.height = img.height * k;
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      const image = c.toDataURL("image/jpeg", 0.7);
      update((s) => ({
        ...s,
        parchis: [
          {
            id: Math.random().toString(36).slice(2),
            customerName: "Customer",
            phone: "",
            zoneId,
            image,
            status: "NEW",
            createdAt: Date.now(),
          },
          ...s.parchis,
        ],
      }));
      toast.success(
        tr(
          "पर्ची मिल गई! संचालक बिल बनाकर आपको भेजेंगे।",
          "List received! The admin will send you a bill.",
        ),
      );
    };
    img.src = URL.createObjectURL(f);
  };

  const tracked = state.orders.filter(
    (o) =>
      myOrders.includes(o.number) ||
      (state.profile.phone &&
        o.phone === state.profile.phone &&
        o.status !== "DELIVERED" &&
        o.status !== "CANCELLED"),
  );

  return (
    <Shell
      actions={
        <>
          <Button
            variant="outline"
            className="h-8 w-10 gap-1 px-0 sm:h-9 sm:w-auto sm:px-3"
            onClick={() => setLang(lang === "hi" ? "en" : "hi")}
            aria-label={lang === "hi" ? "Switch to English" : "हिंदी में बदलें"}
          >
            <Languages className="size-4 text-primary" />{" "}
            <span className="text-xs font-bold sm:text-sm">{lang === "hi" ? "EN" : "हिं"}</span>
          </Button>
          <span className="hidden items-center gap-1 rounded-full bg-success-soft px-3 py-1.5 text-sm font-semibold md:flex">
            <Clock className="size-4 text-success" /> {zone.mins}–{zone.mins + 10}{" "}
            {tr("मिनट", "min")}
          </span>
          <Button
            variant="outline"
            className="h-8 w-10 px-0 sm:h-9 sm:w-auto sm:px-4"
            onClick={() => setProfileOpen(true)}
            aria-label={tr("खाता", "Profile")}
          >
            <User className="size-4 sm:size-5" />{" "}
            <span className="hidden max-w-24 truncate sm:inline">
              {state.profile.name || tr("खाता", "Account")}
            </span>
          </Button>
          <Button
            variant="outline"
            className="relative h-8 w-10 px-0 sm:h-9 sm:w-auto sm:px-4"
            onClick={() => setOpen(true)}
            aria-label={tr("थैला", "Cart")}
          >
            <ShoppingCart className="size-4 sm:size-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Button>
        </>
      }
    >
      {state.rainSurge && (
        <div className="mb-3 rounded-lg bg-warning-soft px-3 py-2 text-sm">
          {tr(
            "🌧️ बारिश हो रही है — पहुँचाने के शुल्क में ₹15 जुड़ गए हैं।",
            "🌧️ It's raining — ₹15 added to the delivery fee.",
          )}
        </div>
      )}
      {state.broadcasts[0] && (
        <div className="mb-3 rounded-lg bg-secondary px-3 py-2 text-sm">
          📢 {state.broadcasts[0].text}
        </div>
      )}

      {view === "orders" ? (
        <OrdersPanel myOrders={myOrders} />
      ) : (
        <>
          {tracked.map((o) => (
            <Tracker key={o.id} order={o} onCancel={() => actions.cancelOrder(o.id)} />
          ))}

          <button
            type="button"
            onClick={() => void fetchHere()}
            disabled={locating}
            className="mb-3 grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-xl border bg-card px-3 py-2 text-left hover:border-primary"
          >
            {locating ? (
              <Loader2 className="size-5 animate-spin text-primary" />
            ) : (
              <LocateFixed className={cn("size-5", here ? "text-success" : "text-primary")} />
            )}
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {tr("यहाँ पहुँचाएँ", "Deliver to")}
              </span>
              <span className="block truncate text-sm font-semibold">
                {locating
                  ? tr("जगह ढूँढ रहे हैं…", "Detecting location…")
                  : here?.address
                    ? `📍 ${here.address}`
                    : tr("अपनी जगह पता करने के लिए दबाइए", "Tap to detect your location")}
              </span>
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1">
            {(["food", "grocery"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setShopSel(null);
                  setCat(null);
                }}
                className={cn(
                  "rounded-xl py-3 font-display text-lg font-bold",
                  tab === t ? "bg-card shadow-pop" : "text-muted-foreground",
                )}
              >
                {t === "food"
                  ? tr("🍔 गरमा-गरम खाना", "🍔 Hot Food")
                  : tr("🛒 घर का राशन", "🛒 Groceries")}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                ref={searchRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={
                  tab === "food"
                    ? tr("थाली, चाउमीन, लिट्टी…", "Thali, noodles, litti…")
                    : tr("आटा, हल्दी, चीनी, सर्फ़…", "flour, turmeric, sugar, detergent…")
                }
                className="pl-9"
              />
            </div>
          </div>

          {view === "home" && (
            <>
              <PromoBanners
                tab={tab}
                onPick={(t) => {
                  setTab(t);
                  setShopSel(null);
                  setCat(null);
                }}
              />
              <FlashDeals
                products={state.products.filter(
                  (p) =>
                    shopOf(p.shopId)?.type === tab &&
                    (() => {
                      const x = shopOf(p.shopId);
                      return !!x && isShopOpen(x);
                    })(),
                )}
                onOpen={setDetail}
                qty={qty}
                setQty={setQty}
              />
              <h2 className="mt-5 font-display text-xl font-bold">
                {tab === "food"
                  ? tr("भोजनालय", "Restaurants")
                  : tr("किराना दुकानें", "Grocery Shops")}
              </h2>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {state.shops
                  .filter((sh) => sh.type === tab)
                  .map((sh) => (
                    <button
                      key={sh.id}
                      onClick={() => setShopSel(shopSel === sh.id ? null : sh.id)}
                      className={cn(
                        "min-w-44 shrink-0 rounded-xl border bg-card p-3 text-left",
                        shopSel === sh.id && "border-primary bg-secondary",
                        !isShopOpen(sh) && "opacity-50",
                      )}
                    >
                      <div className="truncate font-semibold">{tx(sh.name)}</div>
                      <div className="text-sm text-muted-foreground">
                        {tx(sh.address)}
                        {!isShopOpen(sh) && tr(" · बंद", " · Closed")}
                      </div>
                      <Rating r={sh.rating} n={sh.ratingCount} />
                    </button>
                  ))}
              </div>
            </>
          )}

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {[
              null,
              ...new Set(
                state.products.filter((p) => shopOf(p.shopId)?.type === tab).map((p) => p.category),
              ),
            ].map((c) => (
              <Chip key={c ?? "all"} on={cat === c} onClick={() => setCat(c)}>
                {c ? tx(c) : tr("सब", "All")}
              </Chip>
            ))}
          </div>
          {tab === "food" && (
            <div className="mt-2 flex gap-2">
              <Chip on={diet === "all"} onClick={() => setDiet("all")}>
                {tr("सब", "All")}
              </Chip>
              <Chip on={diet === "veg"} onClick={() => setDiet("veg")}>
                <span className="size-3 rounded-sm border-2 border-success" />{" "}
                {tr("शाकाहारी", "Veg")}
              </Chip>
              <Chip on={diet === "nonveg"} onClick={() => setDiet("nonveg")}>
                <span className="size-3 rounded-sm border-2 border-destructive" />{" "}
                {tr("मांसाहारी", "Non-Veg")}
              </Chip>
            </div>
          )}

          {view === "home" && tab === "grocery" && (
            <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-primary/50 bg-secondary p-3">
              <Camera className="size-6 text-primary" />
              <div>
                <div className="font-semibold">{tr("पर्ची भेजिए", "Upload a shopping list")}</div>
                <div className="text-sm text-muted-foreground">
                  {tr(
                    "काग़ज़ पर लिखी सूची की फ़ोटो भेजिए — हम बिल बना देंगे।",
                    "Send a photo of your handwritten list — we'll make the bill.",
                  )}
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => parchiUpload(e.target.files?.[0])}
              />
            </label>
          )}

          <div className="mt-4 space-y-2 pb-36">
            {list.length === 0 && (
              <p className="py-8 text-center text-muted-foreground">
                {tr("कुछ नहीं मिला। कोई दूसरा नाम खोजिए।", "Nothing found. Try another name.")}
              </p>
            )}
            {list.map((p) => {
              const sh = shopOf(p.shopId);
              const off = !p.inStock || !sh || !isShopOpen(sh);
              return (
                <div
                  key={p.id}
                  data-testid={`product-${p.id}`}
                  className={cn(
                    "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-3",
                    off && "opacity-50",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setDetail(p.id)}
                    aria-label={tx(p.name)}
                    className="shrink-0"
                  >
                    {productImages[p.id] ? (
                      <img
                        src={productImages[p.id]}
                        alt={tx(p.name)}
                        loading="lazy"
                        width={72}
                        height={72}
                        className="size-18 rounded-lg bg-muted object-cover"
                      />
                    ) : (
                      <div className="size-18 rounded-lg bg-muted" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetail(p.id)}
                    className="min-w-0 text-left"
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={cn(
                          "mt-1.5 size-3 shrink-0 rounded-sm border-2",
                          p.veg ? "border-success" : "border-destructive",
                        )}
                      />
                      <span className="line-clamp-2 font-semibold leading-snug">{tx(p.name)}</span>
                    </div>
                    {p.bestseller && (
                      <Badge variant="secondary" className="mt-1">
                        {tr("लोकप्रिय", "Bestseller")}
                      </Badge>
                    )}
                    <div className="text-sm text-muted-foreground">
                      {sh ? tx(sh.name) : ""} · {tx(p.category)}
                    </div>
                    {tab === "food" ? (
                      <Rating r={p.rating} n={p.ratingCount} />
                    ) : (
                      sh && (
                        <Rating r={sh.rating} n={sh.ratingCount} label={tr("विक्रेता", "Seller")} />
                      )
                    )}
                    <div className="mt-1">
                      <b>{rupee(p.appPrice)}</b>{" "}
                      {p.mrp > p.appPrice && (
                        <s className="text-sm text-muted-foreground">{rupee(p.mrp)}</s>
                      )}
                    </div>
                  </button>
                  {off ? (
                    <span className="text-sm">
                      {sh && isShopOpen(sh)
                        ? tr("सामान ख़त्म", "Out of stock")
                        : tr("दुकान बंद", "Shop closed")}
                    </span>
                  ) : qty(p.id) === 0 ? (
                    <Button onClick={() => setQty(p.id, 1)}>{tr("जोड़ें", "Add")}</Button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-md border">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setQty(p.id, qty(p.id) - 1)}
                        aria-label={tr("कम करें", "Decrease")}
                      >
                        <Minus className="size-4" />
                      </Button>
                      <b>{qty(p.id)}</b>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setQty(p.id, qty(p.id) + 1)}
                        aria-label={tr("बढ़ाएँ", "Increase")}
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {count > 0 && (
        <button
          onClick={() => setOpen(true)}
          className="fixed inset-x-4 bottom-20 z-20 mx-auto flex max-w-3xl items-center gap-3 rounded-2xl bg-primary px-5 py-4 text-primary-foreground shadow-pop"
        >
          <ShoppingCart className="size-4 sm:size-5" />{" "}
          <b>
            {count} {tr("सामान", count === 1 ? "item" : "items")}
          </b>{" "}
          <span className="ml-auto font-display text-lg font-bold">
            {tr("थैला देखें →", "View cart →")}
          </span>
        </button>
      )}
      <CustomerFooter />
      <BottomMenu
        view={view}
        onView={setView}
        cartCount={count}
        activeOrders={tracked.length}
        onCart={() => setOpen(true)}
        onAccount={() => setProfileOpen(true)}
      />
      <ProfileSheet
        open={profileOpen}
        onOpenChange={setProfileOpen}
        onOrders={() => {
          setProfileOpen(false);
          setView("orders");
          window.scrollTo({ top: 0 });
        }}
      />
      {(() => {
        const dp = state.products.find((x) => x.id === detail);
        const ds = dp && shopOf(dp.shopId);
        const dOff = !dp?.inStock || !ds || !isShopOpen(ds);
        return (
          <Sheet open={!!dp} onOpenChange={(o) => !o && setDetail(null)}>
            <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-2xl">
              {dp && (
                <>
                  {productImages[dp.id] && (
                    <img
                      src={productImages[dp.id]}
                      alt={tx(dp.name)}
                      width={816}
                      height={816}
                      className="mx-auto aspect-square w-full max-w-sm rounded-xl object-cover"
                    />
                  )}
                  <SheetHeader className="px-0 text-left">
                    <SheetTitle className="flex items-start gap-2 font-display text-xl">
                      <span
                        className={cn(
                          "mt-1.5 size-3.5 shrink-0 rounded-sm border-2",
                          dp.veg ? "border-success" : "border-destructive",
                        )}
                      />
                      {tx(dp.name)}
                    </SheetTitle>
                  </SheetHeader>
                  <div className="text-sm text-muted-foreground">
                    {ds ? `${tx(ds.name)} · ${tx(ds.address)}` : ""} · {tx(dp.category)}
                  </div>
                  {ds?.type === "food" ? (
                    <Rating r={dp.rating} n={dp.ratingCount} />
                  ) : (
                    ds && (
                      <Rating r={ds.rating} n={ds.ratingCount} label={tr("विक्रेता", "Seller")} />
                    )
                  )}
                  <div className="mt-2 flex items-baseline gap-2">
                    <b className="font-display text-2xl">{rupee(dp.appPrice)}</b>
                    {dp.mrp > dp.appPrice && (
                      <>
                        <s className="text-muted-foreground">{rupee(dp.mrp)}</s>
                        <span className="text-sm font-semibold text-success">
                          {tr(
                            `${rupee(dp.mrp - dp.appPrice)} की बचत`,
                            `Save ${rupee(dp.mrp - dp.appPrice)}`,
                          )}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-4 pb-2">
                    {dOff ? (
                      <p className="text-center">
                        {ds && isShopOpen(ds)
                          ? tr("सामान ख़त्म", "Out of stock")
                          : tr("दुकान बंद", "Shop closed")}
                      </p>
                    ) : qty(dp.id) === 0 ? (
                      <Button className="w-full" size="lg" onClick={() => setQty(dp.id, 1)}>
                        {tr("थैले में जोड़ें", "Add to cart")}
                      </Button>
                    ) : (
                      <div className="flex items-center justify-between rounded-md border">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setQty(dp.id, qty(dp.id) - 1)}
                          aria-label={tr("कम करें", "Decrease")}
                        >
                          <Minus className="size-4" />
                        </Button>
                        <b>{qty(dp.id)}</b>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setQty(dp.id, qty(dp.id) + 1)}
                          aria-label={tr("बढ़ाएँ", "Increase")}
                        >
                          <Plus className="size-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </SheetContent>
          </Sheet>
        );
      })()}
      <Checkout
        open={open}
        onOpenChange={setOpen}
        cart={cart}
        setQty={setQty}
        zoneId={zoneId}
        here={here}
        onPlaced={(n) => {
          setMyOrders((m) => [n, ...m]);
          setCart([]);
          setOpen(false);
        }}
      />
    </Shell>
  );
}

function OrdersPanel({ myOrders }: { myOrders: number[] }) {
  const { t: tr } = useLang();
  const tx = useTx();
  const { state, actions } = useDM();
  const mine = state.orders.filter(
    (o) => myOrders.includes(o.number) || (state.profile.phone && o.phone === state.profile.phone),
  );
  return (
    <div className="space-y-3 pb-24">
      <h2 className="font-display text-xl font-bold">{tr("मेरे ऑर्डर", "My Orders")}</h2>
      {mine.length === 0 && (
        <p className="py-8 text-center text-muted-foreground">
          {state.profile.phone
            ? tr(
                "अभी तक कोई ऑर्डर नहीं। होम पर जाकर कुछ जोड़िए।",
                "No orders yet. Go Home and add something.",
              )
            : tr(
                "खाते में मोबाइल नंबर भरिए, फिर यहाँ ऑर्डर दिखेंगे।",
                "Add your mobile number in your profile to see orders here.",
              )}
        </p>
      )}
      {mine.map((o) => (
        <Tracker key={o.id} order={o} onCancel={() => actions.cancelOrder(o.id)} />
      ))}
    </div>
  );
}

function Tracker({ order: o, onCancel }: { order: Order; onCancel: () => void }) {
  const { t: tr } = useLang();
  const tx = useTx();
  const [trackingOpen, setTrackingOpen] = useState(false);
  const now = useOrderClock();
  const canCancel = canCustomerCancel(o, now);
  const seconds = Math.max(0, Math.ceil((o.createdAt + CANCEL_WINDOW_MS - now) / 1000));
  const steps = [
    tr("ऑर्डर हुआ", "Order placed"),
    tr("दुकान पर तैयार", "Ready at shop"),
    tr("सवार ने उठाया", "Picked up"),
    tr("पहुँच गया", "Delivered"),
  ];
  const idx =
    o.status === "DELIVERED"
      ? 3
      : o.status === "OUT_FOR_DELIVERY"
        ? 2
        : o.status === "AWAITING_PARTNER_CONFIRM"
          ? 0
          : 1;
  const bad = o.status === "REJECTED_BY_PARTNER" || o.status === "CANCELLED";
  return (
    <div className="mb-3 rounded-lg border bg-card p-3">
      <div className="flex items-center justify-between">
        <b className="font-display text-base">
          {tr("ऑर्डर", "Order")} #{o.number}
        </b>
        <span className="text-sm font-semibold">{rupee(o.grandTotal)}</span>
      </div>
      <p className={cn("text-xs", bad ? "text-destructive" : "text-muted-foreground")}>
        {tx(o.status)}
      </p>
      <div className="mt-2 border-t pt-2">
        <OrderItems items={o.items} price="app" compact />
      </div>
      {!bad && (
        <div className="mt-2 grid grid-cols-4 gap-1">
          {steps.map((s, i) => (
            <div key={s} className="text-center text-[10px] leading-tight">
              <div className={cn("mb-1 h-1 rounded-full", i <= idx ? "bg-success" : "bg-muted")} />
              {s}
            </div>
          ))}
        </div>
      )}
      {canCancel && (
        <Button variant="outline" size="sm" className="mt-3" onClick={onCancel}>
          {tr("रद्द करें", "Cancel")} · {seconds} {tr("सेकंड शेष", "seconds left")}
        </Button>
      )}
      {now > 0 && o.status === "AWAITING_PARTNER_CONFIRM" && !canCancel && (
        <p className="mt-3 text-sm text-warning">
          {tr(
            "रद्द करने के 60 सेकंड पूरे हो चुके हैं। संचालक दुकान से संपर्क कर रहे हैं।",
            "The 60-second cancellation window has ended. Admin is following up with the shop.",
          )}
        </p>
      )}
      {o.demoRefund && (
        <p className="mt-3 text-sm text-muted-foreground">
          {tr(
            `नमूना वापसी दर्ज: ${rupee(o.demoRefund.amount)}। असली पैसा नहीं भेजा गया।`,
            `Demo refund recorded: ${rupee(o.demoRefund.amount)}. No money was transferred.`,
          )}
        </p>
      )}
      {o.status === "LOCKED_PREPARING" && o.type !== "grocery_only" && (
        <p className="mt-3 rounded-lg bg-warning-soft p-2 text-sm">
          {tr(
            "🔒 खाना बनना शुरू हो चुका है — अब यह ऑर्डर रद्द या वापस नहीं हो सकता।",
            "🔒 Cooking has started — this order can no longer be cancelled or refunded.",
          )}
        </p>
      )}
      {o.status === "OUT_FOR_DELIVERY" && (
        <div className="mt-3 flex gap-2 border-t pt-2">
          <Button size="sm" className="min-w-0 flex-1" onClick={() => setTrackingOpen(true)}>
            <Navigation className="size-4" />
            {tr("सवार की जगह देखें", "Track rider")}
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href="tel:9000000099">
              <Phone className="size-4" />
              {tr("फ़ोन करें", "Call rider")}
            </a>
          </Button>
        </div>
      )}
      <Sheet open={trackingOpen} onOpenChange={setTrackingOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-lg px-4 pb-6">
          <SheetHeader className="text-left">
            <SheetTitle>
              {tr("सवार की जगह", "Rider location")} · #{o.number}
            </SheetTitle>
          </SheetHeader>
          <div className="py-8 text-center">
            <Radio className="mx-auto mb-3 size-8 text-muted-foreground" />
            <p className="font-semibold">
              {tr("सवार की वर्तमान जगह उपलब्ध नहीं है", "Live rider location unavailable")}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              {tr(
                "इस ऑर्डर के लिए सुरक्षित स्थान साझा करने की सुविधा अभी जुड़ी नहीं है।",
                "Secure location sharing is not connected for this order yet.",
              )}
            </p>
          </div>
          <p className="border-t pt-3 text-sm text-muted-foreground">{tx(o.status)}</p>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Checkout({
  open,
  onOpenChange,
  cart,
  setQty,
  zoneId,
  here,
  onPlaced,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  cart: CartLine[];
  setQty: (id: string, n: number) => void;
  zoneId: string;
  here?: Pin | undefined;
  onPlaced: (n: number) => void;
}) {
  const { t: tr, lang } = useLang();
  const tx = useTx();
  const { state, actions } = useDM();
  const [name, setName] = useState(state.profile.name);
  const [phone, setPhone] = useState(state.profile.phone);
  const [landmark, setLandmark] = useState(state.profile.landmark);
  const [forWhom, setForWhom] = useState<"self" | "other">("self");
  const chooseFor = (w: "self" | "other") => {
    setForWhom(w);
    const pr = state.profile;
    if (w === "self") {
      setName(pr.name);
      setPhone(pr.phone);
      setLandmark(fullAddress(pr));
    } else {
      setName("");
      setPhone("");
      setLandmark("");
    }
  };
  useEffect(() => {
    if (!open || forWhom === "other") return;
    const pr = state.profile;
    setName(pr.name);
    setPhone(pr.phone);
    setLandmark(fullAddress(pr));
  }, [open, state.profile]);
  const [voice, setVoice] = useState<string>();
  const [pin, setPin] = useState<Pin>();
  useEffect(() => {
    if (here) setPin(here);
  }, [here]);
  const [pay, setPay] = useState<PaymentMode>("UPI_PREPAID");
  const [step, setStep] = useState<1 | 2>(1);
  useEffect(() => {
    if (open) setStep(1);
  }, [open]);
  const zone = state.zones.find((z) => z.id === zoneId)!;
  const lines = useMemo(
    () =>
      cart.flatMap((c) => {
        const p = state.products.find((x) => x.id === c.productId);
        const sh = p && state.shops.find((s) => s.id === p.shopId);
        return p && sh
          ? [{ p, sh, shopType: sh.type, qty: c.qty, basePrice: p.basePrice, appPrice: p.appPrice }]
          : [];
      }),
    [cart, state.products, state.shops],
  );
  const recs = useMemo(() => {
    const inCart = new Set(cart.map((c) => c.productId));
    const shopIds = new Set(lines.map((l) => l.sh.id));
    return state.products
      .filter((p) => p.inStock && !inCart.has(p.id) && shopIds.has(p.shopId))
      .sort(
        (a, b) =>
          Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) ||
          b.ratingCount - a.ratingCount,
      )
      .slice(0, 6);
  }, [cart, lines, state.products]);
  const pickups = state.shops.filter((sh) => lines.some((l) => l.sh.id === sh.id));
  const distanceConfigured = Boolean(
    state.petrolPricePerLitre &&
    pickups.length &&
    pickups.every((sh) => validCoordinate(sh.location)),
  );
  const routeKey = deliveryRouteKey(pickups, pin);
  const route = useDeliveryRoute(routeKey, open && distanceConfigured);
  const distance =
    distanceConfigured && route.km !== undefined && state.petrolPricePerLitre
      ? { distanceKm: route.km, petrolPricePerLitre: state.petrolPricePerLitre }
      : undefined;
  const qt = zone && quote(lines, zone, state.rainSurge, distance, state.feeRewards);
  if (cart.length === 0)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
          <SheetHeader className="border-b px-4 py-4">
            <SheetTitle className="font-display text-xl">{tr("आपका थैला", "Your cart")}</SheetTitle>
          </SheetHeader>
          <div className="grid flex-1 place-items-center px-6 text-center">
            <div>
              <ShoppingCart className="mx-auto mb-3 size-12 text-muted-foreground" />
              <p className="font-display text-lg font-bold">
                {tr("आपका थैला ख़ाली है", "Your cart is empty")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {tr(
                  "खाना या राशन जोड़िए, वह यहाँ दिखेगा।",
                  "Add food or groceries and they will show here.",
                )}
              </p>
              <Button className="mt-5" onClick={() => onOpenChange(false)}>
                {tr("ख़रीदारी शुरू करें", "Start shopping")}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    );
  if (!qt) return null;
  const shopGroups = [...new Map(lines.map((l) => [l.sh.id, l.sh])).values()].map((sh) => ({
    sh,
    items: lines.filter((l) => l.sh.id === sh.id),
  }));
  const groceryTotal = lines
    .filter((l) => l.shopType === "grocery")
    .reduce((a, l) => a + l.qty * l.appPrice, 0);
  const savings = lines.reduce((a, l) => a + l.qty * Math.max(0, l.p.mrp - l.appPrice), 0);
  const allowed = allowedPayments(qt.type);
  const mode = allowed.includes(pay) ? pay : allowed[0]!;
  const valid =
    name.trim() &&
    isFullPhone(phone) &&
    landmark.trim() &&
    !qt.groceryBelowMov &&
    (!distanceConfigured || Boolean(distance));
  const place = () => {
    const n = actions.placeOrder({
      cart,
      zoneId,
      customerName: name,
      phone,
      landmark,
      payment: mode,
      ...(pin ? { pin } : {}),
      ...(voice ? { voiceNote: voice } : {}),
      ...(distance && routeKey
        ? { deliveryRoute: { key: routeKey, distanceKm: distance.distanceKm } }
        : {}),
    });
    if (!n) {
      toast.error(
        tr(
          "ऑर्डर नहीं हो पाया। पता और पहुँचाने का शुल्क फिर जाँचें।",
          "Order not placed. Check the address and delivery quote again.",
        ),
      );
      return;
    }
    toast.success(
      mode === "UPI_PREPAID"
        ? tr(
            "यूपीआई भुगतान सफल! ऑर्डर दुकान को भेज दिया।",
            "UPI payment successful! Order sent to the shop.",
          )
        : tr("ऑर्डर हो गया! दुकान को भेज दिया।", "Order placed! Sent to the shop."),
    );
    if (n) onPlaced(n);
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
        <SheetHeader className="shrink-0 border-b px-4 pt-3 pb-4">
          <div className="flex items-center gap-2 pr-8">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label={tr("वापस", "Back")}
                className="grid size-8 shrink-0 place-items-center rounded-lg border text-primary"
              >
                <ArrowLeft className="size-4" />
              </button>
            )}
            <SheetTitle className="min-w-0 truncate font-display text-2xl">
              {tr("आपका थैला", "Your Cart")}
            </SheetTitle>
          </div>
          <div className="flex items-center gap-2">
            <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-secondary-foreground">
              {step === 1
                ? tr("पड़ाव 1/2 · सामान", "Step 1 of 2 · Items")
                : tr("पड़ाव 2/2 · पता", "Step 2 of 2 · Delivery")}
            </span>
            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full bg-primary transition-all",
                  step === 1 ? "w-1/2" : "w-full",
                )}
              />
            </div>
          </div>
        </SheetHeader>
        <div className="min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-4 pt-3 pb-4">
          {step === 1 && (
            <>
              {shopGroups.map(({ sh, items }) => (
                <section key={sh.id} className="rounded-xl border bg-card">
                  <div className="flex items-center gap-2 border-b px-3 py-2 text-sm font-bold">
                    <Store className="size-4 text-primary" />
                    <span className="min-w-0 truncate">{tx(sh.name)}</span>
                    <span className="ml-auto shrink-0 text-xs font-normal text-muted-foreground">
                      {sh.type === "food" ? tr("खाना", "Food") : tr("राशन", "Grocery")}
                    </span>
                  </div>
                  <ul className="divide-y">
                    {items.map((l) => (
                      <li
                        key={l.p.id}
                        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3"
                      >
                        {productImages[l.p.id] ? (
                          <img
                            src={productImages[l.p.id]}
                            alt={tx(l.p.name)}
                            width={48}
                            height={48}
                            className="size-12 rounded-lg bg-muted object-cover"
                          />
                        ) : (
                          <div className="size-12 rounded-lg bg-muted" />
                        )}
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm font-semibold">{tx(l.p.name)}</p>
                          <p className="text-xs text-muted-foreground">
                            {rupee(l.appPrice)} × {l.qty} ={" "}
                            <b className="text-foreground">{rupee(l.qty * l.appPrice)}</b>
                          </p>
                        </div>
                        <div className="flex items-center rounded-lg border">
                          <button
                            type="button"
                            className="grid size-8 place-items-center text-primary"
                            aria-label={
                              l.qty === 1 ? tr("हटाएँ", "Remove") : tr("कम करें", "Decrease")
                            }
                            onClick={() => setQty(l.p.id, l.qty - 1)}
                          >
                            {l.qty === 1 ? (
                              <Trash2 className="size-4 text-destructive" />
                            ) : (
                              <Minus className="size-4" />
                            )}
                          </button>
                          <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                          <button
                            type="button"
                            className="grid size-8 place-items-center text-primary"
                            aria-label={tr("बढ़ाएँ", "Increase")}
                            onClick={() => setQty(l.p.id, l.qty + 1)}
                          >
                            <Plus className="size-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {(() => {
                const fr = state.feeRewards;
                if (fr.handlingFreeAt === null && fr.deliveryFreeAt === null) return null;
                const r = nextReward(qt.itemsTotal, fr);
                const top = Math.max(fr.handlingFreeAt ?? 0, fr.deliveryFreeAt ?? 0);
                return (
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">
                    {r ? (
                      <p className="flex items-center gap-2 font-semibold">
                        {r.kind === "handling" ? (
                          <Gift className="size-4 shrink-0 text-primary" />
                        ) : (
                          <Truck className="size-4 shrink-0 text-primary" />
                        )}
                        {r.kind === "handling"
                          ? tr(
                              `₹${r.remaining} का और जोड़ें और पैकिंग शुल्क मुफ़्त पाएँ`,
                              `Add ₹${r.remaining} more for free packaging / handling`,
                            )
                          : tr(
                              `₹${r.remaining} का और जोड़ें और पहुँचाई मुफ़्त पाएँ`,
                              `Add ₹${r.remaining} more for free delivery`,
                            )}
                      </p>
                    ) : (
                      <p className="flex items-center gap-2 font-semibold text-success">
                        <Truck className="size-4 shrink-0" />
                        {fr.handlingFreeAt !== null && fr.deliveryFreeAt !== null
                          ? tr(
                              "बधाई! पैकिंग और पहुँचाई दोनों मुफ़्त",
                              "Congrats! Free packaging and free delivery unlocked",
                            )
                          : fr.deliveryFreeAt !== null
                            ? tr("बधाई! पहुँचाई मुफ़्त", "Congrats! Free delivery unlocked")
                            : tr("बधाई! पैकिंग मुफ़्त", "Congrats! Free packaging unlocked")}
                      </p>
                    )}
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${Math.min(100, (qt.itemsTotal / top) * 100)}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                      {fr.handlingFreeAt !== null && (
                        <span>
                          {tr(
                            `₹${fr.handlingFreeAt}: मुफ़्त पैकिंग`,
                            `₹${fr.handlingFreeAt}: free handling`,
                          )}
                        </span>
                      )}
                      {fr.deliveryFreeAt !== null && (
                        <span>
                          {tr(
                            `₹${fr.deliveryFreeAt}: मुफ़्त पहुँचाई`,
                            `₹${fr.deliveryFreeAt}: free delivery`,
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
              {recs.length > 0 && (
                <section className="min-w-0">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold">
                    <Flame className="size-4 text-accent" />
                    {tr("साथ में लोग यह भी लेते हैं", "People also add these")}
                  </p>
                  <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                    {recs.map((p) => (
                      <div key={p.id} className="w-32 shrink-0 rounded-xl border bg-card p-2">
                        {productImages[p.id] ? (
                          <img
                            src={productImages[p.id]}
                            alt={tx(p.name)}
                            width={112}
                            height={72}
                            className="h-18 w-full rounded-lg bg-muted object-cover"
                          />
                        ) : (
                          <div className="h-18 rounded-lg bg-muted" />
                        )}
                        {p.bestseller && (
                          <span className="mt-1 inline-block rounded bg-accent/15 px-1.5 text-[10px] font-bold text-accent">
                            {tr("सबसे ज़्यादा बिकने वाला", "Bestseller")}
                          </span>
                        )}
                        <p className="mt-1 line-clamp-2 text-xs font-semibold">{tx(p.name)}</p>
                        <p className="text-[10px] text-muted-foreground">
                          ★ {p.rating} ·{" "}
                          {tr(`${p.ratingCount} लोगों ने लिया`, `${p.ratingCount} ordered`)}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-1">
                          <b className="text-sm">{rupee(p.appPrice)}</b>
                          <button
                            type="button"
                            className="rounded-md border border-primary px-2 py-0.5 text-xs font-bold text-primary"
                            onClick={() => setQty(p.id, 1)}
                          >
                            {tr("जोड़ें", "Add")}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {groceryTotal > 0 && groceryTotal < GROCERY_MOV && (
                <div className="rounded-xl border bg-secondary p-3 text-sm">
                  <p>
                    {tr(
                      `राशन ₹${GROCERY_MOV - groceryTotal} का और जोड़ें — कम से कम ऑर्डर ₹${GROCERY_MOV}`,
                      `Add ₹${GROCERY_MOV - groceryTotal} more grocery — minimum order ₹${GROCERY_MOV}`,
                    )}
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, (groceryTotal / GROCERY_MOV) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
              <section className="space-y-1 rounded-xl border bg-card p-3 text-sm">
                <p className="mb-1 font-bold">{tr("बिल का ब्योरा", "Bill details")}</p>
                <Row k={tr("सामान", "Items")} v={qt.itemsTotal} />
                <Row
                  k={
                    qt.feeBeforeDiscount === 15
                      ? tr("मंच शुल्क", "Platform fee")
                      : tr("पैकिंग / संभाल", "Packaging / Handling")
                  }
                  v={qt.fee}
                  was={qt.feeBeforeDiscount}
                />
                <Row
                  k={`${tr("पहुँचाई", "Delivery")} (${distance ? `${distance.distanceKm.toFixed(2)} ${tr("कि.मी.", "km")}` : tr("अनुमान", "estimate")}${state.rainSurge ? tr(", बारिश", ", rain") : ""})`}
                  v={qt.deliveryFee}
                  was={qt.deliveryFeeBeforeDiscount}
                />
                <hr className="my-2" />
                <div className="flex justify-between font-display text-xl font-bold">
                  <span>{tr("कुल", "Total")}</span>
                  <span>{rupee(qt.grandTotal)}</span>
                </div>
                {qt.discount > 0 && (
                  <p className="rounded-lg bg-success-soft px-2 py-1 text-xs font-semibold text-success">
                    {tr(
                      `बड़े ऑर्डर पर शुल्क में ${rupee(qt.discount)} की छूट`,
                      `${rupee(qt.discount)} off fees on your bigger order`,
                    )}
                  </p>
                )}
                {savings > 0 && (
                  <p className="rounded-lg bg-success-soft px-2 py-1 text-xs font-semibold text-success">
                    {tr(
                      `इस ऑर्डर पर आपकी ${rupee(savings)} की बचत`,
                      `You save ${rupee(savings)} on this order`,
                    )}
                  </p>
                )}
              </section>
              {qt.groceryBelowMov && (
                <p className="rounded-lg bg-destructive-soft p-2 text-sm">
                  {tr(
                    `राशन का कम से कम ऑर्डर ₹${GROCERY_MOV} है। थोड़ा और जोड़िए।`,
                    `Minimum grocery order is ₹${GROCERY_MOV}. Please add a little more.`,
                  )}
                </p>
              )}
            </>
          )}
          {step === 2 && (
            <>
              <div
                className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1"
                role="radiogroup"
                aria-label={tr("ऑर्डर किसके लिए", "Order for")}
              >
                {(["self", "other"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    role="radio"
                    aria-checked={forWhom === w}
                    onClick={() => chooseFor(w)}
                    className={`h-10 rounded-lg text-sm font-semibold ${forWhom === w ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}
                  >
                    {w === "self"
                      ? tr("अपने लिए", "For myself")
                      : tr("किसी और के लिए", "For someone else")}
                  </button>
                ))}
              </div>
              <div className="grid min-w-0 grid-cols-1 gap-2 [&>*]:min-w-0">
                <Label htmlFor="nm">
                  {forWhom === "other"
                    ? tr("पाने वाले का नाम", "Receiver's name")
                    : tr("नाम", "Name")}
                </Label>
                <Input id="nm" value={name} onChange={(e) => setName(e.target.value)} />
                <Label htmlFor="ph">
                  {forWhom === "other"
                    ? tr("पाने वाले का मोबाइल नंबर", "Receiver's mobile number")
                    : tr("मोबाइल नंबर", "Mobile number")}
                </Label>
                <PhoneInput id="ph" autoComplete="tel" value={phone} onChange={setPhone} />
                <Label htmlFor="lm">{tr("घर की पहचान और पता", "Landmark and Address")}</Label>
                <Input
                  id="lm"
                  placeholder={tr(
                    "हनुमान मंदिर के पीछे, नीला फाटक",
                    "Behind Hanuman Temple, blue gate",
                  )}
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                />
                <Label>{tr("नक्शे पर घर", "Home on map")}</Label>
                {open && <MapPicker value={pin} onChange={setPin} />}
                <VoiceRecorder value={voice} onChange={setVoice} />
              </div>
              <div className="space-y-2">
                <Label>{tr("भुगतान", "Payment")}</Label>
                {(["UPI_PREPAID", "GROCERY_COD", "SPLIT_UPI_COD"] as PaymentMode[]).map((m) => {
                  const ok = allowed.includes(m);
                  if (!ok && m !== "GROCERY_COD") return null;
                  return (
                    <label
                      key={m}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border p-3",
                        mode === m && "border-primary bg-secondary",
                        !ok && "opacity-50",
                      )}
                    >
                      <input
                        type="radio"
                        disabled={!ok}
                        checked={mode === m}
                        onChange={() => setPay(m)}
                      />{" "}
                      {tx(m)}
                      {!ok && (
                        <span className="ml-auto text-xs">
                          {tr("खाने पर नकद नहीं", "No cash for food")}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <CheckCircle2 className="size-3" />{" "}
                {tr(
                  "नमूना: अभी यूपीआई से असली पैसा नहीं कटता।",
                  "Demo: no real UPI payment is taken.",
                )}
              </p>
            </>
          )}
          <section
            className="space-y-2 border-t pt-3 text-sm"
            aria-label={tr("पहुँचाने का शुल्क", "Delivery charges")}
          >
            {distance ? (
              <>
                <div className="flex justify-between gap-2 font-semibold">
                  <span>{tr("पहुँचाने का शुल्क", "Delivery charges")}</span>
                  <span>{rupee(qt.deliveryFee)}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {distance.distanceKm.toFixed(2)} {tr("कि.मी. सड़क दूरी", "km road distance")} ÷{" "}
                  {DELIVERY_MILEAGE_KMPL} {tr("कि.मी./लीटर", "km/L")} ×{" "}
                  {rupee(distance.petrolPricePerLitre)}/{tr("लीटर", "L")}
                  {state.rainSurge ? tr(" + ₹15 बारिश शुल्क", " + ₹15 rain surcharge") : ""}
                </p>
                {pickups.length > 1 && (
                  <p className="text-xs text-muted-foreground">
                    {pickups.map((sh) => tx(sh.name)).join(" → ")} → {tr("आपका घर", "Your home")}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                {!distanceConfigured
                  ? tr(
                      "अनुमानित शुल्क: दुकान की जगह या पेट्रोल का मूल्य अभी तय नहीं है।",
                      "Estimated delivery: store location or petrol price is not set yet.",
                    )
                  : !pin
                    ? tr(
                        "सड़क दूरी के अनुसार शुल्क के लिए नक्शे पर घर चुनें।",
                        "Choose your home on the map for distance-based delivery charges.",
                      )
                    : route.error
                      ? tr(
                          "सड़क का रास्ता नहीं मिला। पता जाँचें और फिर कोशिश करें।",
                          "Road route unavailable. Check your location and try again.",
                        )
                      : tr(
                          "सड़क दूरी और शुल्क की गणना हो रही है…",
                          "Calculating road distance and delivery charges…",
                        )}
              </p>
            )}
            {distanceConfigured && route.error && (
              <Button variant="outline" size="sm" onClick={route.retry}>
                {tr("फिर कोशिश करें", "Retry")}
              </Button>
            )}
          </section>
        </div>
        <div
          className="shrink-0 border-t bg-background px-4 pt-3 shadow-[0_-6px_16px_rgba(0,0,0,0.08)]"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          {step === 1 ? (
            <>
              <Button
                className="h-auto min-h-12 w-full whitespace-normal py-2 text-base leading-tight sm:text-lg"
                disabled={qt.groceryBelowMov}
                onClick={() => setStep(2)}
              >
                {tr("आगे बड़ाएं", "Continue")} · {rupee(qt.grandTotal)}{" "}
                <ChevronRight className="size-5" />
              </Button>
              {qt.groceryBelowMov && (
                <p className="mt-1 text-center text-xs text-muted-foreground">
                  {tr("राशन का कम से कम ऑर्डर पूरा करें", "Complete the minimum grocery order")}
                </p>
              )}
            </>
          ) : (
            <>
              <Button
                className="h-auto min-h-12 w-full whitespace-normal py-2 text-base leading-tight sm:text-lg"
                disabled={!valid}
                onClick={place}
              >
                {mode === "GROCERY_COD" ? (
                  tr("ऑर्डर करें", "Place order")
                ) : lang === "en" ? (
                  <>
                    Pay {rupee(qt.grandTotal - codToCollect(qt, mode))} with PhonePe / GPay / Paytm
                  </>
                ) : (
                  <>
                    फ़ोनपे / जीपे / पेटीएम से {rupee(qt.grandTotal - codToCollect(qt, mode))} भरें
                  </>
                )}
              </Button>
              {!valid && (
                <p className="mt-1 text-center text-xs text-muted-foreground">
                  {qt.groceryBelowMov
                    ? tr("राशन का कम से कम ऑर्डर पूरा करें", "Complete the minimum grocery order")
                    : distanceConfigured && !distance
                      ? tr(
                          "नक्शे पर घर चुनें और पहुँचाने का शुल्क मिलने दें",
                          "Select your home and wait for the delivery quote",
                        )
                      : tr("नाम, मोबाइल और घर की पहचान भरें", "Fill in name, mobile and landmark")}
                </p>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
const Row = ({ k, v, was }: { k: string; v: number; was?: number }) => {
  const { t: tr } = useLang();
  return (
    <div className="flex justify-between gap-2 text-muted-foreground">
      <span className="min-w-0">{k}</span>
      <span className="shrink-0">
        {was !== undefined && was > v && <s className="mr-1.5 text-xs">{rupee(was)}</s>}
        {v === 0 && was ? <b className="text-success">{tr("मुफ़्त", "FREE")}</b> : rupee(v)}
      </span>
    </div>
  );
};

function Rating({ r, n, label }: { r: number; n: number; label?: string }) {
  const { t: tr } = useLang();
  const tx = useTx();
  return (
    <div className="mt-0.5 flex items-center gap-1 text-xs">
      <span className="rounded bg-success px-1.5 py-0.5 font-bold text-success-foreground">
        ★ {r.toFixed(1)}
      </span>
      <span className="text-muted-foreground">
        {label ? `${label} · ` : ""}
        {n} {tr("रेटिंग", "ratings")}
      </span>
    </div>
  );
}
function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-sm",
        on ? "border-primary bg-primary text-primary-foreground" : "bg-card",
      )}
    >
      {children}
    </button>
  );
}

function InfoRow({
  icon,
  label,
  value,
  href,
}: {
  icon: ReactNode;
  label: string;
  value?: string;
  href: string;
}) {
  return (
    <a
      href={href}
      {...(href.startsWith("tel:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      className="flex min-h-14 items-center gap-3 border-b py-3 text-sm font-semibold transition-colors last:border-b-0 hover:text-primary"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        {icon}
      </span>
      <span className="min-w-0 flex-1">{label}</span>
      {value && <span className="shrink-0 text-xs font-bold text-primary">{value}</span>}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </a>
  );
}

function ProfileSheet({
  open,
  onOpenChange,
  onOrders,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onOrders: () => void;
}) {
  const { t: tr } = useLang();
  const tx = useTx();
  const { state, update } = useDM();
  const { session, ready } = useSession();
  const pr = state.profile;
  const [f, setF] = useState(pr);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [auth, setAuth] = useState({ name: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [authView, setAuthView] = useState<"form" | "reset">("form");
  const [agree, setAgree] = useState(false);
  const [resetPhone, setResetPhone] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const uid = session?.user.id;
  useEffect(() => {
    if (!ready) return;
    let active = true;
    const user = session?.user;
    if (!user) {
      const empty = { name: "", phone: "", zoneId: "z1", landmark: "" };
      update((s) => ({ ...s, profile: empty }));
      setF(empty);
      return;
    }
    void loadOrCreateProfile(user)
      .then((p) => {
        if (active) {
          update((s) => ({ ...s, profile: p }));
          setF(p);
        }
      })
      .catch(() => {
        if (active)
          toast.error(
            tr(
              "खाते की जानकारी नहीं मिल पाई। फिर कोशिश कीजिए।",
              "Couldn't load your profile. Please try again.",
            ),
          );
      });
    return () => {
      active = false;
    };
  }, [session?.user.id, ready, update]);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const valid =
    f.name.trim() &&
    isFullPhone(f.phone) &&
    (f.mapAddress ?? "").trim() &&
    f.landmark.trim() &&
    /^\d{6}$/.test(f.pincode ?? "") &&
    (f.postOffice ?? "").trim();
  const [offices, setOffices] = useState<PostOffice[]>([]);
  const [pinState, setPinState] = useState<"idle" | "loading" | "none" | "error">("idle");
  useEffect(() => {
    const pin = f.pincode ?? "";
    if (!editing || !/^\d{6}$/.test(pin)) {
      setOffices([]);
      setPinState("idle");
      return;
    }
    let active = true;
    setPinState("loading");
    lookupPincode(pin)
      .then((list) => {
        if (!active) return;
        setOffices(list);
        setPinState(list.length ? "idle" : "none");
        if (list.length && !list.some((o) => o.name === f.postOffice))
          setF((x) => ({ ...x, postOffice: list.length === 1 ? list[0]!.name : "" }));
      })
      .catch(() => {
        if (active) setPinState("error");
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.pincode, editing]);
  const history = pr.phone ? state.orders.filter((o) => o.phone === pr.phone) : [];
  const authValid =
    isFullPhone(auth.phone) &&
    auth.password.length >= 6 &&
    (mode === "login" || (auth.name.trim() && agree));

  const submitAuth = async () => {
    setBusy(true);
    try {
      const { data, error } =
        mode === "signup"
          ? await signUpAccount(auth.name, auth.phone, auth.password)
          : await accountClient.auth.signInWithPassword({
              email: phoneToEmail(auth.phone),
              password: auth.password,
            });
      if (error) throw error;
      if (!data.session) {
        toast.error(
          tr(
            "खाता अभी सक्रिय नहीं है। सहायता के लिए बातचीत खोलिए।",
            "Your account is not active yet. Please contact support through chat.",
          ),
        );
        return;
      }
      setAuth({ name: "", phone: "", password: "" });
      toast.success(
        mode === "signup"
          ? tr("खाता बन गया!", "Account created!")
          : tr("आप लॉग इन हो गए", "You are logged in"),
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const msg = /PHONE_CONFIRMATION_REQUIRED/.test(message)
        ? tr(
            "मोबाइल से खाता बनाना अभी उपलब्ध नहीं है। कृपया बाद में कोशिश कीजिए।",
            "Phone registration is not available yet. Please try again later.",
          )
        : /already registered/i.test(message)
          ? tr(
              "यह नंबर पहले से पंजीकृत है। लॉग इन कीजिए।",
              "This number is already registered. Please log in.",
            )
          : /invalid login/i.test(message)
            ? tr("मोबाइल नंबर या पासवर्ड ग़लत है।", "Wrong mobile number or password.")
            : /pwned|weak|compromised/i.test(message)
              ? tr(
                  "यह पासवर्ड असुरक्षित है, कोई दूसरा चुनिए।",
                  "This password is unsafe, choose another.",
                )
              : tr("कुछ गड़बड़ हुई, फिर कोशिश कीजिए।", "Something went wrong, please try again.");
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    const { error } = await accountClient.auth.signOut();
    if (error) {
      toast.error(
        tr("बाहर नहीं निकल पाए। फिर कोशिश कीजिए।", "Couldn't log out. Please try again."),
      );
      return;
    }
    const empty = { name: "", phone: "", zoneId: "z1", landmark: "" };
    update((s) => ({ ...s, profile: empty }));
    setF(empty);
    setMode("login");
    setAuthView("form");
    setAgree(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        if (o) {
          setF(pr);
          setEditing(false);
        }
        onOpenChange(o);
      }}
    >
      <SheetContent className="w-full overflow-x-hidden overflow-y-auto p-0 sm:max-w-md">
        <SheetHeader className="gap-0 space-y-0 border-b bg-card px-5 py-5 text-left sm:text-left">
          <SheetTitle className="pr-8 font-display text-xl">
            {tr("मेरा खाता", "My Account")}
          </SheetTitle>
        </SheetHeader>
        {session && (
          <div className="flex items-center gap-4 px-5 py-6">
            <div className="grid size-14 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-2xl font-bold text-primary">
              {pr.name.trim().charAt(0).toLocaleUpperCase() || <User className="size-6" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">{tr("नमस्ते", "Hello")}</p>
              <h2 className="break-words font-display text-2xl font-bold leading-tight">
                {pr.name || tr("आपका खाता", "Your account")}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Phone className="size-3.5" />
                +91 {pr.phone}
              </p>
            </div>
          </div>
        )}
        {!session && (
          <div className="px-5 py-6">
            <Logo />
          </div>
        )}
        {!session ? (
          authView === "reset" ? (
            <div className="grid gap-3 px-4 pb-6">
              <p className="text-sm text-muted-foreground">
                {tr(
                  "अपनो मोबाइल नंबर भरिए, हम नया पासवर्ड रखन में मदद करेंगै।",
                  "Enter your mobile number and we will help you set a new password.",
                )}
              </p>
              <Label htmlFor="rs-ph">{tr("मोबाइल नंबर", "Mobile number")}</Label>
              <PhoneInput
                id="rs-ph"
                autoComplete="tel"
                value={resetPhone}
                onChange={setResetPhone}
              />
              <Button disabled={!isFullPhone(resetPhone)} onClick={() => setResetSent(true)}>
                {tr("मदद मॉँगें", "Ask for help")}
              </Button>
              {resetSent && (
                <div className="rounded-xl border bg-muted/40 p-3 text-sm">
                  <p>
                    {tr(
                      "नंबर सहेंज हो गया। कृपया हमारी मदद केंद्र पर कॉल करक नया पासवर्ड रखवाइए:",
                      "Number saved. Please call the help desk to set a new password:",
                    )}
                  </p>
                  <a
                    className="mt-1 inline-flex items-center gap-1.5 font-bold text-primary"
                    href={`tel:${SUPPORT_PHONE.replace(/\s/g, "")}`}
                  >
                    <Phone className="size-4" /> {SUPPORT_PHONE}
                  </a>
                </div>
              )}
              <Button
                variant="ghost"
                className="justify-start px-0"
                onClick={() => {
                  setAuthView("form");
                  setResetSent(false);
                }}
              >
                <ArrowLeft className="size-4" /> {tr("लॉग इन पर वापस", "Back to log in")}
              </Button>
            </div>
          ) : (
            <form
              className="grid gap-2 px-4 pb-6"
              onSubmit={(e) => {
                e.preventDefault();
                if (authValid && !busy) void submitAuth();
              }}
            >
              <div className="mb-2 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                {(["login", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      "rounded-lg py-2 text-sm font-semibold",
                      mode === m ? "bg-card shadow-sm" : "text-muted-foreground",
                    )}
                  >
                    {m === "login" ? tr("लॉग इन", "Log in") : tr("नया खाता", "Sign up")}
                  </button>
                ))}
              </div>
              {mode === "signup" && (
                <>
                  <Label htmlFor="au-nm">{tr("नाम", "Name")}</Label>
                  <Input
                    id="au-nm"
                    autoComplete="name"
                    value={auth.name}
                    onChange={(e) => setAuth((a) => ({ ...a, name: e.target.value }))}
                  />
                </>
              )}
              <Label htmlFor="au-ph">{tr("मोबाइल नंबर", "Mobile number")}</Label>
              <PhoneInput
                id="au-ph"
                autoComplete="tel"
                value={auth.phone}
                onChange={(v) => setAuth((a) => ({ ...a, phone: v }))}
              />
              <Label htmlFor="au-pw">{tr("पासवर्ड", "Password")}</Label>
              <Input
                id="au-pw"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={auth.password}
                onChange={(e) => setAuth((a) => ({ ...a, password: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                {tr("कम से कम 6 अक्षर", "At least 6 characters")}
              </p>
              {mode === "login" && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setAuthView("reset")}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {tr("पासवर्ड भूल गए?", "Forgot password?")}
                  </button>
                </div>
              )}
              {mode === "signup" && (
                <label className="mt-1 flex items-start gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-primary"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                  <span>
                    {tr("मैं ", "I agree to the ")}
                    <a
                      className="font-semibold text-primary underline"
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {tr("नियम और सर्तें", "Terms of Service")}
                    </a>
                    {tr(" और ", " and the ")}
                    <a
                      className="font-semibold text-primary underline"
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {tr("गोपनीयता", "Privacy Policy")}
                    </a>
                    {tr(" से सहमत हूँ।", ".")}
                  </span>
                </label>
              )}
              <Button type="submit" disabled={!authValid || busy}>
                {busy
                  ? tr("रुकिए…", "Please wait…")
                  : mode === "login"
                    ? tr("लॉग इन करें", "Log in")
                    : tr("खाता बनाएँ", "Create account")}
              </Button>
              <p className="pt-1 text-center text-sm">
                {mode === "login" ? (
                  <>
                    {tr("नया खाता चाहिए?", "Need a new account?")}{" "}
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className="font-bold text-primary hover:underline"
                    >
                      {tr("खोंतों बनोंएँ", "Create account")}
                    </button>
                  </>
                ) : (
                  <>
                    {tr("पहले से खाता है?", "Already have an account?")}{" "}
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className="font-bold text-primary hover:underline"
                    >
                      {tr("लॉग इन करें", "Log in")}
                    </button>
                  </>
                )}
              </p>
            </form>
          )
        ) : (
          <div className="px-5 pb-6">
            <section className="border-b pb-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold">
                  {tr("व्यक्तिगत जानकारी", "Personal details")}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary"
                  onClick={() => {
                    setF(pr);
                    setEditing(!editing);
                  }}
                >
                  <Pencil />
                  {editing ? tr("रद्द करें", "Cancel") : tr("बदलें", "Edit")}
                </Button>
              </div>
              {!editing ? (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 size-5 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {tr("पहुँचाने का पता", "Delivery address")}
                    </p>
                    <p className="mt-1 break-words font-semibold">
                      {fullAddress(pr) || tr("पता नहीं भरा गया", "Address not added")}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4">
                  <div className="grid gap-1.5">
                    <Label htmlFor="pf-nm">{tr("नाम", "Name")}</Label>
                    <Input
                      className="h-11 rounded-lg bg-card"
                      id="pf-nm"
                      value={f.name}
                      onChange={(e) => set("name", e.target.value)}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="pf-ph">{tr("मोबाइल नंबर", "Mobile number")}</Label>
                    <PhoneInput id="pf-ph" value={f.phone} disabled />
                  </div>
                  <div className="grid gap-1.5">
                    <Label>{tr("नक्शे पर घर चुनिए", "Pick your home on the map")}</Label>
                    <MapPicker
                      value={undefined}
                      onChange={(p) => {
                        if (p.address) set("mapAddress", p.address);
                      }}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="pf-auto">{tr("नक्शे से मिला पता", "Address from map")} *</Label>
                    <Input
                      className="h-11 rounded-lg bg-muted/40"
                      id="pf-auto"
                      placeholder={tr(
                        "नक्शे पर पिन लगाइए या मेरी जगह दबाइए",
                        "Place the pin or press My location",
                      )}
                      value={f.mapAddress ?? ""}
                      readOnly
                      tabIndex={-1}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="pf-lm">
                      {tr(
                        "पूरा पता / पहचान (खुद लिखिए)",
                        "Full address / landmark (write yourself)",
                      )}{" "}
                      *
                    </Label>
                    <Textarea
                      className="min-h-20 rounded-lg bg-card"
                      id="pf-lm"
                      placeholder={tr(
                        "मकान नंबर, गली, हनुमान मंदिर के पीछे, नीला फाटक",
                        "House no., street, behind Hanuman Temple, blue gate",
                      )}
                      value={f.landmark}
                      onChange={(e) => set("landmark", e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="pf-pin">{tr("पिन कोड", "PIN code")} *</Label>
                      <Input
                        className="h-11 rounded-lg bg-card"
                        id="pf-pin"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="845401"
                        value={f.pincode ?? ""}
                        onChange={(e) =>
                          set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                      />
                    </div>
                    <div className="grid min-w-0 gap-1.5">
                      <Label htmlFor="pf-po">{tr("डाकघर / इलाका", "Post office / area")} *</Label>
                      <select
                        id="pf-po"
                        className="h-11 w-full min-w-0 rounded-lg border bg-card px-3 text-sm disabled:opacity-60"
                        disabled={!offices.length}
                        value={f.postOffice ?? ""}
                        onChange={(e) => set("postOffice", e.target.value)}
                      >
                        <option value="">
                          {pinState === "loading"
                            ? tr("खोज रहे हैं…", "Searching…")
                            : offices.length
                              ? tr("इलाका चुनिए", "Choose area")
                              : tr("पहले पिन कोड भरिए", "Enter PIN code first")}
                        </option>
                        {offices.map((o) => (
                          <option key={o.name} value={o.name}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {offices.length > 0 && (
                    <p className="-mt-2 text-xs text-muted-foreground">
                      {offices[0]!.district}, {offices[0]!.state}
                    </p>
                  )}
                  {pinState === "none" && (
                    <p className="-mt-2 text-xs text-destructive">
                      {tr("यह पिन कोड नहीं मिला।", "This PIN code was not found.")}
                    </p>
                  )}
                  {pinState === "error" && (
                    <p className="-mt-2 text-xs text-destructive">
                      {tr(
                        "इलाके नहीं मिल पाए, फिर कोशिश कीजिए।",
                        "Couldn't fetch areas, please try again.",
                      )}
                    </p>
                  )}
                  <Button
                    className="h-11 rounded-lg"
                    disabled={!valid || busy}
                    onClick={async () => {
                      if (!uid) return;
                      setBusy(true);
                      const { error } = await saveProfile(uid, f);
                      setBusy(false);
                      if (error) {
                        toast.error(
                          tr("सहेज नहीं पाए, फिर कोशिश कीजिए।", "Couldn't save, please try again."),
                        );
                        return;
                      }
                      update((s) => ({ ...s, profile: f }));
                      setEditing(false);
                      toast.success(tr("खाता सहेज लिया गया", "Profile saved"));
                    }}
                  >
                    {busy ? <Loader2 className="animate-spin" /> : <Save />}
                    {tr("सहेजें", "Save")}
                  </Button>
                </div>
              )}
            </section>
            <Button
              variant="ghost"
              className="h-auto w-full justify-start gap-3 rounded-none border-b px-0 py-4"
              onClick={onOrders}
            >
              <Package className="size-5 text-primary" />
              <span className="flex-1 text-left font-display text-lg font-bold">
                {tr("मेरे ऑर्डर", "My Orders")}
              </span>
              <span className="text-sm text-muted-foreground">{history.length}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </Button>
            <section className="pt-5">
              <h3 className="mb-1 font-display text-lg font-bold">
                {tr("मदद और जानकारी", "Help & info")}
              </h3>
              <div>
                <InfoRow
                  icon={<Headset className="size-4" />}
                  label={tr("सहायता के लिए बातचीत", "Support chat")}
                  href="/support-chat"
                />
                <InfoRow
                  icon={<FileText className="size-4" />}
                  label={tr("नियम और सर्तें", "Terms of Service")}
                  href="/terms"
                />
                <InfoRow
                  icon={<ShieldCheck className="size-4" />}
                  label={tr("गोपनीयता नीति", "Privacy Policy")}
                  href="/privacy"
                />
              </div>
            </section>
            <Button
              variant="ghost"
              className="mt-5 h-11 w-full justify-start border-t px-0 text-destructive hover:bg-destructive-soft hover:text-destructive"
              onClick={() => void logout()}
            >
              <LogOut className="size-4" /> {tr("बाहर निकलें", "Log out")}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
