import { createClient } from "@supabase/supabase-js";

// DropMitra's owner-managed Supabase project. The publishable key is safe for
// browser use; private service-role credentials must stay on a trusted server.
// Environment values take precedence so another deployment can use its own
// project without changing application code.
const runtimeEnv = typeof process !== "undefined" ? process.env : undefined;

export const DB_URL =
  import.meta.env["VITE_SUPABASE_URL"] ||
  runtimeEnv?.["SUPABASE_URL"] ||
  "https://modcajfmbulqclulrrbe.supabase.co";

export const DB_PUBLISHABLE_KEY =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
  runtimeEnv?.["SUPABASE_PUBLISHABLE_KEY"] ||
  "sb_publishable_2MhAoNlkOmECpN7Wai1SGA_8oXE90Kn";

export const dmDb = createClient(DB_URL, DB_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: "dropmitra-owner-auth-v1" },
});

export const dbEnabled = true;
