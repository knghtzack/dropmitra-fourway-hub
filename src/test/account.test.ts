import { beforeEach, describe, expect, it, vi } from "vitest";
import { accountClient, loadOrCreateProfile, phoneToEmail, signUpAccount } from "@/lib/account";
import { dmDb } from "@/lib/db";
import type { User } from "@supabase/supabase-js";

vi.mock("@/lib/db", () => ({
  dbEnabled: true,
  DB_URL: "https://owner.example.test",
  DB_PUBLISHABLE_KEY: "public-test-key",
  dmDb: { auth: { signUp: vi.fn() }, from: vi.fn() },
}));

describe("fresh owner-managed accounts", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.unstubAllGlobals();
  });
  it("uses the owner's client, not the old account backend", () => {
    expect(accountClient).toBe(dmDb);
  });
  it("maps a phone to the existing internal email format", () => {
    expect(phoneToEmail("9876543210")).toBe("9876543210@phone.dropmitra.app");
  });
  it("does not create an unreachable account when email confirmation is on", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ external: { email: true }, mailer_autoconfirm: false })),
        ),
    );
    await expect(signUpAccount("Customer", "9876543210", "test-password")).rejects.toThrow(
      "PHONE_CONFIRMATION_REQUIRED",
    );
    expect(accountClient.auth.signUp).not.toHaveBeenCalled();
  });
  it("creates fresh accounts only on the owner's backend when signup is ready", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ external: { email: true }, mailer_autoconfirm: true })),
        ),
    );
    vi.mocked(accountClient.auth.signUp).mockResolvedValue({
      data: { session: null, user: null },
      error: null,
    });
    await signUpAccount(" Customer ", "9876543210", "test-password");
    expect(accountClient.auth.signUp).toHaveBeenCalledWith({
      email: "9876543210@phone.dropmitra.app",
      password: "test-password",
      options: { data: { name: "Customer", phone: "9876543210" } },
    });
  });
  it("initializes private profiles using the signed-in user's ID and metadata", async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const upsert = vi.fn().mockResolvedValue({ error: null });
    vi.mocked(accountClient.from).mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle }) }),
      upsert,
    } as unknown as ReturnType<typeof accountClient.from>);
    const user: User = {
      id: "owner-user",
      app_metadata: {},
      user_metadata: { name: "New Customer", phone: "9876543210" },
      aud: "authenticated",
      created_at: "2026-12-01T00:00:00Z",
    };
    expect(await loadOrCreateProfile(user)).toEqual({
      name: "New Customer",
      phone: "9876543210",
      zoneId: "z1",
      landmark: "",
    });
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "owner-user",
        name: "New Customer",
        phone: "9876543210",
        zone_id: "z1",
        landmark: "",
      }),
    );
  });
});
