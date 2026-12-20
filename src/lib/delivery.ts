import { useEffect, useState } from "react";

export interface Coordinate {
  lat: number;
  lng: number;
}
export interface Pickup {
  id: string;
  name: string;
  location?: Coordinate;
}

export function validCoordinate(p: Coordinate | undefined): p is Coordinate {
  return Boolean(
    p &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    Math.abs(p.lat) <= 90 &&
    Math.abs(p.lng) <= 180,
  );
}

/** Store order is the pickup order; the customer's home is always the final stop. */
export function deliveryRouteKey(shops: Pickup[], customer: Coordinate | undefined): string | null {
  if (
    !shops.length ||
    !validCoordinate(customer) ||
    shops.some((s) => !validCoordinate(s.location))
  )
    return null;
  return [...shops.map((s) => s.location), customer]
    .map((p) => (p ? `${p.lng},${p.lat}` : ""))
    .join(";");
}

export function parseRoadDistance(data: unknown): number {
  const result = data as { code?: string; routes?: Array<{ distance?: number }> } | null;
  const distance = result?.routes?.[0]?.distance;
  if (
    result?.code !== "Ok" ||
    typeof distance !== "number" ||
    !Number.isFinite(distance) ||
    distance < 0
  )
    throw new Error("No road route available");
  return distance / 1000;
}

const cache = new Map<string, { km: number; at: number }>();
export function useDeliveryRoute(key: string | null, enabled: boolean) {
  const [result, setResult] = useState<{ key: string; km?: number; error?: boolean }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!enabled || !key) return;
    const cached = cache.get(key);
    if (cached && Date.now() - cached.at < 300_000) {
      setResult({ key, km: cached.km });
      return;
    }
    const controller = new AbortController();
    let active = true;
    setResult({ key });
    const timer = setTimeout(() => {
      const timeout = setTimeout(() => controller.abort(), 15_000);
      void fetch(
        `https://router.project-osrm.org/route/v1/driving/${key}?overview=false&steps=false&radiuses=${key
          .split(";")
          .map(() => "100")
          .join(";")}`,
        { signal: controller.signal },
      )
        .then(async (r) => {
          if (!r.ok) throw new Error("Road routing unavailable");
          return parseRoadDistance(await r.json());
        })
        .then((km) => {
          if (!controller.signal.aborted) {
            if (cache.size >= 100) cache.clear();
            cache.set(key, { km, at: Date.now() });
            setResult({ key, km });
          }
        })
        .catch(() => {
          if (active) setResult({ key, error: true });
        })
        .finally(() => clearTimeout(timeout));
    }, 500);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, enabled, retry]);
  const current = result?.key === key ? result : undefined;
  return {
    km: current?.km,
    error: current?.error ?? false,
    retry: () => {
      setResult(undefined);
      setRetry((v) => v + 1);
    },
  };
}
