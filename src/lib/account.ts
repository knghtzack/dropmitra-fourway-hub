import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/** Phone + password accounts: Supabase Auth needs an email, so each 10-digit phone maps to a fixed internal address. */
export const phoneToEmail = (phone: string) => `${phone}@phone.dropmitra.app`;

export type AccountProfile = { name: string; phone: string; zoneId: string; landmark: string };

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    void supabase.auth.getSession().then(({ data: d }) => { setSession(d.session); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  return { session, ready };
}

export async function loadProfile(userId: string): Promise<AccountProfile | null> {
  const { data } = await supabase.from("profiles").select("name, phone, zone_id, landmark").eq("id", userId).maybeSingle();
  return data ? { name: data.name, phone: data.phone, zoneId: data.zone_id, landmark: data.landmark } : null;
}

export async function saveProfile(userId: string, p: AccountProfile) {
  return supabase.from("profiles").upsert({ id: userId, name: p.name, phone: p.phone, zone_id: p.zoneId, landmark: p.landmark, updated_at: new Date().toISOString() });
}
