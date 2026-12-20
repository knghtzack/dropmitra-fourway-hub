import { useEffect, useState } from "react";
import { Zap, Flame } from "lucide-react";
import type { Product } from "@/lib/store";
import { productImages } from "@/lib/productImages";
import { rupee } from "@/lib/pricing";
import { useLang, useTx } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Tab = "food" | "grocery";

/** Time left until local midnight, ticking every second (client-only to avoid hydration mismatch). */
function useUntilMidnight() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const n = new Date();
      const m = new Date(n);
      m.setHours(24, 0, 0, 0);
      setLeft(m.getTime() - n.getTime());
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}
const pad = (n: number) => String(n).padStart(2, "0");

export function PromoBanners({ tab, onPick }: { tab: Tab; onPick: (t: Tab) => void }) {
  const { t: tr } = useLang();
  const banners = [
    {
      cls: "bg-hero",
      tag: tr("गरमा-गरम", "Hot & fresh"),
      title: tr("थाली, लिट्टी, चाउमीन — सीधे घर", "Thali, litti, noodles — to your door"),
      cta: tr("खाना देखें", "See food"),
      img: productImages["p1"],
      to: "food" as Tab,
    },
    {
      cls: "bg-promo-green",
      tag: tr("बचत वाला राशन", "Grocery savings"),
      title: tr("एमआरपी से कम दाम पर रोज़ का सामान", "Daily essentials below MRP"),
      cta: tr("राशन देखें", "See groceries"),
      img: productImages["p8"],
      to: "grocery" as Tab,
    },
    {
      cls: "bg-promo-plum",
      tag: tr("आसान", "Easy"),
      title: tr("पर्ची की फ़ोटो भेजिए, बिल हम बनाएँगे", "Send a photo of your list, we'll bill it"),
      cta: tr("पर्ची भेजें", "Send list"),
      img: productImages["p14"],
      to: "grocery" as Tab,
    },
  ];
  return (
    <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
      {banners.map((b, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPick(b.to)}
          className={cn(
            b.cls,
            "relative flex h-32 w-[85%] max-w-sm shrink-0 snap-start items-center overflow-hidden rounded-2xl p-4 text-left text-primary-foreground shadow-pop",
            tab === b.to && "ring-2 ring-primary/40",
          )}
        >
          <div className="relative z-10 min-w-0 flex-1 pr-20">
            <span className="rounded-full bg-background/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
              {b.tag}
            </span>
            <p className="mt-1 line-clamp-2 font-display text-lg font-bold leading-tight">
              {b.title}
            </p>
            <span className="mt-2 inline-block rounded-full bg-background px-3 py-1 text-xs font-bold text-foreground">
              {b.cta} →
            </span>
          </div>
          {b.img && (
            <img
              src={b.img}
              alt=""
              width={112}
              height={112}
              className="absolute -right-3 bottom-0 size-28 rounded-full border-4 border-background/30 object-cover"
            />
          )}
        </button>
      ))}
    </div>
  );
}

export function FlashDeals({
  products,
  onOpen,
  qty,
  setQty,
}: {
  products: Product[];
  onOpen: (id: string) => void;
  qty: (id: string) => number;
  setQty: (id: string, n: number) => void;
}) {
  const { t: tr } = useLang();
  const tx = useTx();
  const left = useUntilMidnight();
  const deals = products
    .filter((p) => p.inStock && p.mrp > p.appPrice)
    .map((p) => ({ p, pct: Math.round(((p.mrp - p.appPrice) / p.mrp) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 6);
  if (deals.length === 0) return null;
  const s = left == null ? null : Math.floor(left / 1000);
  return (
    <section className="mt-4 rounded-2xl bg-flash p-3 text-primary-foreground">
      <div className="flex items-center gap-2">
        <Zap className="size-5 shrink-0 fill-current" />
        <h2 className="min-w-0 flex-1 truncate font-display text-lg font-bold">
          {tr("फ़्लैश सेल", "Flash Sale")}
        </h2>
        <span className="shrink-0 text-xs">{tr("ख़त्म होगी", "Ends in")}</span>
        <span
          className="shrink-0 rounded-md bg-background px-2 py-0.5 font-mono text-sm font-bold text-destructive"
          aria-live="off"
        >
          {s == null
            ? "--:--:--"
            : `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`}
        </span>
      </div>
      <div className="-mx-3 mt-3 flex gap-2 overflow-x-auto px-3 pb-1">
        {deals.map(({ p, pct }) => (
          <div key={p.id} className="relative w-32 shrink-0 rounded-xl bg-card p-2 text-foreground">
            <span className="absolute left-1 top-1 z-10 rounded-md bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground">
              {pct}% {tr("छूट", "OFF")}
            </span>
            <button type="button" onClick={() => onOpen(p.id)} className="block w-full text-left">
              {productImages[p.id] ? (
                <img
                  src={productImages[p.id]}
                  alt={tx(p.name)}
                  loading="lazy"
                  width={112}
                  height={80}
                  className="h-20 w-full rounded-lg bg-muted object-cover"
                />
              ) : (
                <div className="h-20 rounded-lg bg-muted" />
              )}
              <p className="mt-1 line-clamp-2 h-8 text-xs font-semibold leading-4">{tx(p.name)}</p>
              <p className="text-sm font-bold">
                {rupee(p.appPrice)}{" "}
                <s className="text-xs font-normal text-muted-foreground">{rupee(p.mrp)}</s>
              </p>
            </button>
            {pct >= 15 && (
              <p className="flex items-center gap-0.5 text-[10px] font-semibold text-destructive">
                <Flame className="size-3" />
                {tr("तेज़ी से बिक रहा", "Selling fast")}
              </p>
            )}
            <button
              type="button"
              onClick={() => setQty(p.id, qty(p.id) + 1)}
              className="mt-1 w-full rounded-md border border-primary py-1 text-xs font-bold text-primary"
            >
              {qty(p.id) > 0 ? `${tr("थैले में", "In cart")}: ${qty(p.id)} +` : tr("जोड़ें", "Add")}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
