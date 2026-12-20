export type PostOffice = { name: string; district: string; state: string };

/** Looks up post offices for a 6-digit Indian PIN code via India Post's public API. */
export async function lookupPincode(pin: string): Promise<PostOffice[]> {
  if (!/^\d{6}$/.test(pin)) return [];
  const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
  if (!res.ok) throw new Error(`PIN lookup failed [${res.status}]`);
  const json = (await res.json()) as Array<{
    Status: string;
    PostOffice: Array<{ Name: string; District: string; State: string }> | null;
  }>;
  const first = json[0];
  if (!first || first.Status !== "Success" || !first.PostOffice) return [];
  return first.PostOffice.map((p) => ({ name: p.Name, district: p.District, state: p.State }));
}

export function fullAddress(p: {
  landmark: string;
  mapAddress?: string;
  postOffice?: string;
  pincode?: string;
}): string {
  return [p.landmark, p.mapAddress, p.postOffice, p.pincode]
    .map((s) => (s ?? "").trim())
    .filter(Boolean)
    .join(", ");
}
