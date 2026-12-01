import { createClient } from "@supabase/supabase-js";

// DropMitra's own database, managed by the owner. Only the publishable key is
// used here: this is the browser-facing client and never carries a private
// credential. Account sign-in keeps using the generated client elsewhere.
const DB_URL = "https://modcajfmbulqclulrrbe.supabase.co";
const DB_PUBLISHABLE_KEY = "sb_publishable_2MhAoNlkOmECpN7Wai1SGA_8oXE90Kn";

export const dmDb = createClient(DB_URL, DB_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export const dbEnabled = true;
