import { createClient } from "@supabase/supabase-js";

// DropMitra can use an owner-managed Supabase project for accounts and shared
// data. Without those environment values it runs as a local-only demo with
// seed data and browser storage.
const runtimeEnv = typeof process !== "undefined" ? process.env : undefined;
const configuredUrl = import.meta.env["VITE_SUPABASE_URL"] || runtimeEnv?.["SUPABASE_URL"] || "";
const configuredKey =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
  runtimeEnv?.["SUPABASE_PUBLISHABLE_KEY"] ||
  "";

export const dbEnabled = Boolean(configuredUrl && configuredKey);
export const DB_URL = configuredUrl;
export const DB_PUBLISHABLE_KEY = configuredKey;

// Supabase requires a syntactically valid URL and non-empty key even in
// local-only mode. These inert values never leave the browser.
export const dmDb = createClient(
  dbEnabled ? DB_URL : "https://placeholder.supabase.co",
  dbEnabled ? DB_PUBLISHABLE_KEY : "local-preview-key",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      storageKey: "dropmitra-owner-auth-v1",
    },
  },
);
