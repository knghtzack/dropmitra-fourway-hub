import { useState } from "react";
import { MapPin, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDM, type Shop } from "@/lib/store";
import { DELIVERY_MILEAGE_KMPL } from "@/lib/pricing";
import { validCoordinate } from "@/lib/delivery";

function StoreLocation({ shop }: { shop: Shop }) {
  const { update } = useDM();
  const [lat, setLat] = useState(shop.location ? String(shop.location.lat) : "");
  const [lng, setLng] = useState(shop.location ? String(shop.location.lng) : "");
  const location = { lat: Number(lat), lng: Number(lng) };
  const valid = lat.trim() !== "" && lng.trim() !== "" && validCoordinate(location);
  return (
    <div className="space-y-3 rounded-lg border bg-card p-4">
      <div className="flex items-center gap-2 font-semibold">
        <MapPin className="size-4 text-primary" />
        {shop.name}
      </div>
      <p className="text-sm text-muted-foreground">{shop.address}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor={`lat-${shop.id}`}>Latitude</Label>
          <Input
            id={`lat-${shop.id}`}
            type="number"
            step="any"
            min={-90}
            max={90}
            value={lat}
            onChange={(e) => setLat(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`lng-${shop.id}`}>Longitude</Label>
          <Input
            id={`lng-${shop.id}`}
            type="number"
            step="any"
            min={-180}
            max={180}
            value={lng}
            onChange={(e) => setLng(e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          disabled={!valid}
          size="sm"
          onClick={() => {
            update((s) => ({
              ...s,
              shops: s.shops.map((sh) => (sh.id === shop.id ? { ...sh, location } : sh)),
            }));
            toast.success("Store location saved");
          }}
        >
          <Save className="size-4" />
          Save location
        </Button>
        {shop.location && (
          <Button
            variant="outline"
            size="icon"
            aria-label={`Remove ${shop.name} location`}
            onClick={() => {
              update((s) => ({
                ...s,
                shops: s.shops.map((sh) => {
                  if (sh.id !== shop.id) return sh;
                  const { location: removed, ...rest } = sh;
                  void removed;
                  return rest;
                }),
              }));
              setLat("");
              setLng("");
            }}
          >
            <Trash2 className="size-4" />
          </Button>
        )}
        <span className="text-xs text-muted-foreground">{shop.location ? "Saved" : "Not set"}</span>
      </div>
    </div>
  );
}

export function DeliveryControls() {
  const { state, update } = useDM();
  const [price, setPrice] = useState(
    state.petrolPricePerLitre ? String(state.petrolPricePerLitre) : "",
  );
  const valid = Number.isFinite(Number(price)) && Number(price) > 0;
  return (
    <div className="space-y-5">
      <section className="space-y-3 border-b pb-5">
        <h2 className="font-display text-xl font-bold">Delivery fuel pricing</h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="petrol-price">Petrol price (₹/litre)</Label>
            <Input
              id="petrol-price"
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <Button
            disabled={!valid}
            onClick={() => {
              update((s) => ({ ...s, petrolPricePerLitre: Number(price) }));
              toast.success("Petrol price saved");
            }}
          >
            <Save className="size-4" />
            Save price
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Mileage: {DELIVERY_MILEAGE_KMPL} km/L ·{" "}
          {state.petrolPricePerLitre
            ? `Petrol: ₹${state.petrolPricePerLitre}/L`
            : "Petrol price not set"}
        </p>
        <p className="text-sm text-muted-foreground">
          One-way road kilometres ÷ {DELIVERY_MILEAGE_KMPL} × petrol price. Rain surcharge stays
          separate. Multiple stores are visited in the order below, then the customer. Rider payout
          is unchanged.
        </p>
        <p className="text-xs text-muted-foreground">
          Demo settings are saved in this browser. Road routing uses the public OpenStreetMap/OSRM
          service; availability is not guaranteed.
        </p>
      </section>
      <FeeRewardControls />
      <div className="grid gap-4 md:grid-cols-2">
        {state.shops.map((shop) => (
          <StoreLocation key={shop.id} shop={shop} />
        ))}
      </div>
    </div>
  );
}
function FeeRewardControls() {
  const { state, update } = useDM();
  const fr = state.feeRewards;
  const [h, setH] = useState(fr.handlingFreeAt === null ? "" : String(fr.handlingFreeAt));
  const [d, setD] = useState(fr.deliveryFreeAt === null ? "" : String(fr.deliveryFreeAt));
  const parse = (v: string) => (v.trim() === "" ? null : Number(v));
  const ok = (v: string) => v.trim() === "" || (Number.isFinite(Number(v)) && Number(v) > 0);
  return (
    <section className="space-y-3 border-b pb-5">
      <h2 className="font-display text-xl font-bold">Cart value discounts</h2>
      <p className="text-sm text-muted-foreground">
        Customers see a progress bar in the cart. Leave a box empty to turn that discount off.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label htmlFor="free-handling">Free handling from (₹)</Label>
          <Input
            id="free-handling"
            type="number"
            min="1"
            value={h}
            onChange={(e) => setH(e.target.value)}
            placeholder="Off"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="free-delivery">Free delivery from (₹)</Label>
          <Input
            id="free-delivery"
            type="number"
            min="1"
            value={d}
            onChange={(e) => setD(e.target.value)}
            placeholder="Off"
          />
        </div>
        <Button
          disabled={!ok(h) || !ok(d)}
          onClick={() => {
            update((s) => ({
              ...s,
              feeRewards: { handlingFreeAt: parse(h), deliveryFreeAt: parse(d) },
            }));
            toast.success("Discounts saved");
          }}
        >
          <Save className="size-4" />
          Save discounts
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Rain surcharge is always charged. Rider payout is unchanged.
      </p>
    </section>
  );
}
