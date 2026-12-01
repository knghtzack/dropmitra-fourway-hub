import { createClient } from "@supabase/supabase-js";

// DropMitra's own database, managed by the owner. Only the publishable key is
// used here: this is the browser-facing client and never carries a private
// credential. Fresh customer accounts share this client's authenticated session.
export const DB_URL = "https://modcajfmbulqclulrrbe.supabase.co";
export const DB_PUBLISHABLE_KEY = "sb_publishable_2MhAoNlkOmECpN7Wai1SGA_8oXE90Kn";

export const dmDb = createClient(DB_URL, DB_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: "dropmitra-owner-auth-v1" },
});

export const dbEnabled = true;
