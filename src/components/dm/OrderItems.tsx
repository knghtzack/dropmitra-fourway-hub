import { useState } from "react";
import { ImageOff } from "lucide-react";
import { productImages } from "@/lib/productImages";
import type { OrderItem } from "@/lib/store";
import { rupee } from "@/lib/pricing";
import { useTx } from "@/lib/i18n";

function OrderPhoto({ item }: { item: OrderItem }) {
  const tx = useTx();
  const src = productImages[item.productId];
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return src && failedSrc !== src ? (
    <img src={src} alt={tx(item.name)} width={48} height={48} loading="lazy" onError={() => setFailedSrc(src)} className="size-12 shrink-0 rounded-lg bg-muted object-cover" />
  ) : (
    <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground" aria-hidden="true"><ImageOff className="size-5" /></span>
  );
}

/** Read-only order lines: preserve the booked name, quantity and price. */
export function OrderItems({ items, price }: { items: OrderItem[]; price?: "app" | "base" }) {
  const tx = useTx();
  return <ul className="space-y-2">
    {items.map((item) => <li key={`${item.shopId}-${item.productId}`} className="flex min-w-0 items-center gap-3 text-sm">
      <OrderPhoto item={item} />
      <div className="min-w-0 flex-1"><span className="block break-words font-medium">{tx(item.name)}</span><span className="text-xs text-muted-foreground">× {item.qty}</span></div>
      {price && <span className="shrink-0 text-sm tabular-nums">{rupee(item[price] * item.qty)}</span>}
    </li>)}
  </ul>;
}