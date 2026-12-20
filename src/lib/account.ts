import { useEffect, useState } from "react";
import { AuthError, type Session, type User } from "@supabase/supabase-js";
import { dbEnabled, dmDb, DB_URL, DB_PUBLISHABLE_KEY } from "@/lib/db";

export const accountClient = dmDb;

/** Phone + password accounts: Supabase Auth needs an email, so each 10-digit phone maps to a fixed internal address. */
export const phoneToEmail = (phone: string) => `${phone}@phone.dropmitra.app`;

export type AccountProfile = {
  name: string;
  phone: string;
  zoneId: string;
  landmark: string;
  mapAddress?: string;
  pincode?: string;
  postOffice?: string;
};

/** Do not create unreachable accounts while synthetic phone emails need confirmation. */
export async function signUpAccount(name: string, phone: string, password: string) {
  if (!dbEnabled) throw new AuthError("DATABASE_NOT_CONFIGURED");
  const response = await fetch(`${DB_URL}/auth/v1/settings`, {
    headers: { apikey: DB_PUBLISHABLE_KEY },
  });
  if (!response.ok) throw new AuthError("AUTH_SETTINGS_UNAVAILABLE");
  const settings = (await response.json()) as {
    external?: { email?: boolean };
    mailer_autoconfirm?: boolean;
    disable_signup?: boolean;
  };
  if (settings.mailer_autoconfirm !== true) throw new AuthError("PHONE_CONFIRMATION_REQUIRED");
  if (settings.external?.email !== true || settings.disable_signup === true)
    throw new AuthError("SIGNUP_DISABLED");
  return accountClient.auth.signUp({
    email: phoneToEmail(phone),
    password,
    options: { data: { name: name.trim(), phone } },
  });
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    let changed = false;
    const { data } = accountClient.auth.onAuthStateChange((_e, s) => {
      changed = true;
      if (active) {
        setSession(s);
        setReady(true);
      }
    });
    void accountClient.auth.getSession().then(({ data: d }) => {
      if (active && !changed) {
        setSession(d.session);
        setReady(true);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return { session, ready };
}

export async function loadProfile(userId: string): Promise<AccountProfile | null> {
  const { data, error } = await accountClient
    .from("profiles")
    .select("name, phone, zone_id, landmark, map_address, pincode, post_office")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data
    ? {
        name: String(data.name),
        phone: String(data.phone),
        zoneId: String(data.zone_id),
        landmark: String(data.landmark),
        mapAddress: String(data.map_address ?? ""),
        pincode: String(data.pincode ?? ""),
        postOffice: String(data.post_office ?? ""),
      }
    : null;
}

export async function saveProfile(userId: string, p: AccountProfile) {
  return accountClient.from("profiles").upsert({
    id: userId,
    name: p.name,
    phone: p.phone,
    zone_id: p.zoneId,
    landmark: p.landmark,
    map_address: p.mapAddress ?? "",
    pincode: p.pincode ?? "",
    post_office: p.postOffice ?? "",
    updated_at: new Date().toISOString(),
  });
}

export async function loadOrCreateProfile(user: User): Promise<AccountProfile> {
  const existing = await loadProfile(user.id);
  if (existing) return existing;
  const profile: AccountProfile = {
    name: typeof user.user_metadata["name"] === "string" ? user.user_metadata["name"] : "",
    phone: typeof user.user_metadata["phone"] === "string" ? user.user_metadata["phone"] : "",
    zoneId: "z1",
    landmark: "",
  };
  const { error } = await saveProfile(user.id, profile);
  if (error) throw error;
  return profile;
}
