import { useState } from "react";
import { ArrowRightLeft } from "lucide-react";
import { useDM, type Order } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { rupee } from "@/lib/pricing";

export function StockResolution({ order }: { order: Order }) {
  const { state, actions } = useDM();
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState(false);
  return (
    <div className="space-y-3 border-t pt-2">
      <p className="font-semibold text-destructive" role="alert">
        Stock rejected — customer action required
      </p>
      <p className="text-xs text-muted-foreground">
        Swap within the same store at the original paid price; no extra payment is taken.
      </p>
      {order.items
        .filter((i) => order.sub[i.shopId]?.status === "REJECTED")
        .map((item) => {
          const available = state.products.filter(
            (p) => p.shopId === item.shopId && p.inStock && p.id !== item.productId,
          );
          return (
            <div key={item.productId} className="space-y-1">
              <Label htmlFor={`swap-${order.id}-${item.productId}`}>
                {item.name} · {rupee(item.app)}
              </Label>
              <select
                id={`swap-${order.id}-${item.productId}`}
                className="w-full min-w-0 rounded-md border bg-background p-2 text-sm"
                value={choices[item.productId] ?? ""}
                onChange={(e) => setChoices((v) => ({ ...v, [item.productId]: e.target.value }))}
              >
                <option value="">Choose replacement</option>
                {available.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <Button
                size="sm"
                disabled={!confirmed || !choices[item.productId]}
                onClick={() => {
                  const id = choices[item.productId];
                  if (id) {
                    actions.swapItem(order.id, item.productId, id, confirmed);
                    setConfirmed(false);
                  }
                }}
              >
                <ArrowRightLeft className="size-4" />
                Confirm swap
              </Button>
            </div>
          );
        })}
      <div className="flex items-start gap-2">
        <Checkbox
          id={`consent-${order.id}`}
          checked={confirmed}
          onCheckedChange={(v) => setConfirmed(v === true)}
        />
        <Label htmlFor={`consent-${order.id}`}>Customer agreed to the replacement by phone</Label>
      </div>
    </div>
  );
}
