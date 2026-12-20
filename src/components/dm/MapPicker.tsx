import { useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import "leaflet/dist/leaflet.css";

export type Pin = { lat: number; lng: number; address?: string };
const DEFAULT: [number, number] = [24.2048, 86.2989]; // town centre (demo)

export async function reverse(lat: number, lng: number, lang: string) {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=${lang}`,
    );
    if (!r.ok) return undefined;
    const j = (await r.json()) as { display_name?: string };
    return j.display_name;
  } catch {
    return undefined;
  }
}

export function locateMe(lang: string): Promise<Pin> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("no geo"));
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const { latitude: lat, longitude: lng } = p.coords;
        const address = await reverse(lat, lng, lang);
        res({ lat, lng, ...(address ? { address } : {}) });
      },
      rej,
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
}

export function MapPicker({
  value,
  onChange,
}: {
  value: Pin | undefined;
  onChange: (p: Pin) => void;
}) {
  const { t, lang } = useLang();
  const el = useRef<HTMLDivElement>(null);
  const api = useRef<{ set: (lat: number, lng: number) => void } | null>(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  const langRef = useRef(lang);
  langRef.current = lang;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let dead = false;
    void import("leaflet").then((L) => {
      if (dead || !el.current) return;
      const start: [number, number] = value ? [value.lat, value.lng] : DEFAULT;
      map = L.map(el.current).setView(start, 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        html: '<div style="font-size:28px;line-height:28px;transform:translate(-4px,-24px)">📍</div>',
      });
      const marker = L.marker(start, { draggable: true, icon }).addTo(map);
      const set = async (lat: number, lng: number) => {
        marker.setLatLng([lat, lng]);
        map?.setView([lat, lng]);
        cb.current({ lat, lng });
        const address = await reverse(lat, lng, langRef.current);
        cb.current({ lat, lng, ...(address ? { address } : {}) });
      };
      api.current = { set: (a, b) => void set(a, b) };
      marker.on("dragend", () => {
        const p = marker.getLatLng();
        void set(p.lat, p.lng);
      });
      map.on("click", (e) => void set(e.latlng.lat, e.latlng.lng));
    });
    return () => {
      dead = true;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const locate = () => {
    if (!navigator.geolocation) return;
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setBusy(false);
        api.current?.set(p.coords.latitude, p.coords.longitude);
      },
      () => {
        setBusy(false);
        alert(
          t(
            "आपकी जगह नहीं मिल पाई। नक्शे पर ख़ुद निशान लगाइए।",
            "Couldn't get your location. Tap the map to set it.",
          ),
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="min-w-0 space-y-2">
      <div ref={el} className="relative z-0 h-48 w-full overflow-hidden rounded-lg border" />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          onClick={locate}
          disabled={busy}
        >
          <LocateFixed className="size-4" />{" "}
          {busy ? t("ढूँढ रहे हैं…", "Locating…") : t("मेरी जगह", "My location")}
        </Button>
        <span className="min-w-0 flex-1 text-xs text-muted-foreground">
          {t("नक्शे पर दबाकर या 📍 खिसकाकर घर चुनिए", "Tap the map or drag 📍 to your home")}
        </span>
      </div>
      {value?.address && (
        <p className="break-words text-xs text-muted-foreground">📍 {value.address}</p>
      )}
    </div>
  );
}
